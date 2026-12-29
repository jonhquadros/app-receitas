import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { ThemeSelector } from '../components/ThemeSelector';
import { FontSizeControls } from '../components/FontSizeControls';
import { AuthModal } from '../components/AuthModal';
import { MinhaListaModal } from '../components/MinhaListaModal';
import {
  User,
  ShieldCheck,
  LogOut,
  LogIn,
  MessageCircle,
  Sparkles,
  ChevronRight,
  BookOpen,
  Scale,
  Flame,
  ShoppingCart,
  Calendar,
  CreditCard,
} from 'lucide-react';
import { isSupabaseConfigured } from '../lib/supabase';
import { useSubscription } from '../context/SubscriptionContext';
import { PLANS } from '../types/subscription';
import { IngredientGuideModal } from '../components/modules/IngredientGuideModal';
import { MeasuresGuideModal } from '../components/modules/MeasuresGuideModal';
import { TechniquesModal } from '../components/modules/TechniquesModal';
import { ShoppingListsModal } from '../components/modules/ShoppingListsModal';
import { Calendar30DaysModal } from '../components/modules/Calendar30DaysModal';
import { TermsPrivacyModal } from '../components/TermsPrivacyModal';

interface MoreViewProps {
  onOpenAdmin?: () => void;
  onSelectRecipeNumber?: (recipeNumber: number) => void;
  onOpenPaywall?: () => void;
}

type GuideCardProps = {
  icon: React.ElementType;
  title: string;
  description: string;
  badge: string;
  from: string;
  to: string;
  onOpen: () => void;
};

// Card compacto dos módulos e guias. Gradientes usam só cores válidas do Tailwind (contraste >= 4.5:1).
const GuideCard: React.FC<GuideCardProps> = ({ icon: Icon, title, description, badge, from, to, onOpen }) => (
  <button
    type="button"
    onClick={onOpen}
    className={`group w-full text-left p-4 sm:p-5 rounded-2xl bg-linear-to-br ${from} ${to} text-white shadow-sm hover:shadow-md transition-all active:scale-[0.99] flex items-center gap-4 min-h-[88px]`}
  >
    <div className="p-2.5 rounded-xl bg-white/15 shrink-0">
      <Icon className="w-5 h-5 stroke-[2.5]" />
    </div>
    <div className="min-w-0 flex-1 space-y-1">
      <div className="flex flex-wrap items-center gap-2">
        <h3 className="text-[18px] font-bold tracking-tight leading-snug">{title}</h3>
        <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-white/20 text-white">{badge}</span>
      </div>
      <p className="text-[14px] text-white/90 leading-snug line-clamp-2">{description}</p>
    </div>
    <ChevronRight className="w-5 h-5 shrink-0 group-hover:translate-x-1 transition-transform" />
  </button>
);

export const MoreView: React.FC<MoreViewProps> = ({
  onOpenAdmin,
  onSelectRecipeNumber,
  onOpenPaywall,
}) => {
  const { user, profile, isAdmin, signOut } = useAuth();
  const { subscription, hasAccess, isPastDue, cancelSubscription } = useSubscription();
  const [cancelStep, setCancelStep] = useState<'idle' | 'confirm' | 'loading'>('idle');
  const [cancelError, setCancelError] = useState<string | null>(null);
  const [cancelAcknowledged, setCancelAcknowledged] = useState(false);

  const statusLabel = hasAccess
    ? 'ACESSO ATIVO'
    : isPastDue
    ? 'PAGAMENTO PENDENTE'
    : subscription?.status === 'canceled'
    ? 'ASSINATURA CANCELADA'
    : subscription?.status === 'incomplete'
    ? 'AGUARDANDO PAGAMENTO'
    : 'SEM ASSINATURA';

  const canCancel = Boolean(
    subscription &&
      !subscription.manualOverride &&
      !isAdmin &&
      ['active', 'past_due', 'incomplete'].includes(subscription.status)
  );

  // Data até a qual o acesso continua (fim do período já pago). Mostrada no aviso de cancelamento.
  const periodEndLabel = subscription?.currentPeriodEnd
    && Number.isFinite(new Date(subscription.currentPeriodEnd).getTime())
    && new Date(subscription.currentPeriodEnd).getTime() > Date.now()
    ? new Date(subscription.currentPeriodEnd).toLocaleDateString('pt-BR', { timeZone: 'America/Sao_Paulo' })
    : null;

  const handleCancelSubscription = async () => {
    setCancelStep('loading');
    setCancelError(null);
    try {
      await cancelSubscription();
      setCancelStep('idle');
    } catch (err: any) {
      setCancelError(err?.message || 'Não foi possível cancelar agora. Tente novamente.');
      setCancelStep('confirm');
    }
  };
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin');

  // Estados de abertura dos 5 Módulos Extras (Fase 5)
  const [isIngredientGuideOpen, setIsIngredientGuideOpen] = useState(false);
  const [isMeasuresGuideOpen, setIsMeasuresGuideOpen] = useState(false);
  const [isTechniquesOpen, setIsTechniquesOpen] = useState(false);
  const [isShoppingListsOpen, setIsShoppingListsOpen] = useState(false);
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);

  // Estado de Termos e Privacidade (Fase 6)
  const [isTermsPrivacyOpen, setIsTermsPrivacyOpen] = useState(false);

  const handleOpenAuth = (mode: 'signin' | 'signup') => {
    setAuthMode(mode);
    setIsAuthModalOpen(true);
  };

  // Pop-up próprio do app (no lugar da caixa nativa do navegador, que mostrava o endereço do site).
  const [signOutOpen, setSignOutOpen] = useState(false);
  // Guias bloqueados: quem não tem acesso vê uma tela de bloqueio, sem receitas de amostra.
  const [lockedOpen, setLockedOpen] = useState(false);
  const [isMinhaListaOpen, setIsMinhaListaOpen] = useState(false);
  const openGuide = (open: () => void) => () => {
    if (hasAccess || isAdmin) open();
    else setLockedOpen(true);
  };
  const confirmSignOut = async () => {
    setSignOutOpen(false);
    await signOut();
  };

  return (
    <div className="space-y-6 pb-32 max-w-2xl mx-auto px-4 pt-4 sm:pt-6">
      {/* Title */}
      <div>
        <h1 className="text-[24px] sm:text-[28px] font-bold text-stone-900 dark:text-stone-100">
          Mais e Ajustes
        </h1>
        <p className="text-[15px] text-stone-600 dark:text-stone-400 mt-0.5">
          Módulos práticos, sabedoria tradicional e ajustes da sua conta
        </p>
      </div>

      {/* 1. Minha Conta (conta e assinatura unificadas) */}
      <section className="p-5 rounded-3xl bg-white dark:bg-[#1E2220] border border-stone-200 dark:border-stone-800 shadow-xs space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300">
              <User className="w-5 h-5 stroke-[2.5]" />
            </div>
            <h2 className="text-[19px] font-bold text-stone-900 dark:text-stone-100">Minha Conta</h2>
          </div>
          {user && isAdmin && (
            <span className="text-[12px] font-bold px-3 py-1 rounded-full bg-purple-100 text-purple-900 dark:bg-purple-950 dark:text-purple-300 border border-purple-200 dark:border-purple-800">
              ADMINISTRADOR
            </span>
          )}
        </div>

        {user ? (
          <div className="p-4 rounded-2xl bg-stone-50 dark:bg-stone-900 border border-stone-200/80 dark:border-stone-800 space-y-1">
            <p className="text-[17px] font-bold text-stone-900 dark:text-stone-100 truncate">
              {profile?.nome || 'Minha conta'}
            </p>
            <p className="text-[14px] text-stone-600 dark:text-stone-400 break-all">{user.email}</p>
          </div>
        ) : (
          <div className="space-y-3">
            <p className="text-[15px] text-stone-700 dark:text-stone-300 leading-relaxed">
              Entre na sua conta para acessar sua assinatura e as receitas.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                onClick={() => handleOpenAuth('signin')}
                className="h-[52px] rounded-2xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-[15px] flex items-center justify-center gap-2 shadow-xs transition-colors active:scale-98"
              >
                <LogIn className="w-5 h-5 stroke-[2.5]" />
                <span>Entrar na Minha Conta</span>
              </button>
              <button
                onClick={() => handleOpenAuth('signup')}
                className="h-[52px] rounded-2xl bg-stone-100 hover:bg-stone-200 dark:bg-stone-800 dark:hover:bg-stone-700 text-stone-800 dark:text-stone-100 font-bold text-[15px] flex items-center justify-center transition-colors active:scale-98"
              >
                <span>Criar Conta Gratuita</span>
              </button>
            </div>
          </div>
        )}

        {user && (
          <div className="p-4 rounded-2xl bg-stone-50 dark:bg-stone-900 border border-stone-200/80 dark:border-stone-800 space-y-2">
            <div className="flex items-center justify-between gap-3">
              <span className="text-[13px] font-bold text-stone-500 dark:text-stone-400 uppercase tracking-wider">
                Assinatura
              </span>
              <span
                className={`text-[12px] font-bold px-3 py-1 rounded-full ${
                  hasAccess
                    ? 'bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800'
                    : isPastDue
                    ? 'bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-300 border border-amber-300 dark:border-amber-800'
                    : 'bg-stone-100 text-stone-700 dark:bg-stone-800 dark:text-stone-400'
                }`}
              >
                {statusLabel}
              </span>
            </div>
            <p className="text-[16px] font-bold text-stone-900 dark:text-stone-100">
              {isAdmin
                ? 'Administrador (Acesso Irrestrito)'
                : subscription?.manualOverride
                ? 'Acesso Manual (Liberado pelo Admin)'
                : subscription?.plan === 'anual'
                ? `${PLANS.anual.name} (${PLANS.anual.priceFormatted}/ano)`
                : subscription?.plan === 'mensal'
                ? `${PLANS.mensal.name} (${PLANS.mensal.priceFormatted}/mês)`
                : 'Nenhum plano ativo'}
            </p>
            {hasAccess && subscription?.currentPeriodEnd && (
              <p className="text-[14px] text-stone-600 dark:text-stone-400">
                {subscription.status === 'canceled' ? 'Acesso até' : 'Próxima cobrança'}{' '}
                <strong className="text-stone-900 dark:text-stone-100">
                  {new Date(subscription.currentPeriodEnd).toLocaleDateString('pt-BR')}
                </strong>
              </p>
            )}
          </div>
        )}

        {user && (
          <div className="space-y-2.5">
            {!hasAccess && (
              <button
                onClick={onOpenPaywall}
                className="w-full min-h-[52px] rounded-2xl bg-[#0b8f68] hover:bg-[#0a7d5b] text-white font-bold text-[16px] flex items-center justify-center gap-2 shadow-xs transition-colors cursor-pointer"
              >
                <span>Ver planos e assinar</span>
                <ChevronRight className="w-4 h-4 stroke-[2.5]" />
              </button>
            )}

        {canCancel && (
          <div className="space-y-3 pt-1">
            {cancelStep === 'idle' && (
              <button
                type="button"
                onClick={() => { setCancelAcknowledged(false); setCancelStep('confirm'); }}
                className="w-full min-h-[48px] rounded-2xl border border-rose-300 dark:border-rose-800 text-rose-800 dark:text-rose-300 font-bold text-[15px] hover:bg-rose-50 dark:hover:bg-rose-950/40"
              >
                Cancelar assinatura
              </button>
            )}

            {(cancelStep === 'confirm' || cancelStep === 'loading') && (
              <div
                className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
                onClick={() => { if (cancelStep === 'confirm') { setCancelAcknowledged(false); setCancelStep('idle'); } }}
              >
                <div
                  role="dialog"
                  aria-modal="true"
                  aria-labelledby="cancel-subscription-title"
                  className="w-full max-w-md rounded-2xl bg-white dark:bg-stone-900 p-5 space-y-4 shadow-xl"
                  onClick={(e) => e.stopPropagation()}
                >
                  <h2 id="cancel-subscription-title" className="text-[20px] font-bold text-stone-900 dark:text-stone-50">
                    Cancelar assinatura?
                  </h2>
                  <ul className="list-disc pl-5 space-y-2 text-[15px] text-stone-800 dark:text-stone-200">
                    <li>A renovação automática via Pix será interrompida.</li>
                    <li>
                      {periodEndLabel
                        ? `Seu acesso às receitas continua até ${periodEndLabel}. Depois dessa data, o acesso será encerrado.`
                        : 'Não há período pago em aberto. Com o cancelamento, o acesso às receitas não será liberado.'}
                    </li>
                    <li>Para voltar a usar o app, será preciso assinar de novo e fazer o pagamento.</li>
                  </ul>
                  <label className="flex items-start gap-3 text-[15px] text-stone-800 dark:text-stone-200">
                    <input
                      type="checkbox"
                      className="mt-1 h-5 w-5"
                      checked={cancelAcknowledged}
                      onChange={(e) => setCancelAcknowledged(e.target.checked)}
                      disabled={cancelStep === 'loading'}
                    />
                    <span>Li e entendi as consequências do cancelamento.</span>
                  </label>
                  {cancelError && (
                    <p role="alert" className="text-[14px] font-medium text-rose-800 dark:text-rose-300">{cancelError}</p>
                  )}
                  <p className="text-[13px] text-stone-600 dark:text-stone-400">
                    Dúvidas sobre cobrança: WhatsApp (91) 98571-9332.
                  </p>
                  <div className="flex flex-col sm:flex-row gap-3">
                    <button
                      type="button"
                      onClick={() => { setCancelAcknowledged(false); setCancelStep('idle'); }}
                      disabled={cancelStep === 'loading'}
                      className="flex-1 min-h-[48px] rounded-xl border border-stone-300 dark:border-stone-700 text-stone-800 dark:text-stone-100 font-bold text-[15px] disabled:opacity-50"
                    >
                      Voltar
                    </button>
                    <button
                      type="button"
                      onClick={handleCancelSubscription}
                      disabled={!cancelAcknowledged || cancelStep === 'loading'}
                      className="flex-1 min-h-[48px] rounded-xl bg-rose-700 hover:bg-rose-800 text-white font-bold text-[15px] disabled:opacity-50"
                    >
                      {cancelStep === 'loading' ? 'Cancelando...' : 'Confirmar cancelamento'}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}


            <button
              onClick={() => setSignOutOpen(true)}
              className="w-full min-h-[44px] text-[15px] font-semibold text-stone-600 dark:text-stone-400 underline underline-offset-4 hover:text-stone-900 dark:hover:text-stone-200"
            >
              Sair da conta
            </button>
          </div>
        )}

        {signOutOpen && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/70 backdrop-blur-xs"
            onClick={() => setSignOutOpen(false)}
          >
            <div
              role="alertdialog"
              aria-modal="true"
              aria-labelledby="signout-title"
              className="w-full max-w-sm overflow-hidden rounded-3xl bg-white dark:bg-[#1E2220] shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="bg-rose-700 px-6 py-5 flex items-center gap-3 text-white">
                <LogOut className="w-7 h-7 stroke-[2.5] shrink-0" />
                <span className="text-[14px] font-extrabold uppercase tracking-wider">Atenção</span>
              </div>
              <div className="p-6 space-y-6">
                <h2 id="signout-title" className="text-[22px] font-extrabold text-stone-900 dark:text-stone-100">
                  Deseja sair da sua conta?
                </h2>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setSignOutOpen(false)}
                    className="min-h-[56px] rounded-2xl bg-stone-100 hover:bg-stone-200 dark:bg-stone-800 dark:hover:bg-stone-700 text-stone-900 dark:text-stone-100 font-bold text-[18px] transition-colors"
                  >
                    Não
                  </button>
                  <button
                    type="button"
                    onClick={confirmSignOut}
                    className="min-h-[56px] rounded-2xl bg-rose-700 hover:bg-rose-800 text-white font-bold text-[18px] transition-colors"
                  >
                    Sim
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* 3. Área Admin (Somente se role = 'admin') */}
      {isAdmin && (
        <section className="p-6 rounded-3xl bg-linear-to-r from-emerald-900 to-teal-950 text-white shadow-md space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-white/20 text-white">
                <Sparkles className="w-5 h-5 stroke-[2.5]" />
              </div>
              <h2 className="text-[19px] font-bold">Painel do Administrador</h2>
            </div>
            <span className="text-[12px] font-bold px-2.5 py-0.5 rounded-full bg-white/20 text-emerald-100">
              Acesso Exclusivo
            </span>
          </div>

          <p className="text-[14px] text-emerald-100 leading-relaxed">
            Gerencie as receitas do Seu Neco, importe lotes CSV/JSON e controle o status de acesso dos usuários.
          </p>

          <button
            onClick={onOpenAdmin}
            className="w-full h-[52px] rounded-2xl bg-white hover:bg-emerald-50 text-emerald-950 font-bold text-[15px] flex items-center justify-center gap-2 shadow-xs transition-colors active:scale-98 cursor-pointer"
          >
            <span>Acessar Área do Administrador</span>
            <ChevronRight className="w-5 h-5 stroke-[2.5]" />
          </button>
        </section>
      )}

      {/* 4. Aparência: Tema (Claro / Escuro / Automático) */}
      <section className="p-5 rounded-3xl bg-white dark:bg-[#1E2220] border border-stone-200 dark:border-stone-800 shadow-xs space-y-1">
        <ThemeSelector />
      </section>

      {/* 4. Aparência: Tamanho do Texto */}
      <section>
        <FontSizeControls />
      </section>

      {/* ==================================================================== */}
      {/* 5. MÓDULOS E GUIAS PRÁTICOS (cartões grandes) */}
      {/* ==================================================================== */}
      <section className="space-y-3.5">
        <div>
          <h2 className="text-[20px] sm:text-[22px] font-extrabold text-stone-900 dark:text-stone-100">
            Módulos e Guias Práticos
          </h2>
          <p className="text-[14px] text-stone-600 dark:text-stone-400">
            Técnicas, medidas, listas de feira e organização diária do Seu Neco
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3.5">
          <GuideCard
            icon={ShoppingCart}
            title="Minha lista de compras"
            description="Os ingredientes que você escolheu nas receitas, para levar à feira."
            badge="Sua lista"
            from="from-emerald-900"
            to="to-stone-900"
            onOpen={openGuide(() => setIsMinhaListaOpen(true))}
          />
                    <GuideCard
            icon={BookOpen}
            title="1. Guia de Ingredientes A–Z"
            description="Busca de A a Z com como escolher, lavar, preparar, armazenar, utilizar, cuidados e interações."
            badge="Lista A–Z Completa"
            from="from-emerald-800"
            to="to-teal-900"
            onOpen={openGuide(() => setIsIngredientGuideOpen(true))}
          />
          <GuideCard
            icon={Scale}
            title="2. Guia de Medidas Caseiras"
            description="Tabela de conversão simples: colher de chá, sopa, xícara, copo, 100 ml, 250 ml e 1 litro."
            badge="Fonte Grande"
            from="from-amber-800"
            to="to-orange-900"
            onOpen={openGuide(() => setIsMeasuresGuideOpen(true))}
          />
          <GuideCard
            icon={Flame}
            title="3. Técnicas: Infusão, Decocção e mais"
            description="Infusão, Decocção, Maceração, Coagem, Armazenamento e Higienização passo a passo."
            badge="6 Métodos Tradicionais"
            from="from-teal-800"
            to="to-cyan-950"
            onOpen={openGuide(() => setIsTechniquesOpen(true))}
          />
          <GuideCard
            icon={ShoppingCart}
            title="4. Listas de Compras da Feira"
            description="Básica, Econômica, 7 dias e 30 dias por frutas, folhas, ervas, raízes e especiarias."
            badge="Marcação com Checkbox"
            from="from-emerald-900"
            to="to-stone-900"
            onOpen={openGuide(() => setIsShoppingListsOpen(true))}
          />
          <GuideCard
            icon={Calendar}
            title="5. Calendário de 30 Dias"
            description="Grade simples com receitas sugeridas. Sugestão de organização, não é tratamento."
            badge="Grade de 30 Dias"
            from="from-stone-800"
            to="to-stone-950"
            onOpen={openGuide(() => setIsCalendarOpen(true))}
          />
        </div>
      </section>

      <MinhaListaModal isOpen={isMinhaListaOpen} onClose={() => setIsMinhaListaOpen(false)} />

      {lockedOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/70 backdrop-blur-xs"
          onClick={() => setLockedOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="locked-title"
            className="w-full max-w-sm rounded-3xl bg-white dark:bg-[#1E2220] p-6 shadow-2xl space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 id="locked-title" className="text-[22px] font-extrabold text-stone-900 dark:text-stone-100">
              Este guia faz parte do Acesso Completo.
            </h2>
            <p className="text-[16px] text-stone-700 dark:text-stone-300">
              Assine para liberar todos os guias e receitas.
            </p>
            <div className="grid grid-cols-1 gap-3">
              <button
                type="button"
                onClick={() => {
                  setLockedOpen(false);
                  onOpenPaywall?.();
                }}
                className="min-h-[56px] rounded-2xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-[18px] transition-colors"
              >
                Ver planos
              </button>
              <button
                type="button"
                onClick={() => setLockedOpen(false)}
                className="min-h-[48px] text-[16px] font-semibold text-stone-700 dark:text-stone-300 underline underline-offset-4"
              >
                Agora não
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 6. Suporte (Link Direto WhatsApp) */}
      <section className="p-6 rounded-3xl bg-white dark:bg-[#1E2220] border border-stone-200 dark:border-stone-800 shadow-xs space-y-3">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-green-100 dark:bg-green-950 text-green-700 dark:text-green-300">
            <MessageCircle className="w-5 h-5 stroke-[2.5]" />
          </div>
          <h2 className="text-[19px] font-bold text-stone-900 dark:text-stone-100">
            Suporte Direto
          </h2>
        </div>

        <p className="text-[15px] text-stone-600 dark:text-stone-400 leading-relaxed">
          Dúvidas sobre as receitas, sugestões ou suporte com sua conta? Fale diretamente conosco pelo WhatsApp.
        </p>

        <a
          href="https://wa.me/5591985719332"
          target="_blank"
          rel="noopener noreferrer"
          className="w-full h-[52px] rounded-2xl bg-green-600 hover:bg-green-700 text-white font-bold text-[15px] flex items-center justify-center gap-2 shadow-xs transition-colors active:scale-98"
        >
          <MessageCircle className="w-5 h-5 stroke-[2.5]" />
          <span>Conversar no WhatsApp</span>
        </a>
      </section>

      {/* 7. Termos e Aviso Legal */}
      <section className="p-6 rounded-3xl bg-stone-100 dark:bg-stone-900 border border-stone-200 dark:border-stone-800 space-y-3">
        <div className="flex items-center gap-2.5 text-stone-900 dark:text-stone-100">
          <ShieldCheck className="w-6 h-6 text-emerald-700 dark:text-emerald-400 shrink-0" />
          <h2 className="text-[19px] font-bold">Termos e Aviso Legal</h2>
        </div>

        <p className="text-[14px] text-stone-700 dark:text-stone-300 leading-relaxed">
          As preparações e infusões deste aplicativo são receitas caseiras tradicionais da sabedoria popular. Elas <strong>não substituem consultas, diagnósticos ou tratamentos médicos</strong>.
        </p>

        <p className="text-[14px] text-stone-700 dark:text-stone-300 leading-relaxed">
          Em caso de gestação, lactação, uso contínuo de medicamentos ou sintomas graves, consulte sempre um médico ou profissional habilitado de saúde.
        </p>

        <button
          onClick={() => setIsTermsPrivacyOpen(true)}
          className="w-full min-h-[48px] rounded-2xl bg-white dark:bg-stone-800 hover:bg-stone-50 dark:hover:bg-stone-700 text-emerald-800 dark:text-emerald-300 font-bold text-[14px] flex items-center justify-center gap-2 border border-stone-200 dark:border-stone-700 transition-colors cursor-pointer"
        >
          <span>Ler Termos e Privacidade (LGPD & Reembolso)</span>
          <ChevronRight className="w-4 h-4 stroke-[2.5]" />
        </button>
      </section>

      {/* ==================================================================== */}
      {/* MODAIS DOS 5 MÓDULOS EXTRAS (FASE 5) */}
      {/* ==================================================================== */}
      <IngredientGuideModal
        isOpen={isIngredientGuideOpen}
        onClose={() => setIsIngredientGuideOpen(false)}
      />

      <MeasuresGuideModal
        isOpen={isMeasuresGuideOpen}
        onClose={() => setIsMeasuresGuideOpen(false)}
      />

      <TechniquesModal
        isOpen={isTechniquesOpen}
        onClose={() => setIsTechniquesOpen(false)}
      />

      <ShoppingListsModal
        isOpen={isShoppingListsOpen}
        onClose={() => setIsShoppingListsOpen(false)}
      />

      <Calendar30DaysModal
        isOpen={isCalendarOpen}
        onClose={() => setIsCalendarOpen(false)}
        onSelectRecipeNumber={onSelectRecipeNumber}
      />

      {/* Termos e Privacidade Modal (Fase 6) */}
      <TermsPrivacyModal
        isOpen={isTermsPrivacyOpen}
        onClose={() => setIsTermsPrivacyOpen(false)}
      />

      {/* Auth Modal */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        initialMode={authMode}
      />
    </div>
  );
};
