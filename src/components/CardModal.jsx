import React, { useEffect, useState } from 'react';
import { CheckCircle2, Zap, ThumbsUp, ThumbsDown } from 'lucide-react';

const DECK_THEME = {
  truth: { label: 'Truth', image: '/assets/cards/card-truth.jpg', badge: 'TRUTH • JUJUR', accent: '#00B87C', btn: 'bg-[#00B87C] hover:bg-[#009e6a]' },
  joker: { label: 'Joker', image: '/assets/cards/card-joker.jpg', badge: 'JOKER • PLOT TWIST', accent: '#F04438', btn: 'bg-[#F04438] hover:bg-[#d9372b]' },
  dare: { label: 'Dare', image: '/assets/cards/card-dare.jpg', badge: 'DARE • KUIS', accent: '#F59E0B', btn: 'bg-[#F59E0B] hover:bg-[#d97706]' },
};

/**
 * Modal kartu dengan animasi 3D flip. Sisi belakang & latar sisi depan memakai gambar kartu asli.
 * - Truth: pertanyaan.
 * - Dare: kuis pilihan ganda (benar maju, salah mundur).
 * - Joker: efek keuntungan / kerugian.
 */
export default function CardModal({ card, activePlayer, onComplete }) {
  const [isFlipped, setIsFlipped] = useState(false);
  const [isReady, setIsReady] = useState(false);
  const [selectedKey, setSelectedKey] = useState(null);

  useEffect(() => {
    setIsFlipped(false);
    setIsReady(false);
    setSelectedKey(null);
    if (!card) return undefined;

    const flipTimer = window.setTimeout(() => setIsFlipped(true), 110);
    const readyTimer = window.setTimeout(() => setIsReady(true), 680);
    return () => {
      window.clearTimeout(flipTimer);
      window.clearTimeout(readyTimer);
    };
  }, [card]);

  if (!card || !activePlayer) return null;

  const theme = DECK_THEME[card.category] || DECK_THEME.truth;
  const isDare = card.category === 'dare';
  const isJoker = card.category === 'joker';
  const answered = selectedKey !== null;
  const isCorrect = isDare && answered && selectedKey === card.correct;
  const canConfirm = isReady && (!isDare || answered);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Kartu ${theme.label}`}
      className="fixed inset-0 z-[55] bg-[#130C4E]/80 backdrop-blur-sm flex items-center justify-center p-3"
    >
      <div
        className="perspective-1200"
        style={{ width: 'min(88vw, calc((100dvh - 24px) * 5 / 7), 390px)', aspectRatio: '5 / 7' }}
      >
        <div
          className={`relative w-full h-full preserve-3d transition-transform duration-[650ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
            isFlipped ? 'rotate-y-180' : ''
          }`}
        >
          {/* Sisi belakang: gambar kartu */}
          <div className="absolute inset-0 backface-hidden overflow-hidden rounded-2xl border-4 border-white shadow-[0_24px_60px_rgba(0,0,0,0.5)]">
            <img src={theme.image} alt={theme.label} draggable={false} className="w-full h-full object-cover" />
          </div>

          {/* Sisi depan: gambar kartu sebagai latar + panel isi */}
          <div className="absolute inset-0 backface-hidden rotate-y-180 overflow-hidden rounded-2xl border-4 border-white shadow-[0_24px_60px_rgba(0,0,0,0.5)]">
            <img src={theme.image} alt="" aria-hidden="true" draggable={false} className="absolute inset-0 w-full h-full object-cover" />

            <div className="absolute inset-[5%] rounded-xl bg-[#FFFBEF]/95 text-slate-900 flex flex-col overflow-hidden shadow-lg">
              {/* Header */}
              <div style={{ backgroundColor: theme.accent }} className="px-3 py-2 text-white flex items-center justify-between gap-2 shrink-0">
                <span className="text-[10px] sm:text-[11px] font-extrabold uppercase tracking-wider">{theme.badge}</span>
                <span className="flex items-center gap-1 bg-slate-950/25 px-2 py-0.5 rounded-full min-w-0">
                  <span className="w-3 h-3 rounded-full border border-white shrink-0" style={{ backgroundColor: activePlayer.color }} />
                  <span className="text-[10px] font-bold truncate max-w-[84px]">{activePlayer.name}</span>
                </span>
              </div>

              {/* Isi */}
              <div className="flex-1 min-h-0 overflow-y-auto px-3 py-3 flex flex-col gap-2">
                {isJoker && (
                  <span
                    className={`self-center px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wide ${
                      card.kind === 'benefit' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'
                    }`}
                  >
                    {card.kind === 'benefit' ? 'Keuntungan' : 'Kerugian'}
                  </span>
                )}

                <h3 className="text-center text-sm sm:text-base font-extrabold" style={{ color: theme.accent }}>
                  {card.title}
                </h3>

                <p className="text-center text-[13px] sm:text-sm font-bold text-slate-800 leading-snug">
                  {isDare || card.category === 'truth' ? card.text : `“${card.text}”`}
                </p>

                {isJoker && card.effectLabel && (
                  <div
                    className={`mx-auto inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl border text-[11px] font-extrabold ${
                      card.kind === 'benefit'
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                        : 'bg-rose-50 border-rose-200 text-rose-700'
                    }`}
                  >
                    <Zap className="w-3 h-3 fill-current shrink-0" />
                    <span>{card.effectLabel}</span>
                  </div>
                )}

                {isDare && (
                  <div className="flex flex-col gap-1.5 mt-1">
                    {card.options.map((opt) => {
                      const isChosen = selectedKey === opt.key;
                      const isAnswer = opt.key === card.correct;
                      let style = 'bg-white border-slate-200 hover:border-amber-400 text-slate-800';
                      if (answered && isAnswer) style = 'bg-emerald-100 border-emerald-500 text-emerald-800';
                      else if (answered && isChosen) style = 'bg-rose-100 border-rose-500 text-rose-800';
                      else if (answered) style = 'bg-slate-50 border-slate-200 text-slate-400';

                      return (
                        <button
                          key={opt.key}
                          type="button"
                          disabled={!isReady || answered}
                          onClick={() => setSelectedKey(opt.key)}
                          className={`w-full flex items-start gap-2 text-left px-2.5 py-1.5 rounded-lg border-2 text-[12px] sm:text-[13px] font-semibold leading-snug transition cursor-pointer disabled:cursor-default ${style}`}
                        >
                          <span className="font-extrabold shrink-0">{opt.key}.</span>
                          <span>{opt.text}</span>
                        </button>
                      );
                    })}

                    {answered && (
                      <div
                        className={`mt-0.5 flex items-center justify-center gap-1.5 px-2 py-1.5 rounded-lg text-[12px] font-extrabold ${
                          isCorrect ? 'bg-emerald-500 text-white' : 'bg-rose-500 text-white'
                        }`}
                      >
                        {isCorrect ? <ThumbsUp className="w-3.5 h-3.5" /> : <ThumbsDown className="w-3.5 h-3.5" />}
                        <span>
                          {isCorrect
                            ? `Benar! Maju ${card.reward} petak`
                            : `Salah! Mundur ${card.penalty || 3} petak`}
                        </span>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Tombol */}
              <div className="px-3 pb-3 pt-2 border-t border-slate-200/80 shrink-0">
                <button
                  type="button"
                  disabled={!canConfirm}
                  onClick={() => onComplete?.(card, { selectedKey })}
                  className={`w-full py-2.5 rounded-xl ${theme.btn} disabled:opacity-45 text-white text-[13px] font-extrabold shadow-md flex items-center justify-center gap-1.5 transition active:scale-[0.99] cursor-pointer disabled:cursor-not-allowed`}
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{isDare && !answered ? 'Pilih jawaban dulu' : 'Selesai / Lanjut Giliran'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
