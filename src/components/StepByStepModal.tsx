import React, { useEffect, useRef, useState } from 'react';
import { escalarIngrediente } from '../utils/escalaReceita';
import { ChevronLeft, ChevronRight, X, CheckCircle, Sparkles } from 'lucide-react';

interface StepByStepModalProps {
  recipeTitle: string;
  steps: string[];
  ingredients?: string[];
  onClose: () => void;
}

type Escala = 'metade' | 'normal' | 'dobro';
const ROTULO_ESCALA: Record<Escala, string> = { metade: 'Metade', normal: 'Normal', dobro: 'Dobro' };
const FATOR_ESCALA: Record<Escala, number> = { metade: 0.5, normal: 1, dobro: 2 };

// Encontra o tempo escrito no passo, ex.: "por 10 minutos", "10 a 15 min". Usa o primeiro número.
export function minutosDoPasso(texto: string): number | null {
  const m = texto.match(/(\d+)(?:\s*(?:a|-|até)\s*\d+)?\s*(?:minutos?|min\b)/i);
  if (!m) return null;
  const n = parseInt(m[1], 10);
  return n > 0 && n <= 180 ? n : null;
}

const formatarTempo = (segundos: number) => {
  const m = Math.floor(segundos / 60);
  const s = segundos % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
};

export const StepByStepModal: React.FC<StepByStepModalProps> = ({
  recipeTitle,
  steps,
  ingredients,
  onClose,
}) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [escala, setEscala] = useState<Escala>('normal');

  const totalSteps = steps.length;
  const isFirst = currentStep === 0;
  const isLast = currentStep === totalSteps - 1;

  const handleNext = () => {
    if (!isLast) {
      setCurrentStep((prev) => prev + 1);
    }
  };

  const handlePrev = () => {
    if (!isFirst) {
      setCurrentStep((prev) => prev - 1);
    }
  };

  const cleanStepText = (rawStep: string) => {
    // Strip leading number like "1. " if already present, since we render step badge
    return rawStep.replace(/^\d+\.\s*/, '');
  };

  // ---- Ouvir o passo (voz do próprio navegador, sem custo) ----
  const suportaVoz = typeof window !== 'undefined' && 'speechSynthesis' in window;
  const [falando, setFalando] = useState(false);

  const escolherVozPt = (): SpeechSynthesisVoice | undefined => {
    const vozes = window.speechSynthesis.getVoices();
    return (
      vozes.find((v) => v.lang.toLowerCase() === 'pt-br') ||
      vozes.find((v) => v.lang.toLowerCase().startsWith('pt'))
    );
  };

  const ouvirPasso = () => {
    if (!suportaVoz) return;
    const synth = window.speechSynthesis;
    synth.cancel();
    if (falando) {
      setFalando(false);
      return;
    }
    const fala = new SpeechSynthesisUtterance(cleanStepText(steps[currentStep]));
    fala.lang = 'pt-BR';
    fala.rate = 0.9;
    const voz = escolherVozPt();
    if (voz) fala.voice = voz;
    fala.onend = () => setFalando(false);
    fala.onerror = () => setFalando(false);
    setFalando(true);
    synth.speak(fala);
  };

  // A leitura para ao trocar de passo e ao sair da receita.
  useEffect(() => {
    if (suportaVoz) window.speechSynthesis.cancel();
    setFalando(false);
  }, [currentStep]);

  useEffect(() => {
    return () => {
      if (suportaVoz) window.speechSynthesis.cancel();
    };
  }, []);

  // ---- Manter a tela acesa (Wake Lock, quando o aparelho permitir) ----
  const suportaTela = typeof navigator !== 'undefined' && 'wakeLock' in navigator;
  const [telaAcesa, setTelaAcesa] = useState(false);
  const telaDesejadaRef = useRef(false);
  const travaRef = useRef<any>(null);

  const ligarTela = async () => {
    try {
      const trava = await (navigator as any).wakeLock.request('screen');
      travaRef.current = trava;
      trava.addEventListener?.('release', () => setTelaAcesa(false));
      telaDesejadaRef.current = true;
      setTelaAcesa(true);
    } catch {
      telaDesejadaRef.current = false;
      setTelaAcesa(false);
    }
  };

  const desligarTela = () => {
    telaDesejadaRef.current = false;
    travaRef.current?.release?.().catch?.(() => undefined);
    travaRef.current = null;
    setTelaAcesa(false);
  };

  // Quando a pessoa volta ao app, a tela é pedida de novo, se ela tinha pedido.
  useEffect(() => {
    const aoVoltar = () => {
      if (document.visibilityState === 'visible' && telaDesejadaRef.current) ligarTela();
    };
    document.addEventListener('visibilitychange', aoVoltar);
    return () => {
      document.removeEventListener('visibilitychange', aoVoltar);
      desligarTela();
    };
  }, []);

  // Cronômetro do passo (sem serviço externo: usa o relógio e o som do próprio navegador)
  const minutos = minutosDoPasso(cleanStepText(steps[currentStep]));
  const [restante, setRestante] = useState<number | null>(null); // segundos
  const [pausado, setPausado] = useState(false);
  const [terminou, setTerminou] = useState(false);
  const audioRef = useRef<AudioContext | null>(null);

  // Ao trocar de passo, o cronômetro volta ao início.
  useEffect(() => {
    setRestante(null);
    setPausado(false);
    setTerminou(false);
  }, [currentStep]);

  // Conta um segundo por vez, sem repetir o aviso.
  useEffect(() => {
    if (restante === null || restante <= 0 || pausado) return;
    const id = window.setTimeout(() => {
      if (restante === 1) {
        setRestante(0);
        setTerminou(true);
        avisarFim();
      } else {
        setRestante(restante - 1);
      }
    }, 1000);
    return () => window.clearTimeout(id);
  }, [restante, pausado]);

  // Libera o áudio no clique de "Iniciar" (exigência dos navegadores).
  const iniciar = () => {
    try {
      if (!audioRef.current) {
        const Ctx = window.AudioContext || (window as any).webkitAudioContext;
        audioRef.current = new Ctx();
      }
    } catch {
      /* sem áudio: o cronômetro funciona só na tela */
    }
    setRestante((minutos ?? 0) * 60);
    setPausado(false);
    setTerminou(false);
  };

  const avisarFim = () => {
    try {
      navigator.vibrate?.([300, 150, 300]);
    } catch {
      /* vibração não disponível */
    }
    try {
      const ctx = audioRef.current;
      if (!ctx) return;
      const tom = ctx.createOscillator();
      const volume = ctx.createGain();
      tom.frequency.value = 880;
      volume.gain.value = 0.2;
      tom.connect(volume);
      volume.connect(ctx.destination);
      tom.start();
      tom.stop(ctx.currentTime + 0.6);
    } catch {
      /* som não disponível */
    }
  };

  useEffect(() => {
    return () => {
      audioRef.current?.close().catch(() => undefined);
    };
  }, []);

  return (
    <div className="fixed inset-0 z-50 bg-stone-950/90 backdrop-blur-md flex flex-col p-4 sm:p-6 text-white overflow-y-auto animate-in fade-in duration-200">
      {/* Top Header */}
      <div className="flex items-center justify-between pb-4 border-b border-stone-800">
        <div className="max-w-[80%]">
          <div className="text-[14px] font-semibold text-emerald-400 uppercase tracking-wider">
            Modo Passo a Passo
          </div>
          <h2 className="text-[18px] sm:text-[20px] font-bold text-stone-100 truncate">
            {recipeTitle}
          </h2>
        </div>

        <button
          onClick={onClose}
          className="p-3 rounded-full bg-stone-800 text-stone-300 hover:text-white hover:bg-stone-700 min-h-[52px] min-w-[52px] flex items-center justify-center transition-colors active:scale-95"
          aria-label="Sair do modo passo a passo"
        >
          <X className="w-6 h-6 stroke-[2.5]" />
        </button>
      </div>

      {/* Quantidade da receita: metade, normal ou dobro */}
      {ingredients && ingredients.length > 0 && (
        <div className="pt-4 max-w-xl mx-auto w-full space-y-2">
          <p className="text-[15px] font-semibold text-stone-300">Quantidade da receita</p>
          <div role="radiogroup" aria-label="Quantidade da receita" className="grid grid-cols-3 gap-2">
            {(['metade', 'normal', 'dobro'] as Escala[]).map((op) => (
              <button
                key={op}
                type="button"
                role="radio"
                aria-checked={escala === op}
                onClick={() => setEscala(op)}
                className={`min-h-[52px] rounded-2xl font-bold text-[16px] transition-colors ${
                  escala === op ? 'bg-emerald-600 text-white' : 'bg-stone-800 text-stone-200 hover:bg-stone-700'
                }`}
              >
                {ROTULO_ESCALA[op]}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Center Step Content */}
      <div className="flex flex-col justify-center max-w-xl mx-auto w-full py-6">
        {/* Step Indicator Badge */}
        <div className="flex items-center justify-between mb-6">
          <span className="inline-flex items-center px-4 py-2 rounded-2xl text-[16px] font-bold bg-emerald-900/80 text-emerald-300 border border-emerald-600/50">
            Passo {currentStep + 1} de {totalSteps}
          </span>

          <div className="flex gap-1.5">
            {steps.map((_, idx) => (
              <div
                key={idx}
                className={`h-2.5 rounded-full transition-all ${
                  idx === currentStep
                    ? 'w-8 bg-emerald-400'
                    : idx < currentStep
                    ? 'w-2.5 bg-emerald-700'
                    : 'w-2.5 bg-stone-800'
                }`}
              />
            ))}
          </div>
        </div>

        {/* Step Text Container */}
        <div className="p-6 sm:p-8 rounded-3xl bg-stone-900/90 border border-stone-800 shadow-2xl space-y-4 min-h-[220px] flex flex-col justify-center">
          <div className="text-[24px] sm:text-[28px] md:text-[32px] font-bold text-emerald-300 leading-snug">
            {currentStep + 1}. {cleanStepText(steps[currentStep])}
          </div>
        </div>

        {/* Ouvir o passo e manter a tela acesa */}
        {(suportaVoz || suportaTela) && (
          <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
            {suportaVoz && (
              <button
                type="button"
                onClick={ouvirPasso}
                aria-pressed={falando}
                className="min-h-[52px] rounded-2xl bg-stone-800 hover:bg-stone-700 text-white font-bold text-[17px]"
              >
                {falando ? 'Parar leitura' : 'Ouvir este passo'}
              </button>
            )}
            {suportaTela ? (
              <button
                type="button"
                onClick={() => (telaAcesa ? desligarTela() : ligarTela())}
                aria-pressed={telaAcesa}
                className={`min-h-[52px] rounded-2xl font-bold text-[17px] ${
                  telaAcesa ? 'bg-emerald-600 text-white' : 'bg-stone-800 hover:bg-stone-700 text-white'
                }`}
              >
                {telaAcesa ? 'Tela acesa: ligada' : 'Manter tela acesa'}
              </button>
            ) : (
              <p className="text-[14px] text-stone-400 self-center">Este aparelho não permite manter a tela acesa.</p>
            )}
          </div>
        )}

        {/* Cronômetro: só aparece nos passos que têm tempo escrito */}
        {minutos !== null && (
          <div className="mt-5 p-4 rounded-2xl bg-stone-900/90 border border-stone-800 space-y-3">
            {restante === null ? (
              <button
                type="button"
                onClick={iniciar}
                className="w-full min-h-[56px] rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[18px]"
              >
                Iniciar {minutos} min
              </button>
            ) : (
              <>
                <p
                  role="timer"
                  aria-live="polite"
                  className={`text-center font-extrabold text-[40px] tabular-nums ${
                    terminou ? 'text-amber-300' : 'text-emerald-300'
                  }`}
                >
                  {formatarTempo(restante)}
                </p>
                {terminou ? (
                  <p className="text-center text-[18px] font-bold text-amber-200">Tempo concluído!</p>
                ) : (
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setPausado((p) => !p)}
                      className="min-h-[52px] rounded-2xl bg-stone-800 hover:bg-stone-700 text-white font-bold text-[17px]"
                    >
                      {pausado ? 'Continuar' : 'Pausar'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setRestante(null)}
                      className="min-h-[52px] rounded-2xl bg-stone-800 hover:bg-stone-700 text-white font-bold text-[17px]"
                    >
                      Zerar
                    </button>
                  </div>
                )}
                {terminou && (
                  <button
                    type="button"
                    onClick={() => setRestante(null)}
                    className="w-full min-h-[52px] rounded-2xl bg-stone-800 hover:bg-stone-700 text-white font-bold text-[17px]"
                  >
                    Fechar cronômetro
                  </button>
                )}
              </>
            )}
          </div>
        )}

        {/* Ingredientes ajustados à quantidade escolhida */}
        {ingredients && ingredients.length > 0 && (
          <details className="mt-5 p-4 rounded-2xl bg-stone-900/90 border border-stone-800">
            <summary className="cursor-pointer text-[18px] font-bold text-emerald-300 min-h-[44px]">
              Ver ingredientes ({ROTULO_ESCALA[escala].toLowerCase()})
            </summary>
            <ul className="mt-3 space-y-2 text-[17px] text-stone-100 list-disc pl-5">
              {ingredients.map((item, idx) => {
                const r = escalarIngrediente(item, FATOR_ESCALA[escala]);
                return (
                  <li key={idx} className={r.ajustado ? '' : 'text-amber-200'}>
                    {r.texto}
                  </li>
                );
              })}
            </ul>
            {escala !== 'normal' && (
              <p className="mt-3 text-[14px] text-stone-400">Os passos mostram as quantidades originais.</p>
            )}
          </details>
        )}

        {/* Seu Neco Encouragement */}
        <div className="mt-6 flex items-center gap-3 p-4 rounded-2xl bg-emerald-950/60 border border-emerald-800/60">
          <div className="w-10 h-10 rounded-full bg-emerald-700 flex items-center justify-center text-white text-[18px] font-bold shrink-0">
            👴
          </div>
          <p className="text-[15px] sm:text-[16px] text-emerald-200">
            {isLast
              ? 'Prontinho! Sua preparação está concluída. Aproveite!'
              : 'Faça com calma e carinho. Quando terminar este passo, toque em "Próximo".'}
          </p>
        </div>
      </div>

      {/* Bottom Navigation Buttons */}
      <div className="sticky bottom-0 z-10 bg-stone-950 pt-4 pb-[max(env(safe-area-inset-bottom),1rem)] border-t border-stone-800 max-w-xl mx-auto w-full grid grid-cols-2 gap-4">
        <button
          onClick={handlePrev}
          disabled={isFirst}
          className="flex items-center justify-center gap-2 h-16 rounded-2xl bg-stone-800 hover:bg-stone-700 text-stone-100 font-bold text-[18px] sm:text-[20px] disabled:opacity-30 disabled:cursor-not-allowed transition-all active:scale-98 border border-stone-700"
          aria-label="Passo anterior"
        >
          <ChevronLeft className="w-6 h-6 stroke-[3]" />
          <span>Voltar</span>
        </button>

        {isLast ? (
          <button
            onClick={onClose}
            className="flex items-center justify-center gap-2 h-16 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[18px] sm:text-[20px] shadow-lg active:scale-98 transition-all"
            aria-label="Concluir receita"
          >
            <CheckCircle className="w-6 h-6 stroke-[2.5]" />
            <span>Concluir</span>
          </button>
        ) : (
          <button
            onClick={handleNext}
            className="flex items-center justify-center gap-2 h-16 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[18px] sm:text-[20px] shadow-lg active:scale-98 transition-all"
            aria-label="Próximo passo"
          >
            <span>Próximo</span>
            <ChevronRight className="w-6 h-6 stroke-[3]" />
          </button>
        )}
      </div>
    </div>
  );
};
