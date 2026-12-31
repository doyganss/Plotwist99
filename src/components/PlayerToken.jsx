import React from 'react';
import { Lock } from 'lucide-react';
import { getTokenStackTransform, formatPositionLabel } from '../engine/gameLogic';

/**
 * Komponen bidak pemain di atas papan (left: x%, top: y%) dengan:
 * - Lompatan per petak (~250ms, motionMode = 'hop')
 * - Meluncur halus saat Naik Tangga / Terpeleset Tali (~600ms, motionMode = 'glide')
 * - Efek getar saat ditendang (~450ms, isShaking = true) & mundur (~550ms, isRetreating = true)
 * - Ikon gembok mini saat berstatus lockedAtCheckpoint
 */
export default function PlayerToken({
  player,
  x,
  y,
  stackIndex = 0,
  stackTotal = 1,
  isActiveTurn = false,
  isMoving = false,
  motionMode = 'hop',
  hopTick = 0,
  isShaking = false,
  isRetreating = false,
}) {
  const { translateX, translateY, scale } = getTokenStackTransform(stackIndex, stackTotal);

  let transitionDurationClass = 'duration-[220ms] ease-out';
  if (isMoving && motionMode === 'glide') {
    transitionDurationClass = 'duration-[600ms] ease-in-out';
  } else if (isRetreating) {
    transitionDurationClass = 'duration-[550ms] ease-in-out';
  }

  const effectiveScale = isMoving && motionMode === 'glide' ? scale * 1.18 : scale;

  const lockInfo = player.lockedAtCheckpoint
    ? ' [Terkunci di Check Point — Wajib Dadu 6]'
    : player.lastCheckpoint
      ? ` [CP: ${player.lastCheckpoint}]`
      : '';

  return (
    <div
      className={`absolute w-[4.6%] min-w-[16px] max-w-[28px] aspect-square transition-[left,top,transform] ${transitionDurationClass} select-none pointer-events-auto ${
        isMoving || isShaking || isRetreating
          ? 'z-30'
          : isActiveTurn
            ? 'z-20'
            : 'z-10'
      }`}
      style={{
        left: `${x}%`,
        top: `${y}%`,
        transform: `translate(${translateX}, ${translateY}) scale(${effectiveScale})`,
      }}
      title={`${player.name} — ${formatPositionLabel(player.position)}${lockInfo}`}
      aria-label={`Bidak ${player.name} di ${formatPositionLabel(player.position)}${lockInfo}`}
    >
      {/* Wrapper animasi lompatan per langkah ATAU efek getar saat ditendang */}
      <div
        key={
          isShaking
            ? 'shaking'
            : isMoving && motionMode === 'hop'
              ? `hop-${hopTick}`
              : 'idle'
        }
        className={`w-full h-full ${
          isShaking
            ? 'animate-token-shake'
            : isMoving && motionMode === 'hop'
              ? 'animate-token-hop'
              : ''
        }`}
      >
        <div
          className={`relative w-full h-full rounded-full border-2 border-white flex items-center justify-center shadow-[0_3px_6px_rgba(0,0,0,0.52)] ${
            isShaking
              ? 'ring-2 ring-[#F04438]'
              : isActiveTurn
                ? 'ring-2 ring-yellow-300/90'
                : ''
          }`}
          style={{ backgroundColor: player.color }}
        >
          {/* Kilau (highlight) bagian atas bidak */}
          <span
            className="absolute top-[12%] left-[18%] w-[34%] h-[22%] rounded-full bg-white/45 pointer-events-none"
            aria-hidden="true"
          />

          <span className="relative text-[8px] sm:text-[10px] font-extrabold leading-none text-white drop-shadow-[0_1px_1px_rgba(0,0,0,0.7)]">
            {player.shortLabel}
          </span>

          {/* Indikator Gembok saat terkunci di Check Point */}
          {player.lockedAtCheckpoint && (
            <span
              className="absolute -bottom-1 -right-1 w-3.5 h-3.5 rounded-full bg-[#F28C38] border border-white flex items-center justify-center shadow"
              title="Terkunci di Check Point (Wajib Dadu 6)"
            >
              <Lock className="w-2 h-2 text-white stroke-[3]" />
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
