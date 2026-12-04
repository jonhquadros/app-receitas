-- Regra decidida: assinatura cancelada pelo cliente mantém o acesso até periodo_atual_fim.
-- Estorno/chargeback grava periodo_atual_fim = agora, então o acesso cai na hora.
-- past_due continua sem acesso (decisão: sem carência).
-- APLICADA no projeto alvmzypczzwzotjnvflc. Única mudança: status 'canceled' passa a contar.
CREATE OR REPLACE FUNCTION public.has_active_subscription(user_id_param uuid)
 RETURNS boolean
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'auth', 'pg_catalog'
AS $function$
BEGIN
  IF user_id_param IS NULL THEN RETURN FALSE; END IF;

  -- Usuário autenticado não pode consultar entitlement de outro usuário via RPC.
  IF auth.role() = 'authenticated' AND user_id_param <> auth.uid() THEN
    RETURN FALSE;
  END IF;

  IF public.is_admin(user_id_param) THEN RETURN TRUE; END IF;

  IF EXISTS (
    SELECT 1 FROM public.subscriptions
    WHERE user_id = user_id_param
      AND manual_override = TRUE
      AND status IN ('active','trialing')
  ) THEN RETURN TRUE;
  END IF;

  RETURN EXISTS (
    SELECT 1 FROM public.subscriptions
    WHERE user_id = user_id_param
      AND status IN ('active','trialing','canceled')
      AND COALESCE(periodo_atual_fim,current_period_end) IS NOT NULL
      AND COALESCE(periodo_atual_fim,current_period_end) > NOW()
  );
END;
$function$;
