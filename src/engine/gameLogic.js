/**
 * Pure Game Engine Functions — PLOTWIST 99
 * Mengatur: pemain, dadu, gerak langkah demi langkah, Check Point, Tangga/Tali, Tendangan (termasuk
 * Perisai/Radar), kartu Truth/Dare (kuis)/Joker (25 efek), kemenangan, hukuman, dan auto-save.
 */

export const STEP_DURATION_MS = 250;
export const SLIDE_DURATION_MS = 600;
export const SHAKE_DURATION_MS = 450;
export const RETREAT_DURATION_MS = 550;

export const STORAGE_KEY = 'plotwist99_gamestate_v1';
export const CARD_CATEGORIES = ['truth', 'joker', 'dare'];

export const PLAYER_COLOR_PALETTE = [
  { id: 'cyan', label: 'Cyan', hex: '#06B6D4' },
  { id: 'pink', label: 'Magenta', hex: '#EC4899' },
  { id: 'lime', label: 'Emerald', hex: '#10B981' },
  { id: 'amber', label: 'Amber', hex: '#F59E0B' },
  { id: 'sky', label: 'Biru', hex: '#3B82F6' },
  { id: 'coral', label: 'Koral', hex: '#FB7185' },
  { id: 'violet', label: 'Ungu', hex: '#A855F7' },
  { id: 'navy', label: 'Hitam', hex: '#1E293B' },
];

export const FINAL_PENALTIES_POOL = [
  'Menyanyikan lagu "Selamat Ulang Tahun" tetapi liriknya diganti menjadi "Selamat Menang Juara" untuk sang pemenang!',
  'Melakukan tarian perayaan paling kocak selama 15 detik sebagai pengiring kemenangan Sang Juara!',
  'Memberikan pidato pujian paling dramatis minimal 3 kalimat untuk memuji kehebatan Sang Juara!',
  'Berjalan mengelilingi tempat duduk dengan gaya pinguin sambil berseru "Hidup Juara PLOTWIST 99!"',
  'Menjadi patung pengawal kerajaan di samping Sang Juara dengan pose paling keren selama 15 hitungan!',
  'Menirukan 3 suara hewan berbeda secara berurutan sebagai musik fanfare kemenangan Sang Juara!',
  'Membawakan wawancara berita TV dadakan: wawancarai Sang Juara tentang rahasia kemenangannya hari ini!',
  'Berbicara menggunakan suara robot ceria selama 30 detik ke depan setiap kali menjawab pertanyaan!',
  'Melakukan peragaan busana (catwalk) super percaya diri sejauh 5 langkah bolak-balik sambil melambaikan tangan!',
  'Membuat pantun 2 baris dadakan yang berisi nama Sang Juara di akhir kalimatnya!',
  'Menyanyikan lagu anak-anak favorit menggunakan huruf vokal "I" saja selama satu bait!',
  'Memberikan tepuk tangan meriah berdiri (standing ovation) ala penonton konser sambil bersorak untuk Sang Juara!',
];

const getFinishPos = (boardMap) => boardMap?.meta?.finishPosition ?? 100;
const getCheckpoints = (boardMap) => boardMap?.meta?.checkpoints ?? [32, 58];

/* ------------------------------------------------------------------ */
/* Pemain & dasar                                                      */
/* ------------------------------------------------------------------ */

export function createInitialPlayers(configs = []) {
  return configs.map((cfg, index) => {
    const cleanName = (cfg.name || '').trim() || `Pemain ${index + 1}`;
    return {
      id: `player-${index + 1}`,
      name: cleanName,
      shortLabel: `P${index + 1}`,
      color: cfg.color || PLAYER_COLOR_PALETTE[index % PLAYER_COLOR_PALETTE.length].hex,
      position: 0,
      hasExitedStart: false,
      lastCheckpoint: null,
      lockedAtCheckpoint: false,
      // Efek kartu Joker
      kickShield: false, // Perisai Tendangan (kebal 1x sampai giliran sendiri berikutnya)
      radarBaseCp: null, // Radar Aman (kebal sampai melewati Check Point berikutnya)
      bonusCards: 0, // Kartu Ganda (+3 petak, disimpan)
      secondChances: 0, // Kesempatan Kedua (bebas dari aturan angka 6, disimpan)
      skipNextTurn: false, // Giliran Hangus
    };
  });
}

export function rollDiceValue() {
  return Math.floor(Math.random() * 6) + 1;
}

export function getNextTurnIndex(currentTurnIndex, totalPlayers) {
  if (!totalPlayers || totalPlayers <= 0) return 0;
  return (currentTurnIndex + 1) % totalPlayers;
}

/**
 * Menentukan giliran berikutnya (opsional dipaksa ke pemain tertentu) sambil
 * melewati pemain yang terkena "Giliran Hangus".
 */
export function computeNextTurn(players, currentIndex, overrideIndex = null) {
  const total = players.length;
  let next =
    overrideIndex !== null && overrideIndex !== undefined
      ? overrideIndex
      : getNextTurnIndex(currentIndex, total);
  const skippedIds = [];
  let guard = 0;
  while (guard < total && next !== currentIndex && players[next]?.skipNextTurn) {
    skippedIds.push(players[next].id);
    next = getNextTurnIndex(next, total);
    guard += 1;
  }
  return { nextIndex: next, skippedIds };
}

export function isWinningPosition(position, boardMap) {
  return position >= getFinishPos(boardMap);
}

export function buildFinalStandings(players = [], winnerId = null) {
  return [...players]
    .sort((a, b) => {
      if (a.id === winnerId) return -1;
      if (b.id === winnerId) return 1;
      if (b.position !== a.position) return b.position - a.position;
      return (b.lastCheckpoint || 0) - (a.lastCheckpoint || 0);
    })
    .map((player, idx) => ({ ...player, rank: idx + 1, isWinner: player.id === winnerId }));
}

export function assignFinalPenalties(players = [], winnerId = null) {
  const losers = players.filter((p) => p.id !== winnerId);
  const shuffled = [...FINAL_PENALTIES_POOL];
  for (let i = shuffled.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  const penaltyMap = {};
  losers.forEach((player, idx) => {
    penaltyMap[player.id] = shuffled[idx % shuffled.length];
  });
  return penaltyMap;
}

/* ------------------------------------------------------------------ */
/* localStorage                                                        */
/* ------------------------------------------------------------------ */

export function saveGameStateToStorage(gameState) {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return false;
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ version: 1, savedAt: Date.now(), ...gameState })
    );
    return true;
  } catch {
    return false;
  }
}

export function loadGameStateFromStorage() {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null;
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (
      !parsed ||
      parsed.version !== 1 ||
      !Array.isArray(parsed.players) ||
      parsed.players.length < 2 ||
      parsed.players.length > 4
    ) {
      return null;
    }
    const validPlayers = parsed.players.every(
      (p) =>
        typeof p.id === 'string' &&
        typeof p.name === 'string' &&
        typeof p.position === 'number' &&
        p.position >= 0 &&
        p.position <= 100
    );
    return validPlayers ? parsed : null;
  } catch {
    return null;
  }
}

export function clearGameStateFromStorage() {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // abaikan
  }
}

/* ------------------------------------------------------------------ */
/* Kartu                                                               */
/* ------------------------------------------------------------------ */

export function getCardCategoryAtPosition(position, boardMap) {
  if (!boardMap || position <= 0 || position >= getFinishPos(boardMap)) return null;
  const tile = boardMap.tiles?.find((t) => t.id === position);
  if (!tile) return null;
  return CARD_CATEGORIES.includes(tile.type) ? tile.type : null;
}

export function drawCardFromDeck(category, cardsBank, usedIds = []) {
  const deck = cardsBank?.[category] || [];
  if (deck.length === 0) return { card: null, nextUsedIds: usedIds };

  let available = deck.filter((c) => !usedIds.includes(c.id));
  let baseUsed = usedIds;
  if (available.length === 0) {
    available = deck;
    baseUsed = [];
  }
  const chosen = available[Math.floor(Math.random() * available.length)];
  return { card: chosen, nextUsedIds: [...baseUsed, chosen.id] };
}

/* ------------------------------------------------------------------ */
/* Papan: tangga/tali, tendangan                                       */
/* ------------------------------------------------------------------ */

export function findBoardShortcut(tileId, boardMap) {
  if (!boardMap) return null;
  const ladder = boardMap.ladders?.find((item) => item.from === tileId);
  if (ladder) return { type: 'ladder', from: ladder.from, to: ladder.to };
  const rope = boardMap.ropes?.find((item) => item.from === tileId);
  if (rope) return { type: 'rope', from: rope.from, to: rope.to };
  return null;
}

/**
 * Kekebalan tendangan: 'SHIELD' (Perisai Tendangan), 'RADAR' (Radar Aman), atau null.
 */
export function getKickImmunity(player) {
  if (player.kickShield) return 'SHIELD';
  if (
    player.radarBaseCp !== null &&
    player.radarBaseCp !== undefined &&
    (player.lastCheckpoint || 0) <= player.radarBaseCp
  ) {
    return 'RADAR';
  }
  return null;
}

export function evaluateKicksAtPosition(activePlayer, allPlayers, finalPosition, boardMap, excludeIds = []) {
  const startPos = boardMap?.meta?.startPosition ?? 0;
  const finishPos = getFinishPos(boardMap);
  const checkpoints = getCheckpoints(boardMap);

  if (finalPosition <= startPos || finalPosition >= finishPos) return [];

  const victims = allPlayers.filter(
    (other) =>
      other.id !== activePlayer.id &&
      !excludeIds.includes(other.id) &&
      other.position === finalPosition
  );

  return victims.map((victim) => {
    const base = {
      victimId: victim.id,
      victimName: victim.name,
      fromPosition: victim.position,
    };

    const immunity = getKickImmunity(victim);
    if (immunity) {
      return {
        ...base,
        toPosition: victim.position,
        outcome: immunity === 'SHIELD' ? 'BLOCKED_BY_SHIELD' : 'BLOCKED_BY_RADAR',
        nextHasExitedStart: victim.hasExitedStart,
        nextLockedAtCheckpoint: victim.lockedAtCheckpoint,
        nextLastCheckpoint: victim.lastCheckpoint,
        nextKickShield: false,
        toastText:
          immunity === 'SHIELD'
            ? `Perisai Tendangan! ${victim.name} kebal dari tendangan ${activePlayer.name}!`
            : `Radar Aman! ${victim.name} tidak bisa ditendang ${activePlayer.name}!`,
      };
    }

    if (checkpoints.includes(victim.position)) {
      return {
        ...base,
        toPosition: victim.position,
        outcome: 'LOCKED_IN_PLACE_AT_CP',
        nextHasExitedStart: true,
        nextLockedAtCheckpoint: true,
        nextLastCheckpoint: victim.lastCheckpoint || victim.position,
        nextKickShield: false,
        toastText: `Tendangan di Check Point! ${victim.name} terkunci di Petak ${victim.position} (Wajib Dadu 6)!`,
      };
    }

    if (!victim.lastCheckpoint) {
      return {
        ...base,
        toPosition: startPos,
        outcome: 'KICKED_TO_START',
        nextHasExitedStart: false,
        nextLockedAtCheckpoint: false,
        nextLastCheckpoint: null,
        nextKickShield: false,
        toastText: `${victim.name} ditendang ${activePlayer.name} kembali ke START!`,
      };
    }

    return {
      ...base,
      toPosition: victim.lastCheckpoint,
      outcome: 'KICKED_TO_CHECKPOINT',
      nextHasExitedStart: true,
      nextLockedAtCheckpoint: true,
      nextLastCheckpoint: victim.lastCheckpoint,
      nextKickShield: false,
      toastText: `${victim.name} ditendang mundur ke Check Point ${victim.lastCheckpoint} (Wajib Dadu 6)!`,
    };
  });
}

/* ------------------------------------------------------------------ */
/* Perencanaan gerak (langkah demi langkah)                            */
/* ------------------------------------------------------------------ */

function buildStepSequencePlan(activePlayer, allPlayers, walkSteps, boardMap) {
  const checkpoints = getCheckpoints(boardMap);
  const isForwardWalk = walkSteps.length > 0 && walkSteps[0] > activePlayer.position;
  let checkpointEvent = null;
  let nextLastCheckpoint = activePlayer.lastCheckpoint;

  if (isForwardWalk) {
    walkSteps.forEach((stepTile, idx) => {
      if (checkpoints.includes(stepTile)) {
        nextLastCheckpoint = Math.max(nextLastCheckpoint || 0, stepTile);
        checkpointEvent = {
          tileId: stepTile,
          stepIndex: idx,
          nextLastCheckpoint,
          toastText: `Check Point Tersimpan! (${activePlayer.name} mencapai CP ${stepTile})`,
        };
      }
    });
  }

  const walkEndPosition =
    walkSteps.length > 0 ? walkSteps[walkSteps.length - 1] : activePlayer.position;
  const shortcut = findBoardShortcut(walkEndPosition, boardMap);
  let slideEvent = null;
  let finalPosition = walkEndPosition;

  if (shortcut) {
    finalPosition = shortcut.to;
    slideEvent = {
      type: shortcut.type,
      from: shortcut.from,
      to: shortcut.to,
      toastText:
        shortcut.type === 'ladder'
          ? `Naik Tangga! (${activePlayer.name}: Petak ${shortcut.from} → ${shortcut.to})`
          : `Terpeleset Tali! (${activePlayer.name}: Petak ${shortcut.from} → ${shortcut.to})`,
    };
    if (checkpoints.includes(finalPosition)) {
      nextLastCheckpoint = Math.max(nextLastCheckpoint || 0, finalPosition);
    }
  }

  const reachedFinish = isWinningPosition(finalPosition, boardMap);
  const kicks = reachedFinish
    ? []
    : evaluateKicksAtPosition(activePlayer, allPlayers, finalPosition, boardMap);
  const triggeredCardCategory = reachedFinish
    ? null
    : getCardCategoryAtPosition(finalPosition, boardMap);

  return {
    checkpointEvent,
    nextLastCheckpoint,
    slideEvent,
    finalPosition,
    reachedFinish,
    kicks,
    triggeredCardCategory,
  };
}

/**
 * Rencana jalan kaki satu per satu petak (maju / mundur) untuk efek kartu.
 */
export function buildWalkPlan(activePlayer, allPlayers, direction, count, boardMap, toastText = null) {
  const finishPos = getFinishPos(boardMap);
  const walkSteps = [];

  if (direction === 'forward') {
    const target = Math.min(finishPos, activePlayer.position + count);
    for (let t = activePlayer.position + 1; t <= target; t += 1) walkSteps.push(t);
  } else {
    const target = Math.max(1, activePlayer.position - count);
    for (let t = activePlayer.position - 1; t >= target; t -= 1) walkSteps.push(t);
  }

  if (walkSteps.length === 0) {
    return {
      actionType: 'NOOP',
      reachedFinish: false,
      toast: {
        type: 'info',
        text:
          direction === 'backward'
            ? `${activePlayer.name} sudah di Petak 1 — tidak bisa mundur lagi.`
            : `${activePlayer.name} tetap di posisinya.`,
      },
    };
  }

  const seq = buildStepSequencePlan(activePlayer, allPlayers, walkSteps, boardMap);
  const verb = direction === 'forward' ? 'maju' : 'mundur';
  return {
    actionType: 'STEP_MOVE',
    walkSteps,
    checkpointEvent: seq.checkpointEvent,
    nextLastCheckpoint: seq.nextLastCheckpoint,
    slideEvent: seq.slideEvent,
    finalPosition: seq.finalPosition,
    reachedFinish: seq.reachedFinish,
    kicks: seq.kicks,
    toast: {
      type: direction === 'forward' ? 'success' : 'joker',
      text: toastText || `${activePlayer.name} ${verb} ${walkSteps.length} petak!`,
    },
  };
}

/**
 * Evaluasi lemparan dadu normal.
 * options.bonusSteps: tambahan petak dari Kartu Ganda (hanya untuk jalan normal).
 */
export function resolveTurnMove(activePlayer, allPlayers, diceValue, boardMap, options = {}) {
  const bonusSteps = options.bonusSteps || 0;
  const startPos = boardMap?.meta?.startPosition ?? 0;
  const finishPos = getFinishPos(boardMap);

  const blocked = (reason, finalPosition, text, type = 'warning') => ({
    canMove: false,
    blockedReason: reason,
    exitedStart: false,
    unlockedFromCheckpoint: false,
    bonusApplied: false,
    walkSteps: [],
    checkpointEvent: null,
    nextLastCheckpoint: activePlayer.lastCheckpoint,
    slideEvent: null,
    finalPosition,
    reachedFinish: reason === 'ALREADY_FINISHED',
    kicks: [],
    triggeredCardCategory: null,
    initialToast: { type, text },
  });

  if (activePlayer.position >= finishPos) {
    return blocked('ALREADY_FINISHED', finishPos, `${activePlayer.name} sudah berada di FINISH!`, 'info');
  }

  if (!activePlayer.hasExitedStart || activePlayer.position <= startPos) {
    if (diceValue !== 6) {
      return blocked(
        'NEED_SIX_AT_START',
        startPos,
        `${activePlayer.name} dapat dadu ${diceValue} — Wajib dadu 6 untuk keluar dari START!`
      );
    }
    const seq = buildStepSequencePlan(activePlayer, allPlayers, [1], boardMap);
    return {
      canMove: true,
      blockedReason: null,
      exitedStart: true,
      unlockedFromCheckpoint: false,
      bonusApplied: false,
      walkSteps: [1],
      ...seq,
      initialToast: {
        type: 'success',
        text: `${activePlayer.name} dapat dadu 6! Keluar dari START ke Petak 1!`,
      },
    };
  }

  if (activePlayer.lockedAtCheckpoint && diceValue !== 6) {
    return blocked(
      'NEED_SIX_AT_CHECKPOINT',
      activePlayer.position,
      `${activePlayer.name} dapat dadu ${diceValue} — Terkunci di Check Point ${activePlayer.position}, wajib dadu 6!`
    );
  }

  const unlockedFromCheckpoint = Boolean(activePlayer.lockedAtCheckpoint && diceValue === 6);
  const walkEndPosition = Math.min(finishPos, activePlayer.position + diceValue + bonusSteps);
  const walkSteps = [];
  for (let tile = activePlayer.position + 1; tile <= walkEndPosition; tile += 1) walkSteps.push(tile);

  const seq = buildStepSequencePlan(activePlayer, allPlayers, walkSteps, boardMap);
  const label = walkEndPosition >= finishPos ? 'FINISH!' : `Petak ${walkEndPosition}`;
  const bonusText = bonusSteps ? ` (+${bonusSteps} Kartu Ganda)` : '';
  const initialText = unlockedFromCheckpoint
    ? `${activePlayer.name} dapat dadu 6! Kunci Check Point terbuka, maju ke ${label}${bonusText}`
    : `${activePlayer.name} maju ${walkSteps.length} langkah ke ${label}${bonusText}`;

  return {
    canMove: walkSteps.length > 0,
    blockedReason: null,
    exitedStart: false,
    unlockedFromCheckpoint,
    bonusApplied: bonusSteps > 0 && walkSteps.length > 0,
    walkSteps,
    ...seq,
    initialToast: {
      type: seq.reachedFinish || unlockedFromCheckpoint ? 'success' : 'info',
      text: initialText,
    },
  };
}

/* ------------------------------------------------------------------ */
/* Relokasi langsung (glide) untuk efek Joker                           */
/* ------------------------------------------------------------------ */

function relocateOp(player, targetPos, allPlayers, boardMap, opts = {}) {
  const { forward = false, followShortcut = true, withKicks = false, excludeIds = [] } = opts;
  const finishPos = getFinishPos(boardMap);
  const checkpoints = getCheckpoints(boardMap);
  const target = Math.max(0, Math.min(finishPos, targetPos));

  let nextLastCheckpoint = player.lastCheckpoint;
  if (forward) {
    checkpoints
      .filter((c) => c > player.position && c <= target)
      .forEach((c) => {
        nextLastCheckpoint = Math.max(nextLastCheckpoint || 0, c);
      });
  }

  let finalPosition = target;
  let slideEvent = null;
  if (followShortcut && target > 0 && target < finishPos) {
    const sc = findBoardShortcut(target, boardMap);
    if (sc) {
      finalPosition = sc.to;
      slideEvent = {
        type: sc.type,
        from: sc.from,
        to: sc.to,
        toastText:
          sc.type === 'ladder'
            ? `Naik Tangga! (${player.name}: Petak ${sc.from} → ${sc.to})`
            : `Terpeleset Tali! (${player.name}: Petak ${sc.from} → ${sc.to})`,
      };
      if (checkpoints.includes(finalPosition)) {
        nextLastCheckpoint = Math.max(nextLastCheckpoint || 0, finalPosition);
      }
    }
  }

  const reachedFinish = finalPosition >= finishPos;
  const kicks =
    withKicks && !reachedFinish
      ? evaluateKicksAtPosition(player, allPlayers, finalPosition, boardMap, excludeIds)
      : [];

  return {
    playerId: player.id,
    playerName: player.name,
    fromPosition: player.position,
    viaPosition: target,
    toPosition: finalPosition,
    slideEvent,
    nextLastCheckpoint,
    nextHasExitedStart: finalPosition > 0,
    nextLockedAtCheckpoint: false,
    reachedFinish,
    kicks,
  };
}

function swapOps(a, b, boardMap) {
  const cpFor = (prev, pos) => {
    let cp = prev;
    getCheckpoints(boardMap).forEach((c) => {
      if (pos >= c) cp = Math.max(cp || 0, c);
    });
    return cp;
  };
  const make = (p, newPos) => ({
    playerId: p.id,
    playerName: p.name,
    fromPosition: p.position,
    viaPosition: newPos,
    toPosition: newPos,
    slideEvent: null,
    nextLastCheckpoint: cpFor(p.lastCheckpoint, newPos),
    nextHasExitedStart: true,
    nextLockedAtCheckpoint: false,
    reachedFinish: false,
    kicks: [],
  });
  return [make(a, b.position), make(b, a.position)];
}

function buildRelocatePlan(ops, toast) {
  const moving = ops.filter((o) => o.toPosition !== o.fromPosition || o.viaPosition !== o.fromPosition);
  if (moving.length === 0) {
    return { actionType: 'NOOP', reachedFinish: false, toast: { type: 'info', text: 'Tidak ada bidak yang berpindah.' } };
  }
  const winner = moving.find((o) => o.reachedFinish);
  return {
    actionType: 'RELOCATE',
    ops: moving,
    kicks: moving.flatMap((o) => o.kicks),
    reachedFinish: Boolean(winner),
    winnerId: winner ? winner.playerId : null,
    toast,
  };
}

const patchPlan = (patches, toast) => ({ actionType: 'PATCH', patches, reachedFinish: false, toast });
const noopPlan = (text) => ({ actionType: 'NOOP', reachedFinish: false, toast: { type: 'info', text } });

/* ------------------------------------------------------------------ */
/* 25 efek Kartu Joker                                                 */
/* ------------------------------------------------------------------ */

const onBoard = (p, boardMap) =>
  p.hasExitedStart && p.position > 0 && p.position < getFinishPos(boardMap);

/**
 * @param {object} ctx - { lastDice }
 */
export function resolveJokerEffect(card, activePlayer, allPlayers, boardMap, ctx = {}) {
  const finishPos = getFinishPos(boardMap);
  const effect = card?.effect || { type: 'NONE' };
  const me = activePlayer;
  const others = allPlayers.filter((p) => p.id !== me.id);

  const ahead = others
    .filter((p) => onBoard(p, boardMap) && p.position > me.position)
    .sort((a, b) => a.position - b.position);
  const behind = others
    .filter((p) => onBoard(p, boardMap) && p.position < me.position)
    .sort((a, b) => b.position - a.position);

  const walk = (dir, count, text) => buildWalkPlan(me, allPlayers, dir, count, boardMap, text);

  switch (effect.type) {
    case 'MOVE_FORWARD':
      return walk('forward', effect.value || 2, `Efek Joker! ${me.name} maju ${effect.value} petak!`);

    case 'MOVE_BACKWARD':
      return walk('backward', effect.value || 2, `Efek Joker! ${me.name} mundur ${effect.value} petak!`);

    case 'MOVE_BACKWARD_LAST_DICE': {
      const count = ctx.lastDice || 2;
      return walk('backward', count, `Salah Hitung! ${me.name} mundur ${count} petak (sesuai dadu terakhir)!`);
    }

    case 'BACKWARD_GIVE_TURN': {
      const base = walk('backward', effect.value || 2, `Pajak Langkah! ${me.name} mundur ${effect.value} petak!`);
      return {
        ...base,
        followUp: {
          type: 'CHOOSE_NEXT_TURN',
          candidates: others.map((p) => ({ id: p.id, name: p.name, color: p.color, position: p.position })),
        },
      };
    }

    case 'ACTIVATE_CHECKPOINT': {
      if (!me.lastCheckpoint) {
        const nextCp = getCheckpoints(boardMap)
          .filter((c) => c > me.position)
          .sort((a, b) => a - b)[0];
        if (nextCp !== undefined) {
          const op = relocateOp(me, nextCp, allPlayers, boardMap, {
            forward: true,
            followShortcut: false,
            withKicks: true,
          });
          return buildRelocatePlan([op], {
            type: 'checkpoint',
            text: `Amankan Pos! ${me.name} melompat ke Check Point ${nextCp} dan tersimpan!`,
          });
        }
      }
      const newCp = Math.max(me.lastCheckpoint || 0, me.position);
      return patchPlan([{ playerId: me.id, patch: { lastCheckpoint: newCp } }], {
        type: 'checkpoint',
        text: `Amankan Pos! Check Point aktif di Petak ${newCp} untuk ${me.name}!`,
      });
    }

    case 'BONUS_ROLL':
      return {
        actionType: 'BONUS_ROLL',
        reachedFinish: false,
        toast: { type: 'success', text: `Bonus Langkah! ${me.name} melempar dadu sekali lagi!` },
      };

    case 'KICK_SHIELD':
      return patchPlan([{ playerId: me.id, patch: { kickShield: true } }], {
        type: 'success',
        text: `Perisai Tendangan aktif! ${me.name} kebal dari 1 tendangan sampai giliran berikutnya!`,
      });

    case 'RADAR':
      return patchPlan([{ playerId: me.id, patch: { radarBaseCp: me.lastCheckpoint || 0 } }], {
        type: 'success',
        text: `Radar Aman aktif! ${me.name} tidak bisa ditendang sampai melewati Check Point berikutnya!`,
      });

    case 'STORE_BONUS':
      return patchPlan([{ playerId: me.id, patch: { bonusCards: (me.bonusCards || 0) + 1 } }], {
        type: 'success',
        text: `Kartu Ganda disimpan! ${me.name} bisa memakainya untuk +3 petak di lemparan berikutnya.`,
      });

    case 'STORE_ESCAPE': {
      if (me.lockedAtCheckpoint) {
        return patchPlan([{ playerId: me.id, patch: { lockedAtCheckpoint: false } }], {
          type: 'success',
          text: `Kesempatan Kedua! ${me.name} bebas dari kunci Check Point sekarang!`,
        });
      }
      return patchPlan([{ playerId: me.id, patch: { secondChances: (me.secondChances || 0) + 1 } }], {
        type: 'success',
        text: `Kesempatan Kedua disimpan! Saat tertahan aturan angka 6, ${me.name} otomatis boleh keluar.`,
      });
    }

    case 'SWAP_AHEAD': {
      const partner = ahead[0];
      if (!partner) return noopPlan(`Tukar Nasib: tidak ada pemain di depan ${me.name}.`);
      return buildRelocatePlan(swapOps(me, partner, boardMap), {
        type: 'joker',
        text: `Tukar Nasib! ${me.name} bertukar posisi dengan ${partner.name} (Petak ${me.position} ↔ ${partner.position})!`,
      });
    }

    case 'SWAP_LAST': {
      const candidates = others
        .filter((p) => onBoard(p, boardMap))
        .sort((a, b) => a.position - b.position);
      const last = candidates[0];
      if (!last || last.position >= me.position) {
        return noopPlan(`Plot Twist Akhir: ${me.name} sudah paling belakang, tidak ada yang ditukar.`);
      }
      return buildRelocatePlan(swapOps(me, last, boardMap), {
        type: 'joker',
        text: `Plot Twist Akhir! ${me.name} bertukar posisi dengan ${last.name} (Petak ${me.position} ↔ ${last.position})!`,
      });
    }

    case 'SHORTCUT_LADDER': {
      const ladder = (boardMap.ladders || [])
        .filter((l) => l.from > me.position && l.from <= me.position + 10)
        .sort((a, b) => a.from - b.from)[0];
      if (!ladder) {
        return walk('forward', 3, `Jalur Pintas! Tidak ada tangga dekat — ${me.name} maju 3 petak!`);
      }
      const op = relocateOp(me, ladder.to, allPlayers, boardMap, {
        forward: true,
        followShortcut: false,
        withKicks: true,
      });
      return buildRelocatePlan([op], {
        type: 'ladder',
        text: `Jalur Pintas! ${me.name} naik tangga dari Petak ${ladder.from} ke ${ladder.to}!`,
      });
    }

    case 'LEAPFROG': {
      const target = ahead[0];
      if (!target) return noopPlan(`Lompatan Katak: tidak ada pemain di depan ${me.name}.`);
      const op = relocateOp(me, Math.min(finishPos, target.position + 1), allPlayers, boardMap, {
        forward: true,
        followShortcut: true,
        withKicks: true,
      });
      return buildRelocatePlan([op], {
        type: 'joker',
        text: `Lompatan Katak! ${me.name} melompati ${target.name} dan mendarat di Petak ${op.viaPosition}!`,
      });
    }

    case 'HELP_FRIEND': {
      const rear = others
        .filter((p) => onBoard(p, boardMap))
        .sort((a, b) => a.position - b.position)[0];
      const myOp = relocateOp(me, Math.min(finishPos, me.position + 3), allPlayers, boardMap, {
        forward: true,
        followShortcut: true,
        withKicks: true,
        excludeIds: rear ? [rear.id] : [],
      });
      const ops = [myOp];
      if (rear) {
        ops.push(
          relocateOp(rear, Math.min(finishPos, rear.position + 3), allPlayers, boardMap, {
            forward: true,
            followShortcut: true,
          })
        );
      }
      return buildRelocatePlan(ops, {
        type: 'success',
        text: rear
          ? `Bantuan Teman! ${me.name} dan ${rear.name} sama-sama maju 3 petak!`
          : `Bantuan Teman! Tidak ada teman di papan — ${me.name} maju 3 petak!`,
      });
    }

    case 'RECALL_CHECKPOINT': {
      const target = me.lastCheckpoint || 0;
      if (target >= me.position) return noopPlan(`Panggilan Pulang: ${me.name} sudah berada di titik aman.`);
      const op = relocateOp(me, target, allPlayers, boardMap, {
        forward: false,
        followShortcut: false,
        withKicks: target > 0,
      });
      return buildRelocatePlan([op], {
        type: 'joker',
        text:
          target > 0
            ? `Panggilan Pulang! ${me.name} kembali ke Check Point ${target}!`
            : `Panggilan Pulang! ${me.name} kembali ke START (wajib dadu 6)!`,
      });
    }

    case 'PUSH_BEHIND': {
      const target = behind[0];
      if (!target) return noopPlan(`Kena Dorong: tidak ada pemain di belakang ${me.name}.`);
      const dest = Math.min(target.position + 3, me.position - 1);
      if (dest <= target.position) {
        return noopPlan(`Kena Dorong: ${target.name} sudah menempel di belakang ${me.name}.`);
      }
      const op = relocateOp(target, dest, allPlayers, boardMap, { forward: true, followShortcut: true });
      return buildRelocatePlan([op], {
        type: 'joker',
        text: `Kena Dorong! ${target.name} maju mendekat ke ${me.name} (Petak ${op.toPosition})!`,
      });
    }

    case 'SKIP_TURN':
      return patchPlan([{ playerId: me.id, patch: { skipNextTurn: true } }], {
        type: 'warning',
        text: `Giliran Hangus! ${me.name} melewati 1 giliran melempar dadu.`,
      });

    case 'CHOOSE_PUSH_BACK': {
      const candidates = others
        .filter((p) => onBoard(p, boardMap) && p.position > 1)
        .map((p) => ({ id: p.id, name: p.name, color: p.color, position: p.position }));
      if (candidates.length === 0) return noopPlan(`Rebutan Kursi: tidak ada pemain yang bisa dimundurkan.`);
      return {
        actionType: 'CHOOSE_TARGET',
        purpose: 'PUSH_BACK',
        amount: effect.value || 4,
        candidates,
        reachedFinish: false,
        toast: { type: 'joker', text: `Rebutan Kursi! ${me.name} memilih 1 pemain untuk mundur ${effect.value || 4} petak.` },
      };
    }

    case 'SANCTION_AHEAD': {
      if (ahead.length === 0) return noopPlan(`Sanksi Mendadak: tidak ada pemain di depan ${me.name}.`);
      const amount = effect.value || 2;
      const ops = ahead.map((p) =>
        relocateOp(p, Math.max(1, p.position - amount), allPlayers, boardMap, {
          forward: false,
          followShortcut: true,
        })
      );
      return buildRelocatePlan(ops, {
        type: 'joker',
        text: `Sanksi Mendadak! ${ahead.map((p) => p.name).join(', ')} mundur ${amount} petak!`,
      });
    }

    case 'MUTUAL_RETREAT': {
      const amount = effect.value || 3;
      const partner = ahead[0];
      const ops = [
        relocateOp(me, Math.max(1, me.position - amount), allPlayers, boardMap, {
          forward: false,
          followShortcut: true,
          withKicks: true,
          excludeIds: partner ? [partner.id] : [],
        }),
      ];
      if (partner) {
        ops.push(
          relocateOp(partner, Math.max(1, partner.position - amount), allPlayers, boardMap, {
            forward: false,
            followShortcut: true,
          })
        );
      }
      return buildRelocatePlan(ops, {
        type: 'joker',
        text: partner
          ? `Kena Imbas! ${me.name} dan ${partner.name} sama-sama mundur ${amount} petak!`
          : `Kena Imbas! ${me.name} mundur ${amount} petak!`,
      });
    }

    default:
      return noopPlan(`${me.name} menyelesaikan kartu Joker!`);
  }
}

/**
 * Setelah pemain memilih korban untuk "Rebutan Kursi".
 */
export function resolvePushBackTarget(target, activePlayer, allPlayers, amount, boardMap) {
  const op = relocateOp(target, Math.max(1, target.position - amount), allPlayers, boardMap, {
    forward: false,
    followShortcut: true,
  });
  return buildRelocatePlan([op], {
    type: 'joker',
    text: `${activePlayer.name} memaksa ${target.name} mundur ${amount} petak (ke Petak ${op.toPosition})!`,
  });
}

/* ------------------------------------------------------------------ */
/* Kartu Dare (kuis)                                                   */
/* ------------------------------------------------------------------ */

export function resolveDareAnswer(card, selectedKey, activePlayer, allPlayers, boardMap) {
  const isCorrect = selectedKey === card.correct;
  if (isCorrect) {
    const plan = buildWalkPlan(
      activePlayer,
      allPlayers,
      'forward',
      card.reward || 2,
      boardMap,
      `Jawaban Benar! ${activePlayer.name} maju ${card.reward} petak!`
    );
    return { isCorrect, plan };
  }
  const penalty = card.penalty || 3;
  const plan = buildWalkPlan(
    activePlayer,
    allPlayers,
    'backward',
    penalty,
    boardMap,
    `Jawaban Salah! ${activePlayer.name} mundur ${penalty} petak!`
  );
  return { isCorrect, plan };
}

/* ------------------------------------------------------------------ */
/* Koordinat & tampilan                                                */
/* ------------------------------------------------------------------ */

export function resolveBasicMove(player, diceValue, boardMap) {
  const normalized = {
    ...player,
    hasExitedStart: player.hasExitedStart ?? player.position > 0,
    lockedAtCheckpoint: player.lockedAtCheckpoint ?? false,
    lastCheckpoint: player.lastCheckpoint ?? null,
  };
  const plan = resolveTurnMove(normalized, [normalized], diceValue, boardMap);
  return {
    canMove: plan.canMove,
    exitedStart: plan.exitedStart,
    steps: plan.walkSteps,
    finalPosition: plan.finalPosition,
    message: plan.initialToast.text,
  };
}

export function getPositionCoordinates(position, boardMap) {
  if (!boardMap) return { id: 0, type: 'start', x: 45.0, y: 89.5 };
  if (position <= boardMap.meta.startPosition) return boardMap.specialZones.start;
  if (position >= boardMap.meta.finishPosition) return boardMap.specialZones.finish;
  const foundTile = boardMap.tiles.find((tile) => tile.id === position);
  return foundTile || boardMap.specialZones.start;
}

export function getTokenStackTransform(indexInStack, totalInStack) {
  if (totalInStack <= 1) return { translateX: '-50%', translateY: '-50%', scale: 1 };

  if (totalInStack === 2) {
    const shifts = ['-92%', '-8%'];
    return { translateX: shifts[indexInStack] || '-50%', translateY: '-50%', scale: 0.94 };
  }

  if (totalInStack === 3) {
    const tri = [
      { translateX: '-50%', translateY: '-90%', scale: 0.88 },
      { translateX: '-92%', translateY: '-12%', scale: 0.88 },
      { translateX: '-8%', translateY: '-12%', scale: 0.88 },
    ];
    return tri[indexInStack] || { translateX: '-50%', translateY: '-50%', scale: 0.88 };
  }

  const grid = [
    { translateX: '-90%', translateY: '-88%', scale: 0.86 },
    { translateX: '-10%', translateY: '-88%', scale: 0.86 },
    { translateX: '-90%', translateY: '-12%', scale: 0.86 },
    { translateX: '-10%', translateY: '-12%', scale: 0.86 },
  ];
  return grid[indexInStack] || { translateX: '-50%', translateY: '-50%', scale: 0.86 };
}

export function formatPositionLabel(position) {
  if (position <= 0) return 'START';
  if (position >= 100) return 'FINISH';
  return `Petak ${position}`;
}
