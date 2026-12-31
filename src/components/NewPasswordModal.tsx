import React, { useState } from 'react';
import { Eye, EyeOff, Lock, AlertCircle, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

// Tela obrigatoria apos o link de redefinicao de senha. Nao tem botao de fechar:
// a pessoa cria a nova senha ou sai da conta.
export const NewPasswordModal: React.FC = () => {
  const { completePasswordRecovery, signOut } = useAuth();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (password.length < 6) {
      setError('A nova senha precisa ter pelo menos 6 caracteres.');
      return;
    }
    if (password !== confirm) {
      setError('As duas senhas não são iguais.');
      return;
    }
    setLoading(true);
    const res = await completePasswordRecovery(password);
    setLoading(false);
    if (res.error) {
      setError(res.error);
      return;
    }
    setDone(true);
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-stone-900/70 backdrop-blur-xs">
      <div role="dialog" aria-modal="true" aria-labelledby="new-password-title"
        className="w-full max-w-md rounded-3xl bg-[#FAF8F5] dark:bg-[#121413] shadow-2xl p-6 space-y-5">
        <div className="space-y-2">
          <h2 id="new-password-title" className="text-[24px] font-bold text-[#1E2220] dark:text-stone-50">
            Crie sua nova senha
          </h2>
          <p className="text-[16px] text-stone-700 dark:text-stone-300">
            Para continuar, defina uma senha nova para a sua conta.
          </p>
        </div>

        {done ? (
          <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900/60 flex items-center gap-3 text-emerald-900 dark:text-emerald-200">
            <CheckCircle2 className="w-6 h-6 shrink-0" />
            <p className="text-[16px] font-semibold">Senha criada. Você já pode usar o aplicativo.</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div className="space-y-2">
              <label htmlFor="new-password" className="block text-[16px] font-semibold text-[#1E2220] dark:text-stone-100">Nova senha</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-stone-500" />
                <input id="new-password" type={showPassword ? 'text' : 'password'} value={password}
                  onChange={(e) => setPassword(e.target.value)} autoComplete="new-password"
                  className="w-full min-h-[52px] pl-12 pr-24 rounded-2xl border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-900 text-[17px] text-[#1E2220] dark:text-stone-100" />
                <button type="button" onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 min-h-[44px] px-2 text-[15px] font-semibold text-stone-700 dark:text-stone-300 flex items-center gap-1">
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  {showPassword ? 'Ocultar' : 'Mostrar'}
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <label htmlFor="confirm-password" className="block text-[16px] font-semibold text-[#1E2220] dark:text-stone-100">Repita a nova senha</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-stone-500" />
                <input id="confirm-password" type={showPassword ? 'text' : 'password'} value={confirm}
                  onChange={(e) => setConfirm(e.target.value)} autoComplete="new-password"
                  className="w-full min-h-[52px] pl-12 pr-4 rounded-2xl border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-900 text-[17px] text-[#1E2220] dark:text-stone-100" />
              </div>
            </div>

            {error && (
              <div role="alert" className="p-4 rounded-2xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 flex items-start gap-3 text-red-800 dark:text-red-300">
                <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                <p className="text-[16px] leading-snug">{error}</p>
              </div>
            )}

            <button type="submit" disabled={loading}
              className="w-full min-h-[56px] rounded-2xl bg-[#0b8f68] hover:bg-[#0a7d5b] text-white text-[18px] font-bold disabled:opacity-60">
              {loading ? 'Salvando...' : 'Salvar nova senha'}
            </button>

            <button type="button" onClick={() => signOut()}
              className="w-full min-h-[48px] text-[16px] font-semibold text-stone-700 dark:text-stone-300 underline underline-offset-4">
              Sair da conta
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
