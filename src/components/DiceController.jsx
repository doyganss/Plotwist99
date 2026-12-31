import React, { useState } from 'react';
import { Lock, Flag, Shield, ScrollText, ChevronDown, ChevronUp, Sparkles, Radar, Layers, RotateCw, Ban } from 'lucide-react';
import { formatPositionLabel } from '../engine/gameLogic';

const DICE_PIP_MAP = {
  1: [4],
  2: [2, 6],
  3: [2, 4, 6],
  4: [0, 2, 6, 8],
  5: [0, 2, 4, 6, 8],
  6: [0, 2, 3, 5, 6, 8],
};

function DiceFace({ value = 1, isRolling = false }) {
  const activePips = DICE_PIP_MAP[value] || DICE_PIP_MAP[1];
  const isSix = value === 6 && !isRolling;

  return (
    <div
      className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-white p-1.5 grid grid-cols-3 grid-rows-3 place-items-center shadow-[0_3px_0_#CBD5E1,0_4px_10px_rgba(0,0,0,0.28)] shrink-0 transition-transform ${
        isRolling ? 'animate-dice-shake' : isSix ? 'ring-2 ring-[#FFC436]' : ''
      }`}
      aria-hidden="true"
    >
      {Array.from({ length: 9 }).map((_, idx) => {
        const hasPip = activePips.includes(idx);
        return (
          <span
            key={idx}
            className={`w-1.5 h-1.5 sm:w-[7px] sm:h-[7px] rounded-full transition-colors ${
              hasPip
                ? isSix
                  ? 'bg-[#00B87C]'
                  : 'bg-[#1E1B4B]'
                : 'bg-transparent'
            }`}
          />
        );
      })}
    </div>
  );
}

/**
 * Player HUD Bar ringkas + Dadu Interaktif + Status Kartu/Shield + Log Event Terkini.
 */
export default function DiceController({
  players = [],
  currentTurnIndex = 0,
  diceValue = 1,
  isRolling = false,
  isMoving = false,
  isCardPhase = false,
  disabled = false,
  eventLogs = [],
  bonusArmed = false,
  onToggleBonus,
  onRollDice,
}) {
  const [showLogHistory, setShowLogHistory] = useState(false);

  const activePlayer = players[currentTurnIndex] || players[0];
  if (!activePlayer) return null;

  const isAtStart = !activePlayer.hasExitedStart || activePlayer.position === 0;
  const isLockedAtCp = Boolean(activePlayer.lockedAtCheckpoint);

  let statusBadge = {
    text: 'Siap Jalan',
    icon: null,
    className: 'bg-[#00B87C]/25 text-[#6EE7B7] border border-[#00B87C]/50',
  };

  if (isRolling) {
    statusBadge = {
      text: 'Mengocok...',
      icon: null,
      className: 'bg-white/20 text-white border border-white/30',
    };
  } else if (isCardPhase) {
    statusBadge = {
      text: 'Tantangan Kartu',
      icon: Sparkles,
      className: 'bg-fuchsia-500 text-white border border-fuchsia-200',
    };
  } else if (isMoving) {
    statusBadge = {
      text: 'Bergerak...',
      icon: null,
      className: 'bg-[#00B87C] text-white border border-white/30',
    };
  } else if (isAtStart) {
    statusBadge = {
      text: 'Wajib Dadu 6',
      icon: null,
      className: 'bg-[#FFC436] text-slate-950 border border-amber-200',
    };
  } else if (isLockedAtCp) {
    statusBadge = {
      text: 'Terkunci CP • Wajib 6',
      icon: Lock,
      className: 'bg-[#F28C38] text-white border border-orange-200',
    };
  }

  const StatusIcon = statusBadge.icon;
  const latestLog = eventLogs[0] || null;

  return (
    <section
      aria-label="Status Giliran Pemain dan Kontrol Dadu"
      className="relative w-full rounded-2xl bg-[#2B1FA8]/85 backdrop-blur-md border border-white/20 px-2.5 sm:px-3 py-2 mb-[2.2%] shadow-[0_8px_20px_rgba(18,10,84,0.28)]"
    >
      <div className="flex items-center justify-between gap-2">
        {/* Info Pemain Aktif */}
        <div className="flex items-center gap-2.5 min-w-0">
          <div
            className="relative w-8 h-8 sm:w-9 sm:h-9 rounded-full border-2 border-white shadow-md flex items-center justify-center text-white text-xs font-extrabold shrink-0"
            style={{ backgroundColor: activePlayer.color }}
          >
            {activePlayer.shortLabel}
            {isLockedAtCp && (
              <span className="absolute -bottom-1 -right-1 w-3.5 h-3.5 rounded-full bg-[#F28C38] border border-white flex items-center justify-center">
                <Lock className="w-2 h-2 text-white stroke-[3]" />
              </span>
            )}
          </div>

          <div className="min-w-0 flex flex-col">
            <div className="flex items-center gap-1.5 min-w-0">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-white/70 shrink-0">
                Giliran:
              </span>
              <span className="text-xs sm:text-sm font-extrabold text-white truncate">
                {activePlayer.name}
              </span>
              <div className="hidden sm:flex items-center gap-1 ml-1 shrink-0">
                {players.map((p, idx) => (
                  <span
                    key={p.id}
                    title={`${p.name} (${formatPositionLabel(p.position)}${p.lastCheckpoint ? `, CP ${p.lastCheckpoint}` : ''}${p.lockedAtCheckpoint ? ' - Terkunci' : ''})`}
                    style={{ backgroundColor: p.color }}
                    className={`rounded-full border border-white transition-all ${
                      idx === currentTurnIndex
                        ? 'w-2.5 h-2.5 ring-2 ring-white/60'
                        : 'w-1.5 h-1.5 opacity-55'
                    }`}
                  />
                ))}
              </div>
            </div>

            {/* Baris Posisi Petak, Check Point, Tameng, & Badge Status */}
            <div className="flex items-center gap-1 mt-0.5 flex-wrap">
              <span className="px-1.5 py-0.5 rounded-md bg-white/15 text-white text-[10px] font-bold leading-none">
                {formatPositionLabel(activePlayer.position)}
              </span>

              {activePlayer.lastCheckpoint && (
                <span
                  title={`Check Point terakhir tersimpan di Petak ${activePlayer.lastCheckpoint}`}
                  className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-[#F28C38]/25 border border-[#F28C38]/70 text-[#FFE0C2] text-[10px] font-bold leading-none"
                >
                  <Flag className="w-2.5 h-2.5" />
                  <span>CP {activePlayer.lastCheckpoint}</span>
                </span>
              )}

              {activePlayer.kickShield && (
                <span
                  title="Perisai Tendangan: kebal 1x tendangan sampai giliranmu berikutnya"
                  className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-cyan-400/25 border border-cyan-300/70 text-cyan-100 text-[10px] font-bold leading-none"
                >
                  <Shield className="w-2.5 h-2.5" />
                  <span>Perisai</span>
                </span>
              )}

              {activePlayer.radarBaseCp !== null &&
                activePlayer.radarBaseCp !== undefined &&
                (activePlayer.lastCheckpoint || 0) <= activePlayer.radarBaseCp && (
                  <span
                    title="Radar Aman: tidak bisa ditendang sampai melewati Check Point berikutnya"
                    className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-cyan-400/25 border border-cyan-300/70 text-cyan-100 text-[10px] font-bold leading-none"
                  >
                    <Radar className="w-2.5 h-2.5" />
                    <span>Radar</span>
                  </span>
                )}

              {activePlayer.secondChances > 0 && (
                <span
                  title="Kesempatan Kedua: otomatis dipakai saat tertahan aturan angka 6"
                  className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-emerald-400/25 border border-emerald-300/70 text-emerald-100 text-[10px] font-bold leading-none"
                >
                  <RotateCw className="w-2.5 h-2.5" />
                  <span>x{activePlayer.secondChances}</span>
                </span>
              )}

              {activePlayer.skipNextTurn && (
                <span
                  title="Giliran berikutnya dilewati"
                  className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-rose-500/30 border border-rose-300/70 text-rose-100 text-[10px] font-bold leading-none"
                >
                  <Ban className="w-2.5 h-2.5" />
                  <span>Hangus</span>
                </span>
              )}

              {activePlayer.bonusCards > 0 && (
                <button
                  type="button"
                  onClick={onToggleBonus}
                  disabled={disabled}
                  title="Kartu Ganda: klik untuk memakai +3 petak pada lemparan berikutnya"
                  className={`inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md border text-[10px] font-extrabold leading-none transition cursor-pointer disabled:cursor-not-allowed disabled:opacity-60 ${
                    bonusArmed
                      ? 'bg-[#FFC436] text-slate-950 border-amber-200'
                      : 'bg-white/15 text-white border-white/40 hover:bg-white/25'
                  }`}
                >
                  <Layers className="w-2.5 h-2.5" />
                  <span>{bonusArmed ? '+3 Aktif' : `Ganda x${activePlayer.bonusCards}`}</span>
                </button>
              )}

              <span
                className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[10px] font-extrabold leading-none ${statusBadge.className}`}
              >
                {StatusIcon && <StatusIcon className="w-2.5 h-2.5 stroke-[2.8]" />}
                <span>{statusBadge.text}</span>
              </span>
            </div>
          </div>
        </div>

        {/* Tombol Kocok Dadu Interaktif (Terkunci selama animasi & selama modal kartu terbuka) */}
        <button
          type="button"
          onClick={onRollDice}
          disabled={disabled}
          aria-label={`Kocok Dadu untuk ${activePlayer.name}. Nilai dadu saat ini ${diceValue}`}
          className="flex items-center gap-2 pl-2.5 pr-1.5 py-1 rounded-xl bg-white/15 hover:bg-white/25 active:scale-95 disabled:opacity-55 disabled:pointer-events-none disabled:cursor-not-allowed border border-white/25 transition-all shrink-0 cursor-pointer"
        >
          <div className="flex flex-col items-end leading-tight">
            <span className="text-[11px] sm:text-xs font-extrabold uppercase tracking-wide text-white">
              {isRolling
                ? 'Kocok...'
                : isCardPhase
                  ? 'Kartu...'
                  : isMoving
                    ? 'Jalan...'
                    : 'Kocok'}
            </span>
            <span className="text-[9px] font-semibold text-white/75">
              Dadu: {diceValue}
            </span>
          </div>

          <DiceFace value={diceValue} isRolling={isRolling} />
        </button>
      </div>

      {/* Baris Ringkas Log Kejadian Terakhir + Tombol Buka Riwayat */}
      <div className="mt-1.5 pt-1.5 border-t border-white/15 flex items-center justify-between gap-2 text-[10px] sm:text-[11px]">
        <div className="flex items-center gap-1.5 min-w-0 text-white/90">
          <ScrollText className="w-3 h-3 text-yellow-300 shrink-0" />
          <span className="truncate font-medium">
            {latestLog ? latestLog.text : 'Belum ada aktivitas — silakan kocok dadu!'}
          </span>
        </div>

        {eventLogs.length > 0 && (
          <button
            type="button"
            onClick={() => setShowLogHistory((prev) => !prev)}
            className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-white/10 hover:bg-white/20 text-[10px] font-bold text-white/90 shrink-0 transition"
          >
            <span>Log ({eventLogs.length})</span>
            {showLogHistory ? (
              <ChevronUp className="w-3 h-3" />
            ) : (
              <ChevronDown className="w-3 h-3" />
            )}
          </button>
        )}
      </div>

      {/* Popover Mengambang Riwayat Log Event */}
      {showLogHistory && eventLogs.length > 0 && (
        <div className="absolute left-0 right-0 top-full mt-1.5 z-50 rounded-2xl bg-slate-950/95 backdrop-blur-md border border-white/20 p-2.5 shadow-2xl space-y-1 max-h-44 overflow-y-auto">
          <div className="text-[10px] font-bold uppercase tracking-wider text-cyan-300 pb-1 border-b border-white/10">
            Riwayat Kejadian Permainan
          </div>
          {eventLogs.map((entry) => (
            <div
              key={entry.id}
              className="text-[11px] text-slate-200 flex items-start gap-1.5 py-0.5 border-b border-white/5 last:border-b-0"
            >
              <span className="text-[9px] font-mono text-slate-400 shrink-0 mt-0.5">
                {entry.time}
              </span>
              <span className="leading-snug">{entry.text}</span>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
