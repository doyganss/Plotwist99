import React, { useState } from 'react';
import { Users, Play, Check, HelpCircle } from 'lucide-react';
import { PLAYER_COLOR_PALETTE } from '../engine/gameLogic';

const DEFAULT_SLOTS = [
  { name: 'Pemain 1', color: PLAYER_COLOR_PALETTE[0].hex },
  { name: 'Pemain 2', color: PLAYER_COLOR_PALETTE[1].hex },
  { name: 'Pemain 3', color: PLAYER_COLOR_PALETTE[2].hex },
  { name: 'Pemain 4', color: PLAYER_COLOR_PALETTE[3].hex },
];

/**
 * Setup / Lobby Modal saat game pertama kali dibuka (atau saat memilih Atur Ulang Pemain).
 * Mendukung pemilihan 2–4 pemain, kustomisasi nama, dan pemilihan warna bidak unik.
 */
export default function SetupModal({
  isOpen,
  initialPlayers = null,
  onStartGame,
  onOpenGuide,
}) {
  const [playerCount, setPlayerCount] = useState(() => {
    if (initialPlayers && initialPlayers.length >= 2 && initialPlayers.length <= 4) {
      return initialPlayers.length;
    }
    return 2;
  });

  const [slots, setSlots] = useState(() =>
    DEFAULT_SLOTS.map((def, idx) => ({
      name: initialPlayers?.[idx]?.name || def.name,
      color: initialPlayers?.[idx]?.color || def.color,
    }))
  );

  if (!isOpen) return null;

  const activeSlots = slots.slice(0, playerCount);

  const handleCountChange = (newCount) => {
    // Pastikan tidak ada warna duplikat ketika slot pemain bertambah
    setSlots((prev) => {
      const next = [...prev];
      const usedColors = new Set();
      for (let i = 0; i < newCount; i += 1) {
        if (usedColors.has(next[i].color)) {
          const available = PLAYER_COLOR_PALETTE.find((c) => !usedColors.has(c.hex));
          if (available) {
            next[i] = { ...next[i], color: available.hex };
          }
        }
        usedColors.add(next[i].color);
      }
      return next;
    });
    setPlayerCount(newCount);
  };

  const handleNameChange = (index, value) => {
    setSlots((prev) => {
      const next = [...prev];
      next[index] = { ...next[index], name: value };
      return next;
    });
  };

  const handleColorSelect = (index, targetHex) => {
    setSlots((prev) => {
      const next = [...prev];
      // Jika warna sedang dipakai pemain aktif lain, tukar warna dengan mulus
      const otherIndex = next.findIndex(
        (slot, idx) => idx < playerCount && idx !== index && slot.color === targetHex
      );
      if (otherIndex !== -1) {
        next[otherIndex] = { ...next[otherIndex], color: next[index].color };
      }
      next[index] = { ...next[index], color: targetHex };
      return next;
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const configuredPlayers = activeSlots.map((slot, idx) => ({
      name: slot.name.trim() || `Pemain ${idx + 1}`,
      color: slot.color,
    }));
    onStartGame(configuredPlayers);
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#1B1363]/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="w-full max-w-md bg-white text-slate-900 rounded-3xl shadow-[0_24px_60px_rgba(12,7,58,0.55)] overflow-hidden border-4 border-white/80 my-auto">
        {/* Header Lobby */}
        <div className="bg-[#4B3BFF] px-5 py-4 text-white flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-white/80">
              Lobby Permainan
            </p>
            <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight leading-tight">
              PLOTWIST 99
            </h2>
          </div>

          {onOpenGuide && (
            <button
              type="button"
              onClick={onOpenGuide}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/15 hover:bg-white/25 border border-white/25 text-xs font-bold text-white transition active:scale-95"
            >
              <HelpCircle className="w-3.5 h-3.5" />
              <span>Panduan</span>
            </button>
          )}
        </div>

        <form onSubmit={handleSubmit} className="p-4 sm:p-5 space-y-4">
          {/* Pemilih Jumlah Pemain (2 - 4 Pemain) */}
          <div className="space-y-1.5">
            <label className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-slate-500">
              <Users className="w-3.5 h-3.5 text-[#4B3BFF]" />
              <span>Jumlah Pemain</span>
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[2, 3, 4].map((count) => {
                const active = playerCount === count;
                return (
                  <button
                    key={count}
                    type="button"
                    onClick={() => handleCountChange(count)}
                    className={`py-2 rounded-xl text-xs sm:text-sm font-extrabold border-2 transition-all active:scale-95 ${
                      active
                        ? 'bg-[#4B3BFF] text-white border-[#4B3BFF] shadow-md shadow-[#4B3BFF]/25'
                        : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
                    }`}
                  >
                    {count} Pemain
                  </button>
                );
              })}
            </div>
          </div>

          {/* Daftar Input Nama & Warna Bidak */}
          <div className="space-y-2.5 max-h-[48dvh] overflow-y-auto pr-0.5">
            {activeSlots.map((slot, idx) => (
              <div
                key={`setup-player-${idx}`}
                className="p-3 rounded-2xl bg-slate-50 border border-slate-200/90 space-y-2"
              >
                <div className="flex items-center gap-2.5">
                  {/* Preview Bidak */}
                  <div
                    className="w-8 h-8 rounded-full border-2 border-white shadow-md flex items-center justify-center text-white text-xs font-extrabold shrink-0"
                    style={{ backgroundColor: slot.color }}
                  >
                    P{idx + 1}
                  </div>

                  {/* Input Nama Pemain */}
                  <input
                    type="text"
                    maxLength={16}
                    value={slot.name}
                    onChange={(e) => handleNameChange(idx, e.target.value)}
                    placeholder={`Pemain ${idx + 1}`}
                    aria-label={`Nama Pemain ${idx + 1}`}
                    className="w-full px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-sm font-bold text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#4B3BFF] focus:ring-2 focus:ring-[#4B3BFF]/20"
                  />
                </div>

                {/* Pilihan Warna Bidak */}
                <div className="flex items-center justify-between gap-1 pt-0.5">
                  <span className="text-[11px] font-semibold text-slate-500">
                    Warna Bidak:
                  </span>
                  <div className="flex items-center gap-1.5 flex-wrap justify-end">
                    {PLAYER_COLOR_PALETTE.map((swatch) => {
                      const isSelected = slot.color === swatch.hex;
                      const ownerIndex = activeSlots.findIndex(
                        (s, sIdx) => sIdx !== idx && s.color === swatch.hex
                      );
                      const isTakenByOther = ownerIndex !== -1;

                      return (
                        <button
                          key={swatch.id}
                          type="button"
                          onClick={() => handleColorSelect(idx, swatch.hex)}
                          title={
                            isTakenByOther
                              ? `${swatch.label} (Tukar dengan P${ownerIndex + 1})`
                              : swatch.label
                          }
                          aria-label={`Pilih warna ${swatch.label} untuk Pemain ${idx + 1}`}
                          style={{ backgroundColor: swatch.hex }}
                          className={`relative w-6 h-6 rounded-full flex items-center justify-center transition-transform ${
                            isSelected
                              ? 'scale-110 ring-2 ring-offset-2 ring-[#4B3BFF]'
                              : isTakenByOther
                                ? 'opacity-40 hover:opacity-80 scale-95'
                                : 'hover:scale-110'
                          }`}
                        >
                          {isSelected && (
                            <Check className="w-3.5 h-3.5 text-white stroke-[3]" />
                          )}
                          {!isSelected && isTakenByOther && (
                            <span className="text-[8px] font-extrabold text-white drop-shadow">
                              P{ownerIndex + 1}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Info Aturan Awal */}
          <p className="text-[11px] text-slate-500 text-center bg-amber-50 border border-amber-200/80 text-amber-900 rounded-xl px-3 py-1.5 font-medium">
            Semua bidak mulai di <strong>START</strong> dan wajib mendapat <strong>dadu 6</strong> untuk keluar!
          </p>

          {/* Tombol Mulai Permainan */}
          <button
            type="submit"
            className="w-full py-3 rounded-2xl bg-[#00B87C] hover:bg-[#00a36d] active:scale-[0.99] text-white font-extrabold text-sm sm:text-base shadow-lg shadow-[#00B87C]/30 flex items-center justify-center gap-2 transition-all"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>Mulai Permainan</span>
          </button>
        </form>
      </div>
    </div>
  );
}
