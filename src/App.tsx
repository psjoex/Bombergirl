import React, { useEffect, useRef, useState } from 'react';
import { AudioEngine } from './audioEngine';
import { BombergirlEngine, HudSnapshot, parseSavedRunState, SavedRunState } from './gameEngine';
import { DifficultyLevel, I18N, LangCode, PlatformSDK } from './platformSDK';

const DIFFICULTY_STORAGE_KEY = 'bombergirl_difficulty_v1';

const INITIAL_HUD: HudSnapshot = {
  score: 0,
  bestScore: 0,
  stage: 1,
  biomeIndex: 0,
  difficulty: 'NORMAL',
  enemiesRemaining: 3,
  comboGauge: 0,
  nextTierProgress: 0,
  comboTimeRatio: 0,
  weaponTier: 1,
  superchargeReady: false,
  isEnraged: false,
  maxBombs: 1,
  blastRange: 1,
  speedLevel: 1,
  hasShield: false,
  hasRam: false,
  hasBombKick: false,
  catalystReady: false,
  overdriveLeft: 0,
  phaseWallLeft: 0,
  lightningBoosterLeft: 0,
  portalOpen: false,
  boss: null,
  precisionStreak: 0,
  dashCooldownLeft: 0,
  shrineBuffLeft: 0,
  mission: {
    type: 'BARRELS',
    progress: 0,
    target: 2,
    completed: false,
  },
  blitzContract: null,
  activeModifiers: [],
  activeSynergies: [],
  collectedRelics: [],
  draftChoices: [],
  draftRerollsLeft: 1,
  bossTrophyAwarded: false,
  stageMastery: 0,
  nextStageCarryPerks: [],
  rocketBombs: 0,
  trapNotice: null,
};

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<BombergirlEngine | null>(null);

  const [lang, setLang] = useState<LangCode>(() => PlatformSDK.detectLanguage());
  const [difficulty, setDifficulty] = useState<DifficultyLevel>('NORMAL');
  const [uiState, setUiState] = useState<'TITLE' | 'PLAYING' | 'PAUSED' | 'GAME_OVER' | 'RELIC_DRAFT'>('TITLE');
  const [hud, setHud] = useState<HudSnapshot>(() => ({
    ...INITIAL_HUD,
    bestScore: PlatformSDK.loadBestScore(),
  }));
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [isTouchMode, setIsTouchMode] = useState<boolean>(false);
  const [adBannerActive, setAdBannerActive] = useState<boolean>(false);
  const [adLocked, setAdLocked] = useState<boolean>(false);
  const [adNotice, setAdNotice] = useState<string | null>(null);
  const [savedRun, setSavedRun] = useState<SavedRunState | null>(() =>
    parseSavedRunState(PlatformSDK.loadRunStateLocalSync())
  );
  const adNoticeTimerRef = useRef<number | null>(null);

  // Виртуальный стик для смартфонов / сенсорного экрана
  const stickBaseRef = useRef<HTMLDivElement | null>(null);
  const [stickKnob, setStickKnob] = useState<{ x: number; y: number; active: boolean }>({
    x: 0,
    y: 0,
    active: false,
  });

  const t = I18N[lang];

  useEffect(() => {
    void PlatformSDK.init();
    PlatformSDK.onMuteAudio = (sysMuted: boolean) => {
      AudioEngine.setSystemMute(sysMuted);
    };
    PlatformSDK.onSimulateAdUI = (active: boolean) => {
      setAdBannerActive(active);
    };
    PlatformSDK.onAdLockChange = (locked: boolean) => {
      setAdLocked(locked);
    };
    PlatformSDK.onAdNotice = (message: string) => {
      setAdNotice(message);
      if (adNoticeTimerRef.current !== null) {
        window.clearTimeout(adNoticeTimerRef.current);
      }
      adNoticeTimerRef.current = window.setTimeout(() => {
        setAdNotice(null);
        adNoticeTimerRef.current = null;
      }, 3500);
    };
    PlatformSDK.onBestScoreLoaded = (cloudBest: number) => {
      setHud((prev) => ({
        ...prev,
        bestScore: Math.max(prev.bestScore, cloudBest),
      }));
      if (engineRef.current && cloudBest > engineRef.current.bestScore) {
        engineRef.current.bestScore = cloudBest;
      }
    };
    PlatformSDK.onSavedRunLoaded = (cloudRunRaw: string | null) => {
      const parsedCloud = parseSavedRunState(cloudRunRaw);
      if (parsedCloud) {
        setSavedRun((prev) => (!prev || parsedCloud.savedAt >= prev.savedAt ? parsedCloud : prev));
      }
    };

    const canvas = canvasRef.current;
    if (!canvas) return;

    const engine = new BombergirlEngine(
      canvas,
      {
        onHudUpdate: (snapshot) => {
          setHud(snapshot);
        },
        onGameOver: (finalScore, best) => {
          setHud((prev) => ({ ...prev, score: finalScore, bestScore: best }));
          setUiState('GAME_OVER');
        },
        onAutoPause: () => {
          setUiState('PAUSED');
        },
        onRunSaved: (nextSaved) => {
          setSavedRun(nextSaved);
        },
      },
      lang
    );
    engineRef.current = engine;

    void PlatformSDK.loadProgress(DIFFICULTY_STORAGE_KEY).then((savedDiff) => {
      if (savedDiff === 'EASY' || savedDiff === 'NORMAL' || savedDiff === 'HARD') {
        setDifficulty(savedDiff);
        engine.setDifficulty(savedDiff);
      }
    });
    void PlatformSDK.loadRunState().then((rawRun) => {
      const parsed = parseSavedRunState(rawRun);
      if (parsed) {
        setSavedRun((prev) => (!prev || parsed.savedAt >= prev.savedAt ? parsed : prev));
      }
    });

    // Главный цикл 60 FPS
    let animId = 0;
    let lastTime = performance.now();
    const loop = (now: number) => {
      const rawDt = (now - lastTime) / 1000;
      lastTime = now;
      engine.update(rawDt);
      engine.render();
      animId = requestAnimationFrame(loop);
    };
    animId = requestAnimationFrame(loop);

    const handleResize = () => {
      engine.resize();
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
        e.preventDefault();
      }
      if (engine.mode === 'TITLE' && (e.code === 'Enter' || e.code === 'Space')) {
        const localSaved = parseSavedRunState(PlatformSDK.loadRunStateLocalSync());
        if (localSaved && engine.resumeFromSavedRun(localSaved)) {
          setDifficulty(localSaved.difficulty);
          setUiState(engine.mode);
        } else {
          engine.startNewGame();
          setSavedRun(null);
          setUiState('PLAYING');
        }
        return;
      }
      engine.setKeyState(e.code, true);
      if (e.code === 'Escape' || e.code === 'KeyP') {
        setUiState(engine.mode);
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      engine.setKeyState(e.code, false);
    };

    // 5. ОБЯЗАТЕЛЬНОЕ ПРАВИЛО МОДЕРАЦИИ ПЛОЩАДОК:
    // Автоматическая пауза, сохранение забега и глушение звука при сворачивании/закрытии
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden' || document.hidden) {
        AudioEngine.setSystemMute(true);
        PlatformSDK.gameplayStop();
        engine.persistRunCheckpoint(true);
        engine.setPaused(true);
      } else {
        if (!PlatformSDK.isAdPlaying) {
          AudioEngine.setSystemMute(false);
        }
      }
    };

    const handleWindowBlur = () => {
      AudioEngine.setSystemMute(true);
      PlatformSDK.gameplayStop();
      engine.clearAllInputs();
      engine.persistRunCheckpoint(true);
      engine.setPaused(true);
    };

    const handlePageHide = () => {
      engine.persistRunCheckpoint(true);
    };

    const handleWindowFocus = () => {
      if (!PlatformSDK.isAdPlaying && document.visibilityState !== 'hidden') {
        AudioEngine.setSystemMute(false);
      }
    };

    // Показываем экранный стик и кнопку БОМБА при первом касании сенсорного экрана
    const handleFirstTouch = () => {
      setIsTouchMode(true);
    };

    window.addEventListener('resize', handleResize);
    window.addEventListener('orientationchange', handleResize);
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('blur', handleWindowBlur);
    window.addEventListener('focus', handleWindowFocus);
    window.addEventListener('pagehide', handlePageHide);
    window.addEventListener('beforeunload', handlePageHide);
    window.addEventListener('touchstart', handleFirstTouch, { passive: true });

    return () => {
      cancelAnimationFrame(animId);
      if (adNoticeTimerRef.current !== null) {
        window.clearTimeout(adNoticeTimerRef.current);
      }
      AudioEngine.stopMusicLoop();
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('orientationchange', handleResize);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('blur', handleWindowBlur);
      window.removeEventListener('focus', handleWindowFocus);
      window.removeEventListener('pagehide', handlePageHide);
      window.removeEventListener('beforeunload', handlePageHide);
      window.removeEventListener('touchstart', handleFirstTouch);
    };
  }, []);

  const handleSelectDifficulty = (nextDiff: DifficultyLevel) => {
    setDifficulty(nextDiff);
    engineRef.current?.setDifficulty(nextDiff);
    void PlatformSDK.saveProgress(DIFFICULTY_STORAGE_KEY, nextDiff);
  };

  const handleToggleLanguage = () => {
    const nextLang: LangCode = lang === 'ru' ? 'en' : 'ru';
    setLang(nextLang);
    engineRef.current?.setLanguage(nextLang);
  };

  const handleToggleMute = () => {
    const muted = AudioEngine.toggleUserMute();
    setIsMuted(muted);
  };

  const handleContinueRun = () => {
    const engine = engineRef.current;
    if (!engine || !savedRun) return;
    setDifficulty(savedRun.difficulty);
    if (engine.resumeFromSavedRun(savedRun)) {
      setUiState(engine.mode);
    }
  };

  const handleStartGame = () => {
    if (!engineRef.current) return;
    engineRef.current.setDifficulty(difficulty);
    engineRef.current.startNewGame();
    setSavedRun(null);
    setUiState('PLAYING');
  };

  const handleTogglePause = () => {
    const engine = engineRef.current;
    if (!engine) return;
    if (engine.mode === 'PLAYING') {
      engine.setPaused(true);
      setUiState('PAUSED');
    } else if (engine.mode === 'PAUSED') {
      engine.setPaused(false);
      setUiState('PLAYING');
    }
  };

  // Rewarded Бустер 1: «Стихия Молнии (30 сек)»
  const handleRewardedLightning = async () => {
    const engine = engineRef.current;
    if (!engine || PlatformSDK.isAdPlaying) return;
    const wasPlaying = engine.mode === 'PLAYING';
    if (wasPlaying) engine.setPaused(true);

    const granted = await PlatformSDK.showRewardedAd();
    if (granted) {
      engine.activateLightningBooster();
    }
    if (wasPlaying) {
      engine.setPaused(false);
      setUiState('PLAYING');
    }
  };

  // Rewarded Бустер 2: «Орбитальный залп» (3 самонаводящиеся микро-бомбы)
  const handleRewardedOrbital = async () => {
    const engine = engineRef.current;
    if (!engine || PlatformSDK.isAdPlaying) return;
    const wasPlaying = engine.mode === 'PLAYING';
    if (wasPlaying) engine.setPaused(true);

    const granted = await PlatformSDK.showRewardedAd();
    if (granted) {
      engine.triggerOrbitalStrike();
    }
    if (wasPlaying) {
      engine.setPaused(false);
      setUiState('PLAYING');
    }
  };

  // Rewarded Возрождение со щитом на экране поражения
  const handleRewardedRevive = async () => {
    const engine = engineRef.current;
    if (!engine || PlatformSDK.isAdPlaying) return;

    const granted = await PlatformSDK.showRewardedAd();
    if (granted) {
      engine.reviveWithShield();
      setUiState('PLAYING');
    }
  };

  // Перезапуск ТОЛЬКО текущего уровня после поражения через Interstitial рекламу
  const handleRestartCurrentStageWithInterstitial = async () => {
    const engine = engineRef.current;
    if (!engine || PlatformSDK.isAdPlaying) return;

    try {
      await PlatformSDK.showInterstitialAd();
    } finally {
      engine.restartCurrentStage();
      setUiState('PLAYING');
    }
  };

  // Полный сброс забега к 1-му этапу (из меню паузы)
  const handleNewGameFromPause = async () => {
    const engine = engineRef.current;
    if (!engine || PlatformSDK.isAdPlaying) return;

    try {
      await PlatformSDK.showInterstitialAd();
    } finally {
      engine.setDifficulty(difficulty);
      engine.startNewGame();
      setSavedRun(null);
      setUiState('PLAYING');
    }
  };

  // Обработчики виртуального стика (touch + pointer)
  const updateJoystickFromPoint = (clientX: number, clientY: number) => {
    const base = stickBaseRef.current;
    if (!base || !engineRef.current) return;
    const rect = base.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const maxRadius = rect.width * 0.38;

    const dx = clientX - centerX;
    const dy = clientY - centerY;
    const dist = Math.hypot(dx, dy);
    const clamped = Math.min(dist, maxRadius);
    const angle = Math.atan2(dy, dx);

    const kx = Math.cos(angle) * clamped;
    const ky = Math.sin(angle) * clamped;

    setStickKnob({ x: kx, y: ky, active: true });
    engineRef.current.setJoystickVector(kx / maxRadius, ky / maxRadius);
  };

  const handleStickPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    updateJoystickFromPoint(e.clientX, e.clientY);
  };

  const handleStickPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!stickKnob.active) return;
    updateJoystickFromPoint(e.clientX, e.clientY);
  };

  const handleStickPointerUp = () => {
    setStickKnob({ x: 0, y: 0, active: false });
    engineRef.current?.setJoystickVector(0, 0);
  };

  const tierIdx = Math.max(0, Math.min(19, hud.weaponTier - 1));
  const tierTitle = t.tierNames[tierIdx] || t.tier1Name;
  const tierPerk = t.tierPerks[tierIdx] || '';

  const tierGradients: Record<number, string> = {
    1: 'from-orange-600 via-orange-400 to-amber-300',
    2: 'from-yellow-500 via-amber-400 to-yellow-200',
    3: 'from-amber-600 via-amber-400 to-yellow-300',
    4: 'from-lime-600 via-lime-400 to-emerald-300',
    5: 'from-emerald-600 via-emerald-400 to-teal-300',
    6: 'from-teal-600 via-teal-400 to-cyan-300',
    7: 'from-cyan-600 via-cyan-400 to-sky-300',
    8: 'from-sky-600 via-sky-400 to-blue-300',
    9: 'from-blue-600 via-blue-400 to-indigo-300',
    10: 'from-indigo-600 via-indigo-400 to-violet-300',
    11: 'from-violet-600 via-purple-400 to-fuchsia-300',
    12: 'from-fuchsia-600 via-fuchsia-400 to-pink-300',
    13: 'from-pink-600 via-pink-400 to-rose-300',
    14: 'from-red-700 via-red-500 to-rose-400',
    15: 'from-rose-700 via-rose-500 to-amber-300',
    16: 'from-slate-400 via-slate-100 to-sky-300',
    17: 'from-rose-500 via-amber-400 via-emerald-400 to-sky-400',
    18: 'from-amber-500 via-yellow-300 to-white',
    19: 'from-slate-950 via-purple-800 to-fuchsia-500',
    20: 'from-sky-300 via-violet-400 to-fuchsia-300',
  };
  const tierAccentClass = tierGradients[hud.weaponTier] || tierGradients[1];
  const activeDifficultyInfo =
    t.difficultyOptions.find((opt) => opt.id === (uiState === 'TITLE' ? difficulty : hud.difficulty)) ||
    t.difficultyOptions[1];
  const nextChapter =
    t.storyChapters[Math.floor(hud.stage / 2) % t.storyChapters.length] || t.storyChapters[0];

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-[#070A12] select-none touch-none">
      {/* Изолированный HTML5 Canvas 2.5D арены */}
      <canvas ref={canvasRef} className="block w-full h-full" />

      {/* =====================================================================
          ВЕРХНИЙ ПЕРИМЕТРАЛЬНЫЙ HUD (85%+ поля полностью открыто, pointer-events: none)
          ===================================================================== */}
      {uiState !== 'TITLE' && (
        <header className="pointer-events-none absolute top-0 left-0 right-0 z-20 flex flex-col gap-1.5 px-3 pt-2.5 sm:px-5 sm:pt-3">
          <div className="flex items-center justify-between gap-2">
            {/* Левый блок: Этап, Биом, Счёт, Рекорд, Характеристики Бомбергёрл */}
            <div className="flex flex-wrap items-center gap-2 sm:gap-3.5 bg-slate-950/90 border border-slate-800 px-3 py-1.5 rounded-xl shadow-lg">
              <div className="flex items-center gap-1.5">
                <span className="text-[11px] font-semibold text-slate-400">{t.stage}</span>
                <span className="text-sm sm:text-base font-black text-cyan-300 tabular-nums">
                  {hud.stage}
                </span>
                <span className="hidden lg:inline-block ml-1 px-1.5 py-0.5 rounded bg-slate-900 border border-slate-700/80 text-[10px] font-bold text-cyan-200">
                  {t.biomeNames[hud.biomeIndex] || t.biomeNames[0]}
                </span>
                <span className="hidden md:inline-block px-1.5 py-0.5 rounded bg-slate-900 border border-slate-700/80 text-[10px] font-bold text-slate-200">
                  {activeDifficultyInfo.icon} {activeDifficultyInfo.title}
                </span>
                {hud.stageMastery > 0 && (
                  <span
                    className="px-1.5 py-0.5 rounded bg-amber-500/15 border border-amber-400/50 text-[10px] font-black text-amber-300"
                    title={`+${hud.stageMastery * 8}%`}
                  >
                    ⭐×{hud.stageMastery}
                  </span>
                )}
              </div>

              <span className="text-slate-700" aria-hidden="true">
                ·
              </span>

              <div className="flex items-center gap-1.5">
                <span className="text-[11px] font-semibold text-slate-400">{t.score}</span>
                <span className="text-sm sm:text-base font-black text-white tabular-nums">
                  {hud.score}
                </span>
              </div>

              <span className="hidden sm:inline text-slate-700" aria-hidden="true">
                ·
              </span>

              <div className="hidden sm:flex items-center gap-1.5">
                <span className="text-[11px] font-semibold text-slate-400">{t.bestScore}</span>
                <span className="text-sm font-bold text-amber-300 tabular-nums">
                  {hud.bestScore}
                </span>
              </div>

              <span className="text-slate-700" aria-hidden="true">
                ·
              </span>

              {/* Счётчик оставшихся врагов и статы оружия */}
              <div className="flex items-center gap-2.5 text-xs font-bold tabular-nums">
                <span className="text-rose-400">
                  {t.enemiesLeft}: {hud.enemiesRemaining}
                </span>
                <span className="text-amber-300" title="Максимум бомб">
                  💣×{hud.maxBombs}
                </span>
                {hud.rocketBombs > 0 && (
                  <span
                    className="text-orange-300 font-black"
                    title="Бомбы-ракетницы (выпускают 4 самонаводящиеся ракеты)"
                  >
                    🚀×{hud.rocketBombs}
                  </span>
                )}
                <span className="text-orange-400" title="Радиус взрыва">
                  🔥{hud.blastRange}
                </span>
                <span className="hidden md:inline text-emerald-400" title="Скорость роликов">
                  ⚡{hud.speedLevel}
                </span>
                {hud.hasBombKick && (
                  <span
                    className="text-yellow-300 font-extrabold"
                    title={t.bombKickUnlockedToast}
                  >
                    🥾
                  </span>
                )}
                {hud.catalystReady && (
                  <span className="text-violet-300 font-extrabold animate-pulse">
                    🔮+1
                  </span>
                )}
                {hud.hasShield && (
                  <span className="text-cyan-300 font-extrabold">🛡 {t.shieldActive}</span>
                )}
                {hud.hasRam && (
                  <span className="text-orange-400 font-extrabold">💥 {t.ramActive}</span>
                )}
                {hud.overdriveLeft > 0 && (
                  <span className="text-amber-300 font-black animate-pulse">
                    🔥 {t.overdriveLabel} {hud.overdriveLeft}s
                  </span>
                )}
                {hud.phaseWallLeft > 0 && (
                  <span className="text-fuchsia-300 font-extrabold animate-pulse">
                    👻 {t.phaseActive} {hud.phaseWallLeft}s
                  </span>
                )}
                {hud.shrineBuffLeft > 0 && (
                  <span className="text-emerald-300 font-extrabold animate-pulse">
                    ⛩ {hud.shrineBuffLeft}s
                  </span>
                )}
                {hud.precisionStreak >= 2 && (
                  <span className="px-1.5 py-0.5 rounded bg-amber-500/20 border border-amber-400/60 text-amber-300 font-black">
                    🔥 {t.streakLabel} ×{hud.precisionStreak}
                  </span>
                )}
                {hud.activeModifiers.length > 0 && (
                  <span
                    className="hidden lg:inline px-1.5 py-0.5 rounded bg-rose-950/70 border border-rose-500/40 text-rose-200 text-[10px] font-bold"
                    title={hud.activeModifiers.map((m) => `${t.stageModifiers[m].title}: ${t.stageModifiers[m].desc}`).join(' · ')}
                  >
                    ⚠ {hud.activeModifiers.map((m) => t.stageModifiers[m].title).join(' · ')}
                  </span>
                )}
              </div>

              {/* Миссия этапа + Собранные артефакты */}
              <div className="hidden sm:flex items-center gap-2 border-l border-slate-800 pl-2.5 text-[11px] font-bold">
                <span
                  className={
                    hud.mission.completed
                      ? 'text-emerald-400 font-black'
                      : 'text-sky-300'
                  }
                >
                  {hud.mission.type === 'BARRELS'
                    ? t.missionBarrels
                    : hud.mission.type === 'STREAK'
                    ? t.missionStreak
                    : hud.mission.type === 'SHRINE'
                    ? t.missionShrine
                    : t.missionCrates}
                  :{' '}
                  {hud.mission.completed
                    ? '✓'
                    : `${hud.mission.progress}/${hud.mission.target}`}
                </span>

                {hud.collectedRelics.length > 0 && (
                  <div className="flex items-center gap-1 ml-1">
                    {hud.collectedRelics.map((rId, idx) => {
                      const rInfo = t.relics.find((r) => r.id === rId) || t.relics[0];
                      return (
                        <span
                          key={`${rId}-${idx}`}
                          title={`${rInfo.title}: ${rInfo.desc}`}
                          className="inline-flex items-center justify-center w-5 h-5 rounded bg-slate-900 border border-purple-500/50 text-xs"
                        >
                          {rInfo.icon}
                        </span>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* Правый блок: Кнопки Звука, Языка и Паузы (pointer-events-auto) */}
            <div className="pointer-events-auto flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleToggleLanguage}
                className="px-2.5 py-1.5 rounded-lg bg-slate-900/95 border border-slate-700 hover:border-cyan-400 text-xs font-bold text-slate-200 transition-transform active:scale-95 whitespace-nowrap shrink-0 cursor-pointer"
              >
                {lang.toUpperCase()}
              </button>

              <button
                type="button"
                onClick={handleToggleMute}
                aria-label="Toggle Sound"
                className={`px-3 py-1.5 rounded-lg border text-xs font-bold transition-transform active:scale-95 whitespace-nowrap shrink-0 cursor-pointer ${
                  isMuted
                    ? 'bg-rose-950/90 border-rose-500/70 text-rose-200'
                    : 'bg-slate-900/95 border-slate-700 hover:border-cyan-400 text-cyan-300'
                }`}
              >
                {isMuted ? '🔇 OFF' : '🔊 ON'}
              </button>

              <button
                type="button"
                onClick={handleTogglePause}
                aria-label="Pause Game"
                className="px-3 py-1.5 rounded-lg bg-slate-900/95 border border-slate-700 hover:border-cyan-400 text-xs font-bold text-white transition-transform active:scale-95 whitespace-nowrap shrink-0 cursor-pointer"
              >
                ⏸
              </button>
            </div>
          </div>

          {/* Центральная шкала ПЕРЕГРУЗКА / КОМБО + 2 Кнопки Rewarded-бустеров в углу HUD */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            {/* Шкала ЭВОЛЮЦИИ БОМБ (20 уровней + прогресс до следующего цвета/механики) */}
            <div className="flex-1 min-w-[230px] max-w-xl bg-slate-950/90 border border-slate-800 rounded-xl px-3 py-1.5 shadow-md">
              <div className="flex items-center justify-between gap-2 text-[11px] font-extrabold tracking-wide mb-0.5">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="text-white truncate">{tierTitle}</span>
                  {hud.superchargeReady && (
                    <span className="text-amber-300 font-black animate-pulse whitespace-nowrap">
                      {t.superchargeReady}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2 tabular-nums shrink-0">
                  {hud.isEnraged && (
                    <span className="hidden sm:inline text-rose-400 font-bold">{t.enrageBadge}</span>
                  )}
                  <span className="text-cyan-300">
                    {hud.weaponTier >= 20 ? `MAX · ${hud.nextTierProgress}%` : `${hud.nextTierProgress}%`}
                  </span>
                </div>
              </div>

              <div className="relative w-full h-2.5 bg-slate-900 rounded-full overflow-hidden border border-slate-800">
                <div
                  className={`h-full bg-gradient-to-r ${tierAccentClass} transition-transform duration-150 origin-left`}
                  style={{
                    transform: `scaleX(${Math.max(0.03, hud.nextTierProgress / 100)})`,
                  }}
                />
              </div>

              <div className="mt-0.5 flex items-center justify-between text-[10px] text-slate-300/90 font-semibold">
                <span className="truncate">✦ {tierPerk}</span>
                <span className="text-slate-400 tabular-nums shrink-0 ml-2">
                  {hud.weaponTier}/20
                </span>
              </div>
            </div>

            {/* Кнопка Квантового Рывка + 2 яркие кнопки Rewarded-бустеров в углу HUD */}
            <div className="pointer-events-auto flex items-center gap-2">
              <button
                type="button"
                onClick={() => engineRef.current?.triggerQuantumDash()}
                disabled={hud.dashCooldownLeft > 0}
                className={`hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl border shadow-lg transition-transform active:scale-95 cursor-pointer whitespace-nowrap shrink-0 ${
                  hud.dashCooldownLeft > 0
                    ? 'bg-slate-900/90 border-slate-700 text-slate-400'
                    : 'bg-gradient-to-r from-cyan-900/95 to-teal-950/95 border-cyan-400/80 hover:border-cyan-300 text-cyan-200'
                }`}
              >
                <span className="text-xs font-black">
                  ⚡ {t.dashBtnLabel}
                  {hud.dashCooldownLeft > 0 ? ` (${hud.dashCooldownLeft}s)` : ' [Shift/E]'}
                </span>
              </button>

              <button
                type="button"
                onClick={handleRewardedLightning}
                className="group flex items-center gap-2 px-3 py-1.5 rounded-xl bg-gradient-to-r from-sky-900/95 to-indigo-950/95 border border-sky-400/70 hover:border-sky-300 shadow-lg transition-transform active:scale-95 cursor-pointer whitespace-nowrap shrink-0"
              >
                <span className="inline-flex items-center justify-center w-5 h-5 rounded-md bg-sky-400 text-slate-950 font-black text-[11px]">
                  ▶
                </span>
                <div className="text-left leading-tight">
                  <div className="text-xs font-extrabold text-sky-200 group-hover:text-white">
                    ⚡ {t.boosterLightning}
                    {hud.lightningBoosterLeft > 0 ? ` [${hud.lightningBoosterLeft}s]` : ''}
                  </div>
                  <div className="hidden sm:block text-[10px] text-sky-300/80">
                    {t.boosterLightningSub}
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={handleRewardedOrbital}
                className="group flex items-center gap-2 px-3 py-1.5 rounded-xl bg-gradient-to-r from-rose-900/95 to-amber-950/95 border border-amber-400/70 hover:border-amber-300 shadow-lg transition-transform active:scale-95 cursor-pointer whitespace-nowrap shrink-0"
              >
                <span className="inline-flex items-center justify-center w-5 h-5 rounded-md bg-amber-400 text-slate-950 font-black text-[11px]">
                  ▶
                </span>
                <div className="text-left leading-tight">
                  <div className="text-xs font-extrabold text-amber-200 group-hover:text-white">
                    🚀 {t.boosterOrbital}
                  </div>
                  <div className="hidden sm:block text-[10px] text-amber-300/80">
                    {t.boosterOrbitalSub}
                  </div>
                </div>
              </button>
            </div>
          </div>

          {/* ПОЛОСА ЗДОРОВЬЯ БОССА И ТАЙМЕР ПРИЗЫВА 3 УРОДЦЕВ (появляется каждые 2 уровня!) */}
          {hud.boss && (
            <div className="mx-auto w-full max-w-md bg-slate-950/92 border border-rose-500/70 rounded-xl px-3 py-1.5 shadow-xl">
              <div className="flex items-center justify-between gap-2 text-[11px] font-black tracking-wide mb-1">
                <span className="text-rose-300 truncate">{hud.boss.name}</span>
                <div className="flex items-center gap-2 tabular-nums shrink-0">
                  <span
                    className={`px-1.5 py-0.5 rounded text-[10px] font-extrabold ${
                      hud.boss.summonCountdown <= 4
                        ? 'bg-rose-600 text-white animate-pulse'
                        : 'bg-slate-800 text-amber-300'
                    }`}
                  >
                    👹 {t.bossNextSummonLabel}: {hud.boss.summonCountdown}s
                  </span>
                  <span className="text-white">
                    {hud.boss.hp}/{hud.boss.maxHp} HP
                  </span>
                </div>
              </div>
              <div className="relative w-full h-2.5 bg-slate-900 rounded-full overflow-hidden border border-rose-900/80">
                <div
                  className="h-full bg-gradient-to-r from-red-700 via-rose-500 to-amber-400 transition-transform duration-150 origin-left"
                  style={{
                    transform: `scaleX(${Math.max(0.03, hud.boss.hp / Math.max(1, hud.boss.maxHp))})`,
                  }}
                />
              </div>
            </div>
          )}

          {/* БЛИЦ-КОНТРАКТ ПЕРВЫХ 10 СЕКУНД (мгновенная микро-цель старта сектора) */}
          {hud.blitzContract && hud.blitzContract.active && (
            <div className="flex justify-center pt-0.5">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-slate-950/92 border border-amber-400/75 shadow-[0_0_16px_rgba(251,191,36,0.3)] text-[11px] sm:text-xs font-extrabold text-amber-200 tabular-nums">
                <span>⚡ {t.blitzContractTitle}:</span>
                <span className="text-white">
                  {hud.blitzContract.kind === 'DOUBLE_HIT'
                    ? t.blitzContractDouble
                    : t.blitzContractBarrel}
                </span>
                <span className="px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 font-black">
                  {Math.max(1, Math.ceil(hud.blitzContract.timer))}s
                </span>
              </div>
            </div>
          )}

          {/* Компактное уведомление при активации красной шок-плиты на арене */}
          {hud.trapNotice && (
            <div className="flex justify-center pt-0.5">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-rose-950/95 border border-rose-400/80 shadow-[0_0_16px_rgba(251,113,133,0.35)] text-[11px] sm:text-xs font-extrabold text-rose-100">
                <span>{hud.trapNotice}</span>
              </div>
            </div>
          )}
        </header>
      )}

      {/* =====================================================================
          МОБИЛЬНОЕ СЕНСОРНОЕ УПРАВЛЕНИЕ (Виртуальный стик слева + крупная кнопка БОМБА справа)
          На ПК скрыто, пока пользователь не коснётся сенсорного экрана (или на мобильной ширине)
          ===================================================================== */}
      {uiState === 'PLAYING' && (
        <div
          className={`pointer-events-none fixed bottom-0 left-0 right-0 z-20 flex items-end justify-between px-5 pb-4 sm:px-8 sm:pb-6 ${
            isTouchMode ? 'flex' : 'flex md:hidden'
          }`}
        >
          {/* Виртуальный стик в левой нижней части экрана */}
          <div
            ref={stickBaseRef}
            onPointerDown={handleStickPointerDown}
            onPointerMove={handleStickPointerMove}
            onPointerUp={handleStickPointerUp}
            onPointerCancel={handleStickPointerUp}
            className="pointer-events-auto relative w-28 h-28 sm:w-32 sm:h-32 rounded-full bg-slate-900/75 border-2 border-cyan-400/50 shadow-xl flex items-center justify-center touch-none"
          >
            {/* Перекрестие направлений */}
            <div className="w-16 h-16 rounded-full border border-slate-700/70" />
            {/* Головка стика */}
            <div
              className="absolute w-12 h-12 rounded-full bg-gradient-to-br from-cyan-300 to-sky-500 border-2 border-white shadow-md"
              style={{
                transform: `translate3d(${stickKnob.x}px, ${stickKnob.y}px, 0)`,
              }}
            />
          </div>

          {/* Кнопки «РЫВОК» и «БОМБА» в правой нижней части */}
          <div className="pointer-events-auto flex items-end gap-3 sm:gap-4">
            <button
              type="button"
              onPointerDown={(e) => {
                e.preventDefault();
                engineRef.current?.triggerQuantumDash();
              }}
              className={`w-16 h-16 sm:w-20 sm:h-20 rounded-full border-2 shadow-xl flex flex-col items-center justify-center active:scale-90 transition-transform touch-none cursor-pointer ${
                hud.dashCooldownLeft > 0
                  ? 'bg-slate-900/85 border-slate-600 text-slate-400'
                  : 'bg-gradient-to-br from-cyan-400 via-sky-500 to-indigo-600 border-white/90 text-white'
              }`}
            >
              <span className="text-lg sm:text-xl leading-none">⚡</span>
              <span className="mt-0.5 text-[10px] sm:text-xs font-black tracking-wide">
                {hud.dashCooldownLeft > 0 ? `${hud.dashCooldownLeft}s` : t.dashBtnLabel}
              </span>
            </button>

            <button
              type="button"
              onPointerDown={(e) => {
                e.preventDefault();
                engineRef.current?.placeBomb();
              }}
              className="w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-gradient-to-br from-rose-500 via-pink-600 to-amber-500 border-4 border-white/90 shadow-2xl flex flex-col items-center justify-center active:scale-90 transition-transform touch-none cursor-pointer"
            >
              <span className="text-2xl sm:text-3xl leading-none">💣</span>
              <span className="mt-1 text-xs sm:text-sm font-black tracking-wider text-white">
                {t.bombBtnLabel}
              </span>
            </button>
          </div>
        </div>
      )}

      {/* Ненавязчивая строка управления для ПК в самом низу */}
      {uiState === 'PLAYING' && !isTouchMode && (
        <div className="pointer-events-none hidden md:flex fixed bottom-1.5 left-0 right-0 z-10 justify-center">
          <div className="text-[11px] font-medium text-slate-400/90 bg-slate-950/80 px-3 py-0.5 rounded-md border border-slate-800/80">
            {t.controlsHintDesktop}
          </div>
        </div>
      )}

      {/* =====================================================================
          СТАРТОВЫЙ ЭКРАН (TITLE SCREEN) С БЕСПОК SVG-ЛОГОТИПОМ И КНОПКОЙ ИГРАТЬ
          ===================================================================== */}
      {uiState === 'TITLE' && (
        <div className="absolute inset-0 z-30 flex items-center justify-center bg-slate-950/75 p-4">
          {/* Верхняя панель языка и звука на стартовом экране */}
          <div className="absolute top-4 right-4 flex items-center gap-2">
            <button
              type="button"
              onClick={handleToggleLanguage}
              className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 hover:border-cyan-400 text-xs font-bold text-slate-200 cursor-pointer"
            >
              🌐 {lang.toUpperCase()}
            </button>
            <button
              type="button"
              onClick={handleToggleMute}
              className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 hover:border-cyan-400 text-xs font-bold text-cyan-300 cursor-pointer"
            >
              {isMuted ? '🔇 OFF' : '🔊 ON'}
            </button>
          </div>

          <div className="w-full max-w-xl max-h-[94vh] overflow-y-auto bg-slate-900/95 border border-slate-800 rounded-2xl p-5 sm:p-7 shadow-2xl text-center">
            {/* Кастомная векторная SVG-эмблема Бомбергёрл и логотип */}
            <div className="mx-auto mb-3 w-16 h-16 flex items-center justify-center rounded-2xl bg-slate-950 border border-cyan-400/40 shadow-inner">
              <svg viewBox="0 0 80 80" className="w-13 h-13">
                <defs>
                  <radialGradient id="bombGlow" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#00F5D4" />
                    <stop offset="60%" stopColor="#38BDF8" />
                    <stop offset="100%" stopColor="#1E1B4B" />
                  </radialGradient>
                </defs>
                {/* Энергетическая сфера */}
                <circle cx="40" cy="44" r="22" fill="url(#bombGlow)" stroke="#FFFFFF" strokeWidth="2.5" />
                {/* Кибер-визор Бомбергёрл */}
                <rect x="26" y="37" width="28" height="12" rx="5" fill="#0F172A" />
                <rect x="31" y="40" width="5" height="6" rx="1" fill="#00F5D4" />
                <rect x="44" y="40" width="5" height="6" rx="1" fill="#00F5D4" />
                {/* Неоновый хвостик-фитиль */}
                <path
                  d="M40 22 Q54 10 62 18"
                  fill="none"
                  stroke="#FF2A85"
                  strokeWidth="5"
                  strokeLinecap="round"
                />
                <circle cx="63" cy="18" r="4.5" fill="#FBBF24" />
              </svg>
            </div>

            <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-white">
              {t.titleMain}
            </h1>
            <p className="mt-0.5 text-sm sm:text-base font-extrabold tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 via-fuchsia-400 to-amber-300">
              {t.titleSub}
            </p>

            {/* Рекорд игрока */}
            {hud.bestScore > 0 && (
              <div className="mt-2 text-xs font-bold text-amber-300 tabular-nums">
                {t.bestScore}: {hud.bestScore}
              </div>
            )}

            {/* Сюжетная завязка: Глава I */}
            <div className="mt-3.5 text-left rounded-xl bg-slate-950/85 border border-cyan-500/30 px-3.5 py-2.5">
              <div className="flex items-center justify-between gap-2 text-[10px] font-black tracking-wider text-cyan-300">
                <span>📡 {t.storyBriefPrefix}</span>
                <span className="text-slate-400">{t.storyChapters[0].title}</span>
              </div>
              <p className="mt-1 text-xs text-slate-200 leading-relaxed">
                {t.storyChapters[0].brief}
              </p>
            </div>

            {/* Выбор из 3 уровней сложности: Новичок, Бывалый, Кошмар */}
            <div className="mt-3.5 text-left">
              <div className="text-[11px] font-extrabold tracking-wider text-slate-400 mb-2">
                {t.difficultyLabel}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {t.difficultyOptions.map((opt) => {
                  const selected = difficulty === opt.id;
                  const activeClasses =
                    opt.id === 'EASY'
                      ? 'border-emerald-400 bg-emerald-950/55 shadow-[0_0_16px_rgba(52,211,153,0.22)]'
                      : opt.id === 'HARD'
                      ? 'border-rose-400 bg-rose-950/55 shadow-[0_0_16px_rgba(251,113,133,0.24)]'
                      : 'border-cyan-400 bg-cyan-950/55 shadow-[0_0_16px_rgba(56,189,248,0.22)]';
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => handleSelectDifficulty(opt.id)}
                      className={`rounded-xl border p-2.5 text-left transition-all cursor-pointer active:scale-95 ${
                        selected
                          ? activeClasses
                          : 'border-slate-800 bg-slate-950/80 hover:border-slate-600'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-xs font-black text-white">
                          {opt.icon} {opt.title}
                        </span>
                        {selected && (
                          <span className="text-[10px] font-black text-cyan-300">✓</span>
                        )}
                      </div>
                      <p className="mt-1 text-[11px] text-slate-300 leading-snug">{opt.desc}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Ступени Эволюции Оружия (20 уровней) */}
            <div className="mt-3.5 grid grid-cols-3 gap-2 text-left bg-slate-950/90 border border-slate-800/90 rounded-xl p-2.5">
              <div>
                <div className="text-xs font-black text-amber-400">🌈 LV. 1–18</div>
                <div className="text-[11px] text-slate-300 leading-snug mt-0.5">
                  {lang === 'ru' ? 'Тесла, Красная, Радуга' : 'Tesla, Red & Rainbow'}
                </div>
              </div>
              <div>
                <div className="text-xs font-black text-purple-300">⚫ LV. 19</div>
                <div className="text-[11px] text-slate-300 leading-snug mt-0.5">
                  {lang === 'ru' ? 'Чёрная Сингулярность' : 'Black Singularity'}
                </div>
              </div>
              <div>
                <div className="text-xs font-black text-sky-300">✨ LV. 20</div>
                <div className="text-[11px] text-slate-300 leading-snug mt-0.5">
                  {lang === 'ru' ? 'Астральный Шторм' : 'Astral Storm'}
                </div>
              </div>
            </div>

            {/* Главная кнопка старта / продолжения сохранённого забега */}
            {savedRun ? (
              <div className="mt-4 flex flex-col gap-2.5">
                <button
                  type="button"
                  onClick={handleContinueRun}
                  className="w-full py-3.5 px-6 rounded-xl bg-gradient-to-r from-emerald-400 via-cyan-400 to-sky-500 hover:from-emerald-300 hover:to-sky-400 text-slate-950 font-black shadow-xl transition-transform active:scale-95 cursor-pointer"
                >
                  <div className="text-base sm:text-lg tracking-wide">▶ {t.continueBtn}</div>
                  <div className="text-[11px] font-bold text-slate-950/85 mt-0.5 tabular-nums">
                    {t.continueSub
                      .replace('{stage}', String(savedRun.stage))
                      .replace('{score}', String(savedRun.score))
                      .replace(
                        '{tier}',
                        String(Math.max(1, Math.min(20, Math.floor(savedRun.overloadEnergy / 100) + 1)))
                      )}
                  </div>
                </button>
                <button
                  type="button"
                  onClick={handleStartGame}
                  className="w-full py-2.5 px-5 rounded-xl bg-slate-800/90 hover:bg-slate-700 border border-slate-700 text-slate-200 font-bold text-sm transition-transform active:scale-95 cursor-pointer"
                >
                  ↻ {t.newGameBtn}
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={handleStartGame}
                className="mt-4 w-full py-3.5 px-6 rounded-xl bg-gradient-to-r from-cyan-400 via-sky-400 to-indigo-500 hover:from-cyan-300 hover:to-indigo-400 text-slate-950 font-black text-lg tracking-wide shadow-xl transition-transform active:scale-95 cursor-pointer"
              >
                ▶ {t.playBtn}
              </button>
            )}

            {/* Строка подсказки управления */}
            <p className="mt-3 text-[11px] text-slate-400">
              {isTouchMode ? t.controlsHintMobile : t.controlsHintDesktop}
            </p>
          </div>
        </div>
      )}

      {/* =====================================================================
          МЕЖУРОВНЕВЫЙ ВЫБОР БОНУСА: 1 ИЗ 3 В ОДИН КЛИК (СРАЗУ СЛЕДУЮЩИЙ УРОВЕНЬ)
          ===================================================================== */}
      {hud.draftChoices.length > 0 && (
        <div className="absolute inset-0 z-40 flex items-center justify-center bg-slate-950/90 p-3 sm:p-5">
          <div className="w-full max-w-3xl max-h-[94vh] overflow-y-auto bg-slate-900 border border-slate-700/80 rounded-2xl p-5 sm:p-7 shadow-2xl">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-slate-400 tabular-nums">
              <span>
                {t.stage} {hud.stage} → {hud.stage + 1} ·{' '}
                <span className="text-cyan-300">
                  {t.biomeNames[Math.floor(hud.stage / 2) % t.biomeNames.length]}
                </span>
              </span>
              <span>
                {t.score}: <span className="text-white font-bold">{hud.score}</span>
              </span>
            </div>

            <h2 className="mt-2 text-xl sm:text-2xl font-black text-white tracking-tight text-balance">
              {t.relicDraftTitle}
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-slate-300">{t.relicDraftSub}</p>

            {/* Сюжетная сводка следующей главы / биома */}
            <div className="mt-3.5 rounded-xl bg-slate-950/85 border border-cyan-500/35 px-4 py-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-black text-cyan-300">
                <span>📡 {t.storyBriefPrefix}</span>
                <span className="text-slate-300">{nextChapter.title}</span>
              </div>
              <p className="mt-1 text-xs text-slate-200 leading-relaxed">{nextChapter.brief}</p>
            </div>

            {/* Реальные бонусы переноса уровня эволюции и мастерства на следующий этап */}
            {hud.nextStageCarryPerks.length > 0 && (
              <div className="mt-3 rounded-xl bg-emerald-950/40 border border-emerald-400/40 px-4 py-2.5">
                <div className="text-[11px] font-black tracking-wide text-emerald-300">
                  {t.nextStageCarryTitle}
                </div>
                <ul className="mt-1.5 space-y-1 text-xs text-emerald-100">
                  {hud.nextStageCarryPerks.map((perk, idx) => (
                    <li key={idx}>{perk}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* Трофей Босса (автоматически выдаётся после каждого чётного этапа с Боссом) */}
            {hud.bossTrophyAwarded && (
              <div className="mt-3 px-4 py-2.5 rounded-xl bg-amber-950/60 border border-amber-400/50 text-xs sm:text-sm font-bold text-amber-200">
                {t.bossTrophyBanner}
              </div>
            )}

            {/* Активные синергии сборки */}
            {hud.activeSynergies.length > 0 && (
              <div className="mt-3 rounded-xl bg-purple-950/35 border border-purple-400/40 px-4 py-2.5">
                <div className="text-[11px] font-black tracking-wide text-purple-300">
                  ✦ {t.synergiesHeading}
                </div>
                <div className="mt-1.5 flex flex-wrap gap-2">
                  {hud.activeSynergies.map((synId) => (
                    <span
                      key={synId}
                      className="text-xs text-purple-100 bg-slate-950/75 border border-purple-500/35 rounded-lg px-2.5 py-1"
                    >
                      <strong className="text-purple-300">{t.synergies[synId].title}:</strong>{' '}
                      {t.synergies[synId].desc}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Ровно 3 бонуса на выбор — клик сразу применяет и запускает следующий этап */}
            <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              {hud.draftChoices.map((choice) => {
                const isSupply = choice.kind === 'SUPPLY';
                const info = isSupply
                  ? t.supplyPerks.find((s) => s.id === choice.id) || t.supplyPerks[0]
                  : t.relics.find((r) => r.id === choice.id) || t.relics[0];
                return (
                  <button
                    key={`${choice.kind}-${choice.id}`}
                    type="button"
                    onClick={() => {
                      engineRef.current?.selectDraftChoice(choice);
                      setUiState('PLAYING');
                    }}
                    className={`group flex flex-col justify-between rounded-xl p-4 text-left transition-all duration-150 hover:-translate-y-0.5 active:scale-95 cursor-pointer border ${
                      isSupply
                        ? 'bg-slate-950/85 border-cyan-500/35 hover:border-cyan-400 hover:bg-cyan-950/40'
                        : 'bg-slate-950/85 border-purple-500/35 hover:border-purple-400 hover:bg-purple-950/40'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-3xl leading-none" aria-hidden="true">
                          {info.icon}
                        </span>
                        <span
                          className={`text-[11px] font-bold ${
                            isSupply ? 'text-cyan-300' : 'text-purple-300'
                          }`}
                        >
                          {isSupply ? t.interStageSupplyHeading : t.interStageRelicHeading}
                        </span>
                      </div>
                      <div className="mt-3 text-base font-extrabold text-white leading-snug">
                        {info.title}
                      </div>
                      <p className="mt-1.5 text-xs text-slate-300 leading-relaxed">
                        {info.desc}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Единственная дополнительная кнопка — бесплатный реролл тройки (если остался) */}
            {hud.draftRerollsLeft > 0 && (
              <div className="mt-5 flex justify-center">
                <button
                  type="button"
                  onClick={() => engineRef.current?.rerollInterLevelDraft()}
                  className="py-2 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-100 text-xs sm:text-sm font-bold transition-transform active:scale-95 cursor-pointer"
                >
                  ↻ {t.interStageRerollBtn} ({hud.draftRerollsLeft})
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* =====================================================================
          МОДАЛЬНОЕ ОКНО ПАУЗЫ
          ===================================================================== */}
      {uiState === 'PAUSED' && (
        <div className="absolute inset-0 z-30 flex items-center justify-center bg-slate-950/80 p-4">
          <div className="w-full max-w-sm bg-slate-900 border border-slate-800 rounded-2xl p-6 text-center shadow-2xl">
            <h2 className="text-2xl font-black text-white">{t.pauseTitle}</h2>
            <p className="mt-1 text-xs text-slate-400 tabular-nums">
              {t.stage} {hud.stage} · {t.score}: {hud.score} · {activeDifficultyInfo.icon} {activeDifficultyInfo.title}
              {hud.stageMastery > 0 ? ` · ⭐×${hud.stageMastery}` : ''}
            </p>

            <div className="mt-6 flex flex-col gap-3">
              <button
                type="button"
                onClick={handleTogglePause}
                className="w-full py-3 px-4 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-black text-sm transition-transform active:scale-95 cursor-pointer"
              >
                ▶ {t.resumeBtn}
              </button>

              <button
                type="button"
                onClick={handleRestartCurrentStageWithInterstitial}
                className="w-full py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-sm transition-transform active:scale-95 cursor-pointer"
              >
                ↻ {t.restartStageBtn} ({t.stage} {hud.stage})
              </button>

              <button
                type="button"
                onClick={handleNewGameFromPause}
                className="w-full py-2 px-4 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-400 hover:text-slate-200 font-semibold text-xs transition-transform active:scale-95 cursor-pointer"
              >
                ⟲ {t.newGameBtn}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          4. ЭКРАН ПОРАЖЕНИЯ (GAME OVER):
          Крупная кнопка «Возродиться со щитом (За рекламу)» и кнопка «Начать заново»
          ===================================================================== */}
      {uiState === 'GAME_OVER' && (
        <div className="absolute inset-0 z-30 flex items-center justify-center bg-slate-950/85 p-4">
          <div className="w-full max-w-md bg-slate-900 border border-rose-500/40 rounded-2xl p-6 sm:p-7 text-center shadow-2xl">
            <h2 className="text-2xl sm:text-3xl font-black text-rose-400">
              {t.gameOverTitle}
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-slate-400">
              {t.gameOverSub} · {activeDifficultyInfo.icon} {activeDifficultyInfo.title}
              {hud.stageMastery > 0 ? ` · ⭐×${hud.stageMastery}` : ''}
            </p>

            <div className="mt-5 flex items-center justify-around bg-slate-950 border border-slate-800 rounded-xl py-3 px-4 tabular-nums">
              <div>
                <div className="text-[11px] font-semibold text-slate-400">{t.score}</div>
                <div className="text-xl font-black text-white">{hud.score}</div>
              </div>
              <div className="h-8 w-px bg-slate-800" />
              <div>
                <div className="text-[11px] font-semibold text-slate-400">{t.bestScore}</div>
                <div className="text-xl font-black text-amber-300">{hud.bestScore}</div>
              </div>
              <div className="h-8 w-px bg-slate-800" />
              <div>
                <div className="text-[11px] font-semibold text-slate-400">{t.stage}</div>
                <div className="text-xl font-black text-cyan-300">{hud.stage}</div>
              </div>
            </div>

            <div className="mt-6 flex flex-col gap-3">
              {/* Крупная кнопка «Возродиться со щитом (За рекламу)» */}
              <button
                type="button"
                onClick={handleRewardedRevive}
                className="w-full py-3.5 px-5 rounded-xl bg-gradient-to-r from-emerald-400 via-teal-400 to-cyan-400 hover:from-emerald-300 hover:to-cyan-300 text-slate-950 font-black text-sm sm:text-base shadow-xl transition-transform active:scale-95 cursor-pointer"
              >
                <div>🎬 {t.reviveShieldBtn}</div>
                <div className="text-[11px] font-bold text-slate-900/80 mt-0.5">
                  {t.reviveShieldSub}
                </div>
              </button>

              {/* Кнопка «Начать уровень заново» (перезапускает только текущий этап) */}
              <button
                type="button"
                onClick={handleRestartCurrentStageWithInterstitial}
                className="w-full py-3 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-bold text-sm transition-transform active:scale-95 cursor-pointer"
              >
                ↻ {t.restartStageBtn} ({t.stage} {hud.stage})
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Блокировка интерфейса на время активного запроса рекламы и 1с лоадер вне ВК */}
      {adLocked && !adBannerActive && (
        <div className="fixed inset-0 z-[9998] bg-slate-950/55 backdrop-blur-[1px]" />
      )}

      {adBannerActive && (
        <div className="fixed inset-0 z-[9998] flex items-center justify-center bg-slate-950/90">
          <div className="bg-slate-900 border border-cyan-400/60 rounded-2xl px-6 py-5 text-center shadow-2xl">
            <div className="mx-auto mb-3 w-7 h-7 rounded-full border-2 border-cyan-400 border-t-transparent animate-spin" />
            <div className="text-sm font-black text-cyan-300">{t.adSimulating}</div>
            <div className="mt-1.5 text-xs text-slate-400">PlatformSDK.showRewardedAd()</div>
          </div>
        </div>
      )}

      {/* Уведомление при ошибке / отказе / таймауте Rewarded-рекламы поверх игры */}
      {adNotice && (
        <div className="fixed top-5 left-1/2 -translate-x-1/2 z-[9999] max-w-sm w-[90%] pointer-events-none">
          <div className="bg-slate-900/95 border border-rose-400/75 text-rose-200 text-xs sm:text-sm font-bold text-center px-4 py-3 rounded-xl shadow-2xl">
            {adNotice}
          </div>
        </div>
      )}
    </div>
  );
}
