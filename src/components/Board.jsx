import React from 'react';
import PlayerToken from './PlayerToken';
import { getPositionCoordinates } from '../engine/gameLogic';

const TOAST_STYLES = {
  warning: 'bg-[#FFC436] text-slate-950 border-white',
  success: 'bg-[#00B87C] text-white border-white',
  truth: 'bg-[#00B87C] text-white border-white',
  dare: 'bg-[#FFC436] text-slate-950 border-white',
  joker: 'bg-[#F04438] text-white border-yellow-200',
  ladder: 'bg-[#00B87C] text-white border-yellow-200',
  rope: 'bg-[#F04438] text-white border-white',
  checkpoint: 'bg-[#F28C38] text-white border-white',
  kick: 'bg-[#E11D48] text-white border-yellow-200',
  info: 'bg-slate-950/90 text-white border-white/30',
};

/**
 * Container Papan Permainan Responsif dengan rasio terkunci (aspect-square / 1:1)
 * sesuai dimensi asli public/assets/board-plotwist99.png.
 */
export default function Board({
  boardMap,
  players = [],
  activePlayerId = null,
  movingPlayerId = null,
  glidingPlayerIds = [],
  motionMode = 'hop',
  hopTick = 0,
  shakingPlayerIds = [],
  retreatingPlayerIds = [],
  activeToasts = [],
}) {
  // Kelompokkan pemain berdasarkan posisi petak untuk menghitung offset bidak bertumpuk
  const playersByPosition = players.reduce((acc, player) => {
    const key = player.position;
    if (!acc[key]) acc[key] = [];
    acc[key].push(player);
    return acc;
  }, {});

  return (
    <div
      className="relative w-full aspect-square select-none overflow-hidden bg-[#1C5DB2]"
      style={{ aspectRatio: '1 / 1' }}
    >
      {/* Gambar Papan Utama */}
      <img
        src="/assets/board-plotwist99.png"
        alt="Papan Permainan PLOTWIST 99"
        className="w-full h-full object-contain block pointer-events-none select-none"
        draggable={false}
      />

      {/* Stack Notifikasi Event Mengambang */}
      {activeToasts.length > 0 && (
        <div
          role="status"
          aria-live="polite"
          className="absolute top-2 left-1/2 -translate-x-1/2 z-40 w-[94%] flex flex-col items-center gap-1 pointer-events-none"
        >
          {activeToasts.map((toast) => (
            <div
              key={toast.id}
              className={`animate-toast-enter px-3 py-1 rounded-full border-2 text-[10px] sm:text-xs font-extrabold text-center shadow-[0_6px_16px_rgba(0,0,0,0.38)] backdrop-blur-sm max-w-full truncate ${
                TOAST_STYLES[toast.type] || TOAST_STYLES.info
              }`}
            >
              {toast.text}
            </div>
          ))}
        </div>
      )}

      {/* Layer Bidak Pemain (berbasis koordinat persentase left: x%, top: y%) */}
      {Object.values(playersByPosition).map((group) =>
        group.map((player, indexInGroup) => {
          const coords = getPositionCoordinates(player.position, boardMap);
          const isExtraGliding = glidingPlayerIds.includes(player.id);
          const isPlayerMoving = movingPlayerId === player.id || isExtraGliding;
          const effectiveMotionMode = isExtraGliding
            ? 'glide'
            : movingPlayerId === player.id
              ? motionMode
              : 'hop';
          const isPlayerShaking = shakingPlayerIds.includes(player.id);
          const isPlayerRetreating = retreatingPlayerIds.includes(player.id);

          return (
            <PlayerToken
              key={player.id}
              player={player}
              x={coords.x}
              y={coords.y}
              stackIndex={indexInGroup}
              stackTotal={group.length}
              isActiveTurn={activePlayerId === player.id}
              isMoving={isPlayerMoving}
              motionMode={effectiveMotionMode}
              hopTick={movingPlayerId === player.id ? hopTick : 0}
              isShaking={isPlayerShaking}
              isRetreating={isPlayerRetreating}
            />
          );
        })
      )}
    </div>
  );
}
