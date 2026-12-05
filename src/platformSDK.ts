/**
 * ============================================================================
 * 1. ИЗОЛИРОВАННЫЙ МОДУЛЬ ПЛАТФОРМЫ (ВК Игры + задел под Яндекс Игры и ОК)
 * И СЛОВАРЬ ЛОКАЛИЗАЦИИ (RU / EN)
 * ============================================================================
 */

import { bridge } from './vkInit';

export type LangCode = 'ru' | 'en';
export type PlatformKind = 'vk' | 'yandex' | 'ok' | 'web';
export type DifficultyLevel = 'EASY' | 'NORMAL' | 'HARD';

export interface I18nStrings {
  titleMain: string;
  titleSub: string;
  playBtn: string;
  bestScore: string;
  score: string;
  stage: string;
  enemiesLeft: string;
  overloadLabel: string;
  tier1Name: string;
  tier2Name: string;
  tier3Name: string;
  tierNames: string[];
  tierPerks: string[];
  enrageBadge: string;
  superchargeReady: string;
  goldenChestHit: string;
  comboHitLabel: string;
  energyOrbPickup: string;
  tutorialPlaceBomb: string;
  portalOpenHint: string;
  boosterLightning: string;
  boosterLightningSub: string;
  boosterOrbital: string;
  boosterOrbitalSub: string;
  adSimulating: string;
  adRewardReady: string;
  adUnavailableNotice: string;
  controlsHintDesktop: string;
  controlsHintMobile: string;
  bombBtnLabel: string;
  pauseTitle: string;
  resumeBtn: string;
  restartBtn: string;
  gameOverTitle: string;
  gameOverSub: string;
  reviveShieldBtn: string;
  reviveShieldSub: string;
  stageClearTitle: string;
  stageClearSub: string;
  powerupBomb: string;
  powerupRange: string;
  powerupRangeMax: string;
  powerupSpeed: string;
  powerupElement: string;
  powerupShield: string;
  powerupFreeze: string;
  powerupStormCore: string;
  powerupRam: string;
  powerupRamBoost: string;
  powerupPhaseWall: string;
  ramActive: string;
  phaseActive: string;
  shieldActive: string;
  shieldBroken: string;
  enemyTypesTitle: string;
  enemyPatrol: string;
  enemySprinter: string;
  enemyGhost: string;
  enemyDodger: string;
  bossNames: string[];
  bossSpawned: string;
  bossSummonAlert: string;
  bossDefeated: string;
  bossNextSummonLabel: string;
  biomeNames: string[];
  dashBtnLabel: string;
  kickBtnLabel: string;
  dashTriggered: string;
  dashLowEnergy: string;
  streakLabel: string;
  barrelDetonated: string;
  shrineFreeBombs: string;
  shrineSuperconductor: string;
  shrineAegisHaste: string;
  missionCompleteToast: string;
  missionBarrels: string;
  missionStreak: string;
  missionShrine: string;
  missionCrates: string;
  relicDraftTitle: string;
  relicDraftSub: string;
  relicSelectBtn: string;
  interStageSupplyHeading: string;
  interStageRelicHeading: string;
  interStageRerollBtn: string;
  interStageContinueBtn: string;
  interStagePickHint: string;
  bossTrophyBanner: string;
  tsarReadyBadge: string;
  tsarPlacedToast: string;
  tsarBlastToast: string;
  tsarDangerBanner: string;
  apocalypseReadyBadge: string;
  apocalypseBanner: string;
  powerupRocket: string;
  rocketSalvoToast: string;
  fiveBombRechargeToast: string;
  tierDownLabel: string;
  difficultyLabel: string;
  difficultyOptions: Array<{
    id: DifficultyLevel;
    icon: string;
    title: string;
    desc: string;
  }>;
  storyBriefPrefix: string;
  nextStageCarryTitle: string;
  storyChapters: Array<{
    title: string;
    brief: string;
  }>;
  bombKickUnlockedToast: string;
  powerupBombKick: string;
  bossKickDropToast: string;
  lootBurnedToast: string;
  clutchHarvestToast: string;
  overdriveLabel: string;
  overdriveStartedToast: string;
  staggerBreakToast: string;
  bossCounterToast: string;
  teleportToast: string;
  trapArmedToast: string;
  trapNoticeBanner: string;
  trapStunnedToast: string;
  trapDischargedToast: string;
  blitzContractTitle: string;
  blitzContractDouble: string;
  blitzContractBarrel: string;
  blitzContractDoneToast: string;
  stageModifiersHeading: string;
  stageModifiers: Record<
    'ARMORED_CRATES' | 'VOLATILE_FUSES' | 'CRYO_FLOOR' | 'MAGNET_SURGE',
    { title: string; desc: string }
  >;
  synergiesHeading: string;
  synergies: Record<
    'KICK_CHAIN' | 'DASH_SHATTER' | 'RAM_LAUNCH' | 'CLUTCH_HARVEST',
    { title: string; desc: string }
  >;
  supplyPerks: Array<{
    id: string;
    icon: string;
    title: string;
    desc: string;
  }>;
  relics: Array<{
    id: string;
    icon: string;
    title: string;
    desc: string;
  }>;
  continueBtn: string;
  continueSub: string;
  newGameBtn: string;
  restartStageBtn: string;
  savedRunBadge: string;
}

export const I18N: Record<LangCode, I18nStrings> = {
  ru: {
    titleMain: 'БОМБЕРГЁРЛ',
    titleSub: 'ШТОРМ ВЗРЫВОВ',
    playBtn: 'ИГРАТЬ',
    bestScore: 'РЕКОРД',
    score: 'СЧЁТ',
    stage: 'ЭТАП',
    enemiesLeft: 'ВРАГИ',
    overloadLabel: 'ЭВОЛЮЦИЯ БОМБ',
    tier1Name: 'УР. 1/20 · ПЛАЗМА I',
    tier2Name: 'УР. 10/20 · ИНДИГО-РЕЗОНАНС',
    tier3Name: 'УР. 20/20 · АСТРАЛЬНЫЙ ШТОРМ',
    tierNames: [
      'УР. 1/20 · ОГНЕННАЯ ПЛАЗМА',
      'УР. 2/20 · СОЛНЕЧНЫЙ ВСПЛЕСК',
      'УР. 3/20 · ЯНТАРНЫЙ ЗАРЯД',
      'УР. 4/20 · ЛАЙМОВАЯ ВОЛНА',
      'УР. 5/20 · ИЗУМРУДНЫЙ ИМПУЛЬС',
      'УР. 6/20 · МЯТНЫЙ КАТАЛИЗАТОР',
      'УР. 7/20 · КРИО-ПЛАЗМА',
      'УР. 8/20 · САПФИРОВЫЙ ФОРСАЖ',
      'УР. 9/20 · СТИХИЯ МОЛНИИ',
      'УР. 10/20 · ИНДИГО-РЕЗОНАНС',
      'УР. 11/20 · УЛЬТРАФИОЛЕТ',
      'УР. 12/20 · МАДЖЕНТА-РАЗРЯД',
      'УР. 13/20 · РОЗОВАЯ ПЛАЗМА',
      'УР. 14/20 · КРАСНАЯ ЭЛЕКТРОБОМБА',
      'УР. 15/20 · РУБИНОВЫЙ ПРОБОЙ',
      'УР. 16/20 · ПЛАТИНОВЫЙ ИМПУЛЬС',
      'УР. 17/20 · РАДУЖНАЯ ПРИЗМА',
      'УР. 18/20 · ЗОЛОТАЯ СВЕРХНОВАЯ',
      'УР. 19/20 · ЧЁРНАЯ СИНГУЛЯРНОСТЬ',
      'УР. 20/20 · АСТРАЛЬНЫЙ ШТОРМ',
    ],
    tierPerks: [
      'Базовый точный взрыв (1 бомба · радиус 1)',
      '+25% очков за разрушение блоков',
      'Мгновенная цепная детонация (0.08с)',
      'Цепная волна получает +1 к радиусу',
      'Отталкивание оглушённых врагов на 1 клетку',
      'Бочка или кристалл даёт +1 радиус следующей бомбе',
      'Убийство врага сбрасывает 35% отката Рывка',
      'Форсаж +22% к скорости бега после взрыва',
      'Цепные молнии бьют по врагам рядом (2.1с)',
      'Молнии пробивают 1 колонну за взрывом',
      'Двойные ветвистые дуги молний (2.6с)',
      'Каждая 3-я точная волна даёт Суперзаряд',
      'Усиленный резонанс комбо и ударная волна',
      'Красное высокое напряжение +145% ширины дуги',
      'Лучи пробивают разрушаемые ящики насквозь',
      'Дальние дуги молний 3.2 кл. (2.8с стан)',
      'Радужная призма · +кристаллы за серию x3',
      'Увеличенный базовый радиус взрыва +1',
      'Чёрная молния пробивает ящики и рвёт броню',
      'Астральные переплетения бьют по ящикам и дают Овердрайв',
    ],
    enrageBadge: 'ЯРОСТЬ ВРАГОВ',
    superchargeReady: '⚡ СУПЕР-ЗАРЯД',
    goldenChestHit: '✨ ЗОЛОТОЙ СУНДУК +75 ⚡',
    comboHitLabel: 'КОМБО',
    energyOrbPickup: '+24 ⚡ ЗАРЯД',
    tutorialPlaceBomb: 'Поставь бомбу!',
    portalOpenHint: 'ПОРТАЛ ОТКРЫТ! ВОЙДИ В НЕГО!',
    boosterLightning: 'Стихия Молнии (30с)',
    boosterLightningSub: 'Цепные молнии + Гипервзрыв',
    boosterOrbital: 'Орбитальный залп',
    boosterOrbitalSub: '3 самонаводящиеся бомбы',
    adSimulating: 'Показ рекламного ролика...',
    adRewardReady: 'Бонус активирован!',
    adUnavailableNotice: 'Реклама сейчас недоступна, попробуйте позже',
    controlsHintDesktop:
      'WASD / Стрелки — Движение (толкни бомбу — Пинок)  ·  Пробел — Бомба  ·  Shift / E — Рывок  ·  Esc — Пауза',
    controlsHintMobile: 'Левый стик — Движение (толкни бомбу для пинка)  ·  БОМБА и ⚡ РЫВОК справа',
    bombBtnLabel: 'БОМБА',
    pauseTitle: 'ПАУЗА',
    resumeBtn: 'Продолжить бой',
    restartBtn: 'Начать уровень заново',
    continueBtn: 'ПРОДОЛЖИТЬ ЗАБЕГ',
    continueSub: 'Этап {stage} · Счёт {score} · Ур. {tier}/20',
    newGameBtn: 'Новая игра (Этап 1)',
    restartStageBtn: 'Начать уровень заново',
    savedRunBadge: 'СОХРАНЁННЫЙ ПРОГРЕСС',
    gameOverTitle: 'АРЕНА ПОТЕРЯНА',
    gameOverSub: 'Кибер-броня критически повреждена',
    reviveShieldBtn: 'Возродиться со щитом (За рекламу)',
    reviveShieldSub: 'Очистка клеток вокруг + 5 сек неуязвимости',
    stageClearTitle: 'СЕКТОР ЗАЧИЩЕН!',
    stageClearSub: 'Прыжок в квантовый портал...',
    powerupBomb: '+1 БОМБА!',
    powerupRange: '+1 РАДИУС ВЗРЫВА!',
    powerupRangeMax: 'МАКС. РАДИУС! +250',
    powerupSpeed: '+СКОРОСТЬ РОЛИКОВ!',
    powerupElement: 'СФЕРА СТИХИИ МОЛНИИ!',
    powerupShield: 'ЭНЕРГОЩИТ АКТИВЕН!',
    powerupFreeze: 'КРИО-ИМПУЛЬС! ВРАГИ ЗАМОРОЖЕНЫ!',
    powerupStormCore: 'ЯДРО ШТОРМА! РАЗРЯД МОЛНИЙ +300',
    powerupRam: 'ТАРАН БЛОКОВ! (3 УДАРА)',
    powerupRamBoost: 'ТАРАН УСИЛЕН! +200',
    powerupPhaseWall: 'ПРОХОД СКВОЗЬ СТЕНЫ (10С)!',
    ramActive: 'ТАРАН',
    phaseActive: 'СТЕНЫ',
    shieldActive: 'ЩИТ',
    shieldBroken: 'ЩИТ ПОГЛОТИЛ УДАР!',
    enemyTypesTitle: 'КЛАССЫ ПРОТИВНИКОВ',
    enemyPatrol: 'Патрульный дрон',
    enemySprinter: 'Кибер-спринтер',
    enemyGhost: 'Фазовый призрак',
    enemyDodger: 'Подрывник-тактик',
    bossNames: [
      '👹 ЖЕЛЕЗНЫЙ ЦИКЛОП',
      '🐙 КИСЛОТНЫЙ КРАКЕН',
      '🔥 ОГНЕННЫЙ ДЕМОН',
      '🕷 ПАУК-ПОЖИРАТЕЛЬ',
      '👁 ПОВЕЛИТЕЛЬ БЕЗДНЫ',
    ],
    bossSpawned: '⚠ БОСС НА АРЕНЕ!',
    bossSummonAlert: '👹 +3 УРОДЦА!',
    bossDefeated: '💀 БОСС ПОВЕРЖЕН!',
    bossNextSummonLabel: '3 уродца',
    biomeNames: [
      'КИБЕР-БУНКЕР',
      'КИСЛОТНЫЙ РЕАКТОР',
      'МАГМОВОЕ ЯДРО',
      'КРИО-ГНЕЗДО',
      'АСТРАЛЬНАЯ БЕЗДНА',
    ],
    dashBtnLabel: 'РЫВОК',
    kickBtnLabel: 'ПИНОК',
    dashTriggered: '⚡ КВАНТОВЫЙ РЫВОК!',
    dashLowEnergy: 'НУЖНО +6 ⚡',
    streakLabel: 'СЕРИЯ',
    barrelDetonated: '💥 РЕАКТОР-БОЧКА +22 ⚡',
    shrineFreeBombs: '⛩ АЛТАРЬ: БЕСПЛАТНЫЕ БОМБЫ (12С)!',
    shrineSuperconductor: '⛩ АЛТАРЬ: x2 ЭНЕРГИЯ (12С)!',
    shrineAegisHaste: '⛩ АЛТАРЬ: ЩИТ + УСКОРЕНИЕ!',
    missionCompleteToast: '🎯 МИССИЯ ВЫПОЛНЕНА! +65 ⚡',
    missionBarrels: 'Подорвать реактор-бочки',
    missionStreak: 'Серия точных взрывов подряд',
    missionShrine: 'Активировать Алтарь Стихий',
    missionCrates: 'Разрушить блоки точными взрывами',
    relicDraftTitle: 'СЕКТОР ЗАЧИЩЕН · ВЫБЕРИ БОНУС',
    relicDraftSub: 'Нажми на 1 из 3 бонусов — сразу в следующий этап',
    relicSelectBtn: 'ВЫБРАТЬ',
    interStageSupplyHeading: 'На старт этапа',
    interStageRelicHeading: 'На весь забег',
    interStageRerollBtn: 'Обновить выбор',
    interStageContinueBtn: 'В бой · Этап',
    interStagePickHint: 'Выбери 1 из 3 бонусов',
    bossTrophyBanner: '👑 Трофей Босса: +1 Макс. Бомба · +60⚡ Энергии · +1 Бесплатное обновление',
    tsarReadyBadge: 'ЦАРЬ-БОМБА!',
    tsarPlacedToast: '☢ DANGER! ЦАРЬ-БОМБА!',
    tsarBlastToast: '☢ ЦАРЬ-ПРОБОЙ!',
    tsarDangerBanner: 'DANGER! Царь-Бомба!',
    apocalypseReadyBadge: 'АПОКАЛИПСИС!',
    apocalypseBanner: 'Штормовой Апокалипсис',
    powerupRocket: '🚀 +3 БОМБЫ-РАКЕТНИЦЫ!',
    rocketSalvoToast: '🚀 РАКЕТНЫЙ ЗАЛП!',
    fiveBombRechargeToast: '⚡ 5 БОМБ ПОДРЯД! +60⚡',
    tierDownLabel: '⬇ УР.',
    difficultyLabel: 'УРОВЕНЬ СЛОЖНОСТИ',
    difficultyOptions: [
      {
        id: 'EASY',
        icon: '🟢',
        title: 'Новичок',
        desc: 'Автономные патрули · медленные телеграфы боссов (1.6с) · без модификаторов · защита лута 2.2с',
      },
      {
        id: 'NORMAL',
        icon: '⚡',
        title: 'Бывалый',
        desc: 'Фланговый ИИ и уклонение от бомб · контр-атаки боссов · 1 модификатор этапа · сгорание лута 1.4с',
      },
      {
        id: 'HARD',
        icon: '🔥',
        title: 'Кошмар',
        desc: 'ИИ окружает флангами · 2 модификатора арены · фаза босса на 50% HP · ×1.5 очки',
      },
    ],
    storyBriefPrefix: 'СВЯЗЬ ШТАБА',
    nextStageCarryTitle: 'Бонус перехода на следующий этап',
    storyChapters: [
      {
        title: 'Глава I · Взлом Кибер-Бункера',
        brief: 'Корпорация «Нексус» захватила энергосеть города. Начинай с одной базовой бомбы, рви периметр через бочки и сокруши Железного Циклопа.',
      },
      {
        title: 'Глава II · Утечка в Кислотном Реакторе',
        brief: 'Ты внутри токсичных шлюзов! Береги выпавший лут от огня, лови врагов в шок-плиты и разнеси Кислотного Кракена.',
      },
      {
        title: 'Глава III · Перегрев Магмового Ядра',
        brief: 'Критическая температура! Огненный Демон бьёт по линиям с телеграфом — срывай его замах точным взрывом!',
      },
      {
        title: 'Глава IV · Ледяной Инкубатор',
        brief: 'В глубине скрыто Крио-Гнездо. Используй квантовые телепорты для флангов и перехитри Паука-Пожирателя.',
      },
      {
        title: 'Глава V · Разлом Астральной Бездны',
        brief: 'Финальный рубеж! Повелитель Бездны координирует всю орду. Собери синергию, разгони Овердрайв и закрой портал!',
      },
    ],
    bombKickUnlockedToast: '🥾 Пинок бомбы с 1-й секунды: просто толкни бомбу при движении!',
    powerupBombKick: '🥾 БРОСОК БОМБЫ ПОЛУЧЕН!',
    bossKickDropToast: '🥾 ИТЕМ С БОССА!',
    lootBurnedToast: '🔥 ЛУТ СГОРЕЛ В ОГНЕ!',
    clutchHarvestToast: '⚡ УСПЕЛА! ×2 ЭНЕРГИЯ!',
    overdriveLabel: 'ОВЕРДРАЙВ',
    overdriveStartedToast: '🔥 ОВЕРДРАЙВ! УСКОРЕНИЕ И ДУГИ!',
    staggerBreakToast: '⚡ СРЫВ АТАКИ! +КРИСТАЛЛ!',
    bossCounterToast: '⚠ КОНТР-АТАКА БОССА!',
    teleportToast: '🌀 КВАНТ-ТЕЛЕПОРТ!',
    trapArmedToast: '⚡ ШОК-ПЛИТА 1.4с!',
    trapNoticeBanner: '🔴 ШОК-ПЛИТА: через 1.4с ударит крестом (±2 кл.) и оглушит врагов!',
    trapStunnedToast: '⚡ ОГЛУШЕНО ×{n}!',
    trapDischargedToast: '⚡ ШОК-ИМПУЛЬС!',
    blitzContractTitle: 'БЛИЦ-ЦЕЛЬ (10с)',
    blitzContractDouble: 'Двойной удар: 2 цели за одну волну',
    blitzContractBarrel: 'Подрыв бочки или врага за 10с',
    blitzContractDoneToast: '⚡ БЛИЦ ВЫПОЛНЕН! ОВЕРДРАЙВ +65⚡!',
    stageModifiersHeading: 'Модификаторы сектора',
    stageModifiers: {
      ARMORED_CRATES: {
        title: 'Бронированные блоки',
        desc: 'Часть ящиков требует 2 взрыва для разрушения',
      },
      VOLATILE_FUSES: {
        title: 'Взрывные фитили',
        desc: 'Бомбы детонируют на 20% быстрее',
      },
      CRYO_FLOOR: {
        title: 'Крио-закалка',
        desc: 'Враги выходят из оглушения и шока на 25% быстрее',
      },
      MAGNET_SURGE: {
        title: 'Охота дронов',
        desc: 'Враги агрессивнее сжимают фланги вокруг игрока',
      },
    },
    synergiesHeading: 'Синергии сборки',
    synergies: {
      KICK_CHAIN: {
        title: 'Боулинг-Детонация',
        desc: 'Пинок бомбы + Цепной Детонатор: столкновение бомб даёт сверх-взрыв (+1 радиус)',
      },
      DASH_SHATTER: {
        title: 'Хрустальный Раскол',
        desc: 'Рывок + Крио-волна: рывок сквозь оглушённого врага раскалывает цель',
      },
      RAM_LAUNCH: {
        title: 'Таранный Толчок',
        desc: 'Таран + Пинок: блоки ломаются за 2 удара вместо 3',
      },
      CLUTCH_HARVEST: {
        title: 'Опасная Добыча',
        desc: 'Реактор: подбор кристалла рядом с тикающей бомбой даёт ×2 энергии',
      },
    },
    supplyPerks: [
      {
        id: 'AMMO_PACK',
        icon: '💣',
        title: 'Боекомплект + Заряд',
        desc: '+1 к максимуму бомб и +40⚡ энергии эволюции прямо на старте.',
      },
      {
        id: 'EVOLUTION_SURGE',
        icon: '⚡',
        title: 'Скачок Эволюции',
        desc: '+85⚡ энергии и золотой Суперзаряд первой бомбы.',
      },
      {
        id: 'TACTICAL_KIT',
        icon: '🛡',
        title: 'Тактический Щит',
        desc: 'Восстанавливает Энергощит и 12 сек бесплатных бомб без расхода энергии.',
      },
      {
        id: 'PHANTOM_ENTRY',
        icon: '👻',
        title: 'Призрачный Врыв',
        desc: '8 сек хождения сквозь стены на старте, Таран блоков и +1 скорость.',
      },
      {
        id: 'ORBITAL_OPENER',
        icon: '🚀',
        title: 'Орбитальный Удар',
        desc: '3 точные микро-бомбы по врагам на старте и +1 к радиусу взрыва.',
      },
      {
        id: 'CRYO_OPENER',
        icon: '❄',
        title: 'Крио-Засада',
        desc: 'Замораживает всех врагов на 7 сек в начале этапа + 12 сек Овердрайва.',
      },
    ],
    relics: [
      {
        id: 'BOMB_KICK',
        icon: '🥾',
        title: 'Пинок Бомбы',
        desc: 'Разрешает толкать бомбы по коридорам и через телепорты; оглушает врагов при ударе (синергия с Цепью и Тараном)!',
      },
      {
        id: 'ENERGY_REACTOR',
        icon: '🔋',
        title: 'Энерго-Реактор',
        desc: 'Расход энергии на бомбу снижен вдвое + двойная награда за подбор кристаллов у бомб.',
      },
      {
        id: 'CHAIN_DETONATOR',
        icon: '💥',
        title: 'Цепной Детонатор',
        desc: 'Бочки бьют дальше на +1 клетку; столкновение пнутой бомбы с другой вызывает сверх-взрыв.',
      },
      {
        id: 'QUANTUM_TURBO',
        icon: '⚡',
        title: 'Квантовый Турбо-Привод',
        desc: 'Перезарядка Рывка снижена до 2.2с; рывок сквозь оглушённого врага раскалывает его (Хрустальный Раскол).',
      },
      {
        id: 'TITAN_HUNTER',
        icon: '🗡',
        title: 'Охотник на Титанов',
        desc: 'Взрывы наносят +1 урон Боссам; срыв телеграфа атаки даёт +1 бонусный кристалл.',
      },
      {
        id: 'SYNTH_OVERCHARGE',
        icon: '✨',
        title: 'Сверхзаряд Синтеза',
        desc: 'Каждая 3-я поставленная бомба автоматически получает золотой Супер-Заряд.',
      },
      {
        id: 'CRYO_CONDENSER',
        icon: '❄',
        title: 'Крио-Конденсатор',
        desc: 'Каждый 3-й результативный взрыв подряд замораживает врагов вокруг (синергия с Рывком).',
      },
      {
        id: 'CRATE_ALCHEMIST',
        icon: '💎',
        title: 'Алхимик Блоков',
        desc: 'Повышает шанс редкого тактического лута из блоков и даёт +0.6с защиты лута от сгорания.',
      },
      {
        id: 'STORM_AEGIS',
        icon: '🛡',
        title: 'Эгида Шторма',
        desc: 'Восстанавливает Энергощит сейчас и обновляет его перед каждым этапом с Боссом.',
      },
      {
        id: 'ENERGY_SIPHON',
        icon: '🌀',
        title: 'Энерго-Сифон',
        desc: 'Каждый поверженный враг даёт +15⚡ энергии и продлевает Овердрайв.',
      },
      {
        id: 'PYRO_RESONANCE',
        icon: '🌋',
        title: 'Пиро-Резонанс',
        desc: 'Цепная детонация 2+ бомб одновременно даёт +25⚡ энергии и ударную волну отталкивания.',
      },
      {
        id: 'HYPER_ROLLERS',
        icon: '👟',
        title: 'Гипер-Ролики',
        desc: 'Мгновенно +1 к скорости передвижения и +25% к длительности благословений Алтаря.',
      },
      {
        id: 'STREAK_MASTER',
        icon: '🎯',
        title: 'Мастер Серии',
        desc: 'Точные подрывы подряд дают больше энергии для Овердрайва и +150 очков за шаг серии.',
      },
    ],
  },
  en: {
    titleMain: 'BOMBERGIRL',
    titleSub: 'BLAST STORM',
    playBtn: 'PLAY NOW',
    bestScore: 'BEST',
    score: 'SCORE',
    stage: 'STAGE',
    enemiesLeft: 'FOES',
    overloadLabel: 'BOMB EVOLUTION',
    tier1Name: 'LV. 1/20 · FIRE PLASMA',
    tier2Name: 'LV. 10/20 · INDIGO RESONANCE',
    tier3Name: 'LV. 20/20 · ASTRAL STORM',
    tierNames: [
      'LV. 1/20 · FIRE PLASMA',
      'LV. 2/20 · SOLAR FLARE',
      'LV. 3/20 · AMBER SURGE',
      'LV. 4/20 · LIME WAVE',
      'LV. 5/20 · EMERALD PULSE',
      'LV. 6/20 · MINT CATALYST',
      'LV. 7/20 · CRYO PLASMA',
      'LV. 8/20 · SAPPHIRE HASTE',
      'LV. 9/20 · LIGHTNING CORE',
      'LV. 10/20 · INDIGO RESONANCE',
      'LV. 11/20 · ULTRAVIOLET ARC',
      'LV. 12/20 · MAGENTA SURGE',
      'LV. 13/20 · ROSE PLASMA',
      'LV. 14/20 · RED ELECTRO-BOMB',
      'LV. 15/20 · RUBY PIERCE',
      'LV. 16/20 · PLATINUM PULSE',
      'LV. 17/20 · RAINBOW PRISM',
      'LV. 18/20 · GOLDEN SUPERNOVA',
      'LV. 19/20 · BLACK SINGULARITY',
      'LV. 20/20 · ASTRAL STORM',
    ],
    tierPerks: [
      'Clean tactical blast (1 bomb · range 1)',
      '+25% bonus score from breaking crates',
      'Instant chain detonation (0.08s)',
      'Chain blasts gain +1 range tail',
      'Blast wave knocks stunned foes 1 tile',
      'Barrels & crystals add +1 range to next bomb',
      'Eliminating foes refunds 35% Dash cooldown',
      'Blast grants +22% sprint haste (1.8s)',
      'Chain lightning stuns nearby foes (2.1s)',
      'Tesla arcs pierce 1 pillar toward foes',
      'Dual branching lightning arcs (2.6s)',
      'Every 3rd precision wave grants Supercharge',
      'Amplified combo resonance & shockwave',
      'High-voltage crimson arcs (145% width)',
      'Blasts pierce straight through soft crates',
      'Long-range 3.2-tile lightning (2.8s stun)',
      'Rainbow prism · extra crystals on 3+ combos',
      'Permanent +1 extra blast radius',
      'Black Lightning pierces crates & breaks armor',
      'Astral bolts arc into crates & peak Overdrive',
    ],
    enrageBadge: 'ENEMY RAGE',
    superchargeReady: '⚡ SUPERCHARGE',
    goldenChestHit: '✨ GOLDEN CHEST +75 ⚡',
    comboHitLabel: 'COMBO',
    energyOrbPickup: '+24 ⚡ ENERGY',
    tutorialPlaceBomb: 'Place a bomb!',
    portalOpenHint: 'PORTAL OPEN! STEP INSIDE!',
    boosterLightning: 'Lightning Storm (30s)',
    boosterLightningSub: 'Tesla arcs + Hyper blasts',
    boosterOrbital: 'Orbital Strike',
    boosterOrbitalSub: '3 homing micro-bombs',
    adSimulating: 'Playing Rewarded Video...',
    adRewardReady: 'Booster Activated!',
    adUnavailableNotice: 'Реклама сейчас недоступна, попробуйте позже',
    controlsHintDesktop:
      'WASD / Arrows — Move (push bomb to kick)  ·  Space — Bomb  ·  Shift / E — Dash  ·  Esc — Pause',
    controlsHintMobile: 'Left Stick — Move (push bomb to kick)  ·  BOMB & ⚡ DASH on right',
    bombBtnLabel: 'BOMB',
    pauseTitle: 'PAUSED',
    resumeBtn: 'Resume Battle',
    restartBtn: 'Restart Stage',
    continueBtn: 'CONTINUE RUN',
    continueSub: 'Stage {stage} · Score {score} · Lv. {tier}/20',
    newGameBtn: 'New Run (Stage 1)',
    restartStageBtn: 'Restart Current Stage',
    savedRunBadge: 'SAVED RUN',
    gameOverTitle: 'SYSTEM CRITICAL',
    gameOverSub: 'Cyber-suit overwhelmed by blast wave',
    reviveShieldBtn: 'Revive with Shield (Watch Ad)',
    reviveShieldSub: 'Clears nearby tiles + 5s invincibility',
    stageClearTitle: 'SECTOR CLEARED!',
    stageClearSub: 'Entering quantum portal...',
    powerupBomb: '+1 MAX BOMB!',
    powerupRange: '+1 BLAST RADIUS!',
    powerupRangeMax: 'MAX RADIUS! +250',
    powerupSpeed: '+ROLLER SPEED!',
    powerupElement: 'TESLA ELEMENT ORB!',
    powerupShield: 'ENERGY SHIELD ONLINE!',
    powerupFreeze: 'CRYO PULSE! FOES FROZEN!',
    powerupStormCore: 'STORM CORE! LIGHTNING BURST +300',
    powerupRam: 'BLOCK RAM! (3 HITS)',
    powerupRamBoost: 'RAM OVERCHARGED! +200',
    powerupPhaseWall: 'WALL PHASE (10S)!',
    ramActive: 'RAM',
    phaseActive: 'PHASE',
    shieldActive: 'SHIELD',
    shieldBroken: 'SHIELD ABSORBED HIT!',
    enemyTypesTitle: 'HOSTILE CLASSES',
    enemyPatrol: 'Patrol Bot',
    enemySprinter: 'Cyber Sprinter',
    enemyGhost: 'Phase Ghost',
    enemyDodger: 'Tactical Dodger',
    bossNames: [
      '👹 IRON CYCLOPS',
      '🐙 ACID KRAKEN',
      '🔥 INFERNO DEMON',
      '🕷 VENOM ARACHNID',
      '👁 ABYSSAL OVERLORD',
    ],
    bossSpawned: '⚠ BOSS ENTERED!',
    bossSummonAlert: '👹 +3 CRITTERS!',
    bossDefeated: '💀 BOSS DEFEATED!',
    bossNextSummonLabel: '3 critters',
    biomeNames: [
      'CYBER BUNKER',
      'BIO-ACID LAB',
      'MAGMA CORE',
      'CRYO NEST',
      'ASTRAL VOID',
    ],
    dashBtnLabel: 'DASH',
    kickBtnLabel: 'KICK',
    dashTriggered: '⚡ QUANTUM DASH!',
    dashLowEnergy: 'NEED +6 ⚡',
    streakLabel: 'STREAK',
    barrelDetonated: '💥 REACTOR BARREL +22 ⚡',
    shrineFreeBombs: '⛩ SHRINE: FREE BOMBS (12S)!',
    shrineSuperconductor: '⛩ SHRINE: x2 ENERGY (12S)!',
    shrineAegisHaste: '⛩ SHRINE: SHIELD + HASTE!',
    missionCompleteToast: '🎯 MISSION COMPLETE! +65 ⚡',
    missionBarrels: 'Detonate reactor barrels',
    missionStreak: 'Precision blast streak',
    missionShrine: 'Activate Elemental Shrine',
    missionCrates: 'Destroy crates with hits',
    relicDraftTitle: 'SECTOR CLEARED · PICK A BONUS',
    relicDraftSub: 'Click 1 of 3 bonuses to jump straight into the next stage',
    relicSelectBtn: 'PICK',
    interStageSupplyHeading: 'Stage boost',
    interStageRelicHeading: 'Permanent relic',
    interStageRerollBtn: 'Reroll choices',
    interStageContinueBtn: 'Deploy · Stage',
    interStagePickHint: 'Pick 1 of 3 bonuses',
    bossTrophyBanner: '👑 Boss Trophy: +1 Max Bomb · +60⚡ Energy · +1 Free Reroll',
    tsarReadyBadge: 'TSAR BOMB!',
    tsarPlacedToast: '☢ DANGER! TSAR BOMB!',
    tsarBlastToast: '☢ TSAR BREACH!',
    tsarDangerBanner: 'DANGER! Tsar Bomb!',
    apocalypseReadyBadge: 'APOCALYPSE!',
    apocalypseBanner: 'Storm Apocalypse',
    powerupRocket: '🚀 +3 ROCKET BOMBS!',
    rocketSalvoToast: '🚀 ROCKET SALVO!',
    fiveBombRechargeToast: '⚡ 5 BOMBS IN A ROW! +60⚡',
    tierDownLabel: '⬇ LVL',
    difficultyLabel: 'DIFFICULTY LEVEL',
    difficultyOptions: [
      {
        id: 'EASY',
        icon: '🟢',
        title: 'Rookie',
        desc: 'Autonomous patrols · slow boss telegraphs (1.6s) · no stage modifiers · 2.2s loot safety',
      },
      {
        id: 'NORMAL',
        icon: '⚡',
        title: 'Veteran',
        desc: 'Flanking AI & bomb evasion · boss counter-attacks · 1 stage modifier · 1.4s loot burn',
      },
      {
        id: 'HARD',
        icon: '🔥',
        title: 'Nightmare',
        desc: 'Coordinated flanking AI · 2 stage modifiers · 50% HP boss phase · ×1.5 score',
      },
    ],
    storyBriefPrefix: 'HQ DISPATCH',
    nextStageCarryTitle: 'Next Stage Carry-Over Bonus',
    storyChapters: [
      {
        title: 'Chapter I · Cyber Bunker Breach',
        brief: 'Nexus Corp hijacked the city grid. Start with one baseline bomb, chain reactor barrels, and shatter the Iron Cyclops.',
      },
      {
        title: 'Chapter II · Bio-Acid Meltdown',
        brief: 'You are inside the toxic locks! Protect dropped loot from your own blasts, bait foes into shock plates, and crush the Acid Kraken.',
      },
      {
        title: 'Chapter III · Magma Core Overload',
        brief: 'Core temperature critical! The Inferno Demon telegraphs cross-slams — interrupt its wind-up with timed blasts!',
      },
      {
        title: 'Chapter IV · Cryo Drone Nest',
        brief: 'Deep beneath the core lies the frozen hive. Use quantum teleports for bold flanks against the Venom Arachnid.',
      },
      {
        title: 'Chapter V · Astral Void Rift',
        brief: 'Final frontier! The Abyssal Overlord coordinates the swarm. Trigger synergies, sustain Overdrive, and seal the rift!',
      },
    ],
    bombKickUnlockedToast: '🥾 Bomb Kick active from second 1: walk into a bomb to push-kick it!',
    powerupBombKick: '🥾 BOMB KICK UNLOCKED!',
    bossKickDropToast: '🥾 BOSS ITEM DROP!',
    lootBurnedToast: '🔥 LOOT INCINERATED!',
    clutchHarvestToast: '⚡ CLUTCH! ×2 ENERGY!',
    overdriveLabel: 'OVERDRIVE',
    overdriveStartedToast: '🔥 OVERDRIVE! SPEED & ARCS!',
    staggerBreakToast: '⚡ COUNTER STAGGER! +CRYSTAL!',
    bossCounterToast: '⚠ BOSS COUNTER-ATTACK!',
    teleportToast: '🌀 QUANTUM WARP!',
    trapArmedToast: '⚡ SHOCK PLATE 1.4s!',
    trapNoticeBanner: '🔴 SHOCK PLATE: cross stun pulse (±2 tiles) in 1.4s!',
    trapStunnedToast: '⚡ STUNNED ×{n}!',
    trapDischargedToast: '⚡ SHOCK PULSE!',
    blitzContractTitle: 'BLITZ GOAL (10s)',
    blitzContractDouble: 'Double strike: hit 2 targets in one blast',
    blitzContractBarrel: 'Detonate barrel or hit foe within 10s',
    blitzContractDoneToast: '⚡ BLITZ COMPLETE! OVERDRIVE +65⚡!',
    stageModifiersHeading: 'Sector Modifiers',
    stageModifiers: {
      ARMORED_CRATES: {
        title: 'Armored Crates',
        desc: 'Reinforced crates absorb 2 blasts before breaking',
      },
      VOLATILE_FUSES: {
        title: 'Volatile Fuses',
        desc: 'All bomb timers tick down 20% faster',
      },
      CRYO_FLOOR: {
        title: 'Cryo Hardening',
        desc: 'Enemies recover from stun & shock 25% faster',
      },
      MAGNET_SURGE: {
        title: 'Swarm Ambush',
        desc: 'Enemies coordinate flanking traps more aggressively',
      },
    },
    synergiesHeading: 'Build Synergies',
    synergies: {
      KICK_CHAIN: {
        title: 'Bowling Detonation',
        desc: 'Bomb Kick + Chain Detonator: kicked bomb collision triggers super-blast (+1 range)',
      },
      DASH_SHATTER: {
        title: 'Crystal Shatter',
        desc: 'Dash + Cryo/Stun: dashing through a stunned foe shatters them',
      },
      RAM_LAUNCH: {
        title: 'Breach Kick',
        desc: 'Crate Ram + Bomb Kick: crates shatter in 2 hits instead of 3',
      },
      CLUTCH_HARVEST: {
        title: 'Danger Harvest',
        desc: 'Energy Reactor: collecting a crystal near an armed bomb grants ×2 energy',
      },
    },
    supplyPerks: [
      {
        id: 'AMMO_PACK',
        icon: '💣',
        title: 'Ammo Pack + Charge',
        desc: '+1 max bomb slot and +40⚡ evolution energy right at stage start.',
      },
      {
        id: 'EVOLUTION_SURGE',
        icon: '⚡',
        title: 'Evolution Surge',
        desc: '+85⚡ energy plus a golden Supercharge for your first bomb.',
      },
      {
        id: 'TACTICAL_KIT',
        icon: '🛡',
        title: 'Tactical Shield Kit',
        desc: 'Restores Energy Shield plus 12s of zero-cost bombs at stage start.',
      },
      {
        id: 'PHANTOM_ENTRY',
        icon: '👻',
        title: 'Phantom Entry',
        desc: '8s wall-phasing on entry, Block Ram unlocked, and +1 roller speed.',
      },
      {
        id: 'ORBITAL_OPENER',
        icon: '🚀',
        title: 'Orbital Strike',
        desc: '3 precision micro-bombs drop at start plus +1 blast radius.',
      },
      {
        id: 'CRYO_OPENER',
        icon: '❄',
        title: 'Cryo Ambush',
        desc: 'Freezes all enemies for 7s at start plus 12s of Overdrive.',
      },
    ],
    relics: [
      {
        id: 'BOMB_KICK',
        icon: '🥾',
        title: 'Bomb Kick',
        desc: 'Push bombs down corridors and through teleports; stuns foes on impact (synergizes with Chain & Ram)!',
      },
      {
        id: 'ENERGY_REACTOR',
        icon: '🔋',
        title: 'Energy Reactor',
        desc: 'Bomb energy cost cut by 50%, plus ×2 reward when grabbing crystals near armed bombs.',
      },
      {
        id: 'CHAIN_DETONATOR',
        icon: '💥',
        title: 'Chain Detonator',
        desc: 'Barrels blast +1 tile further; colliding kicked bombs trigger an instant super-blast.',
      },
      {
        id: 'QUANTUM_TURBO',
        icon: '⚡',
        title: 'Quantum Turbo Drive',
        desc: 'Dash cooldown cut to 2.2s; dashing through stunned foes triggers Crystal Shatter.',
      },
      {
        id: 'TITAN_HUNTER',
        icon: '🗡',
        title: 'Titan Hunter',
        desc: 'Blasts deal +1 extra damage to Bosses; interrupting a telegraphed attack drops +1 crystal.',
      },
      {
        id: 'SYNTH_OVERCHARGE',
        icon: '✨',
        title: 'Synth Overcharge',
        desc: 'Every 3rd placed bomb automatically receives a golden Supercharge.',
      },
      {
        id: 'CRYO_CONDENSER',
        icon: '❄',
        title: 'Cryo Condenser',
        desc: 'Every 3rd consecutive hit blast freezes nearby foes (synergizes with Quantum Dash).',
      },
      {
        id: 'CRATE_ALCHEMIST',
        icon: '💎',
        title: 'Crate Alchemist',
        desc: 'Raises rare tactical drop rate from crates and adds +0.6s loot burn protection.',
      },
      {
        id: 'STORM_AEGIS',
        icon: '🛡',
        title: 'Storm Aegis',
        desc: 'Restores Energy Shield now and refreshes it before every Boss stage.',
      },
      {
        id: 'ENERGY_SIPHON',
        icon: '🌀',
        title: 'Energy Siphon',
        desc: 'Every defeated foe grants +15⚡ energy and extends active Overdrive.',
      },
      {
        id: 'PYRO_RESONANCE',
        icon: '🌋',
        title: 'Pyro Resonance',
        desc: 'Chain-detonating 2+ bombs at once awards +25⚡ energy and a knockback shockwave.',
      },
      {
        id: 'HYPER_ROLLERS',
        icon: '👟',
        title: 'Hyper Rollers',
        desc: 'Instantly grants +1 roller speed and +25% longer Elemental Shrine buffs.',
      },
      {
        id: 'STREAK_MASTER',
        icon: '🎯',
        title: 'Streak Master',
        desc: 'Precision blast streaks build Overdrive faster and add +150 score per streak step.',
      },
    ],
  },
};

export interface PlatformSDKInterface {
  isInitialized: boolean;
  isAdPlaying: boolean;
  onMuteAudio?: (muted: boolean) => void;
  onSimulateAdUI?: (active: boolean, label?: string) => void;
  onAdLockChange?: (locked: boolean) => void;
  onAdNotice?: (message: string) => void;
  onBestScoreLoaded?: (bestScore: number) => void;
  onSavedRunLoaded?: (raw: string | null) => void;
  detectPlatform: () => PlatformKind;
  isVK: () => boolean;
  init: () => Promise<void>;
  preloadAds: () => Promise<void>;
  gameplayStart: () => void;
  gameplayStop: () => void;
  showInterstitialAd: () => Promise<void>;
  showRewardedAd: () => Promise<boolean>;
  showInterstitial: (onClose?: () => void) => void;
  showRewarded: (onReward: () => void, onClose?: () => void) => void;
  saveProgress: (key: string, value: string) => Promise<void>;
  loadProgress: (key: string) => Promise<string | null>;
  saveRunState: (serialized: string, syncCloud?: boolean) => Promise<void>;
  loadRunState: () => Promise<string | null>;
  loadRunStateLocalSync: () => string | null;
  clearRunState: () => Promise<void>;
  saveBestScore: (score: number) => void;
  loadBestScore: () => number;
  detectLanguage: () => LangCode;
}

declare global {
  interface Window {
    PlatformSDK: PlatformSDKInterface;
    // Заготовки под глобальные объекты Яндекс Игр / ОК / GamePush
    YaGames?: unknown;
    OKSDK?: unknown;
    gp?: unknown;
  }
}

const STORAGE_KEY_BEST = 'bombergirl_blast_storm_best_v1';
const STORAGE_KEY_RUN = 'bombergirl_blast_storm_run_v1';
const AD_UNAVAILABLE_TEXT = 'Реклама сейчас недоступна, попробуйте позже';
const INTERSTITIAL_START_GRACE_MS = 60_000;
const INTERSTITIAL_COOLDOWN_MS = 75_000;
const REWARDED_TIMEOUT_MS = 5_000;

const appStartedAt = Date.now();
let lastInterstitialAt = 0;

function isVKSearchParamPresent(): boolean {
  try {
    if (typeof window === 'undefined') return false;
    return new URLSearchParams(window.location.search).has('vk_app_id');
  } catch {
    return false;
  }
}

function isTabHidden(): boolean {
  try {
    return typeof document !== 'undefined' && (document.hidden || document.visibilityState === 'hidden');
  } catch {
    return false;
  }
}

function showDomNoticeFallback(message: string): void {
  try {
    if (typeof document === 'undefined' || !document.body) return;
    const id = 'platform-sdk-ad-notice';
    const prev = document.getElementById(id);
    if (prev) prev.remove();

    const el = document.createElement('div');
    el.id = id;
    el.textContent = message;
    el.style.position = 'fixed';
    el.style.top = '18px';
    el.style.left = '50%';
    el.style.transform = 'translateX(-50%)';
    el.style.zIndex = '99999';
    el.style.background = 'rgba(15, 23, 42, 0.96)';
    el.style.color = '#FDA4AF';
    el.style.border = '1px solid rgba(251, 113, 133, 0.7)';
    el.style.borderRadius = '12px';
    el.style.padding = '10px 18px';
    el.style.fontWeight = '700';
    el.style.fontSize = '14px';
    el.style.boxShadow = '0 10px 30px rgba(0, 0, 0, 0.6)';
    document.body.appendChild(el);
    window.setTimeout(() => {
      el.remove();
    }, 3400);
  } catch {
    // Безопасный fallback
  }
}

function safeLocalSet(key: string, value: string): void {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(key, value);
    }
  } catch {
    // Защита от SecurityError в iframe и приватном режиме
  }
}

function safeLocalGet(key: string): string | null {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage.getItem(key);
    }
  } catch {
    // Защита от SecurityError в iframe и приватном режиме
  }
  return null;
}

function safeLocalRemove(key: string): void {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.removeItem(key);
    }
  } catch {
    // Защита от SecurityError в iframe и приватном режиме
  }
}

/**
 * Изолированный адаптер платформы.
 * Строго определяет среду ВК по query-параметру ?vk_app_id=...,
 * а вне ВК (превью AI Studio / GitHub Pages) запускает локальную симуляцию.
 */
export const PlatformSDK: PlatformSDKInterface = {
  isInitialized: false,
  isAdPlaying: false,
  onMuteAudio: undefined,
  onSimulateAdUI: undefined,
  onAdLockChange: undefined,
  onAdNotice: undefined,
  onBestScoreLoaded: undefined,
  onSavedRunLoaded: undefined,

  detectPlatform(): PlatformKind {
    if (isVKSearchParamPresent()) return 'vk';
    try {
      if (typeof window !== 'undefined') {
        if (window.YaGames) return 'yandex';
        if (window.OKSDK) return 'ok';
      }
    } catch {
      // ignore
    }
    return 'web';
  },

  isVK(): boolean {
    return isVKSearchParamPresent();
  },

  async init(): Promise<void> {
    if (this.isInitialized) return;
    this.isInitialized = true;

    try {
      if (this.isVK()) {
        // Фоновая предзагрузка нативной рекламы ВК без блокировки кнопок
        void this.preloadAds();

        // Подтягиваем облачный рекорд и сохранённый забег из VK Storage
        const [cloudBestRaw, cloudRunRaw] = await Promise.all([
          this.loadProgress(STORAGE_KEY_BEST),
          this.loadProgress(STORAGE_KEY_RUN),
        ]);
        if (cloudBestRaw) {
          const parsed = parseInt(cloudBestRaw, 10);
          if (Number.isFinite(parsed) && parsed > 0) {
            const localBest = this.loadBestScore();
            if (parsed > localBest) {
              safeLocalSet(STORAGE_KEY_BEST, String(parsed));
              this.onBestScoreLoaded?.(parsed);
            }
          }
        }
        if (cloudRunRaw) {
          this.onSavedRunLoaded?.(cloudRunRaw);
        }
      }
      // Задел под Яндекс Игры / ОК:
      // if (this.detectPlatform() === 'yandex' && window.YaGames) { ... }
    } catch {
      // Никогда не блокируем старт игры
    }
  },

  async preloadAds(): Promise<void> {
    if (!this.isVK() || !bridge || typeof bridge.send !== 'function') return;
    try {
      await Promise.allSettled([
        bridge.send('VKWebAppCheckNativeAds', { ad_format: 'reward' }),
        bridge.send('VKWebAppCheckNativeAds', { ad_format: 'interstitial' }),
      ]);
    } catch {
      // Ошибка предзагрузки не влияет на кнопки и UI
    }
  },

  gameplayStart(): void {
    try {
      // Задел под Яндекс Игры (GameplayAPI.start) / ОК
    } catch {
      // ignore
    }
  },

  gameplayStop(): void {
    try {
      // Задел под Яндекс Игры (GameplayAPI.stop) / ОК
    } catch {
      // ignore
    }
  },

  async showRewardedAd(): Promise<boolean> {
    if (this.isAdPlaying) return false;

    this.isAdPlaying = true;
    this.onAdLockChange?.(true);
    this.gameplayStop();
    this.onMuteAudio?.(true);

    // Вне ВК (AI Studio / GitHub Pages): 1-секундный лоадер и возврат true
    if (!this.isVK()) {
      this.onSimulateAdUI?.(true);
      try {
        await new Promise<void>((resolve) => window.setTimeout(resolve, 1000));
        return true;
      } finally {
        this.isAdPlaying = false;
        this.onSimulateAdUI?.(false);
        this.onAdLockChange?.(false);
        if (!isTabHidden()) {
          this.onMuteAudio?.(false);
        }
      }
    }

    // Внутри ВК: вызов нативной Reward-рекламы с таймаутом Promise.race на 5 секунд
    let granted = false;
    try {
      if (!bridge || typeof bridge.send !== 'function') {
        throw new Error('VK Bridge unavailable');
      }

      const timeoutPromise = new Promise<never>((_, reject) => {
        window.setTimeout(() => reject(new Error('VK rewarded ad timeout')), REWARDED_TIMEOUT_MS);
      });

      const res = await Promise.race([
        bridge.send('VKWebAppShowNativeAds', { ad_format: 'reward' }),
        timeoutPromise,
      ]);

      granted = Boolean((res as { result?: unknown } | null | undefined)?.result === true);
    } catch {
      granted = false;
    } finally {
      this.isAdPlaying = false;
      this.onAdLockChange?.(false);
      if (!isTabHidden()) {
        this.onMuteAudio?.(false);
      }
      void this.preloadAds();
    }

    if (!granted) {
      if (this.onAdNotice) {
        this.onAdNotice(AD_UNAVAILABLE_TEXT);
      } else {
        showDomNoticeFallback(AD_UNAVAILABLE_TEXT);
      }
    }

    return granted;
  },

  async showInterstitialAd(): Promise<void> {
    if (this.isAdPlaying) return;

    const now = Date.now();
    // Не показывать в первые 60 секунд после старта игры и не чаще 1 раза в 75 секунд
    if (now - appStartedAt < INTERSTITIAL_START_GRACE_MS) {
      return;
    }
    if (lastInterstitialAt > 0 && now - lastInterstitialAt < INTERSTITIAL_COOLDOWN_MS) {
      return;
    }

    this.isAdPlaying = true;
    this.onAdLockChange?.(true);
    this.gameplayStop();
    this.onMuteAudio?.(true);

    try {
      lastInterstitialAt = Date.now();
      if (this.isVK() && bridge && typeof bridge.send === 'function') {
        await bridge.send('VKWebAppShowNativeAds', { ad_format: 'interstitial' });
        lastInterstitialAt = Date.now();
      } else {
        await new Promise<void>((resolve) => window.setTimeout(resolve, 160));
      }
    } catch {
      // Никогда не блокируем рестарт игры при ошибке рекламы
    } finally {
      this.isAdPlaying = false;
      this.onAdLockChange?.(false);
      if (!isTabHidden()) {
        this.onMuteAudio?.(false);
      }
      if (this.isVK()) {
        void this.preloadAds();
      }
    }
  },

  showInterstitial(onClose?: () => void): void {
    void this.showInterstitialAd().finally(() => {
      onClose?.();
    });
  },

  showRewarded(onReward: () => void, onClose?: () => void): void {
    void this.showRewardedAd()
      .then((granted) => {
        if (granted) {
          onReward();
        }
      })
      .finally(() => {
        onClose?.();
      });
  },

  async saveProgress(key: string, value: string): Promise<void> {
    safeLocalSet(key, value);

    if (this.isVK() && bridge && typeof bridge.send === 'function') {
      try {
        await bridge.send('VKWebAppStorageSet', { key, value });
      } catch {
        // Игнорируем сбой облачного хранилища, локальная копия уже сохранена
      }
    }
  },

  async loadProgress(key: string): Promise<string | null> {
    const localVal = safeLocalGet(key);

    if (this.isVK() && bridge && typeof bridge.send === 'function') {
      try {
        const res = (await bridge.send('VKWebAppStorageGet', { keys: [key] })) as
          | { keys?: Array<{ key: string; value: string }> }
          | undefined;
        const item = res?.keys?.find((entry) => entry.key === key);
        if (item && typeof item.value === 'string' && item.value.length > 0) {
          safeLocalSet(key, item.value);
          return item.value;
        }
      } catch {
        // Fallback на localStorage при ошибке сети/моста
      }
    }

    return localVal;
  },

  async saveRunState(serialized: string, syncCloud: boolean = true): Promise<void> {
    safeLocalSet(STORAGE_KEY_RUN, serialized);
    if (syncCloud && this.isVK() && bridge && typeof bridge.send === 'function') {
      try {
        await bridge.send('VKWebAppStorageSet', { key: STORAGE_KEY_RUN, value: serialized });
      } catch {
        // Локальная копия уже сохранена
      }
    }
  },

  async loadRunState(): Promise<string | null> {
    return this.loadProgress(STORAGE_KEY_RUN);
  },

  loadRunStateLocalSync(): string | null {
    return safeLocalGet(STORAGE_KEY_RUN);
  },

  async clearRunState(): Promise<void> {
    safeLocalRemove(STORAGE_KEY_RUN);
    if (this.isVK() && bridge && typeof bridge.send === 'function') {
      try {
        await bridge.send('VKWebAppStorageSet', { key: STORAGE_KEY_RUN, value: '' });
      } catch {
        // Игнорируем ошибку облака
      }
    }
  },

  saveBestScore(score: number): void {
    const cleanScore = Math.floor(score);
    if (!Number.isFinite(cleanScore) || cleanScore <= 0) return;
    const current = this.loadBestScore();
    if (cleanScore > current) {
      void this.saveProgress(STORAGE_KEY_BEST, String(cleanScore));
    }
  },

  loadBestScore(): number {
    const raw = safeLocalGet(STORAGE_KEY_BEST);
    const parsed = raw ? parseInt(raw, 10) : 0;
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  },

  detectLanguage(): LangCode {
    try {
      if (this.isVK()) {
        const langParam = new URLSearchParams(window.location.search).get('language');
        if (langParam === 'en' || langParam === '3') return 'en';
        if (langParam === 'ru' || langParam === '0') return 'ru';
      }
      const navLang = (navigator.language || 'ru').toLowerCase();
      if (navLang.startsWith('en')) return 'en';
      return 'ru';
    } catch {
      return 'ru';
    }
  },
};

if (typeof window !== 'undefined') {
  window.PlatformSDK = PlatformSDK;
}
