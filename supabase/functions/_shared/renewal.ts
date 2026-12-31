import { logError } from './http.ts';
import { uvvipayGet, uvvipayPost } from './uvvipay-api.ts';

// Eventos de transação que tratamos como renovação. Os demais transaction.* são só registrados.
const RENEWAL_EVENTS = new Set(['transaction.waiting_payment', 'transaction.expired', 'transaction.paid']);
export const isRenewalTransactionEvent = (event: string) => RENEWAL_EVENTS.has(event);

// externalReference no formato "charge-<id da fatura>-<tentativa>"
const REFERENCE_RE = /^charge-([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})-(\d+)$/i;

export function parseExternalReference(ref: unknown): { invoiceId: string; attempt: number } | null {
  const m = REFERENCE_RE.exec(String(ref ?? ''));
  return m ? { invoiceId: m[1].toLowerCase(), attempt: Number(m[2]) } : null;
}

/**
 * Trata um evento transaction.* de renovação.
 * Retorna true quando o evento foi tratado (ou não é de renovação).
 * Retorna false para pedir reenvio à UvviPay (falha temporária).
 */
export async function handleRenewalTransaction(admin: any, evt: any, eventType: string): Promise<boolean> {
  const txId = evt?.id ? String(evt.id) : '';
  if (!txId) { logError('renewal_no_tx_id', { event: eventType }); return true; }

  const ref = parseExternalReference(evt?.externalReference);
  if (!ref) {
    // Diagnóstico: transação sem referência de fatura. Só chaves e ids internos, sem dados do cliente.
    const subscriptionFields = Object.fromEntries(
      Object.entries(evt ?? {}).filter(([k, v]) => /subscri|invoice|reference|method|type/i.test(k) && typeof v === 'string'),
    );
    logError('transaction_unmapped', {
      event: eventType,
      keys: Object.keys(evt ?? {}),
      externalReference: evt?.externalReference ?? null,
      subscriptionFields,
    });
    return true; // transação que não é de renovação de fatura
  }

  // 1. Fatura -> assinatura. O webhook não traz subscription_id.
  const inv = await uvvipayGet(`/v1/subscriptions/invoices/${ref.invoiceId}`);
  const subscriptionId = inv.ok && inv.body?.subscription_id ? String(inv.body.subscription_id) : null;
  if (!subscriptionId) { logError('renewal_invoice_lookup', { status: inv.status, event: eventType }); return false; }

  // 2. Assinatura -> usuário
  const { data: sub, error: subErr } = await admin.from('subscriptions')
    .select('user_id').eq('uvvipay_subscription_id', subscriptionId).maybeSingle();
  if (subErr) { logError('renewal_sub_lookup', { code: subErr.code }); return false; }
  if (!sub) { logError('renewal_unknown_subscription', { event: eventType }); return true; }

  const base = {
    transaction_id: txId,
    user_id: sub.user_id,
    subscription_id: subscriptionId,
    invoice_id: ref.invoiceId,
    attempt: ref.attempt,
    amount_cents: typeof evt.amount === 'number' ? evt.amount : null,
    updated_at: new Date().toISOString(),
  };

  if (eventType === 'transaction.waiting_payment') {
    // O código Pix só vem neste evento. Nos seguintes, pix chega nulo.
    const pixCode = evt?.pix?.qrCode ?? evt?.pix?.qrcode ?? null;
    if (!pixCode) { logError('renewal_no_pix_code', { event: eventType }); return false; }

    // A validade não vem no webhook. Está em GET /v1/payments/{id}, campo pix.expiresAt.
    const pay = await uvvipayGet(`/v1/payments/${txId}`);
    if (!pay.ok) { logError('renewal_payment_lookup', { status: pay.status }); return false; }
    const expiresAt = pay.body?.pix?.expiresAt ?? null;
    if (!expiresAt) logError('renewal_no_expires_at', { event: eventType });

    const { error } = await admin.from('renewal_charges').upsert(
      { ...base, pix_code: pixCode, pix_expires_at: expiresAt, status: 'waiting_payment' },
      { onConflict: 'transaction_id' },
    );
    if (error) { logError('renewal_upsert', { code: error.code }); return false; }
    return true;
  }

  // expired / paid: só muda o status. Não envia pix_code, para não apagar o código já guardado.
  const status = eventType === 'transaction.expired' ? 'expired' : 'paid';
  const { error } = await admin.from('renewal_charges').upsert(
    { ...base, status },
    { onConflict: 'transaction_id' },
  );
  if (error) { logError('renewal_status_upsert', { code: error.code, status }); return false; }
  return true;
}

// Estorno e chargeback: o cliente perdeu o direito ao pagamento, então o acesso é revogado.
const REVOCATION_EVENTS = new Set(['transaction.chargedback', 'transaction.refunded']);
export const isRevocationTransactionEvent = (event: string) => REVOCATION_EVENTS.has(event);

/**
 * Revoga o acesso da assinatura ligada à transação estornada ou contestada.
 * Só consegue associar quando a transação tem externalReference de renovação ("charge-...").
 * Transações sem essa referência são registradas no log e não alteram nada.
 * Retorna false para pedir reenvio à UvviPay (falha temporária).
 */
export async function handleRevocation(admin: any, evt: any, eventType: string): Promise<boolean> {
  const ref = parseExternalReference(evt?.externalReference);
  if (!ref) {
    logError('revocation_unmapped', { event: eventType, hasReference: Boolean(evt?.externalReference) });
    return true;
  }

  const inv = await uvvipayGet(`/v1/subscriptions/invoices/${ref.invoiceId}`);
  const subscriptionId = inv.ok && inv.body?.subscription_id ? String(inv.body.subscription_id) : null;
  if (!subscriptionId) { logError('revocation_invoice_lookup', { status: inv.status, event: eventType }); return false; }

  // 1. Corte imediato do acesso: estorno ou chargeback retira o direito ao período.
  // periodo_atual_fim = agora faz hasAccess cair na hora, mesmo com o status "canceled" permitido na carência.
  const now = new Date().toISOString();
  const { data, error } = await admin.from('subscriptions')
    .update({ status: 'canceled', periodo_atual_fim: now, current_period_end: now, updated_at: now })
    .eq('uvvipay_subscription_id', subscriptionId)
    .select('user_id');
  if (error) { logError('revocation_update', { code: error.code }); return false; }
  if (!data || data.length === 0) logError('revocation_unknown_subscription', { event: eventType });

  // 2. Cancela a cobrança na UvviPay, mesmo quando não há linha no banco (assinatura antiga substituída),
  // para não continuar cobrando um cliente que teve o pagamento estornado.
  const cancel = await uvvipayPost(`/v1/subscriptions/${subscriptionId}/cancel`);
  if (!cancel.ok) {
    // Falha de rede, timeout, 5xx ou 429: pede reenvio. A operação é idempotente.
    if (cancel.status === 0 || cancel.status >= 500 || cancel.status === 429) {
      logError('revocation_cancel_retry', { status: cancel.status });
      return false;
    }
    // Outros 4xx (por exemplo, assinatura já cancelada): não adianta repetir.
    logError('revocation_cancel_rejected', { status: cancel.status });
  }

  logError('revocation_applied', { event: eventType, cancelled: cancel.ok });
  return true;
}
