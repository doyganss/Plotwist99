import React, { useState } from 'react';
import { Trophy, Crown, RefreshCw, Users, Sparkles, CheckSquare, Square, Shuffle } from 'lucide-react';
import {
  buildFinalStandings,
  formatPositionLabel,
  FINAL_PENALTIES_POOL,
} from '../engine/gameLogic';

const CONFETTI_PIECES = [
  { left: '6%', delay: '0s', duration: '2.8s', color: '#FFC436' },
  { left: '16%', delay: '0.4s', duration: '3.2s', color: '#00B87C' },
  { left: '26%', delay: '0.2s', duration: '2.6s', color: '#F04438' },
  { left: '38%', delay: '0.7s', duration: '3.1s', color: '#06B6D4' },
  { left: '50%', delay: '0.1s', duration: '2.9s', color: '#EC4899' },
  { left: '62%', delay: '0.5s', duration: '3.3s', color: '#FFC436' },
  { left: '74%', delay: '0.3s', duration: '2.7s', color: '#00B87C' },
  { left: '84%', delay: '0.6s', duration: '3.0s', color: '#F28C38' },
  { left: '93%', delay: '0.15s', duration: '2.8s', color: '#A855F7' },
];

/**
 * Layar Kemenangan & Hukuman Akhir (Victory & Penalty Screen — Fase 5).
 * Menampilkan Pemenang yang mencapai FINISH (100), urutan klasemen pemain lain,
 * daftar hukuman akhir (ramah usia 7+) bagi pemain yang belum finish, serta tombol Main Lagi.
 */
export default function VictoryModal({
  isOpen,
  players = [],
  winnerId = null,
  penaltiesByPlayer = {},
  onRerollPenalties,
  onPlayAgainSamePlayers,
  onPlayAgainNewSetup,
}) {
  const [completedPenaltyIds, setCompletedPenaltyIds] = useState({});

  if (!isOpen || !winnerId) return null;

  const standings = buildFinalStandings(players, winnerId);
  const winner = standings[0];
  const nonWinners = standings.filter((p) => !p.isWinner);

  const togglePenaltyCompleted = (playerId) => {
    setCompletedPenaltyIds((prev) => ({
      ...prev,
      [playerId]: !prev[playerId],
    }));
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="victory-modal-title"
      className="fixed inset-0 z-[65] bg-[#130C4E]/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 overflow-y-auto"
    >
      {/* Partikel Konfeti Meriah */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
        {CONFETTI_PIECES.map((piece, idx) => (
          <span
            key={idx}
            style={{
              left: piece.left,
              backgroundColor: piece.color,
              animationDelay: piece.delay,
              animationDuration: piece.duration,
            }}
            className="animate-confetti-fall absolute -top-4 w-2.5 h-4 rounded-sm opacity-90"
          />
        ))}
      </div>

      <div className="relative w-full max-w-md bg-white text-slate-900 rounded-3xl shadow-[0_28px_70px_rgba(0,0,0,0.6)] border-4 border-[#FFC436] overflow-hidden my-auto">
        {/* Banner Pemenang */}
        <div className="bg-gradient-to-br from-[#4B3BFF] via-[#5E4BFF] to-[#3424C9] px-5 pt-5 pb-4 text-white text-center relative overflow-hidden">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFC436] text-slate-950 text-[11px] font-extrabold uppercase tracking-wider shadow-md mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Permainan Selesai!</span>
          </div>

          <div className="flex flex-col items-center">
            <div className="relative mb-2">
              <div
                className="w-16 h-16 rounded-full border-4 border-[#FFC436] shadow-xl flex items-center justify-center text-white text-xl font-extrabold"
                style={{ backgroundColor: winner?.color || '#06B6D4' }}
              >
                {winner?.shortLabel}
              </div>
              <span className="absolute -top-3 -right-2 w-8 h-8 rounded-full bg-[#FFC436] text-slate-950 border-2 border-white flex items-center justify-center shadow-md">
                <Crown className="w-4 h-4 fill-current" />
              </span>
            </div>

            <h2
              id="victory-modal-title"
              className="text-xl sm:text-2xl font-extrabold tracking-tight leading-tight"
            >
              {winner?.name} Menang!
            </h2>
            <p className="text-xs text-white/85 font-medium mt-0.5">
              Berhasil mencapai kotak <strong>FINISH</strong> pertama di PLOTWIST 99!
            </p>
          </div>
        </div>

        {/* Isi Klasemen & Daftar Hukuman Akhir */}
        <div className="p-4 sm:p-5 space-y-4 max-h-[54dvh] overflow-y-auto">
          {/* Urutan Posisi Seluruh Pemain */}
          <div className="space-y-1.5">
            <div className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-slate-500">
              <Trophy className="w-3.5 h-3.5 text-[#F59E0B]" />
              <span>Klasemen Akhir Posisi</span>
            </div>

            <div className="space-y-1.5">
              {standings.map((player) => (
                <div
                  key={player.id}
                  className={`flex items-center justify-between px-3 py-2 rounded-xl border text-xs font-bold ${
                    player.isWinner
                      ? 'bg-amber-50 border-amber-300 text-slate-900'
                      : 'bg-slate-50 border-slate-200 text-slate-700'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-extrabold shrink-0 ${
                        player.isWinner
                          ? 'bg-[#FFC436] text-slate-950'
                          : 'bg-slate-200 text-slate-700'
                      }`}
                    >
                      #{player.rank}
                    </span>
                    <span
                      className="w-3.5 h-3.5 rounded-full border border-white shadow-sm shrink-0"
                      style={{ backgroundColor: player.color }}
                    />
                    <span className="truncate">{player.name}</span>
                  </div>

                  <span
                    className={`px-2 py-0.5 rounded-md text-[10px] font-extrabold shrink-0 ${
                      player.isWinner
                        ? 'bg-[#00B87C] text-white'
                        : 'bg-slate-200/80 text-slate-700'
                    }`}
                  >
                    {player.isWinner ? 'FINISH (Juara)' : formatPositionLabel(player.position)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Daftar Hukuman Akhir Pemain yang Belum Mencapai FINISH */}
          {nonWinners.length > 0 && (
            <div className="space-y-2 pt-1">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-extrabold uppercase tracking-wider text-[#F04438]">
                  Hukuman Akhir (Wajib Dilakukan!)
                </span>

                {onRerollPenalties && (
                  <button
                    type="button"
                    onClick={() => {
                      setCompletedPenaltyIds({});
                      onRerollPenalties();
                    }}
                    className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-[#F04438] border border-rose-200 text-[10px] font-extrabold transition active:scale-95 cursor-pointer"
                  >
                    <Shuffle className="w-3 h-3" />
                    <span>Acak Hukuman</span>
                  </button>
                )}
              </div>

              <div className="space-y-2">
                {nonWinners.map((loser, idx) => {
                  const penaltyText =
                    penaltiesByPlayer[loser.id] ||
                    FINAL_PENALTIES_POOL[idx % FINAL_PENALTIES_POOL.length];
                  const isDone = Boolean(completedPenaltyIds[loser.id]);

                  return (
                    <div
                      key={`penalty-${loser.id}`}
                      onClick={() => togglePenaltyCompleted(loser.id)}
                      className={`p-3 rounded-2xl border-2 transition cursor-pointer select-none ${
                        isDone
                          ? 'bg-emerald-50/80 border-emerald-300'
                          : 'bg-rose-50/60 border-rose-200 hover:border-rose-300'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <div className="flex items-center gap-1.5">
                          <span
                            className="w-4 h-4 rounded-full border border-white shadow-sm shrink-0"
                            style={{ backgroundColor: loser.color }}
                          />
                          <span className="text-xs font-extrabold text-slate-900">
                            {loser.name}
                          </span>
                          <span className="text-[10px] font-semibold text-slate-500">
                            ({formatPositionLabel(loser.position)})
                          </span>
                        </div>

                        <span
                          className={`inline-flex items-center gap-1 text-[10px] font-extrabold ${
                            isDone ? 'text-[#009966]' : 'text-slate-500'
                          }`}
                        >
                          {isDone ? (
                            <>
                              <CheckSquare className="w-3.5 h-3.5 text-[#00B87C]" />
                              <span>Selesai</span>
                            </>
                          ) : (
                            <>
                              <Square className="w-3.5 h-3.5" />
                              <span>Tandai</span>
                            </>
                          )}
                        </span>
                      </div>

                      <p
                        className={`text-xs leading-relaxed font-semibold ${
                          isDone ? 'line-through text-slate-500' : 'text-slate-700'
                        }`}
                      >
                        {penaltyText}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Tombol Aksi Bawah: Main Lagi & Ubah Pemain */}
        <div className="px-4 sm:px-5 pb-4 sm:pb-5 pt-2.5 border-t border-slate-100 space-y-2 bg-slate-50/60">
          <button
            type="button"
            onClick={onPlayAgainSamePlayers}
            className="w-full py-3 px-4 rounded-2xl bg-[#00B87C] hover:bg-[#009e6a] active:scale-[0.99] text-white text-sm font-extrabold shadow-lg shadow-[#00B87C]/25 flex items-center justify-center gap-2 transition cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Main Lagi</span>
          </button>

          <button
            type="button"
            onClick={onPlayAgainNewSetup}
            className="w-full py-2.5 px-4 rounded-xl bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 text-xs font-extrabold flex items-center justify-center gap-1.5 transition cursor-pointer"
          >
            <Users className="w-3.5 h-3.5 text-[#4B3BFF]" />
            <span>Atur Pemain Baru di Lobby</span>
          </button>
        </div>
      </div>
    </div>
  );
}
