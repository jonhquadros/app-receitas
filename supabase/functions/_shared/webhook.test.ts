// Testes do webhook da UvviPay. Rodar com: npm test
// Usam node:test. O código do webhook é Deno, então o global Deno é simulado (só para Deno.env).
import { test } from 'node:test';
import assert from 'node:assert/strict';

// deno-lint-ignore no-explicit-any
(globalThis as any).Deno ??= { env: { get: () => undefined } };

const { verifyUvviPaySignature, UVVIPAY_TOLERANCE_SECONDS } = await import('./uvvipay-signature.ts');
const { isSubscriptionEvent, statusFromEvent } = await import('./status.ts');
const {
  parseExternalReference,
  isRenewalTransactionEvent,
  isRevocationTransactionEvent,
  handleRenewalTransaction,
  handleRevocation,
} = await import('./renewal.ts');

const SECRET = 'segredo-de-teste';
const INVOICE = '7c0d3329-ea07-42d5-a876-27a2c2057116';
const BODY = JSON.stringify({ event: 'transaction.paid', id: 'tx-1' });

async function sign(secret: string, ts: number, body: string): Promise<string> {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const mac = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(`${ts}.${body}`));
  return 'sha256=' + Array.from(new Uint8Array(mac)).map((b) => b.toString(16).padStart(2, '0')).join('');
}

const NOW = 1_800_000_000;

// ---------- Assinatura HMAC ----------

test('assinatura válida é aceita', async () => {
  const sig = await sign(SECRET, NOW, BODY);
  assert.equal(await verifyUvviPaySignature({ rawBody: BODY, signatureHeader: sig, timestampHeader: String(NOW), secret: SECRET, nowSeconds: NOW }), true);
});

test('assinatura com espaços ao redor ainda é aceita', async () => {
  const sig = await sign(SECRET, NOW, BODY);
  assert.equal(await verifyUvviPaySignature({ rawBody: BODY, signatureHeader: `  ${sig}  `, timestampHeader: String(NOW), secret: SECRET, nowSeconds: NOW }), true);
});

test('corpo alterado é rejeitado', async () => {
  const sig = await sign(SECRET, NOW, BODY);
  assert.equal(await verifyUvviPaySignature({ rawBody: BODY + ' ', signatureHeader: sig, timestampHeader: String(NOW), secret: SECRET, nowSeconds: NOW }), false);
});

test('segredo errado é rejeitado', async () => {
  const sig = await sign('outro-segredo', NOW, BODY);
  assert.equal(await verifyUvviPaySignature({ rawBody: BODY, signatureHeader: sig, timestampHeader: String(NOW), secret: SECRET, nowSeconds: NOW }), false);
});

test('timestamp antigo, fora da tolerância, é rejeitado (proteção contra replay)', async () => {
  const old = NOW - UVVIPAY_TOLERANCE_SECONDS - 1;
  const sig = await sign(SECRET, old, BODY);
  assert.equal(await verifyUvviPaySignature({ rawBody: BODY, signatureHeader: sig, timestampHeader: String(old), secret: SECRET, nowSeconds: NOW }), false);
});

test('timestamp no limite da tolerância é aceito', async () => {
  const edge = NOW - UVVIPAY_TOLERANCE_SECONDS;
  const sig = await sign(SECRET, edge, BODY);
  assert.equal(await verifyUvviPaySignature({ rawBody: BODY, signatureHeader: sig, timestampHeader: String(edge), secret: SECRET, nowSeconds: NOW }), true);
});

test('timestamp no futuro além da tolerância é rejeitado', async () => {
  const future = NOW + UVVIPAY_TOLERANCE_SECONDS + 1;
  const sig = await sign(SECRET, future, BODY);
  assert.equal(await verifyUvviPaySignature({ rawBody: BODY, signatureHeader: sig, timestampHeader: String(future), secret: SECRET, nowSeconds: NOW }), false);
});

test('cabeçalhos ausentes ou timestamp inválido são rejeitados', async () => {
  const sig = await sign(SECRET, NOW, BODY);
  assert.equal(await verifyUvviPaySignature({ rawBody: BODY, signatureHeader: null, timestampHeader: String(NOW), secret: SECRET, nowSeconds: NOW }), false);
  assert.equal(await verifyUvviPaySignature({ rawBody: BODY, signatureHeader: sig, timestampHeader: null, secret: SECRET, nowSeconds: NOW }), false);
  assert.equal(await verifyUvviPaySignature({ rawBody: BODY, signatureHeader: sig, timestampHeader: 'abc', secret: SECRET, nowSeconds: NOW }), false);
});

test('segredo vazio é rejeitado antes de qualquer comparação', async () => {
  const sig = 'sha256=' + 'a'.repeat(64);
  assert.equal(await verifyUvviPaySignature({ rawBody: BODY, signatureHeader: sig, timestampHeader: String(NOW), secret: '', nowSeconds: NOW }), false);
});

// ---------- externalReference ----------

test('externalReference "charge-<fatura>-<tentativa>" é lida corretamente', () => {
  assert.deepEqual(parseExternalReference(`charge-${INVOICE}-2`), { invoiceId: INVOICE, attempt: 2 });
});

test('UUID em maiúsculas é normalizado para minúsculas', () => {
  assert.equal(parseExternalReference(`charge-${INVOICE.toUpperCase()}-1`)?.invoiceId, INVOICE);
});

test('referências fora do formato são ignoradas', () => {
  assert.equal(parseExternalReference('charge-abc-1'), null);
  assert.equal(parseExternalReference(`venda-${INVOICE}-1`), null);
  assert.equal(parseExternalReference(null), null);
  assert.equal(parseExternalReference(undefined), null);
});

// ---------- Classificação de eventos ----------

test('eventos de renovação e de revogação são classificados', () => {
  assert.equal(isRenewalTransactionEvent('transaction.waiting_payment'), true);
  assert.equal(isRenewalTransactionEvent('transaction.expired'), true);
  assert.equal(isRenewalTransactionEvent('transaction.paid'), true);
  assert.equal(isRenewalTransactionEvent('transaction.status.updated'), false);
  assert.equal(isRevocationTransactionEvent('transaction.refunded'), true);
  assert.equal(isRevocationTransactionEvent('transaction.chargedback'), true);
  assert.equal(isRevocationTransactionEvent('transaction.paid'), false);
});

test('eventos de assinatura são reconhecidos pelo prefixo', () => {
  assert.equal(isSubscriptionEvent('subscription.activated'), true);
  assert.equal(isSubscriptionEvent('transaction.paid'), false);
});

// ---------- Mapeamento de status ----------

test('eventos de pagamento e ciclo mapeiam para o status certo', () => {
  assert.equal(statusFromEvent('subscription.activated'), 'active');
  assert.equal(statusFromEvent('subscription.renewed'), 'active');
  assert.equal(statusFromEvent('subscription.reactivated'), 'active');
  assert.equal(statusFromEvent('subscription.past_due'), 'past_due');
  assert.equal(statusFromEvent('subscription.cancelled'), 'canceled');
  assert.equal(statusFromEvent('subscription.completed'), 'canceled');
});

test('criação e trial não alteram o status (evita desfazer uma ativação fora de ordem)', () => {
  assert.equal(statusFromEvent('subscription.created'), null);
  assert.equal(statusFromEvent('subscription.trial_started'), null);
});

// ---------- Fluxos com fetch e banco simulados ----------

type Call = { table: string; op: string; payload?: unknown };

/** Constrói um cliente de banco simulado. Cada chamada fica registrada em `calls`. */
function fakeAdmin(rows: Record<string, unknown>, calls: Call[]) {
  return {
    from(table: string) {
      const state: { op: string; payload?: unknown } = { op: 'select' };
      const b: any = {};
      for (const m of ['select', 'eq', 'is', 'lt', 'in', 'order', 'limit']) b[m] = () => b;
      for (const m of ['update', 'upsert', 'insert', 'delete']) {
        b[m] = (payload?: unknown) => { state.op = m; state.payload = payload; return b; };
      }
      const resolve = async () => {
        calls.push({ table, op: state.op, payload: state.payload });
        return { data: rows[table] ?? null, error: null };
      };
      b.maybeSingle = resolve;
      b.then = (ok: any, err: any) => resolve().then(ok, err);
      return b;
    },
  };
}

/** Substitui o fetch global por respostas roteadas pela URL. */
function stubFetch(routes: Array<{ match: string; status: number; body?: unknown }>) {
  const original = globalThis.fetch;
  globalThis.fetch = (async (input: any) => {
    const url = String(input);
    const r = routes.find((x) => url.includes(x.match));
    if (!r) throw new Error('rota não simulada: ' + url);
    return new Response(JSON.stringify(r.body ?? {}), { status: r.status });
  }) as typeof fetch;
  return () => { globalThis.fetch = original; };
}

test('handleRenewalTransaction ignora transação sem referência de fatura', async () => {
  const calls: Call[] = [];
  const ok = await handleRenewalTransaction(fakeAdmin({}, calls), { id: 'tx-9', externalReference: 'venda-avulsa' }, 'transaction.paid');
  assert.equal(ok, true);
  assert.equal(calls.length, 0, 'não deve tocar no banco');
});

test('waiting_payment sem código Pix pede reenvio', async () => {
  const restore = stubFetch([{ match: '/invoices/', status: 200, body: { subscription_id: 'sub-1' } }]);
  try {
    const calls: Call[] = [];
    const admin = fakeAdmin({ subscriptions: { user_id: 'u1' } }, calls);
    const ok = await handleRenewalTransaction(admin, { id: 'tx-2', externalReference: `charge-${INVOICE}-1`, pix: {} }, 'transaction.waiting_payment');
    assert.equal(ok, false);
    assert.equal(calls.some((c) => c.table === 'renewal_charges'), false);
  } finally { restore(); }
});

test('paid grava só o status e não apaga o código Pix guardado', async () => {
  const restore = stubFetch([{ match: '/invoices/', status: 200, body: { subscription_id: 'sub-1' } }]);
  try {
    const calls: Call[] = [];
    const admin = fakeAdmin({ subscriptions: { user_id: 'u1' } }, calls);
    const ok = await handleRenewalTransaction(admin, { id: 'tx-3', externalReference: `charge-${INVOICE}-1`, amount: 990 }, 'transaction.paid');
    assert.equal(ok, true);
    const write = calls.find((c) => c.table === 'renewal_charges');
    assert.ok(write, 'deve gravar em renewal_charges');
    const payload = write!.payload as Record<string, unknown>;
    assert.equal(payload.status, 'paid');
    assert.equal('pix_code' in payload, false, 'pix_code não pode ser enviado em expired/paid');
  } finally { restore(); }
});

test('falha ao consultar a fatura pede reenvio', async () => {
  const restore = stubFetch([{ match: '/invoices/', status: 500 }]);
  try {
    const ok = await handleRenewalTransaction(fakeAdmin({}, []), { id: 'tx-4', externalReference: `charge-${INVOICE}-1` }, 'transaction.paid');
    assert.equal(ok, false);
  } finally { restore(); }
});

test('revogação sem referência não altera nada', async () => {
  const calls: Call[] = [];
  const ok = await handleRevocation(fakeAdmin({}, calls), { externalReference: null }, 'transaction.refunded');
  assert.equal(ok, true);
  assert.equal(calls.length, 0);
});

test('revogação corta acesso e cancela na UvviPay', async () => {
  const restore = stubFetch([
    { match: '/invoices/', status: 200, body: { subscription_id: 'sub-1' } },
    { match: '/cancel', status: 200, body: {} },
  ]);
  try {
    const calls: Call[] = [];
    const ok = await handleRevocation(fakeAdmin({ subscriptions: [{ user_id: 'u1' }] }, calls), { externalReference: `charge-${INVOICE}-1` }, 'transaction.chargedback');
    assert.equal(ok, true);
    const update = calls.find((c) => c.table === 'subscriptions' && c.op === 'update');
    assert.ok(update, 'deve atualizar a assinatura');
    const payload = update!.payload as Record<string, unknown>;
    assert.equal(payload.status, 'canceled');
    assert.equal(payload.periodo_atual_fim, payload.current_period_end);
  } finally { restore(); }
});

test('revogação pede reenvio quando o cancelamento falha com 5xx', async () => {
  const restore = stubFetch([
    { match: '/invoices/', status: 200, body: { subscription_id: 'sub-1' } },
    { match: '/cancel', status: 503 },
  ]);
  try {
    const ok = await handleRevocation(fakeAdmin({ subscriptions: [{ user_id: 'u1' }] }, []), { externalReference: `charge-${INVOICE}-1` }, 'transaction.refunded');
    assert.equal(ok, false);
  } finally { restore(); }
});

test('revogação aceita 4xx do cancelamento (ex.: já cancelada) sem repetir', async () => {
  const restore = stubFetch([
    { match: '/invoices/', status: 200, body: { subscription_id: 'sub-1' } },
    { match: '/cancel', status: 422 },
  ]);
  try {
    const ok = await handleRevocation(fakeAdmin({ subscriptions: [{ user_id: 'u1' }] }, []), { externalReference: `charge-${INVOICE}-1` }, 'transaction.refunded');
    assert.equal(ok, true);
  } finally { restore(); }
});

test('revogação cancela na UvviPay mesmo sem linha no banco (assinatura antiga substituída)', async () => {
  let cancelled = false;
  const original = globalThis.fetch;
  globalThis.fetch = (async (input: any) => {
    const url = String(input);
    if (url.includes('/invoices/')) return new Response(JSON.stringify({ subscription_id: 'sub-antiga' }), { status: 200 });
    if (url.includes('/cancel')) { cancelled = true; return new Response('{}', { status: 200 }); }
    throw new Error(url);
  }) as typeof fetch;
  try {
    const ok = await handleRevocation(fakeAdmin({ subscriptions: null }, []), { externalReference: `charge-${INVOICE}-1` }, 'transaction.refunded');
    assert.equal(ok, true);
    assert.equal(cancelled, true, 'deve chamar o cancelamento mesmo sem linha no banco');
  } finally { globalThis.fetch = original; }
});
