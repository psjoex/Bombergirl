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
    tier1Name: 'УР. 1/20 · ОГНЕННАЯ ПЛАЗМА',
    tier2Name: 'УР. 9/20 · СТИХИЯ МОЛНИИ',
    tier3Name: 'УР. 20/20 · АСТРАЛЬНЫЙ ШТОРМ',
    tierNames: [
      'УР. 1/20 · ОГНЕННАЯ ПЛАЗМА',
      'УР. 2/20 · ЯНТАРНЫЙ ИМПУЛЬС',
      'УР. 3/20 · СОЛНЕЧНАЯ ВСПЫШКА',
      'УР. 4/20 · ЛАЙМОВЫЙ РАЗГОН',
      'УР. 5/20 · ИЗУМРУДНЫЙ ПОТОК',
      'УР. 6/20 · МЯТНЫЙ КРИСТАЛЛ',
      'УР. 7/20 · КРИО-ПЛАЗМА',
      'УР. 8/20 · НЕОНОВЫЙ САПФИР',
      'УР. 9/20 · СТИХИЯ МОЛНИИ',
      'УР. 10/20 · ИНДИГО-РЕЗОНАНС',
      'УР. 11/20 · УЛЬТРАФИОЛЕТ',
      'УР. 12/20 · НЕОНОВАЯ МАДЖЕНТА',
      'УР. 13/20 · РОЗОВАЯ ПЛАЗМА',
      'УР. 14/20 · КРАСНАЯ ЭЛЕКТРОБОМБА',
      'УР. 15/20 · РУБИНОВЫЙ ПРОБОЙ',
      'УР. 16/20 · ПЛАТИНОВЫЙ КВАНТ',
      'УР. 17/20 · РАДУЖНАЯ ПРИЗМА',
      'УР. 18/20 · ЗОЛОТАЯ СВЕРХНОВАЯ',
      'УР. 19/20 · ЧЁРНАЯ МОЛНИЯ',
      'УР. 20/20 · АСТРАЛЬНЫЙ ШТОРМ',
    ],
    tierPerks: [
      'Базовый плазма-взрыв',
      '+25% очков за блоки',
      'Искры дарят +энергию',
      'Взрыв ускоряет бег (+22%)',
      '+18% шанс бонусов из блоков',
      'Волна оглушает врагов (1.2с)',
      'Крио-заморозка рядом (2с)',
      'Быстрый фитиль (-16%)',
      'Ветвистые синие молнии',
      'x2 энергия от цепных взрывов',
      'Дальние УФ-молнии (3 кл.)',
      'Выбивает Кристаллы Энергии',
      'Самонаводящаяся искра во врага',
      'Красные электромолнии (3.2с)',
      'Пробивает мягкие блоки насквозь!',
      'Пробитие +1 радиус (до 5)',
      'Радужные молнии · x2.8 очки',
      'Авто-разряд в ближ. цель',
      'Чёрные молнии · сингулярность',
      'Светло-сине-фиолет. молнии · x3.5!',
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
      'WASD / Стрелки — Движение  ·  Пробел / Enter — Бомба  ·  Shift / E — Квантовый Рывок  ·  Esc — Пауза',
    controlsHintMobile: 'Левый стик — Движение  ·  БОМБА и ⚡ РЫВОК справа',
    bombBtnLabel: 'БОМБА',
    pauseTitle: 'ПАУЗА',
    resumeBtn: 'Продолжить бой',
    restartBtn: 'Начать заново',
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
        desc: 'Быстрая прокачка (×1.3) · чаще предметы · мягкий спад энергии · 3 ракетницы',
      },
      {
        id: 'NORMAL',
        icon: '⚡',
        title: 'Бывалый',
        desc: 'Стандартная скорость развития · сбалансированный дроп и боссы',
      },
      {
        id: 'HARD',
        icon: '🔥',
        title: 'Кошмар',
        desc: 'Медленное развитие (×0.72) · редкий дроп · быстрые орды и боссы · ×1.5 очки',
      },
    ],
    storyBriefPrefix: 'СВЯЗЬ ШТАБА',
    nextStageCarryTitle: 'Бонус перехода на следующий этап',
    storyChapters: [
      {
        title: 'Глава I · Взлом Кибер-Бункера',
        brief: 'Корпорация «Нексус» захватила энергосеть города. Прорви внешний периметр и сокруши стража Железного Циклопа, чтобы забрать ключ доступа.',
      },
      {
        title: 'Глава II · Утечка в Кислотном Реакторе',
        brief: 'Ты внутри токсичных шлюзов! Охлаждающие каналы отравлены — пробейся к турбинам и разнеси Кислотного Кракена.',
      },
      {
        title: 'Глава III · Перегрев Магмового Ядра',
        brief: 'Критическая температура! Лавовые заслонки охраняет Огненный Демон. Пробивай путь Царь-Бомбами, пока ядро не рвануло.',
      },
      {
        title: 'Глава IV · Ледяной Инкубатор',
        brief: 'Глубоко под реактором скрыто Крио-Гнездо дронов. Сними ледяные замки, остерегайся фазовых призраков и уничтожь Паука-Пожирателя.',
      },
      {
        title: 'Глава V · Разлом Астральной Бездны',
        brief: 'Финальный рубеж! В разломе измерений ждёт Повелитель Бездны. Пробуди Штормовой Апокалипсис и закрой портал навсегда!',
      },
    ],
    supplyPerks: [
      {
        id: 'AMMO_PACK',
        icon: '💣',
        title: 'Боекомплект + Заряд',
        desc: '+1 к максимуму бомб и +45⚡ энергии эволюции прямо на старте.',
      },
      {
        id: 'EVOLUTION_SURGE',
        icon: '⚡',
        title: 'Скачок Эволюции',
        desc: '+100⚡ энергии (+1 полный уровень цвета бомб) и золотой Суперзаряд.',
      },
      {
        id: 'TACTICAL_KIT',
        icon: '🛡',
        title: 'Тактический Щит',
        desc: 'Полный Энергощит и 15 сек бесплатных бомб без расхода энергии.',
      },
      {
        id: 'PHANTOM_ENTRY',
        icon: '👻',
        title: 'Призрачный Врыв',
        desc: '10 сек хождения сквозь стены на старте, Таран блоков и +1 скорость.',
      },
      {
        id: 'ORBITAL_OPENER',
        icon: '🚀',
        title: 'Орбитальный Старт',
        desc: '3 самонаводящиеся микро-бомбы сразу в начале этапа и +1 к радиусу.',
      },
      {
        id: 'CRYO_OPENER',
        icon: '❄',
        title: 'Крио-Засада',
        desc: 'Замораживает всех врагов на 8 сек в начале этапа + x2 энергии на 15 сек.',
      },
    ],
    relics: [
      {
        id: 'ENERGY_REACTOR',
        icon: '🔋',
        title: 'Энерго-Реактор',
        desc: 'Расход энергии на установку бомбы снижен вдвое, а кристаллы дают +35% заряда.',
      },
      {
        id: 'CHAIN_DETONATOR',
        icon: '💥',
        title: 'Цепной Детонатор',
        desc: 'Взрывные бочки бьют на +1 клетку дальше по прямой и дают +15 дополнительной энергии.',
      },
      {
        id: 'QUANTUM_TURBO',
        icon: '⚡',
        title: 'Квантовый Турбо-Привод',
        desc: 'Перезарядка Квантового Рывка снижена до 2.4 сек, а волна рывка оглушает врагов на 2.2 сек.',
      },
      {
        id: 'TITAN_HUNTER',
        icon: '🗡',
        title: 'Охотник на Титанов',
        desc: 'Взрывы наносят +1 дополнительного урона Боссам и дают +40% очков за уродцев.',
      },
      {
        id: 'SYNTH_OVERCHARGE',
        icon: '✨',
        title: 'Сверхзаряд Синтеза',
        desc: 'Каждая 3-я поставленная бомба автоматически получает золотой Супер-Заряд!',
      },
      {
        id: 'CRYO_CONDENSER',
        icon: '❄',
        title: 'Крио-Конденсатор',
        desc: 'Каждый 3-й результативный взрыв подряд выпускает кольцо холода, замедляющее врагов.',
      },
      {
        id: 'CRATE_ALCHEMIST',
        icon: '💎',
        title: 'Алхимик Блоков',
        desc: 'Шанс выпадения бонусов и Кристаллов Энергии из блоков увеличен на +25%.',
      },
      {
        id: 'STORM_AEGIS',
        icon: '🛡',
        title: 'Эгида Шторма',
        desc: 'Мгновенно восстанавливает Энергощит и обновляет его перед каждым этапом с Боссом.',
      },
      {
        id: 'ENERGY_SIPHON',
        icon: '🌀',
        title: 'Энерго-Сифон',
        desc: 'Каждый поверженный враг дополнительно даёт +15⚡ энергии и ускорение на 1.8 сек.',
      },
      {
        id: 'PYRO_RESONANCE',
        icon: '🌋',
        title: 'Пиро-Резонанс',
        desc: 'Цепная детонация 2+ бомб одновременно даёт +30⚡ энергии и ударную волну.',
      },
      {
        id: 'HYPER_ROLLERS',
        icon: '👟',
        title: 'Гипер-Ролики',
        desc: 'Мгновенно +1 к скорости передвижения и +25% длительность баффов Алтаря.',
      },
      {
        id: 'STREAK_MASTER',
        icon: '🎯',
        title: 'Мастер Серии',
        desc: 'Серия точных взрывов даёт вдвое больше энергии и +150 очков за каждый шаг серии.',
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
    tier2Name: 'LV. 9/20 · TESLA LIGHTNING',
    tier3Name: 'LV. 20/20 · ASTRAL STORM',
    tierNames: [
      'LV. 1/20 · FIRE PLASMA',
      'LV. 2/20 · AMBER IMPULSE',
      'LV. 3/20 · SOLAR FLARE',
      'LV. 4/20 · LIME OVERDRIVE',
      'LV. 5/20 · EMERALD SURGE',
      'LV. 6/20 · MINT CRYSTAL',
      'LV. 7/20 · CRYO PLASMA',
      'LV. 8/20 · NEON SAPPHIRE',
      'LV. 9/20 · TESLA LIGHTNING',
      'LV. 10/20 · INDIGO RESONANCE',
      'LV. 11/20 · ULTRAVIOLET NOVA',
      'LV. 12/20 · NEON MAGENTA',
      'LV. 13/20 · ROSE PLASMA',
      'LV. 14/20 · CRIMSON ELECTROBOMB',
      'LV. 15/20 · RUBY PIERCE',
      'LV. 16/20 · PLATINUM QUANTUM',
      'LV. 17/20 · PRISM RAINBOW',
      'LV. 18/20 · GOLDEN SUPERNOVA',
      'LV. 19/20 · BLACK LIGHTNING',
      'LV. 20/20 · ASTRAL STORM',
    ],
    tierPerks: [
      'Clean plasma blast',
      '+25% block score bonus',
      'Embers grant +energy',
      'Blasts boost speed (+22%)',
      '+18% crate loot drop rate',
      'Shockwave stuns foes (1.2s)',
      'Cryo freeze nearby (2s)',
      'Fast fuse (-16% timer)',
      'Forked blue lightning arcs',
      'x2 energy on chain blasts',
      'Long UV lightning (3 tiles)',
      'Spawns Energy Crystals',
      'Homing spark hits foes',
      'Crimson electro arcs (3.2s)',
      'Pierces soft crates!',
      'Pierce +1 blast range (max 5)',
      'Prism lightning · x2.8 score',
      'Auto-strike nearest target',
      'Black lightning singularity',
      'Blue-violet braided bolts · x3.5!',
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
      'WASD / Arrows — Move  ·  Space / Enter — Bomb  ·  Shift / E — Quantum Dash  ·  Esc — Pause',
    controlsHintMobile: 'Left Stick — Move  ·  BOMB & ⚡ DASH on right',
    bombBtnLabel: 'BOMB',
    pauseTitle: 'PAUSED',
    resumeBtn: 'Resume Battle',
    restartBtn: 'Restart Run',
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
        desc: 'Faster leveling (×1.3) · higher item drops · soft energy drain · 3 rockets',
      },
      {
        id: 'NORMAL',
        icon: '⚡',
        title: 'Veteran',
        desc: 'Standard progression pace · balanced drops, enemies and bosses',
      },
      {
        id: 'HARD',
        icon: '🔥',
        title: 'Nightmare',
        desc: 'Slower leveling (×0.72) · scarce loot · relentless foes & bosses · ×1.5 score',
      },
    ],
    storyBriefPrefix: 'HQ DISPATCH',
    nextStageCarryTitle: 'Next Stage Carry-Over Bonus',
    storyChapters: [
      {
        title: 'Chapter I · Cyber Bunker Breach',
        brief: 'Nexus Corp hijacked the city grid. Breach the outer bunker and shatter the Iron Cyclops to steal the security key.',
      },
      {
        title: 'Chapter II · Bio-Acid Meltdown',
        brief: 'You are inside the toxic locks! Fight through mutagen conduits and destroy the Acid Kraken before the sector floods.',
      },
      {
        title: 'Chapter III · Magma Core Overload',
        brief: 'Core temperature critical! The Inferno Demon guards the thermal gates — blast through with Tsar Bombs.',
      },
      {
        title: 'Chapter IV · Cryo Drone Nest',
        brief: 'Deep beneath the core lies the frozen drone hive. Watch for Phase Ghosts and crush the Venom Arachnid.',
      },
      {
        title: 'Chapter V · Astral Void Rift',
        brief: 'Final frontier! The Abyssal Overlord awaits inside the rift. Unleash the Storm Apocalypse and seal the portal!',
      },
    ],
    supplyPerks: [
      {
        id: 'AMMO_PACK',
        icon: '💣',
        title: 'Ammo Pack + Charge',
        desc: '+1 max bomb slot and +45⚡ evolution energy right at stage start.',
      },
      {
        id: 'EVOLUTION_SURGE',
        icon: '⚡',
        title: 'Evolution Surge',
        desc: '+100⚡ energy (+1 full bomb color tier) plus a golden Supercharge.',
      },
      {
        id: 'TACTICAL_KIT',
        icon: '🛡',
        title: 'Tactical Shield Kit',
        desc: 'Full Energy Shield plus 15s of zero-cost bombs at stage start.',
      },
      {
        id: 'PHANTOM_ENTRY',
        icon: '👻',
        title: 'Phantom Entry',
        desc: '10s wall-phasing on entry, Block Ram unlocked, and +1 roller speed.',
      },
      {
        id: 'ORBITAL_OPENER',
        icon: '🚀',
        title: 'Orbital Opener',
        desc: '3 homing micro-bombs drop right at start plus +1 blast radius.',
      },
      {
        id: 'CRYO_OPENER',
        icon: '❄',
        title: 'Cryo Ambush',
        desc: 'Freezes all enemies for 8s at start plus 15s of x2 energy gain.',
      },
    ],
    relics: [
      {
        id: 'ENERGY_REACTOR',
        icon: '🔋',
        title: 'Energy Reactor',
        desc: 'Bomb energy cost cut by 50%, and Energy Crystals grant +35% charge.',
      },
      {
        id: 'CHAIN_DETONATOR',
        icon: '💥',
        title: 'Chain Detonator',
        desc: 'Explosive barrels blast +1 tile further in straight lines and grant +15 energy.',
      },
      {
        id: 'QUANTUM_TURBO',
        icon: '⚡',
        title: 'Quantum Turbo Drive',
        desc: 'Quantum Dash cooldown reduced to 2.4s, and dash shockwave stuns foes for 2.2s.',
      },
      {
        id: 'TITAN_HUNTER',
        icon: '🗡',
        title: 'Titan Hunter',
        desc: 'Blasts deal +1 extra damage to Bosses and grant +40% score from critters.',
      },
      {
        id: 'SYNTH_OVERCHARGE',
        icon: '✨',
        title: 'Synth Overcharge',
        desc: 'Every 3rd placed bomb automatically receives a golden Supercharge!',
      },
      {
        id: 'CRYO_CONDENSER',
        icon: '❄',
        title: 'Cryo Condenser',
        desc: 'Every 3rd consecutive hit blast emits a frost ring that freezes nearby foes.',
      },
      {
        id: 'CRATE_ALCHEMIST',
        icon: '💎',
        title: 'Crate Alchemist',
        desc: 'Power-up and Energy Crystal drop chance from crates increased by +25%.',
      },
      {
        id: 'STORM_AEGIS',
        icon: '🛡',
        title: 'Storm Aegis',
        desc: 'Instantly restores Energy Shield and refreshes it before every Boss stage.',
      },
      {
        id: 'ENERGY_SIPHON',
        icon: '🌀',
        title: 'Energy Siphon',
        desc: 'Every defeated foe grants an extra +15⚡ energy and a 1.8s speed burst.',
      },
      {
        id: 'PYRO_RESONANCE',
        icon: '🌋',
        title: 'Pyro Resonance',
        desc: 'Chain-detonating 2+ bombs at once awards +30⚡ energy and a shockwave.',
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
        desc: 'Precision blast streaks grant 2x bonus energy and +150 score per streak step.',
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

        // Подтягиваем облачный рекорд из VK Storage
        const cloudBestRaw = await this.loadProgress(STORAGE_KEY_BEST);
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
