import { createClient, SupabaseClient } from '@supabase/supabase-js';

const getEnvVar = (key: string, fallback: string): string => {
  if (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env[key]) {
    return import.meta.env[key];
  }
  if (typeof process !== 'undefined' && process.env && process.env[key]) {
    return process.env[key] as string;
  }
  return fallback;
};

const supabaseUrl = getEnvVar('VITE_SUPABASE_URL', 'https://alvmzypczzwzotjnvflc.supabase.co');
const supabaseAnonKey = getEnvVar('VITE_SUPABASE_ANON_KEY', 'sb_publishable_H6-Q6gfLluflxwk7WJgzBw_BZvmmbe-');

export const isSupabaseConfigured = (): boolean => {
  return Boolean(
    supabaseUrl &&
      supabaseAnonKey &&
      !supabaseUrl.includes('seu-projeto') &&
      !supabaseAnonKey.includes('sua-chave')
  );
};

// Lido ANTES de criar o cliente: o Supabase processa e apaga o link de retorno logo na criação.
// Se o link for de redefinição de senha, guarda a intenção em sessionStorage (sobrevive a recarregamento).
const RECOVERY_KEY = 'neco_recovery_pending';
const recoveryInUrl = typeof window !== 'undefined' &&
  /type=recovery/.test(window.location.hash + window.location.search);
if (recoveryInUrl) {
  try { sessionStorage.setItem(RECOVERY_KEY, '1'); } catch { /* armazenamento indisponível */ }
}

export const hasPendingRecovery = (): boolean => {
  try { return sessionStorage.getItem(RECOVERY_KEY) === '1'; } catch { return false; }
};

export const clearPendingRecovery = (): void => {
  try { sessionStorage.removeItem(RECOVERY_KEY); } catch { /* ignore */ }
};

export const supabase: SupabaseClient | null = isSupabaseConfigured()
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;
