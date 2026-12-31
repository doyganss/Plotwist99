import React, { useEffect, useRef, useState } from 'react';
import { HelpCircle, RotateCcw, X, Users, Volume2, VolumeX } from 'lucide-react';
import boardMap from './data/BOARD_MAP.json';
import cardsBank from './data/CARDS.json';
import Board from './components/Board';
import CardDeckBar from './components/CardDeckBar';
import CardModal from './components/CardModal';
import ChoosePlayerModal from './components/ChoosePlayerModal';
import DiceController from './components/DiceController';
import SetupModal from './components/SetupModal';
import GuideModal from './components/GuideModal';
import VictoryModal from './components/VictoryModal';
import {
  STEP_DURATION_MS,
  SLIDE_DURATION_MS,
  SHAKE_DURATION_MS,
  RETREAT_DURATION_MS,
  PLAYER_COLOR_PALETTE,
  createInitialPlayers,
  rollDiceValue,
  resolveTurnMove,
  buildWalkPlan,
  drawCardFromDeck,
  resolveJokerEffect,
  resolveDareAnswer,
  resolvePushBackTarget,
  computeNextTurn,
  assignFinalPenalties,
  saveGameStateToStorage,
  loadGameStateFromStorage,
  clearGameStateFromStorage,
} from './engine/gameLogic';
import { playSfx } from './engine/soundEffects';

const DEFAULT_LOBBY_CONFIG = [
  { name: 'Pemain 1', color: PLAYER_COLOR_PALETTE[0].hex },
  { name: 'Pemain 2', color: PLAYER_COLOR_PALETTE[1].hex },
];

const CATEGORY_LABELS = { truth: 'Truth', dare: 'Dare', joker: 'Joker' };

export default function App() {
  const [initialSaved] = useState(() => loadGameStateFromStorage());

  // Lobby & pemain
  const [isSetupOpen, setIsSetupOpen] = useState(() => !initialSaved);
  const [players, setPlayers] = useState(() =>
    initialSaved?.players || createInitialPlayers(DEFAULT_LOBBY_CONFIG)
  );
  const [currentTurnIndex, setCurrentTurnIndex] = useState(() => initialSaved?.currentTurnIndex ?? 0);

  // Dadu & animasi
  const [diceValue, setDiceValue] = useState(() => initialSaved?.diceValue ?? 1);
  const [isRolling, setIsRolling] = useState(false);
  const [isMoving, setIsMoving] = useState(false);
  const [isTurnLocked, setIsTurnLocked] = useState(false);
  const [movingPlayerId, setMovingPlayerId] = useState(null);
  const [glidingPlayerIds, setGlidingPlayerIds] = useState([]);
  const [motionMode, setMotionMode] = useState('hop');
  const [hopTick, setHopTick] = useState(0);
  const [shakingPlayerIds, setShakingPlayerIds] = useState([]);
  const [retreatingPlayerIds, setRetreatingPlayerIds] = useState([]);
  const [bonusArmed, setBonusArmed] = useState(false);

  // Kartu
  const [pendingCardDeck, setPendingCardDeck] = useState(null);
  const [activeCard, setActiveCard] = useState(null);
  const [choiceRequest, setChoiceRequest] = useState(null);
  const [usedCardIds, setUsedCardIds] = useState(
    () => initialSaved?.usedCardIds || { truth: [], dare: [], joker: [] }
  );

  // Kemenangan
  const [winnerId, setWinnerId] = useState(() => initialSaved?.winnerId ?? null);
  const [penaltiesByPlayer, setPenaltiesByPlayer] = useState(() => initialSaved?.penaltiesByPlayer || {});

  // Notifikasi & audio
  const [activeToasts, setActiveToasts] = useState([]);
  const [eventLogs, setEventLogs] = useState(() => initialSaved?.eventLogs || []);
  const [soundEnabled, setSoundEnabled] = useState(true);

  // Modal
  const [showGuide, setShowGuide] = useState(false);
  const [showResetModal, setShowResetModal] = useState(false);

  // Refs
  const actionLockRef = useRef(false);
  const cardTriggerHandledRef = useRef(false);
  const shouldPersistRef = useRef(Boolean(initialSaved));
  const autoCardTimerRef = useRef(null);
  const timersRef = useRef([]);
  const eventIdRef = useRef(0);
  const lastRollRef = useRef(null);
  const playersRef = useRef(players);
  const turnIndexRef = useRef(currentTurnIndex);
  const usedCardIdsRef = useRef(usedCardIds);
  const soundEnabledRef = useRef(soundEnabled);
  const bonusArmedRef = useRef(bonusArmed);

  useEffect(() => { playersRef.current = players; }, [players]);
  useEffect(() => { turnIndexRef.current = currentTurnIndex; }, [currentTurnIndex]);
  useEffect(() => { usedCardIdsRef.current = usedCardIds; }, [usedCardIds]);
  useEffect(() => { soundEnabledRef.current = soundEnabled; }, [soundEnabled]);
  useEffect(() => { bonusArmedRef.current = bonusArmed; }, [bonusArmed]);

  const registerTimeout = (fn, delay) => {
    const id = window.setTimeout(fn, delay);
    timersRef.current.push(id);
    return id;
  };

  const clearAllTimers = () => {
    timersRef.current.forEach((id) => {
      window.clearTimeout(id);
      window.clearInterval(id);
    });
    timersRef.current = [];
    if (autoCardTimerRef.current) {
      window.clearTimeout(autoCardTimerRef.current);
      autoCardTimerRef.current = null;
    }
  };

  useEffect(() => () => clearAllTimers(), []);

  useEffect(() => {
    if (initialSaved) {
      pushGameNotification('info', 'Progres permainan sebelumnya berhasil dipulihkan!', 2400, false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Auto-save setiap akhir giliran / saat ada pemenang
  useEffect(() => {
    const isTurnSettled =
      !isSetupOpen && !isTurnLocked && !isRolling && !isMoving && !pendingCardDeck && !activeCard && !choiceRequest;

    if (shouldPersistRef.current && (isTurnSettled || Boolean(winnerId))) {
      saveGameStateToStorage({
        players,
        currentTurnIndex,
        diceValue,
        usedCardIds,
        eventLogs,
        winnerId,
        penaltiesByPlayer,
      });
    }
  }, [
    isSetupOpen, isTurnLocked, isRolling, isMoving, pendingCardDeck, activeCard, choiceRequest,
    players, currentTurnIndex, diceValue, usedCardIds, eventLogs, winnerId, penaltiesByPlayer,
  ]);

  const pushGameNotification = (type, text, durationMs = 2400, recordInLog = true) => {
    eventIdRef.current += 1;
    const newId = `evt-${eventIdRef.current}`;
    const timeLabel = new Date().toTimeString().slice(0, 8);

    setActiveToasts((prev) => [...prev.slice(-2), { id: newId, type, text }]);
    if (recordInLog) {
      setEventLogs((prev) => [{ id: newId, type, text, time: timeLabel }, ...prev].slice(0, 20));
    }
    registerTimeout(() => {
      setActiveToasts((prev) => prev.filter((item) => item.id !== newId));
    }, durationMs);
  };

  const unlockTurnState = () => {
    actionLockRef.current = false;
    cardTriggerHandledRef.current = false;
    setIsRolling(false);
    setIsMoving(false);
    setIsTurnLocked(false);
    setMovingPlayerId(null);
    setGlidingPlayerIds([]);
    setMotionMode('hop');
    setShakingPlayerIds([]);
    setRetreatingPlayerIds([]);
    setPendingCardDeck(null);
    setActiveCard(null);
    setChoiceRequest(null);
    setBonusArmed(false);
  };

  /**
   * Menutup giliran. Melewati pemain yang terkena "Giliran Hangus"
   * dan mendukung giliran berikutnya yang dipilih pemain (Pajak Langkah).
   */
  const finishCurrentTurn = (keepSameTurn = false, overrideIndex = null) => {
    shouldPersistRef.current = true;
    if (!keepSameTurn) {
      const list = playersRef.current;
      const { nextIndex, skippedIds } = computeNextTurn(list, turnIndexRef.current, overrideIndex);

      if (skippedIds.length > 0) {
        setPlayers((prev) =>
          prev.map((p) => (skippedIds.includes(p.id) ? { ...p, skipNextTurn: false } : p))
        );
        skippedIds.forEach((id) => {
          const sp = list.find((p) => p.id === id);
          if (sp) pushGameNotification('warning', `${sp.name} melewati giliran (Giliran Hangus)!`, 2600, true);
        });
      }

      turnIndexRef.current = nextIndex;
      setCurrentTurnIndex(nextIndex);
    }
    unlockTurnState();
  };

  const declareVictory = (winningPlayer) => {
    shouldPersistRef.current = true;
    playSfx('win', soundEnabledRef.current);

    const generatedPenalties = assignFinalPenalties(playersRef.current, winningPlayer.id);
    pushGameNotification(
      'success',
      `SELAMAT! ${winningPlayer.name} mencapai FINISH dan memenangkan PLOTWIST 99!`,
      3600,
      true
    );
    setPenaltiesByPlayer(generatedPenalties);
    setWinnerId(winningPlayer.id);
    unlockTurnState();
  };

  const resetCommonState = () => {
    clearAllTimers();
    clearGameStateFromStorage();
    shouldPersistRef.current = false;
    lastRollRef.current = null;
    unlockTurnState();
    setHopTick(0);
    setWinnerId(null);
    setPenaltiesByPlayer({});
    setUsedCardIds({ truth: [], dare: [], joker: [] });
    setActiveToasts([]);
    setEventLogs([]);
  };

  const handleStartGame = (playerConfigs) => {
    resetCommonState();
    const freshPlayers = createInitialPlayers(playerConfigs);
    setPlayers(freshPlayers);
    turnIndexRef.current = 0;
    setCurrentTurnIndex(0);
    setDiceValue(1);
    setIsSetupOpen(false);
    pushGameNotification('info', `Permainan dimulai! Giliran ${freshPlayers[0].name} (Wajib dadu 6).`, 2200, true);
  };

  const handleResetSamePlayers = () => {
    resetCommonState();
    setPlayers((prev) => createInitialPlayers(prev.map((p) => ({ name: p.name, color: p.color }))));
    turnIndexRef.current = 0;
    setCurrentTurnIndex(0);
    setDiceValue(1);
    setShowResetModal(false);
    pushGameNotification('info', 'Permainan baru dimulai di START!', 1800, true);
  };

  const handleReturnToLobby = () => {
    resetCommonState();
    setShowResetModal(false);
    setIsSetupOpen(true);
  };

  const handleRerollPenalties = () => {
    if (!winnerId) return;
    setPenaltiesByPlayer(assignFinalPenalties(playersRef.current, winnerId));
  };

  /* ---------------------------------------------------------------- */
  /* Kartu                                                             */
  /* ---------------------------------------------------------------- */

  const openCardModalForCategory = (category) => {
    if (cardTriggerHandledRef.current) return;
    cardTriggerHandledRef.current = true;

    if (autoCardTimerRef.current) {
      window.clearTimeout(autoCardTimerRef.current);
      autoCardTimerRef.current = null;
    }

    const { card, nextUsedIds } = drawCardFromDeck(
      category,
      cardsBank,
      usedCardIdsRef.current[category] || []
    );
    setPendingCardDeck(null);

    if (!card) {
      finishCurrentTurn(false);
      return;
    }

    playSfx('card', soundEnabledRef.current);
    setUsedCardIds((prev) => ({ ...prev, [category]: nextUsedIds }));
    setActiveCard(card);
  };

  const activateCardDeckPhase = (category, playerName) => {
    cardTriggerHandledRef.current = false;
    setIsMoving(false);
    setMovingPlayerId(null);
    setPendingCardDeck(category);

    const label = CATEGORY_LABELS[category] || category;
    pushGameNotification(category, `Petak ${label}! ${playerName} mengambil Kartu ${label}...`, 2600, true);

    autoCardTimerRef.current = registerTimeout(() => openCardModalForCategory(category), 1350);
  };

  /* ---------------------------------------------------------------- */
  /* Animasi: tendangan, langkah, relokasi                             */
  /* ---------------------------------------------------------------- */

  const scheduleKicks = (kicks, startMs) => {
    if (!kicks || kicks.length === 0) return startMs;

    const victimIds = kicks.map((k) => k.victimId);
    const movers = kicks.filter((k) => k.toPosition !== k.fromPosition).map((k) => k.victimId);

    registerTimeout(() => {
      setIsMoving(false);
      setMovingPlayerId(null);
      setShakingPlayerIds(victimIds);
      playSfx('kick', soundEnabledRef.current);
      kicks.forEach((k) => pushGameNotification('kick', k.toastText, 3000, true));
    }, startMs);

    const retreatStart = startMs + SHAKE_DURATION_MS;
    registerTimeout(() => {
      setShakingPlayerIds([]);
      if (movers.length) setRetreatingPlayerIds(movers);
      setPlayers((prev) =>
        prev.map((p) => {
          const k = kicks.find((x) => x.victimId === p.id);
          if (!k) return p;
          return {
            ...p,
            position: k.toPosition,
            hasExitedStart: k.nextHasExitedStart,
            lockedAtCheckpoint: k.nextLockedAtCheckpoint,
            lastCheckpoint: k.nextLastCheckpoint,
            kickShield: k.nextKickShield ?? p.kickShield,
          };
        })
      );
    }, retreatStart);

    return retreatStart + (movers.length ? RETREAT_DURATION_MS + 120 : 250);
  };

  const runStepChoreography = (activePlayerId, turnIdx, plan, onSequenceDone) => {
    setIsMoving(true);
    setMovingPlayerId(activePlayerId);
    setMotionMode('hop');

    plan.walkSteps.forEach((stepTile, stepIdx) => {
      registerTimeout(() => {
        const hitCp = plan.checkpointEvent && plan.checkpointEvent.stepIndex === stepIdx;
        playSfx('step', soundEnabledRef.current);

        setPlayers((prev) =>
          prev.map((p, idx) =>
            idx !== turnIdx
              ? p
              : {
                  ...p,
                  position: stepTile,
                  hasExitedStart: true,
                  lockedAtCheckpoint: false,
                  lastCheckpoint: hitCp ? plan.checkpointEvent.nextLastCheckpoint : p.lastCheckpoint,
                }
          )
        );
        setHopTick((prev) => prev + 1);

        if (hitCp) {
          playSfx('checkpoint', soundEnabledRef.current);
          pushGameNotification('checkpoint', plan.checkpointEvent.toastText, 2800, true);
        }
      }, stepIdx * STEP_DURATION_MS);
    });

    let cursorMs = plan.walkSteps.length * STEP_DURATION_MS + 120;

    if (plan.slideEvent) {
      registerTimeout(() => {
        setMotionMode('glide');
        playSfx(plan.slideEvent.type, soundEnabledRef.current);
        pushGameNotification(plan.slideEvent.type, plan.slideEvent.toastText, 2800, true);
        setPlayers((prev) =>
          prev.map((p, idx) =>
            idx === turnIdx
              ? { ...p, position: plan.slideEvent.to, lastCheckpoint: plan.nextLastCheckpoint }
              : p
          )
        );
      }, cursorMs);
      cursorMs += SLIDE_DURATION_MS + 140;
    }

    cursorMs = scheduleKicks(plan.kicks, cursorMs);
    registerTimeout(onSequenceDone, cursorMs + 220);
  };

  /** Memindahkan satu/lebih bidak sekaligus secara meluncur (glide). */
  const runRelocation = (plan, onDone) => {
    const ops = plan.ops;
    setIsMoving(true);
    setMovingPlayerId(null);
    setMotionMode('glide');
    setGlidingPlayerIds(ops.map((o) => o.playerId));
    playSfx('ladder', soundEnabledRef.current);

    setPlayers((prev) =>
      prev.map((p) => {
        const op = ops.find((o) => o.playerId === p.id);
        if (!op) return p;
        return {
          ...p,
          position: op.viaPosition,
          hasExitedStart: op.nextHasExitedStart,
          lockedAtCheckpoint: op.nextLockedAtCheckpoint,
          lastCheckpoint: op.nextLastCheckpoint,
        };
      })
    );

    let cursorMs = SLIDE_DURATION_MS + 200;

    const slideOps = ops.filter((o) => o.slideEvent);
    if (slideOps.length > 0) {
      registerTimeout(() => {
        playSfx(slideOps[0].slideEvent.type, soundEnabledRef.current);
        slideOps.forEach((o) => pushGameNotification(o.slideEvent.type, o.slideEvent.toastText, 2800, true));
        setPlayers((prev) =>
          prev.map((p) => {
            const op = slideOps.find((o) => o.playerId === p.id);
            return op ? { ...p, position: op.toPosition } : p;
          })
        );
      }, cursorMs);
      cursorMs += SLIDE_DURATION_MS + 160;
    }

    cursorMs = scheduleKicks(plan.kicks, cursorMs);

    registerTimeout(() => {
      setGlidingPlayerIds([]);
      setIsMoving(false);
      onDone();
    }, cursorMs + 200);
  };

  /* ---------------------------------------------------------------- */
  /* Eksekusi rencana efek kartu                                       */
  /* ---------------------------------------------------------------- */

  const openNextTurnChoice = (candidates) => {
    setChoiceRequest({
      purpose: 'NEXT_TURN',
      title: 'Pajak Langkah',
      subtitle: 'Pilih pemain yang mendapat giliran berikutnya.',
      candidates,
    });
  };

  const runBonusRoll = () => {
    setIsRolling(true);
    playSfx('dice', soundEnabledRef.current);
    const interval = window.setInterval(() => setDiceValue(rollDiceValue()), 75);
    timersRef.current.push(interval);

    registerTimeout(() => {
      window.clearInterval(interval);
      const dice = rollDiceValue();
      lastRollRef.current = dice;
      setDiceValue(dice);
      setIsRolling(false);

      const latest = playersRef.current;
      const cur = latest[turnIndexRef.current];
      const plan = buildWalkPlan(cur, latest, 'forward', dice, boardMap, `Bonus Langkah! ${cur.name} dapat dadu ${dice} dan maju ${dice} petak!`);
      pushGameNotification(plan.toast.type, plan.toast.text, 2400, true);
      executePlan(plan, cur);
    }, 600);
  };

  const executePlan = (plan, actingPlayer) => {
    const idx = turnIndexRef.current;

    const afterMove = () => {
      if (plan.followUp?.type === 'CHOOSE_NEXT_TURN') {
        openNextTurnChoice(plan.followUp.candidates);
      } else {
        finishCurrentTurn(false);
      }
    };

    switch (plan.actionType) {
      case 'STEP_MOVE':
        runStepChoreography(actingPlayer.id, idx, plan, () => {
          if (plan.reachedFinish) declareVictory(actingPlayer);
          else afterMove();
        });
        return;

      case 'RELOCATE':
        runRelocation(plan, () => {
          if (plan.winnerId) {
            const winner = playersRef.current.find((p) => p.id === plan.winnerId);
            if (winner) {
              declareVictory(winner);
              return;
            }
          }
          afterMove();
        });
        return;

      case 'PATCH':
        playSfx('checkpoint', soundEnabledRef.current);
        setPlayers((prev) =>
          prev.map((p) => {
            const hit = plan.patches.find((x) => x.playerId === p.id);
            return hit ? { ...p, ...hit.patch } : p;
          })
        );
        registerTimeout(afterMove, 700);
        return;

      case 'BONUS_ROLL':
        runBonusRoll();
        return;

      case 'CHOOSE_TARGET':
        setChoiceRequest({
          purpose: plan.purpose,
          amount: plan.amount,
          title: 'Rebutan Kursi',
          subtitle: `Pilih 1 pemain untuk mundur ${plan.amount} petak.`,
          candidates: plan.candidates,
        });
        return;

      default:
        registerTimeout(afterMove, 700);
    }
  };

  const handlePickPlayer = (pickedId) => {
    const request = choiceRequest;
    if (!request) return;
    setChoiceRequest(null);

    if (request.purpose === 'NEXT_TURN') {
      const idx = playersRef.current.findIndex((p) => p.id === pickedId);
      const picked = playersRef.current[idx];
      if (picked) pushGameNotification('info', `Giliran berikutnya diberikan kepada ${picked.name}!`, 2200, true);
      registerTimeout(() => finishCurrentTurn(false, idx >= 0 ? idx : null), 400);
      return;
    }

    if (request.purpose === 'PUSH_BACK') {
      const latest = playersRef.current;
      const me = latest[turnIndexRef.current];
      const target = latest.find((p) => p.id === pickedId);
      if (!target) {
        finishCurrentTurn(false);
        return;
      }
      const plan = resolvePushBackTarget(target, me, latest, request.amount, boardMap);
      pushGameNotification(plan.toast.type, plan.toast.text, 2800, true);
      executePlan(plan, me);
    }
  };

  /* ---------------------------------------------------------------- */
  /* Kocok dadu                                                        */
  /* ---------------------------------------------------------------- */

  const handleToggleBonus = () => {
    if (actionLockRef.current) return;
    const p = playersRef.current[turnIndexRef.current];
    if (!p || (p.bonusCards || 0) <= 0) return;
    setBonusArmed((prev) => !prev);
  };

  const handleRollDice = () => {
    if (
      actionLockRef.current || isSetupOpen || Boolean(winnerId) || isTurnLocked ||
      isRolling || isMoving || pendingCardDeck || activeCard || choiceRequest
    ) {
      return;
    }

    const turnIdx = turnIndexRef.current;
    const activePlayer = playersRef.current[turnIdx];
    if (!activePlayer) return;

    actionLockRef.current = true;
    setIsTurnLocked(true);
    setIsRolling(true);
    playSfx('dice', soundEnabledRef.current);

    // Perisai Tendangan berakhir saat giliran pemilik dimulai
    if (activePlayer.kickShield) {
      setPlayers((prev) => prev.map((p, i) => (i === turnIdx ? { ...p, kickShield: false } : p)));
    }

    const interval = window.setInterval(() => setDiceValue(rollDiceValue()), 75);
    timersRef.current.push(interval);

    registerTimeout(() => {
      window.clearInterval(interval);

      const finalDice = rollDiceValue();
      lastRollRef.current = finalDice;
      setDiceValue(finalDice);
      setIsRolling(false);

      const latest = playersRef.current;
      const cur = latest[turnIdx];
      const bonusSteps = bonusArmedRef.current && (cur.bonusCards || 0) > 0 ? 3 : 0;

      let plan = resolveTurnMove(cur, latest, finalDice, boardMap, { bonusSteps });
      let usedSecondChance = false;

      // Kesempatan Kedua: otomatis bebas dari aturan angka 6
      if (
        !plan.canMove &&
        (plan.blockedReason === 'NEED_SIX_AT_START' || plan.blockedReason === 'NEED_SIX_AT_CHECKPOINT') &&
        (cur.secondChances || 0) > 0
      ) {
        plan = resolveTurnMove(cur, latest, 6, boardMap, { bonusSteps: 0 });
        usedSecondChance = true;
      }

      if (!plan.canMove || plan.walkSteps.length === 0) {
        playSfx('blocked', soundEnabledRef.current);
        pushGameNotification(plan.initialToast.type, plan.initialToast.text, 2200, true);
        registerTimeout(() => finishCurrentTurn(false), 1200);
        return;
      }

      if (usedSecondChance || plan.bonusApplied) {
        setPlayers((prev) =>
          prev.map((p, i) =>
            i !== turnIdx
              ? p
              : {
                  ...p,
                  secondChances: usedSecondChance ? Math.max(0, (p.secondChances || 0) - 1) : p.secondChances,
                  bonusCards: plan.bonusApplied ? Math.max(0, (p.bonusCards || 0) - 1) : p.bonusCards,
                }
          )
        );
      }

      if (usedSecondChance) {
        pushGameNotification('success', `Kesempatan Kedua dipakai! ${cur.name} bebas dari aturan angka 6.`, 2400, true);
      }
      pushGameNotification(plan.initialToast.type, plan.initialToast.text, 2200, true);

      runStepChoreography(cur.id, turnIdx, plan, () => {
        if (plan.reachedFinish) {
          declareVictory(cur);
        } else if (plan.triggeredCardCategory) {
          activateCardDeckPhase(plan.triggeredCardCategory, cur.name);
        } else {
          finishCurrentTurn(false);
        }
      });
    }, 600);
  };

  /* ---------------------------------------------------------------- */
  /* Selesai kartu                                                     */
  /* ---------------------------------------------------------------- */

  const handleCompleteCard = (card, extra = {}) => {
    const latest = playersRef.current;
    const me = latest[turnIndexRef.current];
    setActiveCard(null);

    if (!me || !card) {
      finishCurrentTurn(false);
      return;
    }

    if (card.category === 'truth') {
      pushGameNotification('truth', `${me.name} menjawab Truth dengan jujur!`, 2000, true);
      registerTimeout(() => finishCurrentTurn(false), 380);
      return;
    }

    if (card.category === 'dare') {
      const { plan } = resolveDareAnswer(card, extra.selectedKey, me, latest, boardMap);
      pushGameNotification(plan.toast.type, plan.toast.text, 2600, true);
      registerTimeout(() => executePlan(plan, me), 350);
      return;
    }

    // Joker
    const outcome = resolveJokerEffect(card, me, latest, boardMap, { lastDice: lastRollRef.current });
    pushGameNotification(outcome.toast.type, outcome.toast.text, 2800, true);
    registerTimeout(() => executePlan(outcome, me), 350);
  };

  const activePlayer = players[currentTurnIndex] || players[0];
  const isCardPhase = Boolean(pendingCardDeck || activeCard || choiceRequest);
  const isDiceDisabled =
    isSetupOpen || Boolean(winnerId) || isTurnLocked || isRolling || isMoving || isCardPhase;

  return (
    <div className="min-h-dvh w-full bg-[#4B3BFF] text-white flex flex-col items-center justify-center px-3 py-2.5 sm:py-3 relative overflow-x-hidden">
      <main className="w-[min(92vw,calc((100dvh-156px)*0.74),520px)] min-w-[265px] flex flex-col items-center">
        <header className="w-full grid grid-cols-[1fr_auto_1fr] items-center gap-1.5 mb-[2%]">
          <div className="flex items-center justify-start">
            <button
              type="button"
              onClick={() => setShowGuide(true)}
              title="Buku Panduan Permainan"
              aria-label="Buka Buku Panduan Permainan"
              className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-white/15 hover:bg-white/25 active:scale-95 border border-white/25 flex items-center justify-center text-white transition-all cursor-pointer"
            >
              <HelpCircle className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
          </div>

          <h1 className="font-extrabold uppercase text-white tracking-tight text-center leading-none whitespace-nowrap select-none text-[clamp(1.3rem,5.8vw,2.45rem)] sm:text-[clamp(1.5rem,3.6dvh,2.5rem)]">
            PLOTWIST 99
          </h1>

          <div className="flex items-center justify-end gap-1.5">
            <button
              type="button"
              onClick={() => setSoundEnabled((prev) => !prev)}
              title={soundEnabled ? 'Matikan Efek Suara' : 'Nyalakan Efek Suara'}
              aria-label={soundEnabled ? 'Matikan Efek Suara' : 'Nyalakan Efek Suara'}
              className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-white/15 hover:bg-white/25 active:scale-95 border border-white/25 flex items-center justify-center text-white transition-all cursor-pointer"
            >
              {soundEnabled ? (
                <Volume2 className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
              ) : (
                <VolumeX className="w-4 h-4 sm:w-[18px] sm:h-[18px] opacity-70" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setShowResetModal(true)}
              disabled={isTurnLocked || isRolling || isMoving || isCardPhase}
              title="Reset / Atur Ulang Permainan"
              aria-label="Reset Permainan"
              className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-white/15 hover:bg-white/25 active:scale-95 disabled:opacity-45 disabled:pointer-events-none border border-white/25 flex items-center justify-center text-white transition-all cursor-pointer"
            >
              <RotateCcw className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
            </button>
          </div>
        </header>

        <DiceController
          players={players}
          currentTurnIndex={currentTurnIndex}
          diceValue={diceValue}
          isRolling={isRolling}
          isMoving={isMoving}
          isCardPhase={isCardPhase}
          disabled={isDiceDisabled}
          eventLogs={eventLogs}
          bonusArmed={bonusArmed}
          onToggleBonus={handleToggleBonus}
          onRollDice={handleRollDice}
        />

        <Board
          boardMap={boardMap}
          players={players}
          activePlayerId={activePlayer?.id}
          movingPlayerId={movingPlayerId}
          glidingPlayerIds={glidingPlayerIds}
          motionMode={motionMode}
          hopTick={hopTick}
          shakingPlayerIds={shakingPlayerIds}
          retreatingPlayerIds={retreatingPlayerIds}
          activeToasts={activeToasts}
        />

        <CardDeckBar highlightedDeck={pendingCardDeck} onSelectDeck={openCardModalForCategory} />
      </main>

      <CardModal card={activeCard} activePlayer={activePlayer} onComplete={handleCompleteCard} />

      <ChoosePlayerModal request={choiceRequest} onPick={handlePickPlayer} />

      <VictoryModal
        isOpen={Boolean(winnerId)}
        players={players}
        winnerId={winnerId}
        penaltiesByPlayer={penaltiesByPlayer}
        onRerollPenalties={handleRerollPenalties}
        onPlayAgainSamePlayers={handleResetSamePlayers}
        onPlayAgainNewSetup={handleReturnToLobby}
      />

      <SetupModal
        isOpen={isSetupOpen}
        initialPlayers={players}
        onStartGame={handleStartGame}
        onOpenGuide={() => setShowGuide(true)}
      />

      <GuideModal isOpen={showGuide} onClose={() => setShowGuide(false)} />

      {showResetModal && (
        <div
          className="fixed inset-0 z-[60] bg-slate-950/65 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setShowResetModal(false)}
        >
          <div
            className="bg-white text-slate-900 rounded-2xl max-w-sm w-full p-5 shadow-2xl space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-200 pb-2">
              <h2 className="text-base font-extrabold text-[#4B3BFF]">Atur Ulang Permainan</h2>
              <button
                type="button"
                onClick={() => setShowResetModal(false)}
                aria-label="Tutup"
                className="p-1 rounded-full hover:bg-slate-100 text-slate-500 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-slate-600">
              Progres tersimpan akan dihapus. Pilih ingin mengulang dari <strong>START</strong> atau kembali ke <strong>Lobby</strong>.
            </p>

            <div className="space-y-2 pt-1">
              <button
                type="button"
                onClick={handleResetSamePlayers}
                className="w-full py-2.5 px-3 rounded-xl bg-[#4B3BFF] hover:bg-[#3f30e0] text-white text-xs font-extrabold flex items-center justify-center gap-2 transition cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Semua Bidak ke START</span>
              </button>

              <button
                type="button"
                onClick={handleReturnToLobby}
                className="w-full py-2.5 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-extrabold flex items-center justify-center gap-2 transition cursor-pointer"
              >
                <Users className="w-3.5 h-3.5 text-[#4B3BFF]" />
                <span>Ubah Pemain di Lobby</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
