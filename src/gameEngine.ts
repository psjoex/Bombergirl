/**
 * ============================================================================
 * 2, 3, 4. ИГРОВОЙ ДВИЖОК «БОМБЕРГЁРЛ: ШТОРМ ВЗРЫВОВ» (ЧИСТЫЙ HTML5 CANVAS 2.5D)
 * - Адаптивная сетка 15×11 (альбомная) или 13×11 (портретная) с учётом devicePixelRatio
 * - Сглаживание углов (Corner Assist до 35% клетки)
 * - Неоновый псевдо-3D (2.5D блоки с верхней гранью, тенью, фаской и динамическим светом на полу)
 * - 3 уровня эволюции взрывов (Огненная Плазма -> Стихия Молнии Теслы -> Гипер-Сверхновая в 3 клетки)
 * - 4 типа врагов (Патрульный, Спринтер, Призрак, Подрывник) + Режим Ярости и рывок
 * - 5 типов бонусов (+Бомба, +Радиус, +Скорость роликов, Сфера Стихии, Энергощит)
 * - Орбитальный залп (3 самонаводящиеся микро-бомбы) и Возрождение со щитом
 * ============================================================================
 */

import { AudioEngine } from './audioEngine';
import { DifficultyLevel, I18N, LangCode, PlatformSDK } from './platformSDK';

export const enum TileType {
  EMPTY = 0,
  WALL_SOLID = 1,
  CRATE_SOFT = 2,
  BARREL_EXPLOSIVE = 3,
}

export type RelicId =
  | 'ENERGY_REACTOR'
  | 'CHAIN_DETONATOR'
  | 'QUANTUM_TURBO'
  | 'TITAN_HUNTER'
  | 'SYNTH_OVERCHARGE'
  | 'CRYO_CONDENSER'
  | 'CRATE_ALCHEMIST'
  | 'STORM_AEGIS'
  | 'ENERGY_SIPHON'
  | 'PYRO_RESONANCE'
  | 'HYPER_ROLLERS'
  | 'STREAK_MASTER';

export type SupplyPerkId =
  | 'AMMO_PACK'
  | 'EVOLUTION_SURGE'
  | 'TACTICAL_KIT'
  | 'PHANTOM_ENTRY'
  | 'ORBITAL_OPENER'
  | 'CRYO_OPENER';

export type MissionType = 'BARRELS' | 'STREAK' | 'SHRINE' | 'CRATES';

export interface StageMission {
  type: MissionType;
  progress: number;
  target: number;
  completed: boolean;
}

export interface ElementalShrine {
  gx: number;
  gy: number;
  active: boolean;
  blessing: 'FREE_BOMBS' | 'SUPERCONDUCTOR' | 'AEGIS_HASTE';
  animPhase: number;
}

export type WeaponTier =
  | 1
  | 2
  | 3
  | 4
  | 5
  | 6
  | 7
  | 8
  | 9
  | 10
  | 11
  | 12
  | 13
  | 14
  | 15
  | 16
  | 17
  | 18
  | 19
  | 20;

export type PowerUpType =
  | 'BOMB'
  | 'RANGE'
  | 'SPEED'
  | 'ELEMENT'
  | 'SHIELD'
  | 'FREEZE'
  | 'STORM_CORE'
  | 'RAM'
  | 'PHASE_WALL'
  | 'ROCKET_BOMB';

export type EnemyArchetype = 'PATROL' | 'SPRINTER' | 'GHOST' | 'DODGER' | 'BOSS' | 'MINION';

export type BossVariant =
  | 'IRON_CYCLOPS'
  | 'ACID_KRAKEN'
  | 'INFERNO_DEMON'
  | 'VENOM_ARACHNID'
  | 'ABYSSAL_OVERLORD';

export interface PowerUpItem {
  id: number;
  gx: number;
  gy: number;
  x: number;
  y: number;
  type: PowerUpType;
  bobPhase: number;
}

export interface EnergyOrb {
  id: number;
  gx: number;
  gy: number;
  x: number;
  y: number;
  bobPhase: number;
  color: string;
}

export interface BombEntity {
  id: number;
  gx: number;
  gy: number;
  timer: number;
  maxTime: number;
  range: number;
  tier: WeaponTier;
  tickCount: number;
  playerLeftTile: boolean;
  supercharged?: boolean;
  isChainTriggered?: boolean;
  isTsarBomb?: boolean;
  isApocalypseBomb?: boolean;
  isRocketBomb?: boolean;
}

export interface BlastCell {
  gx: number;
  gy: number;
  timer: number;
  maxTime: number;
  tier: WeaponTier;
  isCenter: boolean;
  harmlessToPlayer?: boolean;
  isTsarBlast?: boolean;
  isApocalypseBlast?: boolean;
}

export interface LightningArc {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  points: Array<{ x: number; y: number }>;
  branches?: Array<Array<{ x: number; y: number }>>;
  timer: number;
  maxTime: number;
  color: string;
  secondaryColor?: string;
  widthScale?: number;
  isBlack?: boolean;
  isAstralBraided?: boolean;
  isZeusStream?: boolean;
  strandPhase?: number;
}

export interface DebrisShard {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  rot: number;
  vrot: number;
  size: number;
  color: string;
  trimColor: string;
  edgeGlow: string;
  life: number;
  maxLife: number;
  shape: 'TRI' | 'QUAD' | 'POLY';
  isVoidShard?: boolean;
}

export interface CrateHitState {
  hits: number;
  shakeTimer: number;
  lastHitDirX: number;
  lastHitDirY: number;
}

export interface OrbitalMissile {
  id: number;
  startX: number;
  startY: number;
  targetGx: number;
  targetGy: number;
  targetEnemyId?: number;
  progress: number; // 0..1
  duration: number;
}

export interface EnemyEntity {
  id: number;
  type: EnemyArchetype;
  x: number; // в координатах клеток (центр: gx + 0.5)
  y: number;
  dirX: number;
  dirY: number;
  baseSpeed: number;
  stunTimer: number;
  dashTimer: number;
  dashCooldown: number;
  animPhase: number;
  hitFlash: number;
  // Параметры боссов и их 3 уродцев
  isBoss?: boolean;
  bossVariant?: BossVariant;
  bossVariantIndex?: number;
  hp?: number;
  maxHp?: number;
  hitInvulnTimer?: number;
  summonTimer?: number; // каждые 30 сек выпускает 3 уродца
  minionColor?: string;
  minionVariantIndex?: number;
}

export interface Particle {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  size: number;
  color: string;
  alpha: number;
  life: number;
  maxLife: number;
  gravity: boolean;
}

export interface FloatingText {
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
}

export interface ShockwaveRing {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  color: string;
  life: number;
  maxLife: number;
}

export interface RocketProjectile {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  tier: WeaponTier;
  life: number;
  maxLife: number;
  trailAccum: number;
}

export interface DashJetTrail {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  dx: number;
  dy: number;
  ghosts: Array<{ x: number; y: number }>;
  life: number;
  maxLife: number;
}

export interface CrateBreakAnim {
  gx: number;
  gy: number;
  progress: number; // 0..1
  isUltimate?: boolean;
}

export type DraftChoice =
  | { kind: 'RELIC'; id: RelicId }
  | { kind: 'SUPPLY'; id: SupplyPerkId };

export interface HudSnapshot {
  difficulty: DifficultyLevel;
  score: number;
  bestScore: number;
  stage: number;
  biomeIndex: number;
  enemiesRemaining: number;
  comboGauge: number; // 0..100
  nextTierProgress: number; // 0..100 до следующего уровня эволюции
  comboTimeRatio: number; // 0..1
  weaponTier: WeaponTier;
  isEnraged: boolean;
  maxBombs: number;
  blastRange: number;
  speedLevel: number;
  hasShield: boolean;
  hasRam: boolean;
  phaseWallLeft: number; // сек
  lightningBoosterLeft: number; // сек
  superchargeReady: boolean;
  portalOpen: boolean;
  precisionStreak: number;
  dashCooldownLeft: number; // сек (0 = готов)
  shrineBuffLeft: number; // сек
  mission: StageMission;
  collectedRelics: RelicId[];
  draftChoices: DraftChoice[];
  draftRerollsLeft: number;
  bossTrophyAwarded: boolean;
  stageMastery: number;
  nextStageCarryPerks: string[];
  tsarBombProgress: number; // 0..9 (на 9 следующая 10-я бомба — Царь-Бомба!)
  apocalypseBombProgress: number; // 0..49 (на 49 следующая 50-я бомба — Штормовой Апокалипсис!)
  rocketBombs: number; // Боезапас бомб-ракетниц
  rapidBombStreak: number; // 0..4 до бонуса «5 бомб подряд»
  activeBanner: { kind: 'TSAR' | 'APOCALYPSE'; text: string } | null;
  boss: {
    name: string;
    hp: number;
    maxHp: number;
    summonCountdown: number;
    variantIndex: number;
  } | null;
}

export interface EngineCallbacks {
  onHudUpdate: (snapshot: HudSnapshot) => void;
  onGameOver: (score: number, bestScore: number) => void;
  onAutoPause: () => void;
  onRelicDraft?: (choices: DraftChoice[]) => void;
}

interface BiomeTheme {
  name: string;
  floorA: string;
  floorB: string;
  gridLine: string;
  wallTop: string;
  wallFront: string;
  wallTrim: string;
  crateTop: string;
  crateFront: string;
  crateCore: string;
  barrelBody: string;
  barrelRing: string;
  barrelGlow: string;
}

const BIOMES: BiomeTheme[] = [
  // 1. Этапы 1–2: Кибер-Бункер (Железный Циклоп)
  {
    name: 'Cyber Bunker',
    floorA: '#090F1E',
    floorB: '#0D1528',
    gridLine: 'rgba(56, 189, 248, 0.09)',
    wallTop: '#1E293B',
    wallFront: '#0F172A',
    wallTrim: '#38BDF8',
    crateTop: '#312E81',
    crateFront: '#1E1B4B',
    crateCore: '#00F5D4',
    barrelBody: '#0F172A',
    barrelRing: '#00F5D4',
    barrelGlow: '0, 245, 212',
  },
  // 2. Этапы 3–4: Кислотный Реактор (Кислотный Кракен)
  {
    name: 'Bio-Acid Lab',
    floorA: '#07140E',
    floorB: '#0A1C14',
    gridLine: 'rgba(132, 204, 22, 0.10)',
    wallTop: '#1A2E26',
    wallFront: '#0C1A14',
    wallTrim: '#84CC16',
    crateTop: '#14532D',
    crateFront: '#052E16',
    crateCore: '#A3E635',
    barrelBody: '#14532D',
    barrelRing: '#A3E635',
    barrelGlow: '163, 230, 53',
  },
  // 3. Этапы 5–6: Магмовое Ядро (Огненный Демон)
  {
    name: 'Magma Core',
    floorA: '#170909',
    floorB: '#210C0C',
    gridLine: 'rgba(249, 115, 22, 0.11)',
    wallTop: '#331B1B',
    wallFront: '#1C0D0D',
    wallTrim: '#F97316',
    crateTop: '#7C2D12',
    crateFront: '#431407',
    crateCore: '#FBBF24',
    barrelBody: '#7F1D1D',
    barrelRing: '#FB923C',
    barrelGlow: '249, 115, 22',
  },
  // 4. Этапы 7–8: Крио-Гнездо (Паук-Пожиратель)
  {
    name: 'Cryo Nest',
    floorA: '#07131E',
    floorB: '#0B1B2B',
    gridLine: 'rgba(103, 232, 249, 0.11)',
    wallTop: '#1E3A5F',
    wallFront: '#0F233C',
    wallTrim: '#67E8F9',
    crateTop: '#155E75',
    crateFront: '#083344',
    crateCore: '#E0F2FE',
    barrelBody: '#0C4A6E',
    barrelRing: '#67E8F9',
    barrelGlow: '103, 232, 249',
  },
  // 5. Этапы 9–10+: Астральная Бездна (Повелитель Бездны)
  {
    name: 'Astral Void',
    floorA: '#0B0616',
    floorB: '#120A24',
    gridLine: 'rgba(192, 132, 252, 0.12)',
    wallTop: '#271A42',
    wallFront: '#140C26',
    wallTrim: '#C084FC',
    crateTop: '#4C1D95',
    crateFront: '#2E1065',
    crateCore: '#F472B6',
    barrelBody: '#3B0764',
    barrelRing: '#E879F9',
    barrelGlow: '232, 121, 249',
  },
];

interface TierVisualConfig {
  outer: string;
  mid: string;
  core: string;
  spark: string;
  accent: string;
  glowRgb: string;
  lightningPrimary: string;
  lightningSecondary: string;
  hasLightning: boolean;
  isBlackLightning: boolean;
  isAstralStorm: boolean;
  isRainbow: boolean;
  piercesCrates: boolean;
  extraRange: boolean;
}

const TIER_STYLES: Record<WeaponTier, TierVisualConfig> = {
  1: {
    outer: 'rgba(249, 115, 22, 0.86)',
    mid: '#FB923C',
    core: '#FEF08A',
    spark: '#FBBF24',
    accent: '#FB923C',
    glowRgb: '251, 146, 60',
    lightningPrimary: '#FBBF24',
    lightningSecondary: '#FEF08A',
    hasLightning: false,
    isBlackLightning: false,
    isAstralStorm: false,
    isRainbow: false,
    piercesCrates: false,
    extraRange: false,
  },
  2: {
    outer: 'rgba(245, 158, 11, 0.88)',
    mid: '#F59E0B',
    core: '#FFFBEB',
    spark: '#FCD34D',
    accent: '#F59E0B',
    glowRgb: '245, 158, 11',
    lightningPrimary: '#FCD34D',
    lightningSecondary: '#F59E0B',
    hasLightning: false,
    isBlackLightning: false,
    isAstralStorm: false,
    isRainbow: false,
    piercesCrates: false,
    extraRange: false,
  },
  3: {
    outer: 'rgba(234, 179, 8, 0.88)',
    mid: '#FACC15',
    core: '#FEFCE8',
    spark: '#FDE047',
    accent: '#FACC15',
    glowRgb: '250, 204, 21',
    lightningPrimary: '#FDE047',
    lightningSecondary: '#FEF9C3',
    hasLightning: false,
    isBlackLightning: false,
    isAstralStorm: false,
    isRainbow: false,
    piercesCrates: false,
    extraRange: false,
  },
  4: {
    outer: 'rgba(132, 204, 22, 0.88)',
    mid: '#A3E635',
    core: '#F7FEE7',
    spark: '#BEF264',
    accent: '#A3E635',
    glowRgb: '163, 230, 53',
    lightningPrimary: '#A3E635',
    lightningSecondary: '#D9F99D',
    hasLightning: false,
    isBlackLightning: false,
    isAstralStorm: false,
    isRainbow: false,
    piercesCrates: false,
    extraRange: false,
  },
  5: {
    outer: 'rgba(16, 185, 129, 0.88)',
    mid: '#34D399',
    core: '#ECFDF5',
    spark: '#6EE7B7',
    accent: '#34D399',
    glowRgb: '52, 211, 153',
    lightningPrimary: '#34D399',
    lightningSecondary: '#A7F3D0',
    hasLightning: false,
    isBlackLightning: false,
    isAstralStorm: false,
    isRainbow: false,
    piercesCrates: false,
    extraRange: false,
  },
  6: {
    outer: 'rgba(20, 184, 166, 0.88)',
    mid: '#2DD4BF',
    core: '#F0FDFA',
    spark: '#5EEAD4',
    accent: '#2DD4BF',
    glowRgb: '45, 212, 191',
    lightningPrimary: '#2DD4BF',
    lightningSecondary: '#99F6E4',
    hasLightning: false,
    isBlackLightning: false,
    isAstralStorm: false,
    isRainbow: false,
    piercesCrates: false,
    extraRange: false,
  },
  7: {
    outer: 'rgba(6, 182, 212, 0.88)',
    mid: '#22D3EE',
    core: '#ECFEFF',
    spark: '#67E8F9',
    accent: '#22D3EE',
    glowRgb: '34, 211, 238',
    lightningPrimary: '#67E8F9',
    lightningSecondary: '#E0F2FE',
    hasLightning: false,
    isBlackLightning: false,
    isAstralStorm: false,
    isRainbow: false,
    piercesCrates: false,
    extraRange: false,
  },
  8: {
    outer: 'rgba(37, 99, 235, 0.88)',
    mid: '#60A5FA',
    core: '#EFF6FF',
    spark: '#93C5FD',
    accent: '#60A5FA',
    glowRgb: '96, 165, 250',
    lightningPrimary: '#60A5FA',
    lightningSecondary: '#BFDBFE',
    hasLightning: false,
    isBlackLightning: false,
    isAstralStorm: false,
    isRainbow: false,
    piercesCrates: false,
    extraRange: false,
  },
  9: {
    outer: 'rgba(14, 165, 233, 0.90)',
    mid: '#38BDF8',
    core: '#F0F9FF',
    spark: '#7DD3FC',
    accent: '#38BDF8',
    glowRgb: '56, 189, 248',
    lightningPrimary: '#38BDF8',
    lightningSecondary: '#BAE6FD',
    hasLightning: true,
    isBlackLightning: false,
    isAstralStorm: false,
    isRainbow: false,
    piercesCrates: false,
    extraRange: false,
  },
  10: {
    outer: 'rgba(99, 102, 241, 0.90)',
    mid: '#818CF8',
    core: '#EEF2FF',
    spark: '#A5B4FC',
    accent: '#818CF8',
    glowRgb: '129, 140, 248',
    lightningPrimary: '#818CF8',
    lightningSecondary: '#C7D2FE',
    hasLightning: true,
    isBlackLightning: false,
    isAstralStorm: false,
    isRainbow: false,
    piercesCrates: false,
    extraRange: false,
  },
  11: {
    outer: 'rgba(139, 92, 246, 0.90)',
    mid: '#A78BFA',
    core: '#F5F3FF',
    spark: '#C4B5FD',
    accent: '#A78BFA',
    glowRgb: '167, 139, 250',
    lightningPrimary: '#A78BFA',
    lightningSecondary: '#DDD6FE',
    hasLightning: true,
    isBlackLightning: false,
    isAstralStorm: false,
    isRainbow: false,
    piercesCrates: false,
    extraRange: false,
  },
  12: {
    outer: 'rgba(217, 70, 239, 0.90)',
    mid: '#E879F9',
    core: '#FDF4FF',
    spark: '#F0ABFC',
    accent: '#E879F9',
    glowRgb: '232, 121, 249',
    lightningPrimary: '#E879F9',
    lightningSecondary: '#F5D0FE',
    hasLightning: true,
    isBlackLightning: false,
    isAstralStorm: false,
    isRainbow: false,
    piercesCrates: false,
    extraRange: false,
  },
  13: {
    outer: 'rgba(236, 72, 153, 0.90)',
    mid: '#F472B6',
    core: '#FDF2F8',
    spark: '#F9A8D4',
    accent: '#F472B6',
    glowRgb: '244, 114, 182',
    lightningPrimary: '#F472B6',
    lightningSecondary: '#FBCFE8',
    hasLightning: true,
    isBlackLightning: false,
    isAstralStorm: false,
    isRainbow: false,
    piercesCrates: false,
    extraRange: false,
  },
  14: {
    outer: 'rgba(239, 68, 68, 0.92)',
    mid: '#FF1744',
    core: '#FFF1F2',
    spark: '#FF5252',
    accent: '#FF1744',
    glowRgb: '255, 23, 68',
    lightningPrimary: '#FF1744',
    lightningSecondary: '#FCA5A5',
    hasLightning: true,
    isBlackLightning: false,
    isAstralStorm: false,
    isRainbow: false,
    piercesCrates: false,
    extraRange: false,
  },
  15: {
    outer: 'rgba(225, 29, 72, 0.92)',
    mid: '#FB7185',
    core: '#FEF9C3',
    spark: '#FDE047',
    accent: '#FB7185',
    glowRgb: '251, 113, 133',
    lightningPrimary: '#F43F5E',
    lightningSecondary: '#FDE047',
    hasLightning: true,
    isBlackLightning: false,
    isAstralStorm: false,
    isRainbow: false,
    piercesCrates: true,
    extraRange: false,
  },
  16: {
    outer: 'rgba(148, 163, 184, 0.92)',
    mid: '#E2E8F0',
    core: '#FFFFFF',
    spark: '#38BDF8',
    accent: '#E2E8F0',
    glowRgb: '226, 232, 240',
    lightningPrimary: '#E2E8F0',
    lightningSecondary: '#38BDF8',
    hasLightning: true,
    isBlackLightning: false,
    isAstralStorm: false,
    isRainbow: false,
    piercesCrates: true,
    extraRange: true,
  },
  17: {
    outer: 'rgba(232, 121, 249, 0.90)',
    mid: '#38BDF8',
    core: '#FFFFFF',
    spark: '#FDE047',
    accent: '#F472B6',
    glowRgb: '244, 114, 182',
    lightningPrimary: '#38BDF8',
    lightningSecondary: '#F472B6',
    hasLightning: true,
    isBlackLightning: false,
    isAstralStorm: false,
    isRainbow: true,
    piercesCrates: true,
    extraRange: true,
  },
  18: {
    outer: 'rgba(245, 158, 11, 0.92)',
    mid: '#FBBF24',
    core: '#FFFBEB',
    spark: '#FEF08A',
    accent: '#FBBF24',
    glowRgb: '251, 191, 36',
    lightningPrimary: '#FBBF24',
    lightningSecondary: '#FFFFFF',
    hasLightning: true,
    isBlackLightning: false,
    isAstralStorm: false,
    isRainbow: false,
    piercesCrates: true,
    extraRange: true,
  },
  // Уровень 19 (ПРЕДПОСЛЕДНИЙ): ЧЁРНАЯ МОЛНИЯ
  19: {
    outer: 'rgba(10, 4, 24, 0.96)',
    mid: '#05020C',
    core: '#020105',
    spark: '#C084FC',
    accent: '#A855F7',
    glowRgb: '147, 51, 234',
    lightningPrimary: '#A855F7',
    lightningSecondary: '#F3E8FF',
    hasLightning: true,
    isBlackLightning: true,
    isAstralStorm: false,
    isRainbow: false,
    piercesCrates: true,
    extraRange: true,
  },
  // Уровень 20 (ФИНАЛЬНЫЙ): АСТРАЛЬНЫЙ ШТОРМ — искрящиеся светло-синие и фиолетовые переплетающиеся молнии!
  20: {
    outer: 'rgba(125, 211, 252, 0.92)',
    mid: '#C084FC',
    core: '#FFFFFF',
    spark: '#7DD3FC',
    accent: '#7DD3FC',
    glowRgb: '125, 211, 252',
    lightningPrimary: '#7DD3FC',
    lightningSecondary: '#C084FC',
    hasLightning: true,
    isBlackLightning: false,
    isAstralStorm: true,
    isRainbow: false,
    piercesCrates: true,
    extraRange: true,
  },
};

const DIFFICULTY_TUNING: Record<
  DifficultyLevel,
  {
    enemyCountMult: number;
    minNormalEnemies: number;
    minBossEscort: number;
    enemySpeedMult: number;
    bossHpOffset: number;
    energyDrainMult: number;
    energyGainMult: number;
    lootDropMult: number;
    scoreMult: number;
    startingRockets: number;
    startingMaxBombs: number;
  }
> = {
  EASY: {
    enemyCountMult: 0.72,
    minNormalEnemies: 4,
    minBossEscort: 3,
    enemySpeedMult: 0.85,
    bossHpOffset: -1,
    energyDrainMult: 0.6,
    energyGainMult: 1.3,
    lootDropMult: 1.15,
    scoreMult: 0.85,
    startingRockets: 3,
    startingMaxBombs: 2,
  },
  NORMAL: {
    enemyCountMult: 1.0,
    minNormalEnemies: 6,
    minBossEscort: 5,
    enemySpeedMult: 1.0,
    bossHpOffset: 0,
    energyDrainMult: 1.0,
    energyGainMult: 1.0,
    lootDropMult: 1.0,
    scoreMult: 1.0,
    startingRockets: 2,
    startingMaxBombs: 2,
  },
  HARD: {
    enemyCountMult: 1.32,
    minNormalEnemies: 8,
    minBossEscort: 7,
    enemySpeedMult: 1.18,
    bossHpOffset: 2,
    energyDrainMult: 1.32,
    energyGainMult: 0.72,
    lootDropMult: 0.72,
    scoreMult: 1.5,
    startingRockets: 2,
    startingMaxBombs: 2,
  },
};

export class BombergirlEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private callbacks: EngineCallbacks;
  public lang: LangCode = 'ru';
  public difficulty: DifficultyLevel = 'NORMAL';

  // Геометрия сетки арены (15×11 или 13×11 в зависимости от пропорций экрана)
  public cols: number = 15;
  public rows: number = 11;
  private tileSize: number = 48;
  private offsetX: number = 0;
  private offsetY: number = 0;
  private dpr: number = 1;
  private viewW: number = 800;
  private viewH: number = 600;

  // Игровое состояние
  public mode: 'TITLE' | 'PLAYING' | 'PAUSED' | 'RELIC_DRAFT' | 'GAME_OVER' = 'TITLE';
  public stage: number = 1;
  public score: number = 0;
  public bestScore: number = 0;
  private stageTransitionTimer: number = 0;

  // Карта и объекты
  private grid: TileType[][] = [];
  private powerUps: PowerUpItem[] = [];
  private energyOrbs: EnergyOrb[] = [];
  private hiddenPowerUps: Map<string, PowerUpType> = new Map();
  private goldenCratePos: { gx: number; gy: number } | null = null;
  private portalPos: { gx: number; gy: number } = { gx: 7, gy: 5 };
  public portalOpen: boolean = false;
  public portalRevealed: boolean = false;
  private shrine: ElementalShrine | null = null;

  // Роглайт-артефакты, плюшки между этапами и контракт (миссия) этапа
  private collectedRelics: RelicId[] = [];
  private draftChoices: DraftChoice[] = [];
  private draftRerollsLeft: number = 1;
  private bossTrophyAwarded: boolean = false;
  private stageMastery: number = 0;
  private peakTierReached: number = 1;
  private nextStageCarryPerks: string[] = [];
  private activeBanner: { kind: 'TSAR' | 'APOCALYPSE'; text: string; timer: number } | null = null;
  private apocalypseQueue: Array<{
    gx: number;
    gy: number;
    fromGx: number;
    fromGy: number;
    delay: number;
    tier: WeaponTier;
  }> = [];
  private zeusBabbleCooldown: number = 0;
  private mission: StageMission = {
    type: 'BARRELS',
    progress: 0,
    target: 2,
    completed: false,
  };

  // Подсказка первых 5 секунд (Зацеп)
  private tutorialActive: boolean = true;
  private firstExplosionDone: boolean = false;
  private tutorialTargetCrate: { gx: number; gy: number } | null = null;
  private elapsedStageTime: number = 0;

  // Главная героиня — Бомбергёрл
  public player = {
    x: 1.5,
    y: 1.5,
    vx: 0,
    vy: 0,
    facingX: 0,
    facingY: 1,
    walkCycle: 0,
    maxBombs: 2,
    blastRange: 1,
    speedLevel: 1,
    baseSpeed: 4.15, // клеток в секунду
    hasShield: true,
    hasRam: false, // Таран разрушаемых блоков за 3 удара
    ramCooldown: 0,
    phaseWallTimer: 0, // 10 сек хождения сквозь стены (1 бонус за весь этап)
    speedBoostTimer: 0, // Ускорение после взрыва (Ур. 4+ Лаймовый Разгон)
    superchargeReady: false, // Суперзаряд следующей бомбы при каждом повышении уровня!
    bombsPlacedCount: 0,
    bombsDetonatedCount: 0,
    rocketBombs: 2, // Боезапас бомб-ракетниц (стартовые +2 и выпадение из ящиков/врагов)
    rapidBombCount: 0, // Серия установок бомб подряд для восстановления энергии на 5-й!
    rapidBombTimer: 0, // Окно 4.5 сек между бомбами в серии
    precisionStreak: 0, // Серия результативных взрывов без промахов
    dashCooldown: 0, // Перезарядка Квантового Рывка (Shift / E)
    freeBombsTimer: 0, // Благословение Алтаря: 12с бесплатных бомб и рывка
    superconductorTimer: 0, // Благословение Алтаря: 12с x2 энергии
    orbStreak: 0,
    invincibleTimer: 0,
    lightningBoosterTimer: 0, // 30 сек Rewarded бустер
    alive: true,
  };

  // Шкала ПЕРЕГРУЗКА / ЭВОЛЮЦИЯ: 20 уникальных уровней (по 100 энергии на уровень, 0..2000)
  public overload = {
    energy: 0, // 0..2000 (может падать вниз вместе с уровнем!)
    gauge: 0, // 0..100% общий прогресс
    nextTierProgress: 0, // 0..100% прогресс до СЛЕДУЮЩЕГО уровня
    comboTimer: 0,
    maxComboTime: 5.5, // Быстрый переход к спаду энергии при простое
    tier: 1 as WeaponTier,
    isEnraged: false,
  };

  // Сущности на арене
  private bombs: BombEntity[] = [];
  private blasts: BlastCell[] = [];
  private lightningArcs: LightningArc[] = [];
  private orbitalMissiles: OrbitalMissile[] = [];
  private rockets: RocketProjectile[] = [];
  private dashJetTrails: DashJetTrail[] = [];
  private enemies: EnemyEntity[] = [];
  private crateAnims: CrateBreakAnim[] = [];
  private crateHits: Map<string, CrateHitState> = new Map();
  private debrisShards: DebrisShard[] = [];
  private particles: Particle[] = [];
  private floatingTexts: FloatingText[] = [];
  private shockwaves: ShockwaveRing[] = [];

  // Эффекты камеры
  private shakeIntensity: number = 0;
  private hitstopTimer: number = 0;
  private globalTime: number = 0;
  private nextEntityId: number = 1;

  // Управление (Клавиатура + Виртуальный стик)
  private keysHeld: Set<string> = new Set();
  private joystickVec: { x: number; y: number } = { x: 0, y: 0 };
  private hudThrottleTimer: number = 0;

  constructor(canvas: HTMLCanvasElement, callbacks: EngineCallbacks, lang: LangCode) {
    this.canvas = canvas;
    const context = canvas.getContext('2d', { alpha: false });
    if (!context) throw new Error('Canvas 2D context not available');
    this.ctx = context;
    this.callbacks = callbacks;
    this.lang = lang;
    this.bestScore = PlatformSDK.loadBestScore();

    this.resize();
    this.buildArena(1, true);
  }

  public setLanguage(lang: LangCode): void {
    this.lang = lang;
    this.emitHud(true);
  }

  public setDifficulty(difficulty: DifficultyLevel): void {
    this.difficulty = difficulty;
    if (this.mode === 'TITLE') {
      this.buildArena(1, true);
    }
    this.emitHud(true);
  }

  private getDifficultyTuning() {
    return DIFFICULTY_TUNING[this.difficulty];
  }

  public hasRelic(id: RelicId): boolean {
    return this.collectedRelics.includes(id);
  }

  public getRelicCount(id: RelicId): number {
    let count = 0;
    for (const r of this.collectedRelics) {
      if (r === id) count++;
    }
    return count;
  }

  /**
   * Адаптивный расчёт размера сетки (15×11 на широких экранах, 13×11 на портретных)
   * и чёткий рендеринг с учётом devicePixelRatio
   */
  public resize(): void {
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.viewW = window.innerWidth;
    this.viewH = window.innerHeight;

    this.canvas.width = Math.floor(this.viewW * this.dpr);
    this.canvas.height = Math.floor(this.viewH * this.dpr);
    this.canvas.style.width = `${this.viewW}px`;
    this.canvas.style.height = `${this.viewH}px`;

    const isPortrait = this.viewW < this.viewH * 0.95;
    const desiredCols = isPortrait ? 13 : 15;
    const desiredRows = 11;

    // Если соотношение сторон сменилось в меню, перестраиваем сетку
    if (this.mode === 'TITLE' && desiredCols !== this.cols) {
      this.cols = desiredCols;
      this.rows = desiredRows;
      this.buildArena(this.stage, true);
    }

    const topHudReserve = isPortrait ? 116 : 86;
    const bottomTouchReserve = isPortrait ? 156 : 36;
    const sidePadding = isPortrait ? 12 : 32;

    const availW = Math.max(240, this.viewW - sidePadding * 2);
    const availH = Math.max(220, this.viewH - topHudReserve - bottomTouchReserve);

    this.tileSize = Math.floor(Math.min(availW / this.cols, availH / this.rows));
    const arenaW = this.tileSize * this.cols;
    const arenaH = this.tileSize * this.rows;

    this.offsetX = Math.floor((this.viewW - arenaW) / 2);
    this.offsetY = Math.floor(topHudReserve + (availH - arenaH) / 2);
  }

  /**
   * Старт новой игры с 1-го этапа
   */
  public startNewGame(): void {
    AudioEngine.unlockAndStart();
    const isPortrait = this.viewW < this.viewH * 0.95;
    this.cols = isPortrait ? 13 : 15;
    this.rows = 11;

    const tuning = this.getDifficultyTuning();
    this.stage = 1;
    this.score = 0;
    this.collectedRelics = [];
    this.draftChoices = [];
    this.draftRerollsLeft = 1;
    this.bossTrophyAwarded = false;
    this.stageMastery = 0;
    this.peakTierReached = 1;
    this.nextStageCarryPerks = [];
    this.activeBanner = null;
    this.apocalypseQueue = [];
    this.zeusBabbleCooldown = 0;
    this.player.maxBombs = tuning.startingMaxBombs;
    this.player.blastRange = 1;
    this.player.speedLevel = 1;
    this.player.hasShield = true;
    this.player.hasRam = false;
    this.player.ramCooldown = 0;
    this.player.phaseWallTimer = 0;
    this.player.speedBoostTimer = 0;
    this.player.superchargeReady = false;
    this.player.bombsPlacedCount = 0;
    this.player.bombsDetonatedCount = 0;
    this.player.rocketBombs = tuning.startingRockets;
    this.player.rapidBombCount = 0;
    this.player.rapidBombTimer = 0;
    this.player.precisionStreak = 0;
    this.player.dashCooldown = 0;
    this.player.freeBombsTimer = 0;
    this.player.superconductorTimer = 0;
    this.player.orbStreak = 0;
    this.player.invincibleTimer = 3.0;
    this.player.lightningBoosterTimer = 0;
    this.player.alive = true;

    this.overload.energy = 0;
    this.overload.gauge = 0;
    this.overload.nextTierProgress = 0;
    this.overload.comboTimer = 0;
    this.overload.tier = 1;
    this.overload.isEnraged = false;

    this.firstExplosionDone = false;
    this.tutorialActive = true;

    this.resize();
    this.buildArena(1, false);
    this.mode = 'PLAYING';
    PlatformSDK.gameplayStart();
    AudioEngine.setTempoAndTier(this.stage, 1, false);
    this.emitHud(true);
  }

  /**
   * Построение арены для указанного этапа
   */
  private buildArena(stageNum: number, isPreview: boolean): void {
    this.grid = [];
    this.powerUps = [];
    this.energyOrbs = [];
    this.hiddenPowerUps.clear();
    this.goldenCratePos = null;
    this.shrine = null;
    this.bombs = [];
    this.blasts = [];
    this.lightningArcs = [];
    this.orbitalMissiles = [];
    this.rockets = [];
    this.dashJetTrails = [];
    this.enemies = [];
    this.crateAnims = [];
    this.crateHits.clear();
    this.debrisShards = [];
    this.particles = [];
    this.floatingTexts = [];
    this.shockwaves = [];
    this.apocalypseQueue = [];
    this.zeusBabbleCooldown = 0;
    this.activeBanner = null;
    this.portalOpen = false;
    this.portalRevealed = false;
    this.elapsedStageTime = 0;
    this.stageTransitionTimer = 0;
    this.player.phaseWallTimer = 0;
    this.player.speedBoostTimer = 0;
    this.player.ramCooldown = 0;
    this.player.dashCooldown = 0;
    this.player.freeBombsTimer = 0;
    this.player.superconductorTimer = 0;
    this.player.orbStreak = 0;
    if (!isPreview && stageNum > 1) {
      this.player.rocketBombs = Math.min(9, this.player.rocketBombs + 1);
    }

    // Артефакт «Эгида Шторма»: автоматически восстанавливает Энергощит перед каждым этапом с Боссом
    if (stageNum % 2 === 0 && this.hasRelic('STORM_AEGIS')) {
      this.player.hasShield = true;
    }

    // Ставим Бомбергёрл в стартовый угол (1, 1)
    this.player.x = 1.5;
    this.player.y = 1.5;
    this.player.vx = 0;
    this.player.vy = 0;
    this.player.facingX = 0;
    this.player.facingY = 1;
    this.player.alive = true;
    this.player.invincibleTimer = isPreview ? 0 : 2.5;

    const crateCoords: Array<{ gx: number; gy: number }> = [];

    for (let r = 0; r < this.rows; r++) {
      const row: TileType[] = [];
      for (let c = 0; c < this.cols; c++) {
        // Внешний периметр и внутренние неразрушимые колонны (чётные X и Y)
        if (r === 0 || r === this.rows - 1 || c === 0 || c === this.cols - 1 || (r % 2 === 0 && c % 2 === 0)) {
          row.push(TileType.WALL_SOLID);
        } else {
          row.push(TileType.EMPTY);
        }
      }
      this.grid.push(row);
    }

    // Гарантированный первый разрушаемый ящик рядом со стартом (3, 1) и (1, 3) для 5-секундного зацепа
    const guaranteedCrates = [
      { gx: 3, gy: 1 },
      { gx: 1, gy: 3 },
    ];
    for (const gc of guaranteedCrates) {
      this.grid[gc.gy][gc.gx] = TileType.CRATE_SOFT;
      crateCoords.push(gc);
    }
    this.tutorialTargetCrate = { gx: 3, gy: 1 };

    // Заполняем арену разрушаемыми энерго-ящиками (оставляя свободным стартовый L-угол (1,1), (2,1), (1,2))
    const crateDensity = Math.min(0.66, 0.50 + stageNum * 0.018);
    for (let r = 1; r < this.rows - 1; r++) {
      for (let c = 1; c < this.cols - 1; c++) {
        if (this.grid[r][c] !== TileType.EMPTY) continue;
        // Стартовая безопасная зона игрока
        if ((c === 1 && r === 1) || (c === 2 && r === 1) || (c === 1 && r === 2)) continue;
        if ((c === 3 && r === 1) || (c === 1 && r === 3)) continue;

        if (Math.random() < crateDensity) {
          this.grid[r][c] = TileType.CRATE_SOFT;
          crateCoords.push({ gx: c, gy: r });
        }
      }
    }

    // Выбираем ящик для квантового портала (в дальней половине карты)
    const farCrates = crateCoords.filter((pt) => pt.gx + pt.gy >= Math.floor((this.cols + this.rows) * 0.55));
    const portalPool = farCrates.length > 0 ? farCrates : crateCoords;
    this.portalPos = portalPool[Math.floor(Math.random() * portalPool.length)] || {
      gx: this.cols - 2,
      gy: this.rows - 2,
    };

    // Прячем редкие, по-настоящему ценные тайники под ящиками (вместо завала всего поля предметами):
    if (stageNum === 1) {
      this.hiddenPowerUps.set('3,1', 'BOMB');
    }

    const availableCrates = crateCoords.filter(
      (pt) =>
        !(pt.gx === 3 && pt.gy === 1) &&
        !(pt.gx === 1 && pt.gy === 3) &&
        !(pt.gx === this.portalPos.gx && pt.gy === this.portalPos.gy)
    );
    // Перемешиваем
    for (let i = availableCrates.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [availableCrates[i], availableCrates[j]] = [availableCrates[j], availableCrates[i]];
    }

    const diffTuning = this.getDifficultyTuning();
    const powerUpDistribution: PowerUpType[] = [
      'PHASE_WALL', // СТРОГО ОДИН на весь уровень!
      'ROCKET_BOMB',
      'BOMB',
      this.player.blastRange < 4 ? 'RANGE' : 'STORM_CORE',
      'SPEED',
      ...(diffTuning.lootDropMult >= 1.0 ? (['SHIELD', 'RAM'] as PowerUpType[]) : (['RAM'] as PowerUpType[])),
    ];
    const countToPlace = Math.min(availableCrates.length, powerUpDistribution.length);
    for (let i = 0; i < countToPlace; i++) {
      const cell = availableCrates[i];
      this.hiddenPowerUps.set(`${cell.gx},${cell.gy}`, powerUpDistribution[i]);
    }

    // 1 Золотой Энерго-Сундук на этап — редкая ценная цель!
    const goldenCandidates = availableCrates.slice(1);
    if (goldenCandidates.length > 0) {
      this.goldenCratePos = goldenCandidates[goldenCandidates.length - 1];
    }

    // Размещаем 2 ВЗРЫВНЫЕ РЕАКТОР-БОЧКИ биома на арене (вне стартового угла, портала и золотого сундука)
    const barrelCandidates = availableCrates.filter(
      (pt) =>
        pt.gx + pt.gy >= 5 &&
        (!this.goldenCratePos || pt.gx !== this.goldenCratePos.gx || pt.gy !== this.goldenCratePos.gy) &&
        !this.hiddenPowerUps.has(`${pt.gx},${pt.gy}`)
    );
    const barrelCount = Math.min(2, barrelCandidates.length);
    for (let i = 0; i < barrelCount; i++) {
      const bCell = barrelCandidates[i];
      this.grid[bCell.gy][bCell.gx] = TileType.BARREL_EXPLOSIVE;
    }

    // Размещаем 1 АЛТАРЬ СТИХИЙ на свободной клетке в центральной зоне арены
    const shrineCandidates: Array<{ gx: number; gy: number }> = [];
    for (let r = 1; r < this.rows - 1; r++) {
      for (let c = 1; c < this.cols - 1; c++) {
        if (this.grid[r][c] === TileType.EMPTY && c + r >= 6 && c + r <= this.cols + this.rows - 5) {
          shrineCandidates.push({ gx: c, gy: r });
        }
      }
    }
    if (shrineCandidates.length > 0) {
      const sCell = shrineCandidates[Math.floor(Math.random() * shrineCandidates.length)];
      const blessings: Array<'FREE_BOMBS' | 'SUPERCONDUCTOR' | 'AEGIS_HASTE'> = [
        'FREE_BOMBS',
        'SUPERCONDUCTOR',
        'AEGIS_HASTE',
      ];
      this.shrine = {
        gx: sCell.gx,
        gy: sCell.gy,
        active: true,
        blessing: blessings[(stageNum - 1) % blessings.length],
        animPhase: 0,
      };
    }

    // Генерируем интересную миссию (контракт) на текущий этап
    const missionCycle: MissionType[] = ['BARRELS', 'STREAK', 'SHRINE', 'CRATES'];
    let chosenMission = missionCycle[(stageNum - 1) % missionCycle.length];
    if (chosenMission === 'BARRELS' && barrelCount < 2) {
      chosenMission = 'STREAK';
    } else if (chosenMission === 'SHRINE' && !this.shrine) {
      chosenMission = 'CRATES';
    }
    this.mission = {
      type: chosenMission,
      progress: 0,
      target:
        chosenMission === 'BARRELS'
          ? Math.min(2, barrelCount)
          : chosenMission === 'STREAK'
          ? 3
          : chosenMission === 'SHRINE'
          ? 1
          : 5,
      completed: false,
    };

    // Спавним врагов с плавной кривой сложности (Призраки появляются строго после 10 уровня!)
    this.spawnEnemiesForStage(stageNum);
  }

  private spawnEnemiesForStage(stageNum: number): void {
    const minDistFromStart = stageNum <= 2 ? 6 : 5;
    const emptyCells: Array<{ gx: number; gy: number }> = [];
    for (let r = 1; r < this.rows - 1; r++) {
      for (let c = 1; c < this.cols - 1; c++) {
        if (this.grid[r][c] === TileType.EMPTY && c + r >= minDistFromStart) {
          emptyCells.push({ gx: c, gy: r });
        }
      }
    }

    // Если пустых клеток мало, освобождаем достаточно точек в дальней части карты для плотной волны врагов
    if (emptyCells.length < 14) {
      for (let r = this.rows - 2; r >= 2; r--) {
        for (let c = this.cols - 2; c >= 2; c--) {
          if (
            c + r >= minDistFromStart &&
            this.grid[r][c] === TileType.CRATE_SOFT &&
            !(c === this.portalPos.gx && r === this.portalPos.gy)
          ) {
            this.grid[r][c] = TileType.EMPTY;
            emptyCells.push({ gx: c, gy: r });
            if (emptyCells.length >= 16) break;
          }
        }
        if (emptyCells.length >= 16) break;
      }
    }

    // Перемешиваем точки спавна
    for (let i = emptyCells.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [emptyCells[i], emptyCells[j]] = [emptyCells[j], emptyCells[i]];
    }

    const tuning = this.getDifficultyTuning();
    // Усиленная плотность врагов с учётом выбранного уровня сложности (Лёгкий / Средний / Сложный)
    // На чётных этапах (каждые 2 уровня: 2, 4, 6, 8, 10...) появляется чудовищный БОСС + свита!
    const isBossStage = stageNum % 2 === 0;
    const baseDesired = isBossStage
      ? Math.max(5, Math.min(10, 4 + Math.floor(stageNum * 0.55)))
      : stageNum === 1
      ? 6
      : stageNum <= 3
      ? 8
      : Math.min(14, 7 + Math.floor((stageNum - 1) * 0.8));

    const desiredCount = isBossStage
      ? Math.max(tuning.minBossEscort, Math.round(baseDesired * tuning.enemyCountMult))
      : Math.max(tuning.minNormalEnemies, Math.round(baseDesired * tuning.enemyCountMult));

    const stageSpeedMult = (1 + Math.min(stageNum - 1, 16) * 0.035) * tuning.enemySpeedMult;

    // Если это этап с БОССОМ — выбираем самую дальнюю клетку от игрока и спавним чудовищного босса
    let bossCell: { gx: number; gy: number } | null = null;
    if (isBossStage && emptyCells.length > 0) {
      let bestIdx = 0;
      let bestDist = -1;
      for (let i = 0; i < emptyCells.length; i++) {
        const d = emptyCells[i].gx + emptyCells[i].gy;
        if (d > bestDist) {
          bestDist = d;
          bestIdx = i;
        }
      }
      bossCell = emptyCells.splice(bestIdx, 1)[0];

      // Освобождаем хотя бы 1 соседний ящик, чтобы босс сразу мог двигаться по арене
      const adj = [
        { dx: -1, dy: 0 },
        { dx: 0, dy: -1 },
        { dx: 1, dy: 0 },
        { dx: 0, dy: 1 },
      ];
      let hasExit = false;
      for (const a of adj) {
        const nx = bossCell.gx + a.dx;
        const ny = bossCell.gy + a.dy;
        if (nx >= 1 && nx < this.cols - 1 && ny >= 1 && ny < this.rows - 1 && this.grid[ny][nx] === TileType.EMPTY) {
          hasExit = true;
          break;
        }
      }
      if (!hasExit) {
        for (const a of adj) {
          const nx = bossCell.gx + a.dx;
          const ny = bossCell.gy + a.dy;
          if (
            nx >= 1 &&
            nx < this.cols - 1 &&
            ny >= 1 &&
            ny < this.rows - 1 &&
            this.grid[ny][nx] === TileType.CRATE_SOFT &&
            !(nx === this.portalPos.gx && ny === this.portalPos.gy)
          ) {
            this.grid[ny][nx] = TileType.EMPTY;
            break;
          }
        }
      }

      const bossOrder = Math.floor(stageNum / 2) - 1;
      const bossVariants: BossVariant[] = [
        'IRON_CYCLOPS',
        'ACID_KRAKEN',
        'INFERNO_DEMON',
        'VENOM_ARACHNID',
        'ABYSSAL_OVERLORD',
      ];
      const variantIndex = bossOrder % bossVariants.length;
      const bossVariant = bossVariants[variantIndex];
      const loopBonus = Math.floor(bossOrder / bossVariants.length);
      const maxHp = Math.max(3, 4 + variantIndex + loopBonus * 2 + tuning.bossHpOffset);
      const bossSpeed = (1.25 + variantIndex * 0.14 + Math.min(0.45, loopBonus * 0.12)) * tuning.enemySpeedMult;

      this.enemies.push({
        id: this.nextEntityId++,
        type: 'BOSS',
        isBoss: true,
        bossVariant,
        bossVariantIndex: variantIndex,
        hp: maxHp,
        maxHp,
        hitInvulnTimer: 0,
        summonTimer: 30.0, // Каждые 30 секунд выпускает 3 уродца!
        x: bossCell.gx + 0.5,
        y: bossCell.gy + 0.5,
        dirX: -1,
        dirY: 0,
        baseSpeed: bossSpeed,
        stunTimer: 0,
        dashTimer: 0,
        dashCooldown: 4.0,
        animPhase: 0,
        hitFlash: 0,
      });

      if (this.mode === 'PLAYING') {
        AudioEngine.playBossRoar();
        const bossName = I18N[this.lang].bossNames[variantIndex] || I18N[this.lang].bossSpawned;
        this.spawnFloatingText(bossCell.gx + 0.5, bossCell.gy - 0.55, bossName, '#F43F5E');
        this.shockwaves.push({
          x: bossCell.gx + 0.5,
          y: bossCell.gy + 0.5,
          radius: 0.25,
          maxRadius: 3.2,
          color: '#F43F5E',
          life: 0.55,
          maxLife: 0.55,
        });
      }
    }

    const totalEnemies = Math.min(emptyCells.length, desiredCount);

    // Поэтапное открытие архетипов врагов:
    // Этапы 1-2: только спокойные Патрульные боты (чтобы игроки втягивались и собирали улучшения)
    // Этапы 3-5: добавляются Спринтеры
    // Этапы 6-10: добавляются Подрывники-тактики (убегают от бомб)
    // После 10 уровня (Этап 11+): появляются Призраки (проходят сквозь ящики)
    let archetypePool: EnemyArchetype[];
    if (stageNum <= 2) {
      archetypePool = ['PATROL', 'PATROL', 'PATROL', 'PATROL'];
    } else if (stageNum <= 5) {
      archetypePool = ['PATROL', 'PATROL', 'SPRINTER', 'PATROL', 'SPRINTER'];
    } else if (stageNum <= 10) {
      archetypePool = ['PATROL', 'SPRINTER', 'DODGER', 'PATROL', 'DODGER', 'SPRINTER'];
    } else {
      archetypePool = ['PATROL', 'SPRINTER', 'DODGER', 'GHOST', 'SPRINTER', 'GHOST', 'DODGER', 'PATROL'];
    }

    for (let i = 0; i < totalEnemies; i++) {
      const cell = emptyCells[i];
      const archetype = archetypePool[i % archetypePool.length];
      const baseSpeed =
        archetype === 'SPRINTER'
          ? 1.95
          : archetype === 'DODGER'
          ? 1.65
          : archetype === 'GHOST'
          ? 1.55
          : 1.35;

      // Гарантируем, что у каждого врага есть хотя бы 1 свободная соседняя клетка для патрулирования
      const dirs = [
        { x: 1, y: 0 },
        { x: -1, y: 0 },
        { x: 0, y: 1 },
        { x: 0, y: -1 },
      ];
      let openDirs = dirs.filter((d) => {
        const nx = cell.gx + d.x;
        const ny = cell.gy + d.y;
        return (
          nx >= 1 &&
          nx < this.cols - 1 &&
          ny >= 1 &&
          ny < this.rows - 1 &&
          this.grid[ny][nx] === TileType.EMPTY
        );
      });
      if (openDirs.length === 0 && archetype !== 'GHOST') {
        for (const d of dirs) {
          const nx = cell.gx + d.x;
          const ny = cell.gy + d.y;
          if (
            nx >= 1 &&
            nx < this.cols - 1 &&
            ny >= 1 &&
            ny < this.rows - 1 &&
            this.grid[ny][nx] === TileType.CRATE_SOFT &&
            !(nx === this.portalPos.gx && ny === this.portalPos.gy) &&
            !(this.goldenCratePos && nx === this.goldenCratePos.gx && ny === this.goldenCratePos.gy) &&
            !(nx <= 2 && ny <= 2)
          ) {
            this.grid[ny][nx] = TileType.EMPTY;
            openDirs.push(d);
            break;
          }
        }
      }
      const initDir =
        openDirs.length > 0
          ? openDirs[Math.floor(Math.random() * openDirs.length)]
          : dirs[Math.floor(Math.random() * dirs.length)];

      this.enemies.push({
        id: this.nextEntityId++,
        type: archetype,
        x: cell.gx + 0.5,
        y: cell.gy + 0.5,
        dirX: initDir.x,
        dirY: initDir.y,
        baseSpeed: baseSpeed * stageSpeedMult,
        stunTimer: 0,
        dashTimer: 0,
        dashCooldown: 4.5 + Math.random() * 2.5,
        animPhase: Math.random() * Math.PI * 2,
        hitFlash: 0,
      });
    }
  }

  /**
   * Обработка ввода с клавиатуры и сенсорного стика
   */
  public setKeyState(code: string, pressed: boolean): void {
    if (pressed) {
      AudioEngine.unlockAndStart();
      this.keysHeld.add(code);

      if (code === 'Space' || code === 'Enter') {
        if (this.mode === 'PLAYING') {
          this.placeBomb();
        }
      } else if (code === 'ShiftLeft' || code === 'ShiftRight' || code === 'KeyE') {
        if (this.mode === 'PLAYING') {
          this.triggerQuantumDash();
        }
      } else if (code === 'Escape' || code === 'KeyP') {
        if (this.mode === 'PLAYING') {
          this.setPaused(true);
        } else if (this.mode === 'PAUSED') {
          this.setPaused(false);
        }
      }
    } else {
      this.keysHeld.delete(code);
    }
  }

  public clearAllInputs(): void {
    this.keysHeld.clear();
    this.joystickVec = { x: 0, y: 0 };
  }

  public setJoystickVector(x: number, y: number): void {
    AudioEngine.unlockAndStart();
    this.joystickVec = { x, y };
  }

  public setPaused(paused: boolean): void {
    if (this.mode === 'GAME_OVER' || this.mode === 'TITLE' || this.mode === 'RELIC_DRAFT') return;
    if (paused && this.mode === 'PLAYING') {
      this.mode = 'PAUSED';
      this.clearAllInputs();
      PlatformSDK.gameplayStop();
      this.callbacks.onAutoPause();
    } else if (!paused && this.mode === 'PAUSED') {
      this.mode = 'PLAYING';
      PlatformSDK.gameplayStart();
    }
  }

  /**
   * Установка бомбы на текущую клетку Бомбергёрл:
   * - Списывает небольшой тактический заряд энергии (4 ед., или 2 ед. с артефактом «Энерго-Реактор», или 0 при Алтаре)
   * - ИМЕЕТ НЕСГОРАЕМЫЙ ПОРОГ ТЕКУЩЕГО УРОВНЯ: никогда не понижает уже открытый уровень бомбы (1..20)!
   */
  public placeBomb(): void {
    if (this.mode !== 'PLAYING' || !this.player.alive || this.stageTransitionTimer > 0) return;
    AudioEngine.unlockAndStart();

    const gx = Math.floor(this.player.x);
    const gy = Math.floor(this.player.y);

    if (gx < 1 || gx >= this.cols - 1 || gy < 1 || gy >= this.rows - 1) return;
    // Нельзя ставить бомбу внутри твёрдой стены, ящика или бочки (во время фазы хождения сквозь стены)
    if (this.grid[gy][gx] !== TileType.EMPTY) return;
    if (this.bombs.length >= this.player.maxBombs) return;
    if (this.bombs.some((b) => b.gx === gx && b.gy === gy)) return;

    // УСИЛЕННЫЙ В 5 РАЗ расход энергии с каждой поставленной бомбы (-20⚡, или -10⚡ с Энерго-Реактором)!
    // Без несгораемого порога — энергия и уровень бомб могут падать всё ниже и ниже!
    const bombEnergyCost =
      (this.player.freeBombsTimer > 0 ? 0 : this.hasRelic('ENERGY_REACTOR') ? 10.0 : 20.0) *
      this.getDifficultyTuning().energyDrainMult;
    if (bombEnergyCost > 0 && this.overload.energy > 0) {
      this.overload.energy = Math.max(0, this.overload.energy - bombEnergyCost);
      this.updateOverloadSystem(0);
    }

    // СЕРИЯ «5 БОМБ ПОДРЯД»: единственный способ помимо Кристаллов Энергии восстановить энергию в бою!
    this.player.rapidBombCount += 1;
    this.player.rapidBombTimer = 4.5;
    if (this.player.rapidBombCount >= 5) {
      this.player.rapidBombCount = 0;
      this.addComboPoints(60);
      AudioEngine.playEnergyChime(6);
      this.shockwaves.push({
        x: gx + 0.5,
        y: gy + 0.5,
        radius: 0.2,
        maxRadius: 3.1,
        color: '#00F5D4',
        life: 0.44,
        maxLife: 0.44,
      });
      this.spawnFloatingText(gx + 0.5, gy - 0.72, I18N[this.lang].fiveBombRechargeToast, '#00F5D4');
    }

    this.player.bombsPlacedCount += 1;
    // Каждая 50-я бомба — ШТОРМОВОЙ АПОКАЛИПСИС (журчащие молнии Зевса по всем закоулкам, безопасно для игрока!)
    const isApocalypseBomb = this.player.bombsPlacedCount % 50 === 0;
    // Каждая 10-я (кроме 50-й) — ЦАРЬ-БОМБА (пробивает всё от стены до стены насквозь!)
    const isTsarBomb = !isApocalypseBomb && this.player.bombsPlacedCount % 10 === 0;
    // Бомба-ракетница: расходует запас 🚀 ИЛИ активируется автоматически на каждой 5-й бомбе (если не Царь/Апокалипсис)
    let isRocketBomb = false;
    if (!isApocalypseBomb && !isTsarBomb) {
      if (this.player.rocketBombs > 0) {
        this.player.rocketBombs -= 1;
        isRocketBomb = true;
      } else if (this.player.bombsPlacedCount % 5 === 0) {
        isRocketBomb = true;
      }
    }

    // Артефакт «Сверхзаряд Синтеза»: каждая 3-я поставленная бомба автоматически получает Супер-Заряд
    if (this.hasRelic('SYNTH_OVERCHARGE') && this.player.bombsPlacedCount % 3 === 0) {
      this.player.superchargeReady = true;
    }

    const activeTier = this.getEffectiveWeaponTier();
    // Ур. 8+ (Неоновый Сапфир): -16% быстрее фитиль; Алтарь Бесплатных Бомб: ещё -18%; Суперзаряд: ещё -20%!
    let fuseTime = activeTier >= 8 ? 1.93 : 2.3;
    if (this.player.freeBombsTimer > 0) {
      fuseTime *= 0.82;
    }
    const isSupercharged = this.player.superchargeReady;
    if (isSupercharged) {
      this.player.superchargeReady = false;
      fuseTime *= 0.8;
      this.shockwaves.push({
        x: gx + 0.5,
        y: gy + 0.5,
        radius: 0.15,
        maxRadius: 1.35,
        color: '#FDE047',
        life: 0.28,
        maxLife: 0.28,
      });
    }
    if (isApocalypseBomb) {
      fuseTime = 1.85;
      this.showScreenBanner('APOCALYPSE', I18N[this.lang].apocalypseBanner, 3.6);
      this.shockwaves.push({
        x: gx + 0.5,
        y: gy + 0.5,
        radius: 0.2,
        maxRadius: 3.0,
        color: '#C084FC',
        life: 0.48,
        maxLife: 0.48,
      });
      this.shockwaves.push({
        x: gx + 0.5,
        y: gy + 0.5,
        radius: 0.15,
        maxRadius: 2.1,
        color: '#7DD3FC',
        life: 0.4,
        maxLife: 0.4,
      });
      this.spawnFloatingText(gx + 0.5, gy - 0.58, `⚡ ${I18N[this.lang].apocalypseBanner}`, '#E9D5FF');
    } else if (isTsarBomb) {
      fuseTime = Math.max(fuseTime, 2.25);
      this.showScreenBanner('TSAR', I18N[this.lang].tsarDangerBanner, 3.2);
      this.shockwaves.push({
        x: gx + 0.5,
        y: gy + 0.5,
        radius: 0.2,
        maxRadius: 2.4,
        color: '#EF4444',
        life: 0.4,
        maxLife: 0.4,
      });
      this.spawnFloatingText(gx + 0.5, gy - 0.55, I18N[this.lang].tsarPlacedToast, '#FDE047');
    } else if (isRocketBomb) {
      this.shockwaves.push({
        x: gx + 0.5,
        y: gy + 0.5,
        radius: 0.15,
        maxRadius: 1.7,
        color: '#FB923C',
        life: 0.3,
        maxLife: 0.3,
      });
    }

    this.bombs.push({
      id: this.nextEntityId++,
      gx,
      gy,
      timer: fuseTime,
      maxTime: fuseTime,
      range: this.player.blastRange,
      tier: activeTier,
      tickCount: 0,
      playerLeftTile: false,
      supercharged: isSupercharged,
      isChainTriggered: false,
      isTsarBomb,
      isApocalypseBomb,
      isRocketBomb,
    });

    AudioEngine.playFuseTick(isApocalypseBomb ? 0.95 : isRocketBomb ? 0.65 : isSupercharged ? 0.8 : 0);
    this.emitHud(true);
  }

  private showScreenBanner(kind: 'TSAR' | 'APOCALYPSE', text: string, duration: number): void {
    this.activeBanner = { kind, text, timer: duration };
    this.emitHud(true);
  }

  /**
   * АКТИВНАЯ СПОСОБНОСТЬ: «Квантовый Рывок» (Shift / E или экранная кнопка ⚡ РЫВОК)
   * - Стремительный рывок вперёд на 1.7 клетки с 0.5 сек неуязвимости
   * - Выпускает оглушающую волну вокруг Бомбергёрл (оглушает врагов на 1.3–2.2 сек)
   * - Расходует 6 ед. энергии внутри текущего уровня (никогда не понижает уровень бомбы!)
   */
  public triggerQuantumDash(): void {
    if (this.mode !== 'PLAYING' || !this.player.alive || this.stageTransitionTimer > 0) return;
    if (this.player.dashCooldown > 0) return;
    AudioEngine.unlockAndStart();

    const dashCost =
      (this.player.freeBombsTimer > 0 ? 0 : 12.0) * this.getDifficultyTuning().energyDrainMult;
    if (dashCost > 0 && this.overload.energy > 0) {
      this.overload.energy = Math.max(0, this.overload.energy - dashCost);
      this.updateOverloadSystem(0);
    }

    const hasTurbo = this.hasRelic('QUANTUM_TURBO');
    this.player.dashCooldown = hasTurbo ? 2.4 : 4.2;
    this.player.invincibleTimer = Math.max(this.player.invincibleTimer, 0.52);
    this.player.speedBoostTimer = Math.max(this.player.speedBoostTimer, 1.4);

    // Определяем направление рывка по текущему вводу или взгляду
    let dx = this.player.facingX;
    let dy = this.player.facingY;
    if (this.keysHeld.has('KeyA') || this.keysHeld.has('ArrowLeft')) {
      dx = -1;
      dy = 0;
    } else if (this.keysHeld.has('KeyD') || this.keysHeld.has('ArrowRight')) {
      dx = 1;
      dy = 0;
    } else if (this.keysHeld.has('KeyW') || this.keysHeld.has('ArrowUp')) {
      dx = 0;
      dy = -1;
    } else if (this.keysHeld.has('KeyS') || this.keysHeld.has('ArrowDown')) {
      dx = 0;
      dy = 1;
    } else if (Math.hypot(this.joystickVec.x, this.joystickVec.y) > 0.2) {
      if (Math.abs(this.joystickVec.x) >= Math.abs(this.joystickVec.y)) {
        dx = Math.sign(this.joystickVec.x);
        dy = 0;
      } else {
        dx = 0;
        dy = Math.sign(this.joystickVec.y);
      }
    }
    if (dx === 0 && dy === 0) {
      dy = 1;
    }

    const startX = this.player.x;
    const startY = this.player.y;
    const ghosts: Array<{ x: number; y: number }> = [{ x: startX, y: startY }];

    // Пошагово сдвигаем Бомбергёрл вперёд до 1.85 клетки, формируя мощный РЕАКТИВНЫЙ СЛЕД форсажа!
    const steps = 16;
    const stepLen = 1.85 / steps;
    for (let i = 0; i < steps; i++) {
      const nx = this.player.x + dx * stepLen;
      const ny = this.player.y + dy * stepLen;
      if (this.canPlayerOccupy(nx, ny, this.playerRadius)) {
        this.player.x = nx;
        this.player.y = ny;
        if (i === 4 || i === 8 || i === 12) {
          ghosts.push({ x: nx, y: ny });
        }
      } else {
        break;
      }
    }

    // Реактивная форсажная полоса с ромбами Маха и голографическими фантомами скорости!
    this.dashJetTrails.push({
      x1: startX,
      y1: startY,
      x2: this.player.x,
      y2: this.player.y,
      dx,
      dy,
      ghosts,
      life: 0.62,
      maxLife: 0.62,
    });

    // Плотный выброс реактивного пламени и искр из сопла назад по траектории
    const perpX = -dy;
    const perpY = dx;
    for (let i = 0; i < 28; i++) {
      const t = Math.random();
      const px = startX + (this.player.x - startX) * t + perpX * (Math.random() - 0.5) * 0.26;
      const py = startY + (this.player.y - startY) * t + perpY * (Math.random() - 0.5) * 0.26;
      const jetSpeed = 2.6 + Math.random() * 4.8;
      const spread = (Math.random() - 0.5) * 1.4;
      const jetColor =
        i % 5 === 0
          ? '#FFFFFF'
          : i % 5 === 1
          ? '#FDE047'
          : i % 5 === 2
          ? '#FB923C'
          : i % 5 === 3
          ? '#00F5D4'
          : '#38BDF8';
      this.particles.push({
        x: px,
        y: py,
        z: 0.18 + Math.random() * 0.2,
        vx: -dx * jetSpeed + perpX * spread,
        vy: -dy * jetSpeed + perpY * spread,
        vz: 0.4 + Math.random() * 0.8,
        size: i % 4 === 0 ? 4.4 : 2.6 + Math.random() * 2.0,
        color: jetColor,
        alpha: 0.96,
        life: 0.26 + Math.random() * 0.26,
        maxLife: 0.52,
        gravity: false,
      });
    }

    // Оглушающая квантовая волна вокруг точки завершения рывка
    const stunDuration = hasTurbo ? 2.2 : 1.35;
    const waveRadius = hasTurbo ? 2.5 : 2.1;
    for (const enemy of this.enemies) {
      const dist = Math.hypot(enemy.x - this.player.x, enemy.y - this.player.y);
      if (dist <= waveRadius) {
        enemy.stunTimer = Math.max(enemy.stunTimer, stunDuration);
        enemy.hitFlash = 0.3;
        this.createLightningArc(this.player.x, this.player.y, enemy.x, enemy.y, '#00F5D4', false, 0.9);
      }
    }

    AudioEngine.playQuantumDash();
    this.shakeIntensity = Math.max(this.shakeIntensity, 7.5);
    this.shockwaves.push(
      {
        x: startX,
        y: startY,
        radius: 0.15,
        maxRadius: 1.45,
        color: '#FB923C',
        life: 0.3,
        maxLife: 0.3,
      },
      {
        x: this.player.x,
        y: this.player.y,
        radius: 0.2,
        maxRadius: waveRadius,
        color: '#00F5D4',
        life: 0.38,
        maxLife: 0.38,
      }
    );
    this.spawnFloatingText(this.player.x, this.player.y - 0.45, I18N[this.lang].dashTriggered, '#00F5D4');
    this.emitHud(true);
  }

  /**
   * Продвижение прогресса миссии (контракта) текущего этапа
   */
  private advanceMission(type: MissionType, amount: number = 1, setExact: boolean = false): void {
    if (this.mission.completed || this.mission.type !== type) return;
    if (setExact) {
      this.mission.progress = Math.max(this.mission.progress, amount);
    } else {
      this.mission.progress += amount;
    }
    if (this.mission.progress >= this.mission.target) {
      this.mission.progress = this.mission.target;
      this.mission.completed = true;
      this.score += 350 * this.stage;
      this.spawnEnergyCrystalBurst(Math.floor(this.player.x), Math.floor(this.player.y), 1, '#FDE047');
      AudioEngine.playTierUpFanfare(Math.min(20, this.overload.tier + 1));
      this.spawnFloatingText(this.player.x, this.player.y - 0.75, I18N[this.lang].missionCompleteToast, '#FDE047');
      this.shockwaves.push({
        x: this.player.x,
        y: this.player.y,
        radius: 0.2,
        maxRadius: 3.0,
        color: '#FDE047',
        life: 0.45,
        maxLife: 0.45,
      });
    }
  }

  private rollDraftOptions(): void {
    const allRelics: RelicId[] = [
      'ENERGY_REACTOR',
      'CHAIN_DETONATOR',
      'QUANTUM_TURBO',
      'TITAN_HUNTER',
      'SYNTH_OVERCHARGE',
      'CRYO_CONDENSER',
      'CRATE_ALCHEMIST',
      'STORM_AEGIS',
      'ENERGY_SIPHON',
      'PYRO_RESONANCE',
      'HYPER_ROLLERS',
      'STREAK_MASTER',
    ];
    for (let i = allRelics.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [allRelics[i], allRelics[j]] = [allRelics[j], allRelics[i]];
    }

    const allSupplies: SupplyPerkId[] = [
      'AMMO_PACK',
      'EVOLUTION_SURGE',
      'TACTICAL_KIT',
      'PHANTOM_ENTRY',
      'ORBITAL_OPENER',
      'CRYO_OPENER',
    ];
    for (let i = allSupplies.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [allSupplies[i], allSupplies[j]] = [allSupplies[j], allSupplies[i]];
    }

    // Ровно 3 бонуса на выбор: микс из мгновенных плюшек и постоянных артефактов
    const twoRelics = Math.random() < 0.6;
    const picked: DraftChoice[] = twoRelics
      ? [
          { kind: 'RELIC', id: allRelics[0] },
          { kind: 'RELIC', id: allRelics[1] },
          { kind: 'SUPPLY', id: allSupplies[0] },
        ]
      : [
          { kind: 'SUPPLY', id: allSupplies[0] },
          { kind: 'SUPPLY', id: allSupplies[1] },
          { kind: 'RELIC', id: allRelics[0] },
        ];

    for (let i = picked.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [picked[i], picked[j]] = [picked[j], picked[i]];
    }
    this.draftChoices = picked;
  }

  /**
   * Открывает экран выбора 1 из 3 бонусов между этапами и фиксирует реальный перенос прогресса на следующий этап
   */
  private triggerRelicDraft(): void {
    this.stageMastery += 1;
    const isRu = this.lang === 'ru';
    const carryList: string[] = [];

    // Повышение уровня эволюции и прохождение этапа реально усиливают Бомбергёрл на следующем уровне!
    this.peakTierReached = Math.max(this.peakTierReached, this.overload.tier);
    carryList.push(
      isRu
        ? `⭐ Ранг Мастерства ${this.stageMastery}: +${this.stageMastery * 8}% очков и энергии · +1 🚀 Ракетница`
        : `⭐ Mastery Rank ${this.stageMastery}: +${this.stageMastery * 8}% score & energy · +1 🚀 Rocket`
    );

    if (this.peakTierReached >= 2) {
      const carryEnergy = (this.peakTierReached - 1) * 55;
      const savedTier = Math.max(1, Math.min(20, Math.floor(carryEnergy / 100) + 1));
      carryList.push(
        isRu
          ? savedTier > 1
            ? `⚡ Эволюция Ур. ${this.peakTierReached} сохранит стартовый заряд Ур. ${savedTier} (${carryEnergy}⚡)`
            : `⚡ Эволюция Ур. ${this.peakTierReached} даёт +${carryEnergy}⚡ стартового заряда на следующий этап`
          : savedTier > 1
            ? `⚡ Evolution Lv. ${this.peakTierReached} preserves Lv. ${savedTier} start charge (${carryEnergy}⚡)`
            : `⚡ Evolution Lv. ${this.peakTierReached} carries +${carryEnergy}⚡ start charge into next stage`
      );
    }
    if (this.peakTierReached >= 4) {
      carryList.push(
        isRu ? '🛡 За Ур. 4+ эволюции: восстановлен Энергощит на старте' : '🛡 Lv. 4+ bonus: Energy Shield restored on start'
      );
    }
    if (this.peakTierReached >= 8) {
      carryList.push(
        isRu ? '⚡ За Ур. 8+ эволюции: 8 сек бесплатных бомб в начале этапа' : '⚡ Lv. 8+ bonus: 8s free bombs on stage start'
      );
    }
    if (this.peakTierReached >= 12) {
      carryList.push(
        isRu ? '✨ За Ур. 12+ эволюции: Супер-Заряд + 12 сек ×2 энергии' : '✨ Lv. 12+ bonus: Supercharge + 12s ×2 energy'
      );
    }
    this.nextStageCarryPerks = carryList;

    // За победу на этапе с Боссом (каждый 2-й этап) автоматически вручаем Трофей Босса!
    if (this.stage % 2 === 0) {
      this.bossTrophyAwarded = true;
      this.player.maxBombs = Math.min(8, this.player.maxBombs + 1);
      this.addComboPoints(60);
      this.draftRerollsLeft = 2;
    } else {
      this.bossTrophyAwarded = false;
      this.draftRerollsLeft = 1;
    }

    this.rollDraftOptions();
    this.mode = 'RELIC_DRAFT';
    this.clearAllInputs();
    this.emitHud(true);
    this.callbacks.onRelicDraft?.(this.draftChoices);
  }

  /**
   * Бесплатное обновление (реролл) 3 бонусов между этапами
   */
  public rerollInterLevelDraft(): void {
    if (this.mode !== 'RELIC_DRAFT' || this.draftRerollsLeft <= 0) return;
    this.draftRerollsLeft -= 1;
    this.rollDraftOptions();
    AudioEngine.playEnergyChime(5);
    this.emitHud(true);
  }

  /**
   * Мгновенно применяет выбранный бонус (1 из 3) и сразу запускает следующий этап с переносом усилений
   */
  public selectDraftChoice(choice: DraftChoice): void {
    if (this.mode !== 'RELIC_DRAFT') return;
    this.draftChoices = [];
    this.bossTrophyAwarded = false;
    this.nextStageCarryPerks = [];

    if (choice.kind === 'RELIC') {
      const relicId = choice.id;
      this.collectedRelics.push(relicId);
      if (relicId === 'STORM_AEGIS') {
        this.player.hasShield = true;
      } else if (relicId === 'SYNTH_OVERCHARGE') {
        this.player.superchargeReady = true;
      } else if (relicId === 'HYPER_ROLLERS') {
        this.player.speedLevel = Math.min(7, this.player.speedLevel + 1);
      }
    }

    AudioEngine.playRelicClaimed();
    this.stage += 1;
    this.buildArena(this.stage, false);
    this.mode = 'PLAYING';
    PlatformSDK.gameplayStart();

    // Реальный перенос прогресса с предыдущего этапа на новый уровень:
    const minCarryEnergy = Math.max(0, (this.peakTierReached - 1) * 55);
    if (this.overload.energy < minCarryEnergy) {
      this.overload.energy = minCarryEnergy;
    }
    this.overload.comboTimer = this.overload.maxComboTime;
    this.updateOverloadSystem(0);

    if (this.peakTierReached >= 4) {
      this.player.hasShield = true;
    }
    if (this.peakTierReached >= 8) {
      this.player.freeBombsTimer = Math.max(this.player.freeBombsTimer, 8.0);
    }
    if (this.peakTierReached >= 12) {
      this.player.superchargeReady = true;
      this.player.superconductorTimer = Math.max(this.player.superconductorTimer, 12.0);
    }

    if (choice.kind === 'RELIC') {
      const relicInfo = I18N[this.lang].relics.find((r) => r.id === choice.id);
      if (relicInfo) {
        this.spawnFloatingText(this.player.x, this.player.y - 0.55, `${relicInfo.icon} ${relicInfo.title}`, '#C084FC');
      }
    } else {
      // Применяем мгновенную плюшку прямо на старт нового этапа!
      switch (choice.id) {
        case 'AMMO_PACK':
          this.player.maxBombs = Math.min(8, this.player.maxBombs + 1);
          this.addComboPoints(45);
          this.spawnFloatingText(this.player.x, this.player.y - 0.55, '💣 +1 & +45⚡', '#FBBF24');
          break;
        case 'EVOLUTION_SURGE':
          this.addComboPoints(100);
          this.player.superchargeReady = true;
          this.spawnFloatingText(this.player.x, this.player.y - 0.55, '⚡ +100⚡ EVOLUTION!', '#38BDF8');
          break;
        case 'TACTICAL_KIT':
          this.player.hasShield = true;
          this.player.freeBombsTimer = Math.max(this.player.freeBombsTimer, 15.0);
          this.spawnFloatingText(this.player.x, this.player.y - 0.55, '🛡 SHIELD + 15s FREE BOMBS!', '#00F5D4');
          break;
        case 'PHANTOM_ENTRY':
          this.player.phaseWallTimer = 10.0;
          this.player.hasRam = true;
          this.player.speedLevel = Math.min(7, this.player.speedLevel + 1);
          this.spawnFloatingText(this.player.x, this.player.y - 0.55, '👻 PHASE 10s + RAM!', '#C084FC');
          break;
        case 'ORBITAL_OPENER':
          if (this.player.blastRange < 4) {
            this.player.blastRange += 1;
          } else {
            this.score += 350;
          }
          this.triggerOrbitalStrike();
          this.spawnFloatingText(this.player.x, this.player.y - 0.55, '🚀 ORBITAL OPENER!', '#FB923C');
          break;
        case 'CRYO_OPENER':
          this.player.superconductorTimer = Math.max(this.player.superconductorTimer, 15.0);
          for (const enemy of this.enemies) {
            enemy.stunTimer = Math.max(enemy.stunTimer, 8.0);
            enemy.hitFlash = 0.35;
            this.createLightningArc(this.player.x, this.player.y, enemy.x, enemy.y, '#67E8F9', false, 0.9);
          }
          this.shockwaves.push({
            x: this.player.x,
            y: this.player.y,
            radius: 0.25,
            maxRadius: 7.5,
            color: '#67E8F9',
            life: 0.5,
            maxLife: 0.5,
          });
          this.spawnFloatingText(this.player.x, this.player.y - 0.55, '❄ CRYO 8s + x2⚡!', '#67E8F9');
          break;
      }
    }

    AudioEngine.setTempoAndTier(this.stage, this.getEffectiveWeaponTier(), this.overload.isEnraged);
    this.emitHud(true);
  }

  /**
   * Возвращает текущий уровень стихии оружия (1..20) с учётом 30-секундного бустера Молнии (минимум Ур. 9)
   */
  public getEffectiveWeaponTier(): WeaponTier {
    if (this.player.lightningBoosterTimer > 0) {
      return Math.max(9, this.overload.tier) as WeaponTier;
    }
    return this.overload.tier;
  }

  /**
   * 4. МОНЕТИЗАЦИЯ (КНОПКА 1): «Стихия Молнии (30 сек)»
   * Мгновенно переводит бомбы минимум в Ур. 9 (Стихия Молнии) и даёт мощный заряд энергии
   */
  public activateLightningBooster(): void {
    this.player.lightningBoosterTimer = 30.0;
    this.addComboPoints(95);
    AudioEngine.playPowerup(true);
    AudioEngine.playElectricZap();

    const activeTier = this.getEffectiveWeaponTier();
    const strings = I18N[this.lang];
    const label = strings.tierNames[activeTier - 1] || strings.tier2Name;
    this.spawnFloatingText(this.player.x, this.player.y - 0.5, label, TIER_STYLES[activeTier].accent);
    this.shockwaves.push({
      x: this.player.x,
      y: this.player.y,
      radius: 0.2,
      maxRadius: 3.5,
      color: TIER_STYLES[activeTier].accent,
      life: 0.45,
      maxLife: 0.45,
    });
    this.emitHud(true);
  }

  /**
   * 4. МОНЕТИЗАЦИЯ (КНОПКА 2): «Орбитальный залп»
   * Сбрасывает 3 самонаводящиеся микро-бомбы прямо на врагов на карте
   */
  public triggerOrbitalStrike(): void {
    AudioEngine.playPowerup(true);
    const targets: Array<{ gx: number; gy: number; enemyId?: number }> = [];

    // Приоритет — живые враги
    for (const enemy of this.enemies) {
      targets.push({
        gx: Math.max(1, Math.min(this.cols - 2, Math.floor(enemy.x))),
        gy: Math.max(1, Math.min(this.rows - 2, Math.floor(enemy.y))),
        enemyId: enemy.id,
      });
    }

    // Если врагов меньше 3, добавляем разрушаемые ящики
    if (targets.length < 3) {
      for (let r = 1; r < this.rows - 1; r++) {
        for (let c = 1; c < this.cols - 1; c++) {
          if (this.grid[r][c] === TileType.CRATE_SOFT || this.grid[r][c] === TileType.BARREL_EXPLOSIVE) {
            targets.push({ gx: c, gy: r });
          }
        }
      }
    }

    for (let i = 0; i < 3; i++) {
      const target = targets[i % Math.max(1, targets.length)] || {
        gx: Math.floor(this.cols / 2),
        gy: Math.floor(this.rows / 2),
      };
      this.orbitalMissiles.push({
        id: this.nextEntityId++,
        startX: target.gx + 0.5 + (i - 1) * 1.2,
        startY: -2.0 - i * 1.1,
        targetGx: target.gx,
        targetGy: target.gy,
        targetEnemyId: target.enemyId,
        progress: 0,
        duration: 0.55 + i * 0.14,
      });
    }
  }

  /**
   * 4. МОНЕТИЗАЦИЯ (ВОЗРОЖДЕНИЕ НА ЭКРАНЕ ПОРАЖЕНИЯ):
   * Воскрешает Бомбергёрл на месте с Энергощитом, 5 секундами неуязвимости и очищает клетки вокруг
   */
  public reviveWithShield(): void {
    this.player.alive = true;
    this.player.hasShield = true;
    this.player.invincibleTimer = 5.0;
    this.mode = 'PLAYING';
    PlatformSDK.gameplayStart();

    const pgx = Math.floor(this.player.x);
    const pgy = Math.floor(this.player.y);

    // Очищаем ящики и бомбы вокруг и оглушаем врагов в радиусе 2.8 клеток
    this.bombs = [];
    this.blasts = [];
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        const tx = pgx + dx;
        const ty = pgy + dy;
        if (tx >= 1 && tx < this.cols - 1 && ty >= 1 && ty < this.rows - 1) {
          if (this.grid[ty][tx] === TileType.CRATE_SOFT) {
            this.destroyCrate(tx, ty);
          } else if (this.grid[ty][tx] === TileType.BARREL_EXPLOSIVE) {
            this.grid[ty][tx] = TileType.EMPTY;
          }
        }
      }
    }

    for (const enemy of this.enemies) {
      const dist = Math.hypot(enemy.x - this.player.x, enemy.y - this.player.y);
      if (dist < 3.2) {
        enemy.stunTimer = 4.0;
        // Отталкиваем врага на безопасную клетку, если он прямо на игроке
        if (dist < 1.1) {
          this.relocateEnemyAwayFromPlayer(enemy);
        }
      }
    }

    this.shockwaves.push({
      x: this.player.x,
      y: this.player.y,
      radius: 0.2,
      maxRadius: 3.8,
      color: '#00F5D4',
      life: 0.55,
      maxLife: 0.55,
    });
    AudioEngine.playPowerup(true);
    this.spawnFloatingText(this.player.x, this.player.y - 0.5, I18N[this.lang].powerupShield, '#00F5D4');
    this.emitHud(true);
  }

  private relocateEnemyAwayFromPlayer(enemy: EnemyEntity): void {
    for (let r = this.rows - 2; r >= 1; r--) {
      for (let c = this.cols - 2; c >= 1; c--) {
        if (this.grid[r][c] === TileType.EMPTY && Math.hypot(c + 0.5 - this.player.x, r + 0.5 - this.player.y) > 3.5) {
          enemy.x = c + 0.5;
          enemy.y = r + 0.5;
          return;
        }
      }
    }
  }

  /**
   * Главный цикл симуляции (60 FPS с ограничением rawDt <= 0.05)
   */
  public update(rawDt: number): void {
    const dt = Math.min(rawDt, 0.05);
    this.globalTime += dt;

    if (this.shakeIntensity > 0) {
      this.shakeIntensity = Math.max(0, this.shakeIntensity - dt * 28);
    }

    // В режиме стартового экрана или выбора артефакта мягко анимируем фоновую сцену
    if (this.mode === 'TITLE' || this.mode === 'RELIC_DRAFT') {
      this.updateParticlesAndFX(dt);
      return;
    }

    if (this.mode !== 'PLAYING') return;

    if (this.hitstopTimer > 0) {
      this.hitstopTimer -= dt;
      this.updateParticlesAndFX(dt * 0.35);
      return;
    }

    this.elapsedStageTime += dt;

    // Если идёт переход в квантовый портал — открываем выбор 1 из 3 роглайт-артефактов!
    if (this.stageTransitionTimer > 0) {
      this.stageTransitionTimer -= dt;
      this.updateParticlesAndFX(dt);
      if (this.stageTransitionTimer <= 0) {
        this.triggerRelicDraft();
      }
      return;
    }

    // Таймеры игрока
    if (this.player.invincibleTimer > 0) {
      this.player.invincibleTimer = Math.max(0, this.player.invincibleTimer - dt);
    }
    if (this.player.lightningBoosterTimer > 0) {
      this.player.lightningBoosterTimer = Math.max(0, this.player.lightningBoosterTimer - dt);
    }
    if (this.player.ramCooldown > 0) {
      this.player.ramCooldown = Math.max(0, this.player.ramCooldown - dt);
    }
    if (this.player.dashCooldown > 0) {
      this.player.dashCooldown = Math.max(0, this.player.dashCooldown - dt);
    }
    if (this.player.freeBombsTimer > 0) {
      this.player.freeBombsTimer = Math.max(0, this.player.freeBombsTimer - dt);
    }
    if (this.player.superconductorTimer > 0) {
      this.player.superconductorTimer = Math.max(0, this.player.superconductorTimer - dt);
    }
    if (this.player.speedBoostTimer > 0) {
      this.player.speedBoostTimer = Math.max(0, this.player.speedBoostTimer - dt);
    }
    if (this.player.phaseWallTimer > 0) {
      this.player.phaseWallTimer = Math.max(0, this.player.phaseWallTimer - dt);
      if (this.player.phaseWallTimer === 0) {
        // Безопасный выход из стен, если игрок оказался внутри блока в момент окончания фазы
        this.ensurePlayerOutsideWalls();
        this.emitHud(true);
      }
    }

    if (this.player.rapidBombTimer > 0) {
      this.player.rapidBombTimer = Math.max(0, this.player.rapidBombTimer - dt);
      if (this.player.rapidBombTimer === 0 && this.player.rapidBombCount > 0) {
        this.player.rapidBombCount = 0;
        this.emitHud(true);
      }
    }

    // Обновление таймеров встряски потрескавшихся ящиков (Таран)
    for (const hitState of this.crateHits.values()) {
      if (hitState.shakeTimer > 0) {
        hitState.shakeTimer = Math.max(0, hitState.shakeTimer - dt);
      }
    }

    // Обновление шкалы ПЕРЕГРУЗКА / ЭВОЛЮЦИЯ (20 уникальных уровней)
    this.updateOverloadSystem(dt);

    // Движение Бомбергёрл со СГЛАЖИВАНИЕМ УГЛОВ (Corner Assist 35%) + Таран + Сквозь стены
    this.updatePlayerMovement(dt);

    // Компактный всплывающий баннер (Царь-Бомба / Штормовой Апокалипсис)
    if (this.activeBanner) {
      this.activeBanner.timer -= dt;
      if (this.activeBanner.timer <= 0) {
        this.activeBanner = null;
        this.emitHud(true);
      }
    }

    // Обновление бомб и детонаций
    this.updateBombs(dt);

    // Каскадное распространение молний Зевса «Штормового Апокалипсиса» по всем закоулкам
    this.updateApocalypseWaves(dt);

    // Обновление орбитальных микро-бомб (Rewarded бустер) и ракет бомбы-ракетницы
    this.updateOrbitalMissiles(dt);
    this.updateRockets(dt);

    // Обновление лучей взрыва и проверка урона
    this.updateBlasts(dt);

    // Обновление 4 типов врагов и режима Ярости
    this.updateEnemies(dt);

    // Проверка подбора бонусов, энерго-кристаллов, Алтаря Стихий и входа в открытый портал
    this.checkPowerUpsAndPortal(dt);

    // Частицы, молнии, компактные осколки, всплывающий текст
    this.updateParticlesAndFX(dt);

    // Периодическое обновление HUD
    this.hudThrottleTimer += dt;
    if (this.hudThrottleTimer >= 0.08) {
      this.hudThrottleTimer = 0;
      this.emitHud(false);
    }
  }

  private updateOverloadSystem(dt: number): void {
    if (this.overload.comboTimer > 0) {
      this.overload.comboTimer -= dt;
      if (this.overload.comboTimer <= 0) {
        this.overload.comboTimer = 0;
      }
    } else if (this.overload.energy > 0) {
      // Сильный спад энергии при простое (масштабируется уровнем сложности)
      this.overload.energy = Math.max(
        0,
        this.overload.energy - dt * 14 * this.getDifficultyTuning().energyDrainMult
      );
    }

    this.overload.gauge = Math.min(100, (this.overload.energy / 2000) * 100);

    const prevTier = this.overload.tier;
    const computedTier = Math.max(
      1,
      Math.min(20, Math.floor(this.overload.energy / 100) + 1)
    ) as WeaponTier;
    this.overload.tier = computedTier;
    const activeTierFloor = (computedTier - 1) * 100;
    this.overload.nextTierProgress = Math.max(
      0,
      Math.min(100, Math.floor(this.overload.energy - activeTierFloor))
    );

    // Враги переходят в режим Ярости на высоких этапах или при мощной Перегрузке (Ур. 13+)
    const effectiveTier = this.getEffectiveWeaponTier();
    this.overload.isEnraged = effectiveTier >= 13 || (this.stage >= 4 && effectiveTier >= 8) || this.stage >= 7;

    if (prevTier !== this.overload.tier) {
      AudioEngine.setTempoAndTier(this.stage, effectiveTier, this.overload.isEnraged);
      if (this.overload.tier > prevTier) {
        const strings = I18N[this.lang];
        const label = strings.tierNames[this.overload.tier - 1] || '';
        const perk = strings.tierPerks[this.overload.tier - 1] || '';
        const color = TIER_STYLES[this.overload.tier].accent;

        // Каждое повышение уровня даёт фанфары + Суперзаряд следующей бомбы и повышает пик эволюции!
        this.peakTierReached = Math.max(this.peakTierReached, this.overload.tier);
        AudioEngine.playTierUpFanfare(this.overload.tier);
        this.player.superchargeReady = true;

        this.spawnFloatingText(this.player.x, this.player.y - 0.85, label, color);
        if (perk) {
          this.spawnFloatingText(this.player.x, this.player.y - 0.42, `✦ ${perk}`, '#FEF08A');
        }
        this.shockwaves.push({
          x: this.player.x,
          y: this.player.y,
          radius: 0.2,
          maxRadius: this.overload.tier >= 19 ? 4.2 : 2.5,
          color,
          life: 0.45,
          maxLife: 0.45,
        });
      } else {
        // Уровень упал из-за расхода/спада энергии!
        this.spawnFloatingText(
          this.player.x,
          this.player.y - 0.55,
          `${I18N[this.lang].tierDownLabel} ${this.overload.tier}`,
          '#FB7185'
        );
      }
      this.emitHud(true);
    }
  }

  private addComboPoints(amount: number): void {
    const shrineMult = this.player.superconductorTimer > 0 ? 2.0 : 1.0;
    const masteryMult = 1 + this.stageMastery * 0.08;
    const diffMult = this.getDifficultyTuning().energyGainMult;
    const prevEnergy = this.overload.energy;
    this.overload.energy = Math.min(2000, this.overload.energy + amount * shrineMult * masteryMult * diffMult);
    // На максимальном 20-м уровне повторное заполнение шкалы до 100% заряжает Суперзаряд!
    if (this.overload.tier >= 20 && prevEnergy < 2000 && this.overload.energy >= 2000 && !this.player.superchargeReady) {
      this.player.superchargeReady = true;
      AudioEngine.playElectricZap();
      this.spawnFloatingText(this.player.x, this.player.y - 0.65, I18N[this.lang].superchargeReady, '#C084FC');
      this.shockwaves.push({
        x: this.player.x,
        y: this.player.y,
        radius: 0.2,
        maxRadius: 2.8,
        color: '#7DD3FC',
        life: 0.4,
        maxLife: 0.4,
      });
    }
    this.overload.comboTimer = this.overload.maxComboTime;
    this.updateOverloadSystem(0);
  }

  /**
   * 1. ВАЖНО — Безотказное движение и Сглаживание углов (Corner Assist):
   * - Плавное соскальзывание вокруг любых углов (до 45% клетки) без застревания на поворотах
   * - Точное скольжение вплотную к стенам без микрозазоров
   * - Полная скорость при диагональном удержании двух клавиш на поворотах
   * - Математически точная проверка выхода из клетки своей бомбы (исключает застревание в бомбе)
   */
  private readonly playerRadius: number = 0.29;

  private updatePlayerMovement(dt: number): void {
    if (!this.player.alive) return;

    let inputX = 0;
    let inputY = 0;

    if (this.keysHeld.has('KeyA') || this.keysHeld.has('ArrowLeft')) inputX -= 1;
    if (this.keysHeld.has('KeyD') || this.keysHeld.has('ArrowRight')) inputX += 1;
    if (this.keysHeld.has('KeyW') || this.keysHeld.has('ArrowUp')) inputY -= 1;
    if (this.keysHeld.has('KeyS') || this.keysHeld.has('ArrowDown')) inputY += 1;

    if (Math.hypot(this.joystickVec.x, this.joystickVec.y) > 0.14) {
      inputX = this.joystickVec.x;
      inputY = this.joystickVec.y;
    }

    const r = this.playerRadius;

    // Самовосстановление на случай редкого краевого пересечения
    if (!this.canPlayerOccupy(this.player.x, this.player.y, r)) {
      const cx = Math.floor(this.player.x) + 0.5;
      const cy = Math.floor(this.player.y) + 0.5;
      if (this.isTileWalkableForPlayer(Math.floor(this.player.x), Math.floor(this.player.y))) {
        this.player.x += (cx - this.player.x) * Math.min(1, dt * 18);
        this.player.y += (cy - this.player.y) * Math.min(1, dt * 18);
      }
    }

    const len = Math.hypot(inputX, inputY);
    if (len < 0.05) {
      this.player.vx = 0;
      this.player.vy = 0;
      return;
    }

    const speedBoostMult = this.player.speedBoostTimer > 0 ? 1.22 : 1.0;
    const speed = (this.player.baseSpeed + (this.player.speedLevel - 1) * 0.52) * speedBoostMult;
    this.player.walkCycle += dt * speed * 3.4;

    // Если зажаты сразу две оси (поворот с клавиатуры или стика), проверяем свободу каждой оси,
    // чтобы не терять скорость вдоль открытого коридора и мгновенно входить в поворот
    const wantX = Math.abs(inputX) > 0.12;
    const wantY = Math.abs(inputY) > 0.12;
    const dirX = wantX ? Math.sign(inputX) : 0;
    const dirY = wantY ? Math.sign(inputY) : 0;

    // Обновляем направление взгляда
    if (Math.abs(inputX) >= Math.abs(inputY)) {
      this.player.facingX = dirX;
      this.player.facingY = 0;
    } else {
      this.player.facingX = 0;
      this.player.facingY = dirY;
    }

    let stepDistX = 0;
    let stepDistY = 0;

    if (wantX && wantY) {
      const probe = 0.06;
      const xOpen = this.canPlayerOccupy(this.player.x + dirX * probe, this.player.y, r);
      const yOpen = this.canPlayerOccupy(this.player.x, this.player.y + dirY * probe, r);

      if (xOpen && !yOpen) {
        stepDistX = speed * dt;
        stepDistY = speed * dt * 0.85; // Для плавного авто-поворота как только откроется проход по Y
      } else if (yOpen && !xOpen) {
        stepDistY = speed * dt;
        stepDistX = speed * dt * 0.85;
      } else {
        const nx = inputX / len;
        const ny = inputY / len;
        stepDistX = Math.abs(nx) * speed * dt;
        stepDistY = Math.abs(ny) * speed * dt;
      }
    } else if (wantX) {
      stepDistX = speed * dt;
    } else if (wantY) {
      stepDistY = speed * dt;
    }

    const cornerAssistRange = 0.46; // До ~45% клетки — персонаж идеально скользит вокруг углов

    // --- ДВИЖЕНИЕ ПО ГОРИЗОНТАЛИ (X) ---
    if (wantX && stepDistX > 0) {
      const targetX = this.player.x + dirX * stepDistX;
      if (this.canPlayerOccupy(targetX, this.player.y, r)) {
        this.player.x = targetX;
        // Мягкое выравнивание к центру горизонтального коридора, если не нажата вертикаль
        if (!wantY) {
          const gy = Math.floor(this.player.y);
          const gx = Math.floor(this.player.x);
          const topBlocked = !this.isTileWalkableForPlayer(gx, gy - 1);
          const botBlocked = !this.isTileWalkableForPlayer(gx, gy + 1);
          if (topBlocked || botBlocked) {
            const centerY = gy + 0.5;
            const diffY = centerY - this.player.y;
            if (Math.abs(diffY) > 0.005 && Math.abs(diffY) < 0.22) {
              const align = Math.sign(diffY) * Math.min(Math.abs(diffY), speed * dt * 0.65);
              if (this.canPlayerOccupy(this.player.x, this.player.y + align, r)) {
                this.player.y += align;
              }
            }
          }
        }
      } else {
        // 1. Додвигаем вплотную к границе препятствия без зазора
        const clampedX =
          dirX > 0
            ? Math.floor(targetX + r) - r - 0.001
            : Math.floor(targetX - r) + 1 + r + 0.001;
        if (
          (dirX > 0 && clampedX > this.player.x) ||
          (dirX < 0 && clampedX < this.player.x)
        ) {
          if (this.canPlayerOccupy(clampedX, this.player.y, r)) {
            this.player.x = clampedX;
          }
        }

        // 2. Таран мягкого блока по оси X (если собран бонус Тарана — 3 удара разрушают блок)
        const aheadGx = dirX > 0 ? Math.floor(this.player.x + r + 0.05) : Math.floor(this.player.x - r - 0.05);
        const curGy = Math.floor(this.player.y);
        if (
          this.player.hasRam &&
          this.player.ramCooldown <= 0 &&
          this.player.phaseWallTimer <= 0 &&
          aheadGx >= 1 &&
          aheadGx < this.cols - 1 &&
          curGy >= 1 &&
          curGy < this.rows - 1 &&
          this.grid[curGy][aheadGx] === TileType.CRATE_SOFT &&
          Math.abs(this.player.y - (curGy + 0.5)) < 0.42
        ) {
          this.ramCrate(aheadGx, curGy, dirX, 0);
        }

        // 3. Corner Assist по оси Y: ищем ближайший открытый проход впереди
        let bestCenterY: number | null = null;
        let bestDist = Infinity;

        for (let dy = -1; dy <= 1; dy++) {
          const testGy = curGy + dy;
          if (!this.isTileWalkableForPlayer(aheadGx, testGy)) continue;
          const cY = testGy + 0.5;
          const dist = Math.abs(cY - this.player.y);
          if (dist <= cornerAssistRange && dist < bestDist) {
            // Не боремся с явным противоположным нажатием игрока по Y
            const slideSign = Math.sign(cY - this.player.y);
            if (!wantY || slideSign === dirY) {
              bestDist = dist;
              bestCenterY = cY;
            }
          }
        }

        if (bestCenterY !== null) {
          const slideDir = Math.sign(bestCenterY - this.player.y);
          const slideStep = slideDir * Math.min(bestDist, speed * dt * 1.45);
          if (this.canPlayerOccupy(this.player.x, this.player.y + slideStep, r)) {
            this.player.y += slideStep;
            // После сдвига сразу пробуем продвинуться вперёд без потери темпа
            const retryX = this.player.x + dirX * stepDistX * 0.75;
            if (this.canPlayerOccupy(retryX, this.player.y, r)) {
              this.player.x = retryX;
            }
          }
        }
      }
    }

    // --- ДВИЖЕНИЕ ПО ВЕРТИКАЛИ (Y) ---
    if (wantY && stepDistY > 0) {
      const targetY = this.player.y + dirY * stepDistY;
      if (this.canPlayerOccupy(this.player.x, targetY, r)) {
        this.player.y = targetY;
        // Мягкое выравнивание к центру вертикального коридора, если не нажата горизонталь
        if (!wantX) {
          const gx = Math.floor(this.player.x);
          const gy = Math.floor(this.player.y);
          const leftBlocked = !this.isTileWalkableForPlayer(gx - 1, gy);
          const rightBlocked = !this.isTileWalkableForPlayer(gx + 1, gy);
          if (leftBlocked || rightBlocked) {
            const centerX = gx + 0.5;
            const diffX = centerX - this.player.x;
            if (Math.abs(diffX) > 0.005 && Math.abs(diffX) < 0.22) {
              const align = Math.sign(diffX) * Math.min(Math.abs(diffX), speed * dt * 0.65);
              if (this.canPlayerOccupy(this.player.x + align, this.player.y, r)) {
                this.player.x += align;
              }
            }
          }
        }
      } else {
        // 1. Додвигаем вплотную к границе препятствия без зазора
        const clampedY =
          dirY > 0
            ? Math.floor(targetY + r) - r - 0.001
            : Math.floor(targetY - r) + 1 + r + 0.001;
        if (
          (dirY > 0 && clampedY > this.player.y) ||
          (dirY < 0 && clampedY < this.player.y)
        ) {
          if (this.canPlayerOccupy(this.player.x, clampedY, r)) {
            this.player.y = clampedY;
          }
        }

        // 2. Таран мягкого блока по оси Y (3 столкновения разрушают блок)
        const aheadGy = dirY > 0 ? Math.floor(this.player.y + r + 0.05) : Math.floor(this.player.y - r - 0.05);
        const curGx = Math.floor(this.player.x);
        if (
          this.player.hasRam &&
          this.player.ramCooldown <= 0 &&
          this.player.phaseWallTimer <= 0 &&
          curGx >= 1 &&
          curGx < this.cols - 1 &&
          aheadGy >= 1 &&
          aheadGy < this.rows - 1 &&
          this.grid[aheadGy][curGx] === TileType.CRATE_SOFT &&
          Math.abs(this.player.x - (curGx + 0.5)) < 0.42
        ) {
          this.ramCrate(curGx, aheadGy, 0, dirY);
        }

        // 3. Corner Assist по оси X: ищем ближайший открытый проход впереди
        let bestCenterX: number | null = null;
        let bestDist = Infinity;

        for (let dx = -1; dx <= 1; dx++) {
          const testGx = curGx + dx;
          if (!this.isTileWalkableForPlayer(testGx, aheadGy)) continue;
          const cX = testGx + 0.5;
          const dist = Math.abs(cX - this.player.x);
          if (dist <= cornerAssistRange && dist < bestDist) {
            const slideSign = Math.sign(cX - this.player.x);
            if (!wantX || slideSign === dirX) {
              bestDist = dist;
              bestCenterX = cX;
            }
          }
        }

        if (bestCenterX !== null) {
          const slideDir = Math.sign(bestCenterX - this.player.x);
          const slideStep = slideDir * Math.min(bestDist, speed * dt * 1.45);
          if (this.canPlayerOccupy(this.player.x + slideStep, this.player.y, r)) {
            this.player.x += slideStep;
            const retryY = this.player.y + dirY * stepDistY * 0.75;
            if (this.canPlayerOccupy(this.player.x, retryY, r)) {
              this.player.y = retryY;
            }
          }
        }
      }
    }
  }

  /**
   * Таран разрушаемого блока: втыкаемся 3 раза — на 1-м и 2-м появляются светящиеся трещины, на 3-м блок разлетается!
   */
  private ramCrate(gx: number, gy: number, dirX: number, dirY: number): void {
    if (this.grid[gy]?.[gx] !== TileType.CRATE_SOFT) return;
    const key = `${gx},${gy}`;
    const prev = this.crateHits.get(key);
    const hits = (prev ? prev.hits : 0) + 1;

    this.player.ramCooldown = 0.28;
    AudioEngine.playBlockRam(hits);
    this.shakeIntensity = Math.max(this.shakeIntensity, hits >= 3 ? 7.5 : 3.2);

    // Искры от удара тараном
    for (let i = 0; i < (hits >= 3 ? 12 : 7); i++) {
      const ang = Math.atan2(-dirY, -dirX) + (Math.random() - 0.5) * 2.1;
      const spd = 1.6 + Math.random() * 3.0;
      this.particles.push({
        x: gx + 0.5 - dirX * 0.42,
        y: gy + 0.5 - dirY * 0.42,
        z: 0.35,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        vz: 1.5 + Math.random() * 2.2,
        size: 2.8 + Math.random() * 2.4,
        color: i % 2 === 0 ? '#FB923C' : '#FEF08A',
        alpha: 1,
        life: 0.32,
        maxLife: 0.32,
        gravity: true,
      });
    }

    if (hits >= 3) {
      this.crateHits.delete(key);
      this.destroyCrate(gx, gy, 0, true);
      this.spawnFloatingText(gx + 0.5, gy + 0.2, '💥 3/3!', '#FB923C');
    } else {
      this.crateHits.set(key, {
        hits,
        shakeTimer: 0.22,
        lastHitDirX: dirX,
        lastHitDirY: dirY,
      });
      this.spawnFloatingText(gx + 0.5, gy + 0.2, `💥 ${hits}/3`, '#FBBF24');
    }
  }

  /**
   * Безопасный выход из стен, когда заканчивается 10-секундная фаза «Сквозь стены»
   */
  private ensurePlayerOutsideWalls(): void {
    const pgx = Math.floor(this.player.x);
    const pgy = Math.floor(this.player.y);
    if (
      pgx >= 1 &&
      pgx < this.cols - 1 &&
      pgy >= 1 &&
      pgy < this.rows - 1 &&
      this.grid[pgy][pgx] === TileType.EMPTY
    ) {
      // Аккуратно выравниваем, если хитбокс цепляет край соседней стены
      if (!this.canPlayerOccupy(this.player.x, this.player.y, this.playerRadius)) {
        this.player.x = pgx + 0.5;
        this.player.y = pgy + 0.5;
      }
      return;
    }

    // Ищем ближайшую свободную клетку EMPTY
    let bestX = 1.5;
    let bestY = 1.5;
    let bestDist = Infinity;
    for (let r = 1; r < this.rows - 1; r++) {
      for (let c = 1; c < this.cols - 1; c++) {
        if (this.grid[r][c] === TileType.EMPTY) {
          const d = Math.hypot(c + 0.5 - this.player.x, r + 0.5 - this.player.y);
          if (d < bestDist) {
            bestDist = d;
            bestX = c + 0.5;
            bestY = r + 0.5;
          }
        }
      }
    }
    this.player.x = bestX;
    this.player.y = bestY;
    this.shockwaves.push({
      x: this.player.x,
      y: this.player.y,
      radius: 0.15,
      maxRadius: 1.8,
      color: '#67E8F9',
      life: 0.35,
      maxLife: 0.35,
    });
  }

  private isTileWalkableForPlayer(gx: number, gy: number): boolean {
    if (gx < 0 || gx >= this.cols || gy < 0 || gy >= this.rows) return false;
    // Внешняя граница арены всегда нерушима
    if (gx === 0 || gx === this.cols - 1 || gy === 0 || gy === this.rows - 1) return false;
    // Во время фазы «Сквозь стены» (10 сек) Бомбергёрл свободно проходит сквозь внутренние стены и ящики!
    if (this.player.phaseWallTimer > 0) {
      return true;
    }
    if (this.grid[gy][gx] !== TileType.EMPTY) return false;
    const blockingBomb = this.bombs.find((b) => b.gx === gx && b.gy === gy && b.playerLeftTile);
    return !blockingBomb;
  }

  private canPlayerOccupy(nx: number, ny: number, radius: number): boolean {
    const corners = [
      { x: nx - radius, y: ny - radius },
      { x: nx + radius, y: ny - radius },
      { x: nx - radius, y: ny + radius },
      { x: nx + radius, y: ny + radius },
    ];

    for (const pt of corners) {
      const gx = Math.floor(pt.x);
      const gy = Math.floor(pt.y);
      if (!this.isTileWalkableForPlayer(gx, gy)) {
        return false;
      }
    }
    return true;
  }

  /**
   * Обновление таймеров бомб, искр фитиля и цепной детонации
   */
  private updateBombs(dt: number): void {
    const r = this.playerRadius;

    for (const bomb of this.bombs) {
      if (!bomb.playerLeftTile) {
        // Бомба становится твёрдой только когда хитбокс Бомбергёрл полностью покинул её клетку (AABB)
        const overlapsBombTile =
          this.player.x + r > bomb.gx &&
          this.player.x - r < bomb.gx + 1 &&
          this.player.y + r > bomb.gy &&
          this.player.y - r < bomb.gy + 1;
        if (!overlapsBombTile) {
          bomb.playerLeftTile = true;
        }
      }

      bomb.timer -= dt;
      const elapsed = bomb.maxTime - bomb.timer;
      const expectedTicks = Math.floor(elapsed / 0.42);
      if (expectedTicks > bomb.tickCount && bomb.timer > 0.08) {
        bomb.tickCount = expectedTicks;
        AudioEngine.playFuseTick(Math.min(1, elapsed / bomb.maxTime));
      }

      // Искры от фитиля / электро-ядра / чёрной сингулярности / астрального шторма
      if (Math.random() < dt * 18) {
        const style = TIER_STYLES[bomb.tier];
        const sparkColor =
          bomb.tier === 20
            ? Math.random() < 0.5
              ? '#7DD3FC'
              : '#C084FC'
            : bomb.tier === 19 && Math.random() < 0.45
            ? '#09090B'
            : bomb.supercharged && Math.random() < 0.4
            ? '#FEF08A'
            : style.spark;
        this.particles.push({
          x: bomb.gx + 0.5 + (Math.random() - 0.5) * 0.25,
          y: bomb.gy + 0.35 + (Math.random() - 0.5) * 0.25,
          z: 0.45,
          vx: (Math.random() - 0.5) * 2.2,
          vy: (Math.random() - 0.5) * 2.2,
          vz: 1.5 + Math.random() * 2.0,
          size: 2.5 + Math.random() * 2.5,
          color: sparkColor,
          alpha: 1,
          life: 0.28,
          maxLife: 0.28,
          gravity: true,
        });
      }
    }

    const readyToDetonate = this.bombs.filter((b) => b.timer <= 0);
    for (const bomb of readyToDetonate) {
      this.detonateBomb(bomb);
    }
  }

  /**
   * Детонация бомбы с 20 уровнями эволюции — каждый уровень со своим цветом и уникальной механикой!
   * - Взрыв ВСЕГДА идёт строго по 4 прямым коридорам и НИКОГДА не заворачивает за угол!
   * - Ур. 19 (ПРЕДПОСЛЕДНИЙ): Чёрная Молния
   * - Ур. 20 (ФИНАЛЬНЫЙ): Астральный Шторм (искрящиеся светло-синие и фиолетовые переплетающиеся молнии)
   */
  private detonateBomb(bomb: BombEntity, harmlessToPlayer: boolean = false): void {
    const idx = this.bombs.findIndex((b) => b.id === bomb.id);
    if (idx === -1) return;
    this.bombs.splice(idx, 1);

    if (!this.firstExplosionDone) {
      this.firstExplosionDone = true;
      this.tutorialActive = false;
    }

    this.player.bombsDetonatedCount += 1;

    const tier = bomb.tier;
    const style = TIER_STYLES[tier];
    if (bomb.isApocalypseBomb) {
      this.detonateStormApocalypse(bomb);
      return;
    }
    const isTsar = Boolean(bomb.isTsarBomb);
    if (isTsar) {
      AudioEngine.playTsarExplosion();
      this.showScreenBanner('TSAR', I18N[this.lang].tsarDangerBanner, 1.45);
    } else {
      AudioEngine.playExplosion(tier);
    }

    // Плавный рост отдачи и микро-хитстопа к финальным уровням (для Царь-Бомбы — максимальный сейсмический удар!)
    const targetShake = isTsar
      ? 24
      : tier === 20
      ? 19
      : tier === 19
      ? 17
      : tier >= 14
      ? 13
      : tier >= 9
      ? 9.5
      : 5.5 + tier * 0.45;
    this.shakeIntensity = Math.max(this.shakeIntensity, targetShake);
    if (isTsar) {
      this.hitstopTimer = 0.065;
    } else if (tier >= 15) {
      this.hitstopTimer = tier === 20 ? 0.055 : tier === 19 ? 0.048 : 0.028;
    }

    // Ур. 16+: +1 к дальности взрыва (макс. 5 клеток); Царь-Бомба: от стены до стены до самого конца арены!
    const effectiveRange = isTsar
      ? Math.max(this.cols, this.rows)
      : style.extraRange
      ? Math.min(5, bomb.range + 1)
      : Math.min(4, bomb.range);
    const isPowerfulBlast = isTsar || style.hasLightning || effectiveRange >= 3;
    if (isPowerfulBlast && !style.hasLightning && !isTsar) {
      AudioEngine.playElectricZap();
    }

    // Бомба-ракетница: запускает залп из 4 самонаводящихся ракет во все стороны!
    if (bomb.isRocketBomb) {
      this.launchSalvoRockets(bomb.gx, bomb.gy, tier);
    }

    // Ур. 4+ (Лаймовый Разгон): ускорение Бомбергёрл +22% на 1.8 сек
    if (tier >= 4 && !harmlessToPlayer) {
      this.player.speedBoostTimer = Math.max(this.player.speedBoostTimer, 1.8);
    }
    // Суперзаряженная бомба: золотая ударная волна
    if (bomb.supercharged) {
      this.shockwaves.push({
        x: bomb.gx + 0.5,
        y: bomb.gy + 0.5,
        radius: 0.25,
        maxRadius: 2.1,
        color: '#FEF08A',
        life: 0.36,
        maxLife: 0.36,
      });
    }

    if (isTsar) {
      this.spawnEnergyCrystalBurst(bomb.gx, bomb.gy, 1, '#FDE047');
      this.spawnFloatingText(bomb.gx + 0.5, bomb.gy - 0.65, I18N[this.lang].tsarBlastToast, '#FDE047');
      this.shockwaves.push({
        x: bomb.gx + 0.5,
        y: bomb.gy + 0.5,
        radius: 0.25,
        maxRadius: 4.4,
        color: '#FDE047',
        life: 0.56,
        maxLife: 0.56,
      });
      this.shockwaves.push({
        x: bomb.gx + 0.5,
        y: bomb.gy + 0.5,
        radius: 0.15,
        maxRadius: 3.1,
        color: '#EF4444',
        life: 0.48,
        maxLife: 0.48,
      });
    }

    // Компактная вспышка ударной волны строго в эпицентре
    this.shockwaves.push({
      x: bomb.gx + 0.5,
      y: bomb.gy + 0.5,
      radius: 0.2,
      maxRadius: tier >= 19 ? 1.8 : tier >= 14 ? 1.45 : 1.05,
      color: tier === 20 ? '#7DD3FC' : tier === 19 ? '#C084FC' : style.accent,
      life: tier >= 19 ? 0.42 : tier >= 14 ? 0.36 : 0.28,
      maxLife: tier >= 19 ? 0.42 : tier >= 14 ? 0.36 : 0.28,
    });
    if (tier === 20) {
      // Второе переплетающееся фиолетовое кольцо для Астрального Шторма (Ур. 20)
      this.shockwaves.push({
        x: bomb.gx + 0.5,
        y: bomb.gy + 0.5,
        radius: 0.12,
        maxRadius: 2.2,
        color: '#C084FC',
        life: 0.48,
        maxLife: 0.48,
      });
    }

    this.spawnBlastCell(bomb.gx, bomb.gy, tier, true, harmlessToPlayer, isTsar);

    const dirs = [
      { dx: 1, dy: 0 },
      { dx: -1, dy: 0 },
      { dx: 0, dy: 1 },
      { dx: 0, dy: -1 },
    ];

    const armEndpoints: Array<{ gx: number; gy: number }> = [];
    const blastCellsThisDetonation: Array<{ gx: number; gy: number }> = [{ gx: bomb.gx, gy: bomb.gy }];
    let hitsThisBlast = 0;

    // Распространение лучей строго по 4 прямым направлениям — взрыв НИКОГДА не заворачивает за угол!
    // Царь-Бомба (каждая 10-я) пробивает ВСЁ от внешней стены до внешней стены сквозь любые препятствия!
    for (const dir of dirs) {
      let lastGx = bomb.gx;
      let lastGy = bomb.gy;

      for (let step = 1; step <= effectiveRange; step++) {
        const tx = bomb.gx + dir.dx * step;
        const ty = bomb.gy + dir.dy * step;

        if (tx < 1 || tx >= this.cols - 1 || ty < 1 || ty >= this.rows - 1) break;

        const tile = this.grid[ty][tx];
        if (tile === TileType.WALL_SOLID) {
          if (isTsar) {
            // Царь-Бомба пронзает внутренние неразрушимые колонны насквозь, продолжая луч до самой стены!
            lastGx = tx;
            lastGy = ty;
            this.spawnBlastCell(tx, ty, tier, false, harmlessToPlayer, true);
            blastCellsThisDetonation.push({ gx: tx, gy: ty });
            continue;
          }
          break;
        }

        lastGx = tx;
        lastGy = ty;

        // Цепная детонация других бомб на прямой линии луча с микро-паузой 0.16с
        const otherBomb = this.bombs.find((b) => b.gx === tx && b.gy === ty);
        if (otherBomb) {
          otherBomb.timer = Math.min(otherBomb.timer, 0.16);
          otherBomb.isChainTriggered = true;
        }

        if (tile === TileType.BARREL_EXPLOSIVE) {
          hitsThisBlast += 1;
          this.detonateBarrel(tx, ty, tier, harmlessToPlayer);
          this.spawnBlastCell(tx, ty, tier, false, harmlessToPlayer, isTsar);
          blastCellsThisDetonation.push({ gx: tx, gy: ty });
          if (!isTsar) {
            break;
          }
        } else if (tile === TileType.CRATE_SOFT) {
          hitsThisBlast += 1;
          this.destroyCrate(tx, ty, tier, false);
          this.spawnBlastCell(tx, ty, tier, false, harmlessToPlayer, isTsar);
          blastCellsThisDetonation.push({ gx: tx, gy: ty });
          // На Ур. 1–14 мягкий ящик останавливает луч; на Ур. 15–20 и для Царь-Бомбы луч пробивает ящики насквозь!
          if (!style.piercesCrates && !isTsar) {
            break;
          }
        } else {
          this.spawnBlastCell(tx, ty, tier, false, harmlessToPlayer, isTsar);
          blastCellsThisDetonation.push({ gx: tx, gy: ty });
        }
      }

      if (lastGx !== bomb.gx || lastGy !== bomb.gy) {
        armEndpoints.push({ gx: lastGx, gy: lastGy });
      }
    }

    // Подсчёт попаданий по врагам для комбо-системы и кристаллов энергии
    for (const enemy of this.enemies) {
      const egx = Math.floor(enemy.x);
      const egy = Math.floor(enemy.y);
      if (blastCellsThisDetonation.some((c) => c.gx === egx && c.gy === egy)) {
        hitsThisBlast += 1;
      }
    }

    // Артефакт «Пиро-Резонанс»: цепная детонация 2+ бомб роняет Кристалл Энергии и золотую волну
    if (bomb.isChainTriggered && this.hasRelic('PYRO_RESONANCE')) {
      this.spawnEnergyCrystalBurst(bomb.gx, bomb.gy, 1, '#F59E0B');
      this.shockwaves.push({
        x: bomb.gx + 0.5,
        y: bomb.gy + 0.5,
        radius: 0.2,
        maxRadius: 3.0,
        color: '#F59E0B',
        life: 0.4,
        maxLife: 0.4,
      });
      this.spawnFloatingText(bomb.gx + 0.5, bomb.gy - 0.55, '🌋 RESONANCE!', '#FBBF24');
    }

    // СЕРИЯ ТОЧНЫХ ПОДРЫВОВ (Precision Streak): даёт очки и роняет Кристаллы Энергии (энергия только с кристаллов или 5 бомб подряд!)
    if (hitsThisBlast > 0) {
      this.player.precisionStreak += 1;
      const isStreakMaster = this.hasRelic('STREAK_MASTER');
      if (isStreakMaster) {
        this.score += 150 * this.player.precisionStreak;
      }
      this.advanceMission('STREAK', this.player.precisionStreak, true);

      if (this.player.precisionStreak >= 3 && this.player.precisionStreak % 2 === 1) {
        this.spawnEnergyCrystalBurst(bomb.gx, bomb.gy, 1, '#38BDF8');
      }
      if (this.player.precisionStreak >= 2) {
        this.spawnFloatingText(
          bomb.gx + 0.5,
          bomb.gy - 0.72,
          `🔥 ${I18N[this.lang].streakLabel} ×${this.player.precisionStreak}`,
          '#38BDF8'
        );
      }

      // Артефакт «Крио-Конденсатор»: каждый 3-й точный взрыв подряд замораживает врагов вокруг
      if (this.hasRelic('CRYO_CONDENSER') && this.player.precisionStreak % 3 === 0) {
        for (const enemy of this.enemies) {
          if (Math.hypot(enemy.x - (bomb.gx + 0.5), enemy.y - (bomb.gy + 0.5)) <= 3.4) {
            enemy.stunTimer = Math.max(enemy.stunTimer, 2.3);
            enemy.hitFlash = 0.3;
          }
        }
        this.shockwaves.push({
          x: bomb.gx + 0.5,
          y: bomb.gy + 0.5,
          radius: 0.2,
          maxRadius: 3.2,
          color: '#67E8F9',
          life: 0.42,
          maxLife: 0.42,
        });
      }
    } else if (!harmlessToPlayer) {
      this.player.precisionStreak = 0;
    }

    // Ур. 6–8 (Мятный Кристалл / Крио-Плазма): оглушающая / ледяная ударная волна по ближайшим врагам
    if (tier >= 6 && tier < 9) {
      const pulseRadius = tier >= 7 ? 2.4 : 2.1;
      const stunDur = tier >= 7 ? 2.0 : 1.2;
      for (const enemy of this.enemies) {
        const dist = Math.hypot(enemy.x - (bomb.gx + 0.5), enemy.y - (bomb.gy + 0.5));
        if (dist <= pulseRadius && dist > 0.4 && enemy.stunTimer < stunDur) {
          enemy.stunTimer = stunDur;
          enemy.hitFlash = 0.3;
          this.spawnFloatingText(enemy.x, enemy.y - 0.35, tier >= 7 ? '❄ ICE' : '✦ STUN', style.accent);
        }
      }
    }

    // Ур. 9–20 (или мощные взрывы с дальностью >= 3): ветвистые молнии!
    if (isPowerfulBlast) {
      this.triggerChainLightningFromBlast(bomb.gx, bomb.gy, tier, armEndpoints);
    }

    // Ур. 13+ (Розовая Плазма): каждый 2-й взрыв выпускает самонаводящуюся искровую дугу в ближайшего врага
    if (tier >= 13 && this.player.bombsDetonatedCount % 2 === 0 && this.enemies.length > 0) {
      let closestEnemy: EnemyEntity | null = null;
      let bestDist = 6.5;
      for (const enemy of this.enemies) {
        const d = Math.hypot(enemy.x - (bomb.gx + 0.5), enemy.y - (bomb.gy + 0.5));
        if (d > 0.5 && d < bestDist) {
          bestDist = d;
          closestEnemy = enemy;
        }
      }
      if (closestEnemy) {
        const arcColor = tier === 20 ? '#7DD3FC' : tier === 19 ? '#A855F7' : '#F472B6';
        if (tier === 20) {
          this.createAstralBraidedArc(bomb.gx + 0.5, bomb.gy + 0.5, closestEnemy.x, closestEnemy.y, 1.15);
        } else {
          this.createLightningArc(
            bomb.gx + 0.5,
            bomb.gy + 0.5,
            closestEnemy.x,
            closestEnemy.y,
            arcColor,
            true,
            1.1,
            style.isBlackLightning
          );
        }
        closestEnemy.stunTimer = Math.max(closestEnemy.stunTimer, 1.8);
        closestEnemy.hitFlash = 0.35;
        this.score += 60;
        this.spawnFloatingText(closestEnemy.x, closestEnemy.y - 0.45, '⚡ +60', arcColor);
      }
    }

    // Ур. 18+ (Золотая Сверхновая / Чёрная Молния / Астральный Шторм): авто-разряд в ближайший ящик или врага!
    if (tier >= 18) {
      let bestCrate: { gx: number; gy: number; dist: number } | null = null;
      for (let r = 1; r < this.rows - 1; r++) {
        for (let c = 1; c < this.cols - 1; c++) {
          if (this.grid[r][c] === TileType.CRATE_SOFT) {
            const d = Math.hypot(c - bomb.gx, r - bomb.gy);
            if (d <= 4.2 && (!bestCrate || d < bestCrate.dist)) {
              bestCrate = { gx: c, gy: r, dist: d };
            }
          }
        }
      }
      if (bestCrate) {
        if (tier === 20) {
          this.createAstralBraidedArc(bomb.gx + 0.5, bomb.gy + 0.5, bestCrate.gx + 0.5, bestCrate.gy + 0.5, 1.25);
        } else {
          this.createLightningArc(
            bomb.gx + 0.5,
            bomb.gy + 0.5,
            bestCrate.gx + 0.5,
            bestCrate.gy + 0.5,
            style.lightningPrimary,
            true,
            1.25,
            style.isBlackLightning
          );
        }
        this.destroyCrate(bestCrate.gx, bestCrate.gy, tier, false);
        hitsThisBlast += 1;
      }
    }

    // Затягивающая комбо-награда: попадание по 3+ целям даёт КОМБО-очки, а 4+ цели (или редкий шанс) роняют 1 Кристалл Энергии!
    if (hitsThisBlast >= 3) {
      const tuning = this.getDifficultyTuning();
      this.score += Math.round(180 * tuning.scoreMult);
      const comboText = I18N[this.lang].comboHitLabel.replace('{n}', String(hitsThisBlast));
      this.spawnFloatingText(bomb.gx + 0.5, bomb.gy - 0.55, `${comboText} ×${hitsThisBlast}`, '#FDE047');

      if (hitsThisBlast >= 4 || Math.random() < 0.25 * tuning.lootDropMult) {
        this.spawnEnergyCrystalBurst(bomb.gx, bomb.gy, 1, '#FDE047');
      }
    }
  }

  /**
   * Детонация Взрывной Реактор-Бочки биома:
   * - Взрывается строго по 4 прямым линиям (не заворачивает за угол!)
   * - Роняет 2 Кристалла Энергии на месте взрыва (энергия восстанавливается только с кристаллов или 5 бомб подряд!)
   * - Активирует особый эффект текущего биома (Плазма, Кислота, Магма, Крио, Бездна)
   */
  private detonateBarrel(
    gx: number,
    gy: number,
    blastTier: WeaponTier,
    harmlessToPlayer: boolean = false
  ): void {
    if (this.grid[gy]?.[gx] !== TileType.BARREL_EXPLOSIVE) return;
    this.grid[gy][gx] = TileType.EMPTY;

    AudioEngine.playBarrelBlast();
    const biome = this.getCurrentBiome();
    const biomeIdx = this.getBiomeIndex();
    const hasChainRelic = this.hasRelic('CHAIN_DETONATOR');
    const barrelRange = hasChainRelic ? 4 : 3;

    this.score += 180;
    this.advanceMission('BARRELS', 1);
    this.shakeIntensity = Math.max(this.shakeIntensity, 13);

    this.spawnFloatingText(gx + 0.5, gy - 0.35, I18N[this.lang].barrelDetonated, biome.barrelRing);
    this.shockwaves.push({
      x: gx + 0.5,
      y: gy + 0.5,
      radius: 0.2,
      maxRadius: 2.6,
      color: biome.barrelRing,
      life: 0.42,
      maxLife: 0.42,
    });

    this.spawnBlastCell(gx, gy, blastTier, true, harmlessToPlayer);

    const dirs = [
      { dx: 1, dy: 0 },
      { dx: -1, dy: 0 },
      { dx: 0, dy: 1 },
      { dx: 0, dy: -1 },
    ];

    for (const dir of dirs) {
      for (let step = 1; step <= barrelRange; step++) {
        const tx = gx + dir.dx * step;
        const ty = gy + dir.dy * step;
        if (tx < 1 || tx >= this.cols - 1 || ty < 1 || ty >= this.rows - 1) break;
        const tile = this.grid[ty][tx];
        if (tile === TileType.WALL_SOLID) break;

        if (tile === TileType.BARREL_EXPLOSIVE) {
          this.detonateBarrel(tx, ty, blastTier, harmlessToPlayer);
          break;
        } else if (tile === TileType.CRATE_SOFT) {
          this.destroyCrate(tx, ty, blastTier, false);
          this.spawnBlastCell(tx, ty, blastTier, false, harmlessToPlayer);
          break;
        } else {
          this.spawnBlastCell(tx, ty, blastTier, false, harmlessToPlayer);
        }
      }
    }

    // Уникальный стихийный эффект бочки в зависимости от текущего из 5 Биомов:
    if (biomeIdx === 1 || biomeIdx === 3) {
      for (const enemy of this.enemies) {
        if (Math.hypot(enemy.x - (gx + 0.5), enemy.y - (gy + 0.5)) <= 3.2) {
          enemy.stunTimer = Math.max(enemy.stunTimer, 2.6);
          enemy.hitFlash = 0.35;
        }
      }
    } else if (biomeIdx === 4 && this.enemies.length > 0) {
      const target = this.enemies[0];
      this.createLightningArc(gx + 0.5, gy + 0.5, target.x, target.y, '#E879F9', true, 1.25);
      target.stunTimer = Math.max(target.stunTimer, 2.4);
    }

    // Оставляет 1 Кристалл Энергии рядом с местом взрыва бочки (2 с реликвией)
    this.spawnEnergyCrystalBurst(gx, gy, hasChainRelic ? 2 : 1, biome.barrelRing);
  }

  private spawnEnergyOrb(gx: number, gy: number, color: string): void {
    if (this.energyOrbs.length >= 8) return;
    if (this.energyOrbs.some((o) => o.gx === gx && o.gy === gy)) return;
    this.energyOrbs.push({
      id: this.nextEntityId++,
      gx,
      gy,
      x: gx + 0.5,
      y: gy + 0.5,
      bobPhase: Math.random() * Math.PI * 2,
      color,
    });
  }

  private spawnEnergyCrystalBurst(gx: number, gy: number, count: number, color: string): void {
    const offsets = [
      { dx: 0, dy: 0 },
      { dx: 1, dy: 0 },
      { dx: -1, dy: 0 },
      { dx: 0, dy: 1 },
      { dx: 0, dy: -1 },
      { dx: 1, dy: 1 },
      { dx: -1, dy: -1 },
      { dx: 1, dy: -1 },
      { dx: -1, dy: 1 },
    ];
    let spawned = 0;
    for (const off of offsets) {
      if (spawned >= count) break;
      const cx = gx + off.dx;
      const cy = gy + off.dy;
      if (cx < 1 || cx >= this.cols - 1 || cy < 1 || cy >= this.rows - 1) continue;
      if (this.grid[cy]?.[cx] !== TileType.EMPTY) continue;
      if (cx === this.portalPos.gx && cy === this.portalPos.gy) continue;
      if (this.energyOrbs.some((o) => o.gx === cx && o.gy === cy)) continue;
      this.spawnEnergyOrb(cx, cy, color);
      spawned += 1;
    }
  }

  /**
   * Залп из 4 самонаводящихся ракет Бомбы-Ракетницы!
   */
  private launchSalvoRockets(gx: number, gy: number, tier: WeaponTier): void {
    AudioEngine.playRocketLaunch();
    this.spawnFloatingText(gx + 0.5, gy - 0.55, I18N[this.lang].rocketSalvoToast, '#FB923C');
    const speed = 8.6;
    const dirs = [
      { dx: 1, dy: 0 },
      { dx: -1, dy: 0 },
      { dx: 0, dy: 1 },
      { dx: 0, dy: -1 },
    ];
    for (const d of dirs) {
      this.rockets.push({
        id: this.nextEntityId++,
        x: gx + 0.5 + d.dx * 0.25,
        y: gy + 0.5 + d.dy * 0.25,
        vx: d.dx * speed,
        vy: d.dy * speed,
        tier,
        life: 2.2,
        maxLife: 2.2,
        trailAccum: 0,
      });
    }
  }

  private updateRockets(dt: number): void {
    if (this.rockets.length === 0) return;
    const alive: RocketProjectile[] = [];

    for (const r of this.rockets) {
      r.life -= dt;
      if (r.life <= 0) continue;

      // Плавное самонаведение на ближайшего врага впереди по курсу
      const curSpd = Math.max(0.01, Math.hypot(r.vx, r.vy));
      let bestTarget: EnemyEntity | null = null;
      let bestScore = Infinity;
      for (const e of this.enemies) {
        const edx = e.x - r.x;
        const edy = e.y - r.y;
        const dist = Math.hypot(edx, edy);
        if (dist > 6.5 || dist < 0.05) continue;
        const dot = (edx / dist) * (r.vx / curSpd) + (edy / dist) * (r.vy / curSpd);
        if (dot > 0.15 && dist < bestScore) {
          bestScore = dist;
          bestTarget = e;
        }
      }

      if (bestTarget) {
        const tdx = bestTarget.x - r.x;
        const tdy = bestTarget.y - r.y;
        const td = Math.max(0.01, Math.hypot(tdx, tdy));
        const steer = Math.min(1, dt * 4.5);
        const nvx = r.vx / curSpd + (tdx / td - r.vx / curSpd) * steer;
        const nvy = r.vy / curSpd + (tdy / td - r.vy / curSpd) * steer;
        const nLen = Math.max(0.01, Math.hypot(nvx, nvy));
        r.vx = (nvx / nLen) * curSpd;
        r.vy = (nvy / nLen) * curSpd;
      }

      r.x += r.vx * dt;
      r.y += r.vy * dt;

      // Реактивный огненный след за ракетой
      r.trailAccum += dt;
      if (r.trailAccum >= 0.022) {
        r.trailAccum = 0;
        this.particles.push({
          x: r.x - (r.vx / curSpd) * 0.2,
          y: r.y - (r.vy / curSpd) * 0.2,
          z: 0.26,
          vx: -r.vx * 0.18 + (Math.random() - 0.5) * 0.8,
          vy: -r.vy * 0.18 + (Math.random() - 0.5) * 0.8,
          vz: 0.5,
          size: 2.8 + Math.random() * 1.8,
          color: Math.random() < 0.4 ? '#FEF08A' : Math.random() < 0.7 ? '#FB923C' : '#94A3B8',
          alpha: 0.9,
          life: 0.24,
          maxLife: 0.24,
          gravity: false,
        });
      }

      const gx = Math.floor(r.x);
      const gy = Math.floor(r.y);
      let impacted = false;

      // Проверка столкновения со стеной, ящиком или бочкой
      if (gx < 1 || gx >= this.cols - 1 || gy < 1 || gy >= this.rows - 1) {
        impacted = true;
      } else {
        const tile = this.grid[gy][gx];
        if (tile === TileType.WALL_SOLID) {
          impacted = true;
        } else if (tile === TileType.CRATE_SOFT) {
          this.destroyCrate(gx, gy, r.tier, false);
          impacted = true;
        } else if (tile === TileType.BARREL_EXPLOSIVE) {
          this.detonateBarrel(gx, gy, r.tier, true);
          impacted = true;
        }
      }

      // Проверка прямого попадания во врага или Босса
      if (!impacted) {
        for (const e of this.enemies) {
          if (Math.hypot(e.x - r.x, e.y - r.y) < (e.isBoss ? 0.68 : 0.48)) {
            impacted = true;
            break;
          }
        }
      }

      if (impacted) {
        const blastGx = Math.max(1, Math.min(this.cols - 2, gx));
        const blastGy = Math.max(1, Math.min(this.rows - 2, gy));
        this.spawnBlastCell(blastGx, blastGy, r.tier, true, true);
        // Небольшой крест ракетного разрыва (+1 клетка, безопасный для игрока!)
        const dirs = [
          { dx: 1, dy: 0 },
          { dx: -1, dy: 0 },
          { dx: 0, dy: 1 },
          { dx: 0, dy: -1 },
        ];
        for (const d of dirs) {
          const nx = blastGx + d.dx;
          const ny = blastGy + d.dy;
          if (nx < 1 || nx >= this.cols - 1 || ny < 1 || ny >= this.rows - 1) continue;
          const nTile = this.grid[ny][nx];
          if (nTile === TileType.WALL_SOLID) continue;
          if (nTile === TileType.CRATE_SOFT) {
            this.destroyCrate(nx, ny, r.tier, false);
          } else if (nTile === TileType.BARREL_EXPLOSIVE) {
            this.detonateBarrel(nx, ny, r.tier, true);
          }
          this.spawnBlastCell(nx, ny, r.tier, false, true);
        }
        AudioEngine.playExplosion(Math.max(4, r.tier) as WeaponTier);
        this.shakeIntensity = Math.max(this.shakeIntensity, 8.5);
        this.shockwaves.push({
          x: blastGx + 0.5,
          y: blastGy + 0.5,
          radius: 0.15,
          maxRadius: 1.9,
          color: '#FB923C',
          life: 0.34,
          maxLife: 0.34,
        });
      } else {
        alive.push(r);
      }
    }

    this.rockets = alive;
  }

  /**
   * «ШТОРМОВОЙ АПОКАЛИПСИС» (каждая 50-я бомба):
   * - Взрывает ВСЁ вокруг по всей арене, КРОМЕ ИГРОКА (100% безопасно для Бомбергёрл!)
   * - Заворачивает во все дырки, проходы и закоулки насквозь с помощью приоритетного волнового обхода
   * - Визуал: изящные журчащие молнии Зевса с фиолетовыми переплетениями!
   */
  private detonateStormApocalypse(bomb: BombEntity): void {
    AudioEngine.playStormApocalypse();
    this.showScreenBanner('APOCALYPSE', I18N[this.lang].apocalypseBanner, 2.8);
    this.shakeIntensity = Math.max(this.shakeIntensity, 22);
    this.hitstopTimer = 0.06;
    this.spawnEnergyCrystalBurst(bomb.gx, bomb.gy, 1, '#C084FC');
    this.spawnFloatingText(bomb.gx + 0.5, bomb.gy - 0.65, `⚡ ${I18N[this.lang].apocalypseBanner}`, '#E9D5FF');

    // Тройная грозовая волна в эпицентре
    this.shockwaves.push(
      {
        x: bomb.gx + 0.5,
        y: bomb.gy + 0.5,
        radius: 0.25,
        maxRadius: 5.5,
        color: '#C084FC',
        life: 0.65,
        maxLife: 0.65,
      },
      {
        x: bomb.gx + 0.5,
        y: bomb.gy + 0.5,
        radius: 0.18,
        maxRadius: 4.2,
        color: '#7DD3FC',
        life: 0.55,
        maxLife: 0.55,
      },
      {
        x: bomb.gx + 0.5,
        y: bomb.gy + 0.5,
        radius: 0.1,
        maxRadius: 2.6,
        color: '#FFFFFF',
        life: 0.42,
        maxLife: 0.42,
      }
    );

    // Волновой приоритетный обход (Dijkstra) из эпицентра: молния затекает во ВСЕ проходы и закоулки
    // и пробивает внутренние колонны насквозь, охватывая 100% клеток внутри внешней рамки арены!
    const distMap = new Map<string, number>();
    const parentMap = new Map<string, { gx: number; gy: number }>();
    const startKey = `${bomb.gx},${bomb.gy}`;
    distMap.set(startKey, 0);
    parentMap.set(startKey, { gx: bomb.gx, gy: bomb.gy });

    const pq: Array<{ gx: number; gy: number; dist: number }> = [
      { gx: bomb.gx, gy: bomb.gy, dist: 0 },
    ];
    const dirs = [
      { dx: 1, dy: 0 },
      { dx: -1, dy: 0 },
      { dx: 0, dy: 1 },
      { dx: 0, dy: -1 },
    ];

    while (pq.length > 0) {
      let bestIdx = 0;
      for (let i = 1; i < pq.length; i++) {
        if (pq[i].dist < pq[bestIdx].dist) bestIdx = i;
      }
      const cur = pq.splice(bestIdx, 1)[0];
      const curKey = `${cur.gx},${cur.gy}`;
      if (cur.dist > (distMap.get(curKey) ?? Infinity) + 1e-6) continue;

      for (const d of dirs) {
        const nx = cur.gx + d.dx;
        const ny = cur.gy + d.dy;
        if (nx < 1 || nx >= this.cols - 1 || ny < 1 || ny >= this.rows - 1) continue;
        const tile = this.grid[ny][nx];
        // Открытые проходы, ящики и бочки имеют меньший вес — молния сперва резво заворачивает во все закоулки,
        // а затем пронизывает насквозь и внутренние колонны!
        const stepCost = tile === TileType.WALL_SOLID ? 1.45 : 1.0;
        const nd = cur.dist + stepCost;
        const nKey = `${nx},${ny}`;
        if (nd < (distMap.get(nKey) ?? Infinity)) {
          distMap.set(nKey, nd);
          parentMap.set(nKey, { gx: cur.gx, gy: cur.gy });
          pq.push({ gx: nx, gy: ny, dist: nd });
        }
      }
    }

    for (const [key, dist] of distMap.entries()) {
      const [gxStr, gyStr] = key.split(',');
      const gx = Number(gxStr);
      const gy = Number(gyStr);
      const parent = parentMap.get(key) || { gx: bomb.gx, gy: bomb.gy };
      this.apocalypseQueue.push({
        gx,
        gy,
        fromGx: parent.gx,
        fromGy: parent.gy,
        delay: dist * 0.036,
        tier: 20,
      });
    }

    // Немедленно запускаем эпицентр на текущем кадре
    this.updateApocalypseWaves(0);
    this.emitHud(true);
  }

  private updateApocalypseWaves(dt: number): void {
    if (this.zeusBabbleCooldown > 0) {
      this.zeusBabbleCooldown = Math.max(0, this.zeusBabbleCooldown - dt);
    }
    if (this.apocalypseQueue.length === 0) return;

    const pending: typeof this.apocalypseQueue = [];
    let firedCount = 0;

    for (const node of this.apocalypseQueue) {
      node.delay -= dt;
      if (node.delay > 0) {
        pending.push(node);
        continue;
      }

      firedCount += 1;
      const { gx, gy, fromGx, fromGy, tier } = node;
      const tile = this.grid[gy]?.[gx];

      // Цепная детонация других бомб в клетке
      const otherBomb = this.bombs.find((b) => b.gx === gx && b.gy === gy);
      if (otherBomb) {
        otherBomb.timer = Math.min(otherBomb.timer, 0.12);
        otherBomb.isChainTriggered = true;
      }

      if (tile === TileType.BARREL_EXPLOSIVE) {
        this.detonateBarrel(gx, gy, tier, true);
      } else if (tile === TileType.CRATE_SOFT) {
        this.destroyCrate(gx, gy, tier, false);
      }

      // Безопасная для игрока клетка «Штормового Апокалипсиса»
      this.spawnBlastCell(gx, gy, tier, gx === fromGx && gy === fromGy, true, false, true);

      // Изящная журчащая молния Зевса с фиолетовыми переплетениями, затекающая из родительской клетки в текущую!
      if (gx !== fromGx || gy !== fromGy) {
        this.lightningArcs.push({
          x1: fromGx + 0.5,
          y1: fromGy + 0.5,
          x2: gx + 0.5,
          y2: gy + 0.5,
          points: [
            { x: fromGx + 0.5, y: fromGy + 0.5 },
            { x: gx + 0.5, y: gy + 0.5 },
          ],
          timer: 0.72,
          maxTime: 0.72,
          color: '#7DD3FC',
          secondaryColor: '#C084FC',
          widthScale: 1.08,
          isZeusStream: true,
          strandPhase: Math.random() * Math.PI * 2,
        });
      }
    }

    this.apocalypseQueue = pending;

    if (firedCount > 0 && this.zeusBabbleCooldown <= 0) {
      AudioEngine.playZeusBabble();
      this.zeusBabbleCooldown = 0.085;
    }
  }

  private spawnBlastCell(
    gx: number,
    gy: number,
    tier: WeaponTier,
    isCenter: boolean,
    harmlessToPlayer: boolean = false,
    isTsarBlast: boolean = false,
    isApocalypseBlast: boolean = false
  ): void {
    const existing = this.blasts.find((b) => b.gx === gx && b.gy === gy);
    const dur = isApocalypseBlast ? 0.85 : isTsarBlast ? 0.65 : tier >= 19 ? 0.5 : tier >= 14 ? 0.44 : 0.36;
    const safeForPlayer = isApocalypseBlast ? true : harmlessToPlayer;
    if (existing) {
      existing.timer = Math.max(existing.timer, dur);
      existing.maxTime = Math.max(existing.maxTime, dur);
      existing.tier = Math.max(existing.tier, tier) as WeaponTier;
      if (isTsarBlast) {
        existing.isTsarBlast = true;
      }
      if (isApocalypseBlast) {
        existing.isApocalypseBlast = true;
        existing.harmlessToPlayer = true;
      } else if (!safeForPlayer && !existing.isApocalypseBlast) {
        existing.harmlessToPlayer = false;
      }
    } else {
      this.blasts.push({
        gx,
        gy,
        timer: dur,
        maxTime: dur,
        tier,
        isCenter,
        harmlessToPlayer: safeForPlayer,
        isTsarBlast,
        isApocalypseBlast,
      });
    }

    // Всплеск частиц в клетке взрыва
    const style = TIER_STYLES[tier];
    const count = isApocalypseBlast
      ? isCenter
        ? 22
        : 4
      : isTsarBlast
      ? isCenter
        ? 24
        : 8
      : isCenter
      ? tier >= 19
        ? 20
        : 14
      : tier >= 19
      ? 9
      : 6;
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const spd = 1.4 + Math.random() * (isApocalypseBlast || isTsarBlast || tier >= 19 ? 4.4 : 3.8);
      let particleColor: string;
      if (isApocalypseBlast) {
        particleColor =
          i % 4 === 0 ? '#FFFFFF' : i % 4 === 1 ? '#7DD3FC' : i % 4 === 2 ? '#C084FC' : '#E879F9';
      } else if (isTsarBlast) {
        particleColor = i % 3 === 0 ? '#FFFFFF' : i % 3 === 1 ? '#FDE047' : '#EF4444';
      } else if (tier === 20) {
        particleColor = i % 3 === 0 ? '#FFFFFF' : i % 3 === 1 ? '#7DD3FC' : '#C084FC';
      } else if (tier === 19) {
        particleColor = i % 3 === 0 ? '#05020C' : i % 3 === 1 ? '#C084FC' : '#F3E8FF';
      } else if (style.isRainbow) {
        const hue = (this.globalTime * 240 + i * 45) % 360;
        particleColor = `hsl(${hue}, 95%, 65%)`;
      } else {
        particleColor = i % 2 === 0 ? '#FFFFFF' : style.spark;
      }
      this.particles.push({
        x: gx + 0.5,
        y: gy + 0.5,
        z: 0.25,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd,
        vz: 1.5 + Math.random() * 2.8,
        size: isApocalypseBlast ? 2.0 + Math.random() * 2.4 : 2.5 + Math.random() * 3.0,
        color: particleColor,
        alpha: 1,
        life: 0.32 + Math.random() * 0.22,
        maxLife: 0.54,
        gravity: true,
      });
    }
  }

  /**
   * Ветвистые разряды молний (Ур. 9–18 цветные, Ур. 19 Чёрная Молния, Ур. 20 Астральный Шторм с переплетёнными светло-синими и фиолетовыми молниями!)
   */
  private triggerChainLightningFromBlast(
    originGx: number,
    originGy: number,
    tier: WeaponTier,
    armEndpoints: Array<{ gx: number; gy: number }>
  ): void {
    const style = TIER_STYLES[tier];
    const ox = originGx + 0.5;
    const oy = originGy + 0.5;
    const isBlack = style.isBlackLightning;
    const isAstral = style.isAstralStorm;
    const rainbowHue = (this.globalTime * 220) % 360;
    const primaryColor = style.isRainbow ? `hsl(${rainbowHue}, 95%, 65%)` : style.lightningPrimary;
    const secondaryColor = style.isRainbow ? `hsl(${(rainbowHue + 120) % 360}, 95%, 68%)` : style.lightningSecondary;

    // 1. Молнии вдоль каждого луча взрыва
    for (const end of armEndpoints) {
      if (isAstral) {
        // Ур. 20 (ФИНАЛЬНЫЙ): Двойная искрящаяся светло-синяя + фиолетовая переплетённая спираль молний!
        this.createAstralBraidedArc(ox, oy, end.gx + 0.5, end.gy + 0.5, 1.45);
        this.createLightningArc(ox, oy, end.gx + 0.5, end.gy + 0.5, '#7DD3FC', true, 0.9, false);
        this.createLightningArc(ox, oy, end.gx + 0.5, end.gy + 0.5, '#C084FC', true, 0.9, false);
      } else {
        const widthMain = tier === 19 ? 1.55 : tier === 14 ? 1.45 : tier >= 15 ? 1.35 : 1.1;
        this.createLightningArc(ox, oy, end.gx + 0.5, end.gy + 0.5, primaryColor, true, widthMain, isBlack);
        if (tier >= 9) {
          this.createLightningArc(ox, oy, end.gx + 0.5, end.gy + 0.5, secondaryColor, tier >= 14, 0.85, isBlack);
        }
        if (tier === 14 || tier >= 17) {
          this.createLightningArc(ox, oy, end.gx + 0.5, end.gy + 0.5, primaryColor, true, 1.05, isBlack);
        }
      }
    }

    // 2. Коронные разряды строго внутри эпицентра
    const coronaCount = isAstral ? 8 : tier === 19 ? 7 : tier === 14 ? 6 : tier >= 15 ? 5 : 4;
    for (let i = 0; i < coronaCount; i++) {
      const ang = (i / coronaCount) * Math.PI * 2 + Math.random() * 0.45;
      const dist = 0.28 + Math.random() * (tier >= 19 ? 0.34 : 0.22);
      if (isAstral) {
        this.createAstralBraidedArc(ox, oy, ox + Math.cos(ang) * dist, oy + Math.sin(ang) * dist, 0.88);
      } else {
        this.createLightningArc(
          ox,
          oy,
          ox + Math.cos(ang) * dist,
          oy + Math.sin(ang) * dist,
          i % 2 === 0 ? primaryColor : secondaryColor,
          tier === 19 || tier === 14,
          tier === 19 ? 0.95 : 0.72,
          isBlack
        );
      }
    }

    // 3. Цепные разряды на врагов рядом со взрывом (оглушают врагов, никогда не бьют Бомбергёрл)
    const stunnedSet = new Set<number>();
    const chainRadius = isAstral ? 3.5 : tier === 19 ? 3.3 : tier >= 14 ? 3.1 : tier >= 11 ? 3.0 : 2.55;
    for (const cell of this.blasts) {
      if (Math.hypot(cell.gx - originGx, cell.gy - originGy) > 6) continue;

      for (const enemy of this.enemies) {
        if (stunnedSet.has(enemy.id)) continue;
        const dist = Math.hypot(enemy.x - (cell.gx + 0.5), enemy.y - (cell.gy + 0.5));
        if (dist <= chainRadius && dist > 0.35) {
          stunnedSet.add(enemy.id);
          if (isAstral) {
            this.createAstralBraidedArc(cell.gx + 0.5, cell.gy + 0.5, enemy.x, enemy.y, 1.35);
          } else {
            this.createLightningArc(
              cell.gx + 0.5,
              cell.gy + 0.5,
              enemy.x,
              enemy.y,
              primaryColor,
              true,
              tier === 19 ? 1.45 : 1.25,
              isBlack
            );
          }

          for (let k = 0; k < 8; k++) {
            const a = Math.random() * Math.PI * 2;
            const sparkCol = isAstral
              ? k % 3 === 0
                ? '#FFFFFF'
                : k % 3 === 1
                ? '#7DD3FC'
                : '#C084FC'
              : isBlack
              ? k % 2 === 0
                ? '#05020C'
                : '#C084FC'
              : k % 2 === 0
              ? '#FFFFFF'
              : primaryColor;
            this.particles.push({
              x: enemy.x,
              y: enemy.y,
              z: 0.3,
              vx: Math.cos(a) * (1.6 + Math.random() * 2.2),
              vy: Math.sin(a) * (1.6 + Math.random() * 2.2),
              vz: 1.4 + Math.random() * 1.8,
              size: 2.2 + Math.random() * 2,
              color: sparkCol,
              alpha: 1,
              life: 0.35,
              maxLife: 0.35,
              gravity: true,
            });
          }

          if (enemy.stunTimer <= 0.25) {
            enemy.stunTimer = isAstral ? 4.0 : tier === 19 ? 3.6 : tier >= 14 ? 3.2 : 2.6;
            enemy.hitFlash = 0.35;
            const stunPts = isAstral ? 85 : tier === 19 ? 65 : 45;
            this.score += stunPts;
            const label = isAstral ? `✨ ASTRAL +${stunPts}` : isBlack ? `⚡ VOID +${stunPts}` : `⚡ STUN +${stunPts}`;
            this.spawnFloatingText(enemy.x, enemy.y - 0.4, label, primaryColor);
          }
        }
      }
    }
  }

  /**
   * Создаёт фирменную Астральную переплетённую двойную молнию (Ур. 20):
   * Светло-синяя (#7DD3FC) и Фиолетовая (#C084FC) живые нити, переплетающиеся спиралью + звёздные искры!
   */
  private createAstralBraidedArc(
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    widthScale: number = 1.35
  ): void {
    const dist = Math.hypot(x2 - x1, y2 - y1);
    const segments = Math.max(8, Math.min(18, Math.ceil(dist * 5)));
    const points: Array<{ x: number; y: number }> = [];
    for (let i = 0; i <= segments; i++) {
      const t = i / segments;
      points.push({
        x: x1 + (x2 - x1) * t,
        y: y1 + (y2 - y1) * t,
      });
    }

    this.lightningArcs.push({
      x1,
      y1,
      x2,
      y2,
      points,
      branches: [],
      timer: 0.52,
      maxTime: 0.52,
      color: '#7DD3FC',
      secondaryColor: '#C084FC',
      widthScale,
      isBlack: false,
      isAstralBraided: true,
      strandPhase: Math.random() * Math.PI * 2,
    });
  }

  private createLightningArc(
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    color: string,
    withBranches: boolean = false,
    widthScale: number = 1.0,
    isBlack: boolean = false
  ): void {
    const dist = Math.hypot(x2 - x1, y2 - y1);
    const segments = Math.max(5, Math.min(12, Math.ceil(dist * 3)));
    const points: Array<{ x: number; y: number }> = [];
    const perpX = dist > 0.01 ? -(y2 - y1) / dist : 0;
    const perpY = dist > 0.01 ? (x2 - x1) / dist : 1;

    for (let i = 0; i <= segments; i++) {
      const t = i / segments;
      const envelope = Math.sin(t * Math.PI);
      const jitter = i === 0 || i === segments ? 0 : (Math.random() - 0.5) * 0.32 * envelope;
      points.push({
        x: x1 + (x2 - x1) * t + perpX * jitter,
        y: y1 + (y2 - y1) * t + perpY * jitter,
      });
    }

    const branches: Array<Array<{ x: number; y: number }>> = [];
    if (withBranches && points.length >= 4) {
      const branchCount = (isBlack ? 2 : 1) + (Math.random() < 0.65 ? 1 : 0);
      for (let b = 0; b < branchCount; b++) {
        const startIdx = 1 + Math.floor(Math.random() * (points.length - 2));
        const origin = points[startIdx];
        const side = Math.random() < 0.5 ? 1 : -1;
        const baseAngle = Math.atan2(y2 - y1, x2 - x1) + side * (0.35 + Math.random() * 0.45);
        const branchLen = 0.28 + Math.random() * 0.25;
        const bPts: Array<{ x: number; y: number }> = [{ x: origin.x, y: origin.y }];
        for (let s = 1; s <= 3; s++) {
          const frac = s / 3;
          bPts.push({
            x: origin.x + Math.cos(baseAngle) * branchLen * frac + (Math.random() - 0.5) * 0.1,
            y: origin.y + Math.sin(baseAngle) * branchLen * frac + (Math.random() - 0.5) * 0.1,
          });
        }
        branches.push(bPts);
      }
    }

    this.lightningArcs.push({
      x1,
      y1,
      x2,
      y2,
      points,
      branches,
      timer: isBlack ? 0.46 : 0.38,
      maxTime: isBlack ? 0.46 : 0.38,
      color,
      widthScale,
      isBlack,
    });
  }

  /**
   * Взвешенный выбор случайного бонуса:
   * - PHASE_WALL СТРОГО исключён отсюда (он существует ровно 1 раз на весь этап в buildArena!)
   * - RAM доступен в пуле, чтобы игрок мог легко его получить
   */
  private pickRandomPowerUp(): PowerUpType {
    const pool: PowerUpType[] = [
      'BOMB',
      'BOMB',
      'ROCKET_BOMB',
      'ROCKET_BOMB',
      'SPEED',
      'SPEED',
      'ELEMENT',
      'ELEMENT',
      'SHIELD',
      'SHIELD',
      'RAM',
      'RAM',
      'FREEZE',
      'STORM_CORE',
    ];
    if (this.player.blastRange < 4) {
      pool.push('RANGE');
    }
    return pool[Math.floor(Math.random() * pool.length)];
  }

  /**
   * Аккуратный и компактный разлёт 2.5D-осколков блока (уменьшен размер и радиус разлёта, чтобы не перекрывать арену)
   */
  private spawnCrateDebrisShards(
    gx: number,
    gy: number,
    count: number,
    blastTier: WeaponTier | 0,
    fromRam: boolean
  ): void {
    const biome = this.getCurrentBiome();
    const shapes: Array<'TRI' | 'QUAD' | 'POLY'> = ['TRI', 'QUAD', 'POLY'];
    const isBlackTier = blastTier === 19;
    const isAstralTier = blastTier === 20;
    const isTopTier = isBlackTier || isAstralTier;

    for (let i = 0; i < count; i++) {
      const baseAngle = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.4;
      const spd = isTopTier
        ? 1.35 + Math.random() * 1.25
        : fromRam
        ? 1.2 + Math.random() * 1.15
        : 1.1 + Math.random() * 1.1;
      const maxLife = isTopTier ? 0.46 + Math.random() * 0.18 : 0.38 + Math.random() * 0.16;

      const shardColor = isBlackTier && i % 2 === 0
        ? '#11071F'
        : isAstralTier && i % 2 === 0
        ? '#1E1B4B'
        : i % 2 === 0
        ? biome.crateTop
        : biome.crateFront;

      const trimColor = isAstralTier
        ? i % 2 === 0
          ? '#7DD3FC'
          : '#C084FC'
        : isBlackTier
        ? i % 2 === 0
          ? '#C084FC'
          : '#F3E8FF'
        : fromRam
        ? '#FB923C'
        : biome.crateCore;

      const edgeGlow = isAstralTier ? '#7DD3FC' : isBlackTier ? '#A855F7' : fromRam ? '#F97316' : biome.crateCore;

      this.debrisShards.push({
        x: gx + 0.5 + (Math.random() - 0.5) * 0.26,
        y: gy + 0.5 + (Math.random() - 0.5) * 0.26,
        z: 0.2 + Math.random() * 0.14,
        vx: Math.cos(baseAngle) * spd,
        vy: Math.sin(baseAngle) * spd,
        vz: isTopTier ? 1.85 + Math.random() * 1.05 : 1.55 + Math.random() * 0.9,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() < 0.5 ? -1 : 1) * (isTopTier ? 7 + Math.random() * 6 : 5 + Math.random() * 5),
        size: isTopTier ? 0.068 + Math.random() * 0.036 : 0.058 + Math.random() * 0.032,
        color: shardColor,
        trimColor,
        edgeGlow,
        life: maxLife,
        maxLife,
        shape: shapes[i % shapes.length],
        isVoidShard: isBlackTier,
      });
    }

    if (isTopTier) {
      this.shockwaves.push({
        x: gx + 0.5,
        y: gy + 0.5,
        radius: 0.12,
        maxRadius: 0.95,
        color: isAstralTier ? '#7DD3FC' : '#C084FC',
        life: 0.28,
        maxLife: 0.28,
      });
    }
  }

  /**
   * Разрушение мягкого ящика, начисление очков/энергии эволюции, Золотого Сундука и бонусов
   */
  private destroyCrate(gx: number, gy: number, blastTier: WeaponTier | 0 = 0, fromRam: boolean = false): void {
    if (this.grid[gy][gx] !== TileType.CRATE_SOFT) return;
    this.grid[gy][gx] = TileType.EMPTY;

    const key = `${gx},${gy}`;
    this.crateHits.delete(key);

    const isGolden = this.goldenCratePos !== null && this.goldenCratePos.gx === gx && this.goldenCratePos.gy === gy;
    if (isGolden) {
      this.goldenCratePos = null;
    }

    const effectiveTier = (blastTier || this.getEffectiveWeaponTier()) as WeaponTier;
    const isTopTier = blastTier >= 19;
    this.crateAnims.push({ gx, gy, progress: 0, isUltimate: isTopTier || isGolden });

    // Ур. 2+ (Янтарный Импульс): +25% очков за блоки
    const baseScore = isGolden ? 150 : isTopTier ? 65 : 30;
    const scoreBonus = effectiveTier >= 2 ? Math.round(baseScore * 1.25) : baseScore;
    this.score += scoreBonus;

    if (isGolden) {
      AudioEngine.playTierUpFanfare(Math.min(20, this.overload.tier + 1));
      this.spawnFloatingText(gx + 0.5, gy - 0.35, I18N[this.lang].goldenChestHit, '#FDE047');
      this.spawnEnergyCrystalBurst(gx, gy, 1, '#FDE047');
      this.shockwaves.push({
        x: gx + 0.5,
        y: gy + 0.5,
        radius: 0.2,
        maxRadius: 2.8,
        color: '#FBBF24',
        life: 0.45,
        maxLife: 0.45,
      });
    }

    if (gx === this.portalPos.gx && gy === this.portalPos.gy) {
      this.portalRevealed = true;
    }

    this.advanceMission('CRATES', 1);

    // Сбалансированный редкий дроп — каждый выпавший предмет по-настоящему ценен!
    const diffLootMult = this.getDifficultyTuning().lootDropMult;
    const alchemistBoost = this.collectedRelics.includes('CRATE_ALCHEMIST') ? 0.12 : 0;
    const lootChance = ((effectiveTier >= 5 ? 0.11 : 0.06) + alchemistBoost) * diffLootMult;
    const hiddenType = this.hiddenPowerUps.get(key);
    let droppedPowerUp = false;
    if (hiddenType) {
      this.hiddenPowerUps.delete(key);
      this.powerUps.push({
        id: this.nextEntityId++,
        gx,
        gy,
        x: gx + 0.5,
        y: gy + 0.5,
        type: hiddenType,
        bobPhase: Math.random() * Math.PI * 2,
      });
      droppedPowerUp = true;
    } else if (isGolden || Math.random() < lootChance) {
      this.powerUps.push({
        id: this.nextEntityId++,
        gx,
        gy,
        x: gx + 0.5,
        y: gy + 0.5,
        type: this.pickRandomPowerUp(),
        bobPhase: Math.random() * Math.PI * 2,
      });
      droppedPowerUp = true;
    }

    const orbChance = Math.min(0.45, (0.16 + alchemistBoost) * diffLootMult);
    if (!droppedPowerUp && Math.random() < orbChance && !(gx === this.portalPos.gx && gy === this.portalPos.gy)) {
      this.spawnEnergyOrb(gx, gy, TIER_STYLES[effectiveTier].accent);
    }

    // Компактные аккуратные 2.5D-осколки при разрушении
    if (isTopTier) {
      this.spawnCrateDebrisShards(gx, gy, 9, blastTier, false);
    } else if (fromRam) {
      this.spawnCrateDebrisShards(gx, gy, 6, blastTier, true);
    } else if (blastTier >= 15 || isGolden) {
      this.spawnCrateDebrisShards(gx, gy, 6, blastTier, false);
    }

    // Мелкие искры и пыль
    const biome = this.getCurrentBiome();
    const sparkCount = isGolden ? 16 : isTopTier ? 12 : 8;
    for (let i = 0; i < sparkCount; i++) {
      const angle = Math.random() * Math.PI * 2;
      const spd = 1.0 + Math.random() * (isTopTier ? 2.6 : 2.2);
      const pColor = isGolden
        ? i % 2 === 0
          ? '#FDE047'
          : '#FFFFFF'
        : blastTier === 20
        ? i % 2 === 0
          ? '#7DD3FC'
          : '#C084FC'
        : blastTier === 19
        ? i % 3 === 0
          ? '#05020C'
          : '#C084FC'
        : i % 3 === 0
        ? biome.crateCore
        : biome.crateTop;
      this.particles.push({
        x: gx + 0.5,
        y: gy + 0.5,
        z: 0.25,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd,
        vz: 1.5 + Math.random() * 1.8,
        size: 2.6 + Math.random() * 2.2,
        color: pColor,
        alpha: 1,
        life: 0.38,
        maxLife: 0.38,
        gravity: true,
      });
    }

    if (this.score > this.bestScore) {
      this.bestScore = this.score;
      PlatformSDK.saveBestScore(this.bestScore);
    }
  }

  private updateOrbitalMissiles(dt: number): void {
    const remaining: OrbitalMissile[] = [];
    for (const m of this.orbitalMissiles) {
      if (m.targetEnemyId) {
        const liveTarget = this.enemies.find((e) => e.id === m.targetEnemyId);
        if (liveTarget) {
          m.targetGx = Math.max(1, Math.min(this.cols - 2, Math.floor(liveTarget.x)));
          m.targetGy = Math.max(1, Math.min(this.rows - 2, Math.floor(liveTarget.y)));
        }
      }

      m.progress += dt / m.duration;
      if (m.progress >= 1) {
        // Взрыв орбитальной микро-бомбы (минимум Ур. 9 Стихия Молнии)
        const virtualBomb: BombEntity = {
          id: m.id,
          gx: m.targetGx,
          gy: m.targetGy,
          timer: 0,
          maxTime: 1,
          range: Math.max(2, this.player.blastRange),
          tier: Math.max(9, this.getEffectiveWeaponTier()) as WeaponTier,
          tickCount: 0,
          playerLeftTile: true,
        };
        this.bombs.push(virtualBomb);
        this.detonateBomb(virtualBomb, true);
      } else {
        remaining.push(m);
      }
    }
    this.orbitalMissiles = remaining;
  }

  private updateBlasts(dt: number): void {
    const active: BlastCell[] = [];
    for (const b of this.blasts) {
      b.timer -= dt;
      if (b.timer > 0) {
        active.push(b);
      }
    }
    this.blasts = active;

    // Проверяем поражение врагов и многожизненных БОССОВ в клетках взрыва
    const survivingEnemies: EnemyEntity[] = [];
    for (const enemy of this.enemies) {
      const egx = Math.floor(enemy.x);
      const egy = Math.floor(enemy.y);
      const hitBlast = this.blasts.find((b) => b.gx === egx && b.gy === egy);

      if (hitBlast) {
        if (enemy.isBoss) {
          if ((enemy.hitInvulnTimer ?? 0) <= 0) {
            const titanBonus = this.collectedRelics.includes('TITAN_HUNTER') ? 1 : 0;
            const baseBossDmg = hitBlast.isApocalypseBlast
              ? 5
              : hitBlast.isTsarBlast
              ? 3
              : hitBlast.tier >= 19
              ? 2
              : 1;
            const dmg = baseBossDmg + titanBonus;
            enemy.hp = Math.max(0, (enemy.hp ?? 1) - dmg);
            enemy.hitInvulnTimer = 0.85;
            enemy.hitFlash = 0.38;
            this.shakeIntensity = Math.max(this.shakeIntensity, 12);

            if (enemy.hp <= 0) {
              this.onEnemyDestroyed(enemy, hitBlast.tier);
            } else {
              AudioEngine.playBossHit();
              this.score += 120 * dmg;
              if (Math.random() < 0.5) {
                this.spawnEnergyCrystalBurst(egx, egy, 1, '#FB7185');
              }
              this.spawnFloatingText(
                enemy.x,
                enemy.y - 0.55,
                dmg >= 2 ? `💥 CRIT -${dmg} HP!` : `-1 HP`,
                dmg >= 2 ? '#FDE047' : '#FB7185'
              );
              this.shockwaves.push({
                x: enemy.x,
                y: enemy.y,
                radius: 0.2,
                maxRadius: 2.0,
                color: '#FB7185',
                life: 0.35,
                maxLife: 0.35,
              });
              this.emitHud(true);
              survivingEnemies.push(enemy);
            }
          } else {
            survivingEnemies.push(enemy);
          }
        } else {
          this.onEnemyDestroyed(enemy, hitBlast.tier);
        }
      } else {
        survivingEnemies.push(enemy);
      }
    }
    this.enemies = survivingEnemies;

    // Если все враги (включая босса и уродцев) уничтожены — открываем светящийся квантовый портал!
    if (this.enemies.length === 0 && !this.portalOpen) {
      this.portalOpen = true;
      this.portalRevealed = true;
      if (this.grid[this.portalPos.gy][this.portalPos.gx] === TileType.CRATE_SOFT) {
        this.destroyCrate(this.portalPos.gx, this.portalPos.gy);
      }
      AudioEngine.playPortalWarp();
      this.spawnFloatingText(
        this.portalPos.gx + 0.5,
        this.portalPos.gy - 0.4,
        I18N[this.lang].portalOpenHint,
        '#00F5D4'
      );
      this.emitHud(true);
    }

    // Честный внутренний хитбокс 0.38 гарантирует, что за углом не зацепит (Штормовой Апокалипсис НИКОГДА не ранит игрока!)
    if (this.player.alive && this.player.invincibleTimer <= 0) {
      const hitByBlast = this.blasts.some(
        (b) =>
          !b.harmlessToPlayer &&
          !b.isApocalypseBlast &&
          b.timer > 0.12 &&
          Math.abs(this.player.x - (b.gx + 0.5)) < 0.38 &&
          Math.abs(this.player.y - (b.gy + 0.5)) < 0.38
      );
      if (hitByBlast) {
        this.damagePlayer();
      }
    }
  }

  private onEnemyDestroyed(enemy: EnemyEntity, tier: WeaponTier): void {
    const egx = Math.floor(enemy.x);
    const egy = Math.floor(enemy.y);

    if (enemy.isBoss) {
      // ЭПИЧНАЯ ПОБЕДА НАД БОССОМ!
      AudioEngine.playBossDefeated();
      this.shakeIntensity = 20;
      const bossScore = Math.round(1000 * this.stage * this.getDifficultyTuning().scoreMult);
      this.score += bossScore;

      if (this.score > this.bestScore) {
        this.bestScore = this.score;
        PlatformSDK.saveBestScore(this.bestScore);
      }

      this.spawnFloatingText(enemy.x, enemy.y - 0.65, I18N[this.lang].bossDefeated, '#FDE047');
      this.spawnFloatingText(enemy.x, enemy.y - 0.25, `+${bossScore}`, '#34D399');

      // Гарантированный бонус + россыпь из 5 золотых Кристаллов Энергии с поверженного босса!
      if (!(egx === this.portalPos.gx && egy === this.portalPos.gy)) {
        this.powerUps.push({
          id: this.nextEntityId++,
          gx: egx,
          gy: egy,
          x: egx + 0.5,
          y: egy + 0.5,
          type: this.pickRandomPowerUp(),
          bobPhase: 0,
        });
      }
      this.spawnEnergyCrystalBurst(egx, egy, 2, '#FDE047');

      this.shockwaves.push({
        x: enemy.x,
        y: enemy.y,
        radius: 0.25,
        maxRadius: 4.5,
        color: '#FDE047',
        life: 0.55,
        maxLife: 0.55,
      });
      this.shockwaves.push({
        x: enemy.x,
        y: enemy.y,
        radius: 0.15,
        maxRadius: 3.2,
        color: '#F43F5E',
        life: 0.45,
        maxLife: 0.45,
      });

      for (let i = 0; i < 36; i++) {
        const angle = Math.random() * Math.PI * 2;
        const spd = 1.6 + Math.random() * 5.2;
        this.particles.push({
          x: enemy.x,
          y: enemy.y,
          z: 0.4,
          vx: Math.cos(angle) * spd,
          vy: Math.sin(angle) * spd,
          vz: 2.2 + Math.random() * 3.4,
          size: 3.5 + Math.random() * 3.5,
          color: i % 3 === 0 ? '#FDE047' : i % 3 === 1 ? '#F43F5E' : '#FFFFFF',
          alpha: 1,
          life: 0.65,
          maxLife: 0.65,
          gravity: true,
        });
      }
      this.emitHud(true);
      return;
    }

    AudioEngine.playEnemyEliminated();
    const basePts =
      enemy.type === 'MINION'
        ? 95
        : enemy.type === 'DODGER'
        ? 250
        : enemy.type === 'GHOST'
        ? 220
        : enemy.type === 'SPRINTER'
        ? 180
        : 140;
    // Ур. 17 Радужная Призма даёт 2.8x, Ур. 20 Астральный Шторм даёт 3.5x!
    const tierMult = tier === 20 ? 3.5 : tier >= 17 ? 2.8 : 1 + (tier - 1) * 0.11;
    const titanMinionMult = enemy.type === 'MINION' && this.collectedRelics.includes('TITAN_HUNTER') ? 1.4 : 1.0;
    const earned = Math.floor(basePts * tierMult * titanMinionMult * this.getDifficultyTuning().scoreMult);

    this.score += earned;
    const hasSiphon = this.hasRelic('ENERGY_SIPHON');
    if (hasSiphon) {
      this.player.speedBoostTimer = Math.max(this.player.speedBoostTimer, 1.8);
    }

    const enemyDropMult = this.getDifficultyTuning().lootDropMult;
    if (
      enemy.type !== 'MINION' &&
      Math.random() < 0.14 * enemyDropMult &&
      !this.powerUps.some((p) => p.gx === egx && p.gy === egy) &&
      !(egx === this.portalPos.gx && egy === this.portalPos.gy)
    ) {
      this.powerUps.push({
        id: this.nextEntityId++,
        gx: egx,
        gy: egy,
        x: egx + 0.5,
        y: egy + 0.5,
        type: this.pickRandomPowerUp(),
        bobPhase: 0,
      });
    } else if (
      !(egx === this.portalPos.gx && egy === this.portalPos.gy) &&
      ((enemy.type !== 'MINION' && Math.random() < 0.55 * enemyDropMult) || (enemy.type === 'MINION' && hasSiphon && Math.random() < 0.3))
    ) {
      this.spawnEnergyCrystalBurst(
        egx,
        egy,
        1,
        enemy.minionColor || TIER_STYLES[tier].accent
      );
    }

    if (this.score > this.bestScore) {
      this.bestScore = this.score;
      PlatformSDK.saveBestScore(this.bestScore);
    }

    this.spawnFloatingText(enemy.x, enemy.y - 0.35, `+${earned}`, '#34D399');

    for (let i = 0; i < 16; i++) {
      const angle = Math.random() * Math.PI * 2;
      const spd = 1.4 + Math.random() * 3.8;
      this.particles.push({
        x: enemy.x,
        y: enemy.y,
        z: 0.35,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd,
        vz: 1.8 + Math.random() * 2.6,
        size: 3.0 + Math.random() * 3.0,
        color: i % 2 === 0 ? enemy.minionColor || '#F43F5E' : '#FBBF24',
        alpha: 1,
        life: 0.45,
        maxLife: 0.45,
        gravity: true,
      });
    }
    this.emitHud(true);
  }

  /**
   * Призыв 3 бегающих уродцев от БОССА каждые 30 секунд!
   */
  private summonBossMinions(boss: EnemyEntity): void {
    AudioEngine.playBossRoar();
    this.shakeIntensity = Math.max(this.shakeIntensity, 10);
    const variantIdx = boss.bossVariantIndex ?? 0;
    const minionColors = ['#94A3B8', '#84CC16', '#F97316', '#F43F5E', '#A855F7'];
    const mColor = minionColors[variantIdx % minionColors.length];

    this.spawnFloatingText(boss.x, boss.y - 0.65, I18N[this.lang].bossSummonAlert, mColor);
    this.shockwaves.push({
      x: boss.x,
      y: boss.y,
      radius: 0.25,
      maxRadius: 2.8,
      color: mColor,
      life: 0.45,
      maxLife: 0.45,
    });

    // Защита от переполнения арены при очень долгом бое (но всегда выпускает до 3 уродцев)
    const maxTotalEnemies = 18;
    const allowed = Math.max(0, Math.min(3, maxTotalEnemies - this.enemies.length));
    if (allowed <= 0) return;

    const bgx = Math.floor(boss.x);
    const bgy = Math.floor(boss.y);
    const candidateOffsets = [
      { dx: 1, dy: 0 },
      { dx: -1, dy: 0 },
      { dx: 0, dy: 1 },
      { dx: 0, dy: -1 },
      { dx: 1, dy: 1 },
      { dx: -1, dy: -1 },
      { dx: 1, dy: -1 },
      { dx: -1, dy: 1 },
      { dx: 0, dy: 0 },
    ];

    const validCells: Array<{ gx: number; gy: number }> = [];
    for (const off of candidateOffsets) {
      const cx = bgx + off.dx;
      const cy = bgy + off.dy;
      if (cx < 1 || cx >= this.cols - 1 || cy < 1 || cy >= this.rows - 1) continue;
      if (this.grid[cy][cx] !== TileType.EMPTY) continue;
      if (Math.hypot(cx + 0.5 - this.player.x, cy + 0.5 - this.player.y) < 1.2) continue;
      validCells.push({ gx: cx, gy: cy });
    }
    if (validCells.length === 0) {
      validCells.push({ gx: bgx, gy: bgy });
    }

    const dirs = [
      { x: 1, y: 0 },
      { x: -1, y: 0 },
      { x: 0, y: 1 },
      { x: 0, y: -1 },
    ];

    for (let i = 0; i < allowed; i++) {
      const cell = validCells[i % validCells.length];
      const initDir = dirs[(i + Math.floor(Math.random() * 4)) % dirs.length];
      this.enemies.push({
        id: this.nextEntityId++,
        type: 'MINION',
        x: cell.gx + 0.5,
        y: cell.gy + 0.5,
        dirX: initDir.x,
        dirY: initDir.y,
        baseSpeed: 1.65 + variantIdx * 0.14,
        stunTimer: 0.25, // Крошечная пауза появления 0.25с для честности
        dashTimer: 0,
        dashCooldown: 5.0,
        animPhase: Math.random() * Math.PI * 2,
        hitFlash: 0.22,
        minionColor: mColor,
        minionVariantIndex: variantIdx,
      });

      for (let k = 0; k < 6; k++) {
        const a = Math.random() * Math.PI * 2;
        this.particles.push({
          x: cell.gx + 0.5,
          y: cell.gy + 0.5,
          z: 0.2,
          vx: Math.cos(a) * 2.2,
          vy: Math.sin(a) * 2.2,
          vz: 1.8,
          size: 2.8,
          color: mColor,
          alpha: 1,
          life: 0.32,
          maxLife: 0.32,
          gravity: true,
        });
      }
    }
    this.emitHud(true);
  }

  /**
   * 3. ИИ врагов, БОССОВ (с призывом 3 уродцев каждые 30 сек) и бегающих уродцев
   */
  private updateEnemies(dt: number): void {
    const isEnraged = this.overload.isEnraged;
    const rageSpeedMult = isEnraged ? 1.25 : 1.0;

    // Снимок списка, чтобы призыв новых уродцев безопасно добавлялся в this.enemies
    const currentEnemies = [...this.enemies];
    for (const enemy of currentEnemies) {
      enemy.animPhase += dt * (enemy.type === 'MINION' ? 12.5 : isEnraged ? 8.5 : 5.5);
      if (enemy.hitFlash > 0) {
        enemy.hitFlash = Math.max(0, enemy.hitFlash - dt);
      }
      if (enemy.hitInvulnTimer && enemy.hitInvulnTimer > 0) {
        enemy.hitInvulnTimer = Math.max(0, enemy.hitInvulnTimer - dt);
      }

      // Таймер призыва 3 бегающих уродцев раз в 30 секунд для БОССА!
      if (enemy.isBoss && enemy.summonTimer !== undefined) {
        enemy.summonTimer -= dt;
        if (enemy.summonTimer <= 0) {
          enemy.summonTimer = 30.0;
          this.summonBossMinions(enemy);
        }
      }

      // Если враг парализован Стихией Молнии
      if (enemy.stunTimer > 0) {
        enemy.stunTimer -= dt;
        continue;
      }

      // Таймер рывка в режиме Ярости (только с 4-го этапа и выше)
      if (isEnraged && this.stage >= 4 && enemy.type !== 'MINION') {
        if (enemy.dashTimer > 0) {
          enemy.dashTimer -= dt;
        } else {
          enemy.dashCooldown -= dt;
          if (enemy.dashCooldown <= 0) {
            enemy.dashCooldown = 4.5 + Math.random() * 2.5;
            if (this.hasLineOfSightToPlayer(enemy)) {
              enemy.dashTimer = 0.45;
            }
          }
        }
      }

      const dashMult = enemy.dashTimer > 0 ? 1.28 : 1.0;
      const moveSpeed = enemy.baseSpeed * (enemy.isBoss ? 1.0 + (isEnraged ? 0.14 : 0) : rageSpeedMult) * dashMult;
      const step = moveSpeed * dt;

      const egx = Math.floor(enemy.x);
      const egy = Math.floor(enemy.y);
      const centerX = egx + 0.5;
      const centerY = egy + 0.5;

      if (enemy.dirX === 0 && enemy.dirY === 0) {
        enemy.x = centerX;
        enemy.y = centerY;
        this.chooseEnemyDirection(enemy, egx, egy);
        enemy.x += enemy.dirX * step;
        enemy.y += enemy.dirY * step;
      } else {
        // Выравниваем перпендикулярную ось строго по центру коридора
        if (enemy.dirX !== 0) enemy.y = centerY;
        if (enemy.dirY !== 0) enemy.x = centerX;

        // Подписанное расстояние до центра текущей клетки вдоль направления движения
        const toCenter = (centerX - enemy.x) * enemy.dirX + (centerY - enemy.y) * enemy.dirY;

        if (toCenter >= 0 && toCenter <= step) {
          // Враг проходит центр клетки — выбираем направление на перекрёстке и дошагиваем остаток
          enemy.x = centerX;
          enemy.y = centerY;
          const remaining = step - toCenter;
          this.chooseEnemyDirection(enemy, egx, egy);
          enemy.x += enemy.dirX * remaining;
          enemy.y += enemy.dirY * remaining;
        } else if (toCenter < 0) {
          // Враг уже прошёл центр клетки и идёт в следующую — проверяем, не появилась ли впереди преграда (бомба)
          const nextGx = egx + enemy.dirX;
          const nextGy = egy + enemy.dirY;
          if (!this.canEnemyEnterTile(enemy, nextGx, nextGy)) {
            enemy.dirX = -enemy.dirX;
            enemy.dirY = -enemy.dirY;
          }
          enemy.x += enemy.dirX * step;
          enemy.y += enemy.dirY * step;
        } else {
          // Враг движется к центру клетки, в которую только что вошёл
          enemy.x += enemy.dirX * step;
          enemy.y += enemy.dirY * step;
        }
      }

      // Проверяем столкновение с Бомбергёрл
      if (this.player.alive && this.player.invincibleTimer <= 0) {
        const hitRadius = enemy.isBoss ? 0.54 : enemy.type === 'MINION' ? 0.44 : 0.48;
        const distToPlayer = Math.hypot(enemy.x - this.player.x, enemy.y - this.player.y);
        if (distToPlayer < hitRadius) {
          this.damagePlayer();
        }
      }
    }
  }

  private canEnemyEnterTile(enemy: EnemyEntity, gx: number, gy: number): boolean {
    if (gx < 1 || gx >= this.cols - 1 || gy < 1 || gy >= this.rows - 1) return false;
    const tile = this.grid[gy][gx];
    if (tile === TileType.WALL_SOLID || tile === TileType.BARREL_EXPLOSIVE) return false;
    // Призрак (GHOST) свободно проходит сквозь разрушаемые ящики!
    if (tile === TileType.CRATE_SOFT && enemy.type !== 'GHOST') return false;
    // Бомбы блокируют всех врагов
    if (this.bombs.some((b) => b.gx === gx && b.gy === gy)) return false;
    return true;
  }

  private isTileInBombDanger(gx: number, gy: number): boolean {
    for (const bomb of this.bombs) {
      if (bomb.gx === gx && Math.abs(bomb.gy - gy) <= bomb.range) return true;
      if (bomb.gy === gy && Math.abs(bomb.gx - gx) <= bomb.range) return true;
    }
    return false;
  }

  private hasLineOfSightToPlayer(enemy: EnemyEntity): boolean {
    const egx = Math.floor(enemy.x);
    const egy = Math.floor(enemy.y);
    const pgx = Math.floor(this.player.x);
    const pgy = Math.floor(this.player.y);

    if (egx !== pgx && egy !== pgy) return false;
    const dx = Math.sign(pgx - egx);
    const dy = Math.sign(pgy - egy);
    let cx = egx + dx;
    let cy = egy + dy;
    while (cx !== pgx || cy !== pgy) {
      if (!this.canEnemyEnterTile(enemy, cx, cy)) return false;
      cx += dx;
      cy += dy;
    }
    return true;
  }

  private chooseEnemyDirection(enemy: EnemyEntity, egx: number, egy: number): void {
    const allDirs = [
      { x: 1, y: 0 },
      { x: -1, y: 0 },
      { x: 0, y: 1 },
      { x: 0, y: -1 },
    ];

    const validDirs = allDirs.filter((d) => this.canEnemyEnterTile(enemy, egx + d.x, egy + d.y));
    if (validDirs.length === 0) {
      enemy.dirX = 0;
      enemy.dirY = 0;
      return;
    }

    // 4. ПОДРЫВНИК-ТАКТИК (DODGER) и сильные БОССЫ (этап 6+): уклоняются от поставленных бомб
    if (enemy.type === 'DODGER' || (enemy.isBoss && (enemy.bossVariantIndex ?? 0) >= 2)) {
      const safeDirs = validDirs.filter((d) => !this.isTileInBombDanger(egx + d.x, egy + d.y));
      if (safeDirs.length > 0 && this.isTileInBombDanger(egx, egy)) {
        const chosen = safeDirs[Math.floor(Math.random() * safeDirs.length)];
        enemy.dirX = chosen.x;
        enemy.dirY = chosen.y;
        return;
      }
    }

    // БОССЫ, Спринтеры, Уродцы или режим Ярости: охотятся за Бомбергёрл
    if (enemy.isBoss || enemy.type === 'SPRINTER' || enemy.type === 'MINION' || this.overload.isEnraged) {
      const chaseChance = enemy.isBoss
        ? Math.min(0.72, 0.35 + (enemy.bossVariantIndex ?? 0) * 0.08)
        : enemy.type === 'MINION'
        ? 0.48
        : enemy.type === 'SPRINTER'
        ? 0.42
        : 0.25;
      if (Math.random() < chaseChance) {
        validDirs.sort((a, b) => {
          const distA = Math.hypot(egx + a.x + 0.5 - this.player.x, egy + a.y + 0.5 - this.player.y);
          const distB = Math.hypot(egx + b.x + 0.5 - this.player.x, egy + b.y + 0.5 - this.player.y);
          return distA - distB;
        });
        enemy.dirX = validDirs[0].x;
        enemy.dirY = validDirs[0].y;
        return;
      }
    }

    // Избегаем мгновенного разворота назад, если есть другие пути
    const nonReverse = validDirs.filter((d) => !(d.x === -enemy.dirX && d.y === -enemy.dirY));
    const pool = nonReverse.length > 0 ? nonReverse : validDirs;
    const chosen = pool[Math.floor(Math.random() * pool.length)];
    enemy.dirX = chosen.x;
    enemy.dirY = chosen.y;
  }

  /**
   * Нанесение урона Бомбергёрл (с проверкой Энергощита)
   */
  private damagePlayer(): void {
    if (!this.player.alive || this.player.invincibleTimer > 0) return;

    if (this.player.hasShield) {
      // Энергощит спасает от 1 взрыва или касания врага!
      this.player.hasShield = false;
      this.player.invincibleTimer = 2.4;
      this.shakeIntensity = 10;
      AudioEngine.playShieldBreakOrHit(false);
      this.spawnFloatingText(this.player.x, this.player.y - 0.5, I18N[this.lang].shieldBroken, '#38BDF8');

      this.shockwaves.push({
        x: this.player.x,
        y: this.player.y,
        radius: 0.2,
        maxRadius: 2.5,
        color: '#38BDF8',
        life: 0.4,
        maxLife: 0.4,
      });
      this.emitHud(true);
      return;
    }

    // Поражение (Game Over)
    this.player.alive = false;
    this.shakeIntensity = 15;
    AudioEngine.playShieldBreakOrHit(true);
    PlatformSDK.gameplayStop();
    PlatformSDK.saveBestScore(this.score);
    this.bestScore = Math.max(this.bestScore, this.score);
    this.mode = 'GAME_OVER';
    this.callbacks.onGameOver(this.score, this.bestScore);
  }

  /**
   * Подбор бонусов, стационарных Кристаллов Энергии и вход в открытый портал
   */
  private checkPowerUpsAndPortal(dt: number): void {
    for (const item of this.powerUps) {
      item.bobPhase += dt * 4.5;
    }
    for (const orb of this.energyOrbs) {
      orb.bobPhase += dt * 5.8;
    }

    const pgx = Math.floor(this.player.x);
    const pgy = Math.floor(this.player.y);

    // Бонусы спокойно лежат на своих клетках (без примагничивания)
    const remaining: PowerUpItem[] = [];
    for (const item of this.powerUps) {
      const dist = Math.hypot(this.player.x - item.x, this.player.y - item.y);
      if (dist < 0.65 || (item.gx === pgx && item.gy === pgy)) {
        this.applyPowerUp(item);
      } else {
        remaining.push(item);
      }
    }
    this.powerUps = remaining;

    // Стационарные Кристаллы Энергии (+30⚡ или +40⚡ энергии эволюции с реликвией ENERGY_REACTOR)
    const crystalEnergy = this.collectedRelics.includes('ENERGY_REACTOR') ? 40 : 30;
    const remainingOrbs: EnergyOrb[] = [];
    for (const orb of this.energyOrbs) {
      const dist = Math.hypot(this.player.x - orb.x, this.player.y - orb.y);
      if (dist < 0.65 || (orb.gx === pgx && orb.gy === pgy)) {
        this.player.orbStreak = Math.min(8, this.player.orbStreak + 1);
        this.score += 60;
        this.addComboPoints(crystalEnergy);
        AudioEngine.playEnergyChime(this.player.orbStreak);
        this.spawnFloatingText(orb.x, orb.y - 0.3, `+${crystalEnergy} ⚡`, orb.color);
        this.emitHud(true);
      } else {
        remainingOrbs.push(orb);
      }
    }
    this.energyOrbs = remainingOrbs;

    // Проверка активации Алтаря Стихий на карте
    if (this.shrine && this.shrine.active) {
      this.shrine.animPhase += dt * 4.2;
      const distShrine = Math.hypot(
        this.player.x - (this.shrine.gx + 0.5),
        this.player.y - (this.shrine.gy + 0.5)
      );
      if (distShrine < 0.62 || (this.shrine.gx === pgx && this.shrine.gy === pgy)) {
        this.shrine.active = false;
        AudioEngine.playShrineBlessing();
        this.score += 200;
        this.advanceMission('SHRINE', 1);

        let toastText = I18N[this.lang].shrineFreeBombs;
        let ringColor = '#38BDF8';
        const shrineDur = this.hasRelic('HYPER_ROLLERS') ? 15.0 : 12.0;
        if (this.shrine.blessing === 'FREE_BOMBS') {
          this.player.freeBombsTimer = shrineDur;
          toastText = I18N[this.lang].shrineFreeBombs;
          ringColor = '#38BDF8';
        } else if (this.shrine.blessing === 'SUPERCONDUCTOR') {
          this.player.superconductorTimer = shrineDur;
          toastText = I18N[this.lang].shrineSuperconductor;
          ringColor = '#C084FC';
        } else {
          this.player.hasShield = true;
          this.player.speedBoostTimer = shrineDur;
          toastText = I18N[this.lang].shrineAegisHaste;
          ringColor = '#34D399';
        }

        this.spawnFloatingText(this.shrine.gx + 0.5, this.shrine.gy - 0.4, toastText, ringColor);
        this.shockwaves.push({
          x: this.shrine.gx + 0.5,
          y: this.shrine.gy + 0.5,
          radius: 0.2,
          maxRadius: 3.4,
          color: ringColor,
          life: 0.48,
          maxLife: 0.48,
        });
        this.emitHud(true);
      }
    }

    // Проверка входа в открытый светящийся портал
    if (this.portalOpen && this.stageTransitionTimer <= 0) {
      const distToPortal = Math.hypot(
        this.player.x - (this.portalPos.gx + 0.5),
        this.player.y - (this.portalPos.gy + 0.5)
      );
      if (distToPortal < 0.55) {
        this.stageTransitionTimer = 0.85;
        this.score += 500 * this.stage;
        if (this.score > this.bestScore) {
          this.bestScore = this.score;
          PlatformSDK.saveBestScore(this.bestScore);
        }
        AudioEngine.playPortalWarp();
        this.spawnFloatingText(
          this.player.x,
          this.player.y - 0.5,
          `${I18N[this.lang].stageClearTitle} +${500 * this.stage}`,
          '#00F5D4'
        );
        this.emitHud(true);
      }
    }
  }

  private applyPowerUp(item: PowerUpItem): void {
    const strings = I18N[this.lang];
    this.score += 100;

    switch (item.type) {
      case 'BOMB':
        this.player.maxBombs = Math.min(8, this.player.maxBombs + 1);
        AudioEngine.playPowerup(false);
        this.spawnFloatingText(item.x, item.y - 0.3, strings.powerupBomb, '#FBBF24');
        break;
      case 'ROCKET_BOMB':
        this.player.rocketBombs = Math.min(9, this.player.rocketBombs + 3);
        AudioEngine.playRocketLaunch();
        this.shockwaves.push({
          x: this.player.x,
          y: this.player.y,
          radius: 0.2,
          maxRadius: 2.6,
          color: '#FB923C',
          life: 0.36,
          maxLife: 0.36,
        });
        this.spawnFloatingText(item.x, item.y - 0.3, strings.powerupRocket, '#FB923C');
        break;
      case 'RANGE':
        if (this.player.blastRange < 4) {
          this.player.blastRange += 1;
          AudioEngine.playPowerup(false);
          this.spawnFloatingText(item.x, item.y - 0.3, strings.powerupRange, '#FB923C');
        } else {
          this.score += 250;
          AudioEngine.playPowerup(true);
          this.spawnFloatingText(item.x, item.y - 0.3, strings.powerupRangeMax, '#FDE047');
        }
        break;
      case 'SPEED':
        this.player.speedLevel = Math.min(7, this.player.speedLevel + 1);
        AudioEngine.playPowerup(false);
        this.spawnFloatingText(item.x, item.y - 0.3, strings.powerupSpeed, '#34D399');
        break;
      case 'ELEMENT':
        this.player.lightningBoosterTimer = Math.max(this.player.lightningBoosterTimer, 14);
        AudioEngine.playPowerup(true);
        AudioEngine.playElectricZap();
        this.spawnFloatingText(item.x, item.y - 0.3, strings.powerupElement, '#38BDF8');
        break;
      case 'SHIELD':
        this.player.hasShield = true;
        AudioEngine.playPowerup(true);
        this.spawnFloatingText(item.x, item.y - 0.3, strings.powerupShield, '#00F5D4');
        break;
      case 'FREEZE':
        for (const enemy of this.enemies) {
          enemy.stunTimer = Math.max(enemy.stunTimer, 5.0);
          enemy.hitFlash = 0.3;
          this.createLightningArc(this.player.x, this.player.y, enemy.x, enemy.y, '#67E8F9', false, 0.85);
        }
        this.shockwaves.push({
          x: this.player.x,
          y: this.player.y,
          radius: 0.2,
          maxRadius: 7.5,
          color: '#67E8F9',
          life: 0.5,
          maxLife: 0.5,
        });
        AudioEngine.playPowerup(true);
        this.spawnFloatingText(item.x, item.y - 0.3, strings.powerupFreeze, '#67E8F9');
        break;
      case 'STORM_CORE':
        this.score += 300;
        this.spawnEnergyCrystalBurst(item.gx, item.gy, 1, '#FDE047');
        for (const enemy of this.enemies) {
          if (Math.hypot(enemy.x - this.player.x, enemy.y - this.player.y) <= 5.5) {
            enemy.stunTimer = Math.max(enemy.stunTimer, 3.5);
            this.createLightningArc(this.player.x, this.player.y, enemy.x, enemy.y, '#FDE047', true, 1.2);
          }
        }
        this.shockwaves.push({
          x: this.player.x,
          y: this.player.y,
          radius: 0.2,
          maxRadius: 4.5,
          color: '#FDE047',
          life: 0.45,
          maxLife: 0.45,
        });
        AudioEngine.playPowerup(true);
        AudioEngine.playElectricZap();
        this.spawnFloatingText(item.x, item.y - 0.3, strings.powerupStormCore, '#FDE047');
        break;
      case 'RAM':
        if (!this.player.hasRam) {
          this.player.hasRam = true;
          AudioEngine.playPowerup(true);
          this.spawnFloatingText(item.x, item.y - 0.3, strings.powerupRam, '#FB923C');
        } else {
          this.score += 250;
          AudioEngine.playPowerup(true);
          this.spawnFloatingText(item.x, item.y - 0.3, strings.powerupRamBoost, '#FDE047');
        }
        this.shockwaves.push({
          x: this.player.x,
          y: this.player.y,
          radius: 0.2,
          maxRadius: 2.6,
          color: '#FB923C',
          life: 0.38,
          maxLife: 0.38,
        });
        break;
      case 'PHASE_WALL':
        this.player.phaseWallTimer = 10.0;
        AudioEngine.playPhaseWall();
        this.shockwaves.push({
          x: this.player.x,
          y: this.player.y,
          radius: 0.2,
          maxRadius: 4.2,
          color: '#67E8F9',
          life: 0.5,
          maxLife: 0.5,
        });
        this.spawnFloatingText(item.x, item.y - 0.3, strings.powerupPhaseWall, '#67E8F9');
        break;
    }

    this.emitHud(true);
  }

  private spawnFloatingText(x: number, y: number, text: string, color: string): void {
    this.floatingTexts.push({
      x,
      y,
      text,
      color,
      life: 1.1,
      maxLife: 1.1,
    });
  }

  private updateParticlesAndFX(dt: number): void {
    // Осколки ящиков
    this.crateAnims = this.crateAnims.filter((c) => {
      c.progress += dt * 4.2;
      return c.progress < 1;
    });

    // Молнии
    this.lightningArcs = this.lightningArcs.filter((arc) => {
      arc.timer -= dt;
      return arc.timer > 0;
    });

    // Реактивные следы Квантового Рывка
    this.dashJetTrails = this.dashJetTrails.filter((tr) => {
      tr.life -= dt;
      return tr.life > 0;
    });

    // Ударные кольца
    this.shockwaves = this.shockwaves.filter((sw) => {
      sw.life -= dt;
      const t = 1 - sw.life / sw.maxLife;
      sw.radius = 0.2 + (sw.maxRadius - 0.2) * t;
      return sw.life > 0;
    });

    // Частицы
    this.particles = this.particles.filter((p) => {
      p.life -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;
      if (p.gravity) {
        p.vz -= 9.8 * dt;
        if (p.z < 0) {
          p.z = 0;
          p.vz *= -0.45;
          p.vx *= 0.7;
          p.vy *= 0.7;
        }
      }
      p.alpha = Math.max(0, p.life / p.maxLife);
      return p.life > 0;
    });

    // Объёмные 2.5D-осколки разрушенных блоков (вращение, гравитация, отскоки и искровые шлейфы на Ур. 10)
    this.debrisShards = this.debrisShards.filter((s) => {
      s.life -= dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.z += s.vz * dt;
      s.rot += s.vrot * dt;
      s.vz -= 14.5 * dt;
      if (s.z < 0) {
        s.z = 0;
        s.vz *= -0.46;
        s.vx *= 0.76;
        s.vy *= 0.76;
        s.vrot *= 0.72;
      }
      if (s.isVoidShard && s.life > 0.2 && Math.random() < dt * 16) {
        this.particles.push({
          x: s.x,
          y: s.y,
          z: s.z,
          vx: (Math.random() - 0.5) * 0.6,
          vy: (Math.random() - 0.5) * 0.6,
          vz: 0.4,
          size: 2.2,
          color: Math.random() < 0.5 ? '#C084FC' : '#05020C',
          alpha: 0.9,
          life: 0.18,
          maxLife: 0.18,
          gravity: false,
        });
      }
      return s.life > 0;
    });

    // Всплывающий текст
    this.floatingTexts = this.floatingTexts.filter((ft) => {
      ft.life -= dt;
      ft.y -= dt * 0.75;
      return ft.life > 0;
    });
  }

  private getBiomeIndex(): number {
    return Math.floor((this.stage - 1) / 2) % BIOMES.length;
  }

  private getCurrentBiome(): BiomeTheme {
    return BIOMES[this.getBiomeIndex()];
  }

  private emitHud(force: boolean): void {
    if (!force && this.mode === 'TITLE') return;
    const activeBoss = this.enemies.find((e) => e.isBoss);
    const bossHud = activeBoss
      ? {
          name: I18N[this.lang].bossNames[activeBoss.bossVariantIndex ?? 0] || I18N[this.lang].bossSpawned,
          hp: activeBoss.hp ?? 1,
          maxHp: activeBoss.maxHp ?? 4,
          summonCountdown: Math.max(0, Math.ceil(activeBoss.summonTimer ?? 30)),
          variantIndex: activeBoss.bossVariantIndex ?? 0,
        }
      : null;

    this.callbacks.onHudUpdate({
      difficulty: this.difficulty,
      score: this.score,
      bestScore: this.bestScore,
      stage: this.stage,
      biomeIndex: this.getBiomeIndex(),
      enemiesRemaining: this.enemies.length,
      comboGauge: Math.round(this.overload.gauge),
      nextTierProgress: this.overload.nextTierProgress,
      comboTimeRatio: this.overload.comboTimer / this.overload.maxComboTime,
      weaponTier: this.getEffectiveWeaponTier(),
      isEnraged: this.overload.isEnraged,
      maxBombs: this.player.maxBombs,
      blastRange: this.player.blastRange,
      speedLevel: this.player.speedLevel,
      hasShield: this.player.hasShield,
      hasRam: this.player.hasRam,
      phaseWallLeft: Math.ceil(this.player.phaseWallTimer),
      lightningBoosterLeft: Math.ceil(this.player.lightningBoosterTimer),
      superchargeReady: this.player.superchargeReady,
      portalOpen: this.portalOpen,
      boss: bossHud,
      precisionStreak: this.player.precisionStreak,
      dashCooldownLeft: Math.max(0, Number(this.player.dashCooldown.toFixed(1))),
      shrineBuffLeft: Math.ceil(
        Math.max(
          this.player.freeBombsTimer,
          this.player.superconductorTimer,
          this.player.speedBoostTimer
        )
      ),
      mission: { ...this.mission },
      collectedRelics: [...this.collectedRelics],
      draftChoices: [...this.draftChoices],
      draftRerollsLeft: this.draftRerollsLeft,
      bossTrophyAwarded: this.bossTrophyAwarded,
      stageMastery: this.stageMastery,
      nextStageCarryPerks: [...this.nextStageCarryPerks],
      tsarBombProgress: this.player.bombsPlacedCount % 10,
      apocalypseBombProgress: this.player.bombsPlacedCount % 50,
      rocketBombs: this.player.rocketBombs,
      rapidBombStreak: this.player.rapidBombCount,
      activeBanner: this.activeBanner
        ? { kind: this.activeBanner.kind, text: this.activeBanner.text }
        : null,
    });
  }

  /**
   * ============================================================================
   * ПРОЦЕДУРНЫЙ РЕНДЕРИНГ НЕОНОВОГО ПСЕВДО-3D (2.5D CANVAS)
   * ============================================================================
   */
  public render(): void {
    const ctx = this.ctx;
    const ts = this.tileSize;
    const biome = this.getCurrentBiome();

    ctx.save();
    ctx.scale(this.dpr, this.dpr);

    // Глубокий космический фон вокруг арены
    ctx.fillStyle = '#070A12';
    ctx.fillRect(0, 0, this.viewW, this.viewH);

    // Смещение при тряске экрана (Screen Shake)
    let shakeX = 0;
    let shakeY = 0;
    if (this.shakeIntensity > 0.2) {
      shakeX = (Math.random() - 0.5) * this.shakeIntensity;
      shakeY = (Math.random() - 0.5) * this.shakeIntensity;
    }

    ctx.translate(this.offsetX + shakeX, this.offsetY + shakeY);

    const arenaW = this.cols * ts;
    const arenaH = this.rows * ts;

    // Внешняя неоновая рамка арены
    ctx.strokeStyle = biome.wallTrim;
    ctx.lineWidth = 2;
    ctx.strokeRect(-2, -2, arenaW + 4, arenaH + 4);

    // 1. Рендеринг пола арены (шахматная сетка + неоновые направляющие)
    for (let r = 0; r < this.rows; r++) {
      for (let c = 0; c < this.cols; c++) {
        ctx.fillStyle = (r + c) % 2 === 0 ? biome.floorA : biome.floorB;
        ctx.fillRect(c * ts, r * ts, ts, ts);

        // Тонкая техно-сетка
        ctx.strokeStyle = biome.gridLine;
        ctx.lineWidth = 1;
        ctx.strokeRect(c * ts + 0.5, r * ts + 0.5, ts - 1, ts - 1);
      }
    }

    // 2. Динамические вспышки света на полу (под бомбами, взрывами, бонусами и порталом)
    this.renderFloorLighting(ctx, ts);

    // 3. Квантовый портал (если ящик над ним разрушен или все враги повержены)
    if (this.portalRevealed || this.portalOpen) {
      this.renderPortal(ctx, ts);
    }

    // 3b. Алтарь Стихий (Elemental Shrine) на полу арены
    if (this.shrine) {
      this.renderElementalShrine(ctx, ts);
    }

    // 4. Выпавшие бонусы и стационарные Кристаллы Энергии
    for (const item of this.powerUps) {
      this.renderPowerUp(ctx, item, ts);
    }
    for (const orb of this.energyOrbs) {
      this.renderEnergyOrb(ctx, orb, ts);
    }

    // 5. Послойный 2.5D-рендеринг по рядам (Y-sorting), чтобы верхние грани блоков корректно перекрывали объекты за ними
    for (let r = 0; r < this.rows; r++) {
      // 5a. Неразрушимые 2.5D-колонны, разрушаемые энерго-ящики и взрывные реакторные бочки в ряду r
      for (let c = 0; c < this.cols; c++) {
        const tile = this.grid[r][c];
        if (tile === TileType.WALL_SOLID) {
          this.renderSolidWall25D(ctx, c, r, ts, biome);
        } else if (tile === TileType.CRATE_SOFT) {
          this.renderSoftCrate25D(ctx, c, r, ts, biome);
        } else if (tile === TileType.BARREL_EXPLOSIVE) {
          this.renderExplosiveBarrel25D(ctx, c, r, ts, biome);
        }
      }

      // Анимации распада ящиков в ряду r
      for (const anim of this.crateAnims) {
        if (anim.gy === r) {
          this.renderCrateBreakAnim(ctx, anim, ts, biome);
        }
      }

      // 5b. Бомбы в ряду r
      for (const bomb of this.bombs) {
        if (bomb.gy === r) {
          this.renderBomb(ctx, bomb, ts);
        }
      }

      // 5c. Враги, находящиеся в ряду r
      for (const enemy of this.enemies) {
        if (Math.floor(enemy.y) === r) {
          this.renderEnemy(ctx, enemy, ts);
        }
      }

      // 5d. Главная героиня — Бомбергёрл
      if (this.player.alive && Math.floor(this.player.y) === r) {
        this.renderBombergirl(ctx, ts);
      }

      // 5e. Лучи взрыва строго в ряду r (чтобы 2.5D-стены ряда r+1 визуально перекрывали огонь и он не наползал на углы)
      for (const b of this.blasts) {
        if (b.gy === r) {
          this.renderBlastCell(ctx, b, ts);
        }
      }
    }

    // 7. Ветвистые разряды молний + Реактивный след рывка!
    this.renderDashJetTrails(ctx, ts);
    this.renderLightningArcs(ctx, ts);

    // 8. Падающие орбитальные микро-бомбы и летящие ракеты бомбы-ракетницы
    this.renderOrbitalMissiles(ctx, ts);
    this.renderRockets(ctx, ts);

    // 9. Ударные волны и частицы
    this.renderShockwavesAndParticles(ctx, ts);

    // 10. ЗАЦЕП В ПЕРВЫЕ 5 СЕКУНД: Пульсирующая стрелка-подсказка «Поставь бомбу!» над ближайшим ящиком и врагом
    if (this.mode === 'PLAYING' && this.tutorialActive && !this.firstExplosionDone) {
      this.renderFirst5SecTutorial(ctx, ts);
    }

    // 11. Всплывающие тексты очков и бонусов
    this.renderFloatingTexts(ctx, ts);

    ctx.restore();
  }

  /**
   * Динамическое освещение на полу арены (эффект свечения неона и взрывов)
   */
  private renderFloorLighting(ctx: CanvasRenderingContext2D, ts: number): void {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    // Компактное свечение строго под каждой клеткой взрыва
    for (const b of this.blasts) {
      const cx = (b.gx + 0.5) * ts;
      const cy = (b.gy + 0.5) * ts;
      const radius = ts * 0.72;
      const alpha = Math.min(1, b.timer / b.maxTime) * (b.tier >= 19 ? 0.55 : 0.42);
      const grad = ctx.createRadialGradient(cx, cy, ts * 0.08, cx, cy, radius);
      const rgb = TIER_STYLES[b.tier].glowRgb;
      grad.addColorStop(0, `rgba(${rgb}, ${alpha})`);
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.fill();
    }

    // Золотое сияние под Золотым Энерго-Сундуком
    if (this.goldenCratePos) {
      const gx = (this.goldenCratePos.gx + 0.5) * ts;
      const gy = (this.goldenCratePos.gy + 0.5) * ts;
      const pulse = 0.85 + 0.2 * Math.sin(this.globalTime * 6);
      const grad = ctx.createRadialGradient(gx, gy, 2, gx, gy, ts * 1.15 * pulse);
      grad.addColorStop(0, 'rgba(250, 204, 21, 0.42)');
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(gx, gy, ts * 1.15 * pulse, 0, Math.PI * 2);
      ctx.fill();
    }

    // Пульсирующее свечение под бомбами (+ лазерные линии Царь-Бомбы и грозовая аура Штормового Апокалипсиса!)
    for (const bomb of this.bombs) {
      const cx = (bomb.gx + 0.5) * ts;
      const cy = (bomb.gy + 0.5) * ts;
      const pulse = 0.8 + 0.25 * Math.sin(this.globalTime * 14);
      const radius = ts * (bomb.isApocalypseBomb ? 2.1 : bomb.isTsarBomb ? 1.55 : 1.15) * pulse;
      const grad = ctx.createRadialGradient(cx, cy, 2, cx, cy, radius);
      const rgb = bomb.isApocalypseBomb
        ? '192, 132, 252'
        : bomb.isTsarBomb
        ? '239, 68, 68'
        : TIER_STYLES[bomb.tier].glowRgb;
      grad.addColorStop(
        0,
        `rgba(${rgb}, ${bomb.isApocalypseBomb ? 0.65 : bomb.isTsarBomb ? 0.58 : 0.38})`
      );
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.fill();

      if (bomb.isApocalypseBomb) {
        // Изящная пульсирующая грозовая аура Зевса с фиолетово-голубыми спиралями
        ctx.save();
        for (let k = 0; k < 2; k++) {
          const ringR = ts * (0.95 + k * 0.55 + 0.16 * Math.sin(this.globalTime * 10 + k * 2));
          ctx.strokeStyle = k === 0 ? 'rgba(125, 211, 252, 0.55)' : 'rgba(192, 132, 252, 0.5)';
          ctx.lineWidth = Math.max(1.8, ts * 0.055);
          ctx.beginPath();
          ctx.arc(cx, cy, ringR, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.restore();
      } else if (bomb.isTsarBomb) {
        // Предупреждающий прицельный крест Царь-Бомбы от стены до стены (сквозь все преграды!)
        const laserAlpha = 0.26 + 0.22 * Math.sin(this.globalTime * 18);
        ctx.save();
        ctx.strokeStyle = `rgba(250, 204, 21, ${laserAlpha})`;
        ctx.lineWidth = Math.max(3, ts * 0.14);
        ctx.setLineDash([ts * 0.35, ts * 0.2]);
        ctx.beginPath();
        // Горизонтальная линия от левой до правой внешней стены
        ctx.moveTo(ts, cy);
        ctx.lineTo((this.cols - 1) * ts, cy);
        // Вертикальная линия от верхней до нижней внешней стены
        ctx.moveTo(cx, ts);
        ctx.lineTo(cx, (this.rows - 1) * ts);
        ctx.stroke();

        ctx.strokeStyle = `rgba(239, 68, 68, ${laserAlpha * 1.15})`;
        ctx.lineWidth = Math.max(1.5, ts * 0.05);
        ctx.setLineDash([]);
        ctx.beginPath();
        ctx.moveTo(ts, cy);
        ctx.lineTo((this.cols - 1) * ts, cy);
        ctx.moveTo(cx, ts);
        ctx.lineTo(cx, (this.rows - 1) * ts);
        ctx.stroke();
        ctx.restore();
      }
    }

    // Свечение под Бомбергёрл (ярко-голубое в фазе прохождения сквозь стены)
    if (this.player.alive) {
      const px = this.player.x * ts;
      const py = this.player.y * ts;
      const grad = ctx.createRadialGradient(px, py, 2, px, py, ts * (this.player.phaseWallTimer > 0 ? 1.2 : 0.95));
      grad.addColorStop(
        0,
        this.player.phaseWallTimer > 0 ? 'rgba(103, 232, 249, 0.42)' : 'rgba(0, 245, 212, 0.22)'
      );
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(px, py, ts * (this.player.phaseWallTimer > 0 ? 1.2 : 0.95), 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  /**
   * 2.5D Неразрушимый блок с верхней гранью, передней фаской, тенью и неоновым бликом
   */
  private renderSolidWall25D(
    ctx: CanvasRenderingContext2D,
    gx: number,
    gy: number,
    ts: number,
    biome: BiomeTheme
  ): void {
    const x = gx * ts;
    const y = gy * ts;
    const depth = Math.max(6, Math.floor(ts * 0.22)); // Высота 2.5D-объёма

    // Мягкая тень на полу под блоком
    ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
    ctx.fillRect(x + 2, y + 4, ts - 2, ts - 2);

    // Передняя теневая грань (фаска)
    ctx.fillStyle = biome.wallFront;
    ctx.fillRect(x, y + ts - depth, ts, depth);

    // Верхняя освещённая грань (смещена вверх на depth)
    const topY = y - depth * 0.35;
    const topH = ts - depth * 0.65;
    ctx.fillStyle = biome.wallTop;
    ctx.fillRect(x + 1, topY, ts - 2, topH);

    // Металлическая внутренняя фаска и неоновый блик
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
    ctx.lineWidth = 1;
    ctx.strokeRect(x + 2.5, topY + 1.5, ts - 5, topH - 3);

    // Неоновая точка/полоска в центре пилона
    if (gx > 0 && gx < this.cols - 1 && gy > 0 && gy < this.rows - 1) {
      ctx.fillStyle = biome.wallTrim;
      ctx.globalAlpha = 0.65;
      ctx.fillRect(x + ts * 0.3, topY + topH * 0.42, ts * 0.4, Math.max(2, ts * 0.07));
      ctx.globalAlpha = 1;
    }
  }

  /**
   * 2.5D Разрушаемый энерго-ящик с пульсирующим кристаллом внутри
   */
  private renderSoftCrate25D(
    ctx: CanvasRenderingContext2D,
    gx: number,
    gy: number,
    ts: number,
    biome: BiomeTheme
  ): void {
    const hitState = this.crateHits.get(`${gx},${gy}`);
    let recoilX = 0;
    let recoilY = 0;
    if (hitState && hitState.shakeTimer > 0) {
      const amp = (hitState.shakeTimer / 0.22) * ts * 0.09;
      recoilX = hitState.lastHitDirX * amp + (Math.random() - 0.5) * amp * 0.8;
      recoilY = hitState.lastHitDirY * amp + (Math.random() - 0.5) * amp * 0.8;
    }

    const x = gx * ts + recoilX;
    const y = gy * ts + recoilY;
    const pad = Math.max(2, Math.floor(ts * 0.06));
    const depth = Math.max(5, Math.floor(ts * 0.18));

    // Тень на полу
    ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
    ctx.fillRect(x + pad + 2, y + pad + 3, ts - pad * 2, ts - pad * 2);

    const isGolden = this.goldenCratePos !== null && this.goldenCratePos.gx === gx && this.goldenCratePos.gy === gy;

    // Передняя 2.5D-фаска
    ctx.fillStyle = isGolden ? '#92400E' : biome.crateFront;
    ctx.fillRect(x + pad, y + ts - pad - depth, ts - pad * 2, depth);

    // Верхняя крышка контейнера
    const topY = y + pad - depth * 0.3;
    const topH = ts - pad * 2 - depth * 0.7;
    ctx.fillStyle = isGolden ? '#D97706' : biome.crateTop;
    ctx.fillRect(x + pad, topY, ts - pad * 2, topH);

    // Неоновое перекрестие энерго-ядра (или сияющая корона Золотого Энерго-Сундука!)
    const pulse = 0.65 + 0.35 * Math.sin(this.globalTime * (isGolden ? 8 : 4) + (gx + gy) * 0.7);
    ctx.strokeStyle = isGolden ? '#FEF08A' : hitState ? '#FB923C' : biome.crateCore;
    ctx.globalAlpha = pulse;
    ctx.lineWidth = Math.max(1.6, ts * (isGolden ? 0.075 : 0.055));
    ctx.strokeRect(x + pad * 2.4, topY + pad * 1.8, ts - pad * 4.8, topH - pad * 3.6);

    if (isGolden) {
      // Сияющая 4-лучевая звезда внутри Золотого Энерго-Сундука
      const gcx = x + ts * 0.5;
      const gcy = topY + topH * 0.5;
      const starR = ts * 0.24 * (0.9 + 0.18 * Math.sin(this.globalTime * 9));
      ctx.fillStyle = '#FFFFFF';
      ctx.globalAlpha = 0.95;
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        const rad = i % 2 === 0 ? starR : starR * 0.34;
        const sx = gcx + Math.cos(a) * rad;
        const sy = gcy + Math.sin(a) * rad;
        if (i === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      }
      ctx.closePath();
      ctx.fill();
    } else {
      // Диагональные рёбра жёсткости
      ctx.beginPath();
      ctx.moveTo(x + pad * 2.4, topY + pad * 1.8);
      ctx.lineTo(x + ts - pad * 2.4, topY + topH - pad * 1.8);
      ctx.moveTo(x + ts - pad * 2.4, topY + pad * 1.8);
      ctx.lineTo(x + pad * 2.4, topY + topH - pad * 1.8);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    // Светящиеся трещины после ударов Тараном (1/3 и 2/3)
    if (hitState && hitState.hits > 0) {
      ctx.save();
      ctx.strokeStyle = hitState.hits >= 2 ? '#FEF08A' : '#FB923C';
      ctx.lineWidth = Math.max(2, ts * 0.06);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x + ts * 0.24, topY + topH * 0.22);
      ctx.lineTo(x + ts * 0.5, topY + topH * 0.48);
      ctx.lineTo(x + ts * 0.38, topY + topH * 0.78);
      if (hitState.hits >= 2) {
        ctx.moveTo(x + ts * 0.78, topY + topH * 0.18);
        ctx.lineTo(x + ts * 0.5, topY + topH * 0.48);
        ctx.lineTo(x + ts * 0.74, topY + topH * 0.82);
        ctx.moveTo(x + ts * 0.5, topY + topH * 0.48);
        ctx.lineTo(x + ts * 0.16, topY + topH * 0.56);
      }
      ctx.stroke();
      ctx.restore();
    }
  }

  private renderCrateBreakAnim(
    ctx: CanvasRenderingContext2D,
    anim: CrateBreakAnim,
    ts: number,
    biome: BiomeTheme
  ): void {
    const cx = (anim.gx + 0.5) * ts;
    const cy = (anim.gy + 0.5) * ts;
    ctx.save();
    ctx.globalAlpha = 1 - anim.progress;
    if (anim.isUltimate) {
      // Эпичная вспышка разлома блока на 10 уровне мощности (Чёрная Молния)
      const r = ts * (0.25 + anim.progress * 0.72);
      ctx.strokeStyle = '#C084FC';
      ctx.lineWidth = Math.max(2.5, ts * 0.08 * (1 - anim.progress));
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 2;
      const cross = ts * 0.55 * (1 - anim.progress * 0.5);
      ctx.beginPath();
      ctx.moveTo(cx - cross, cy - cross);
      ctx.lineTo(cx + cross, cy + cross);
      ctx.moveTo(cx + cross, cy - cross);
      ctx.lineTo(cx - cross, cy + cross);
      ctx.stroke();
    } else {
      const s = (1 - anim.progress) * ts * 0.42;
      ctx.strokeStyle = biome.crateCore;
      ctx.lineWidth = 2;
      ctx.strokeRect(cx - s, cy - s, s * 2, s * 2);
    }
    ctx.restore();
  }

  /**
   * 2.5D Взрывная Реакторная Бочка (детонирует цепным крестом при попадании луча!)
   */
  private renderExplosiveBarrel25D(
    ctx: CanvasRenderingContext2D,
    gx: number,
    gy: number,
    ts: number,
    biome: BiomeTheme
  ): void {
    const cx = (gx + 0.5) * ts;
    const cy = (gy + 0.5) * ts;
    const pulse = 0.8 + 0.2 * Math.sin(this.globalTime * 7.5 + gx + gy);
    const rx = ts * 0.34;
    const ry = ts * 0.24;
    const cylH = ts * 0.34;

    ctx.save();

    // Свечение на полу под бочкой
    const glowGrad = ctx.createRadialGradient(cx, cy + ts * 0.1, 2, cx, cy + ts * 0.1, ts * 0.65);
    glowGrad.addColorStop(0, biome.barrelRing);
    glowGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.globalAlpha = 0.35 * pulse;
    ctx.fillStyle = glowGrad;
    ctx.beginPath();
    ctx.arc(cx, cy + ts * 0.1, ts * 0.65, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;

    // Цилиндрический корпус бочки
    const bodyGrad = ctx.createLinearGradient(cx - rx, cy, cx + rx, cy);
    bodyGrad.addColorStop(0, '#450A0A');
    bodyGrad.addColorStop(0.45, '#DC2626');
    bodyGrad.addColorStop(0.8, '#991B1B');
    bodyGrad.addColorStop(1, '#270909');

    ctx.fillStyle = bodyGrad;
    ctx.beginPath();
    ctx.ellipse(cx, cy + ts * 0.18, rx, ry, 0, 0, Math.PI);
    ctx.lineTo(cx - rx, cy + ts * 0.18 - cylH);
    ctx.ellipse(cx, cy + ts * 0.18 - cylH, rx, ry, 0, Math.PI, 0, true);
    ctx.closePath();
    ctx.fill();

    // Неоновое экваториальное кольцо реактора
    ctx.strokeStyle = biome.barrelRing;
    ctx.lineWidth = Math.max(2, ts * 0.065);
    ctx.beginPath();
    ctx.ellipse(cx, cy + ts * 0.18 - cylH * 0.5, rx * 1.01, ry * 0.95, 0, 0, Math.PI);
    ctx.stroke();

    // Верхняя крышка бочки
    ctx.fillStyle = '#7F1D1D';
    ctx.strokeStyle = '#FCA5A5';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(cx, cy + ts * 0.18 - cylH, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Пульсирующее энерго-ядро опасности на крышке
    ctx.fillStyle = pulse > 0.88 ? '#FFFFFF' : '#FDE047';
    ctx.beginPath();
    ctx.ellipse(cx, cy + ts * 0.18 - cylH, rx * 0.42 * pulse, ry * 0.42 * pulse, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  /**
   * Рендеринг Алтаря Стихий на полу арены
   */
  private renderElementalShrine(ctx: CanvasRenderingContext2D, ts: number): void {
    if (!this.shrine) return;
    const isUsed = !this.shrine.active;
    const cx = (this.shrine.gx + 0.5) * ts;
    const cy = (this.shrine.gy + 0.5) * ts;
    const color =
      this.shrine.blessing === 'FREE_BOMBS'
        ? '#38BDF8'
        : this.shrine.blessing === 'SUPERCONDUCTOR'
        ? '#C084FC'
        : '#34D399';

    ctx.save();
    const pulse = 0.85 + 0.18 * Math.sin(this.globalTime * 5.2);

    // Вращающееся руническое кольцо
    ctx.translate(cx, cy);
    ctx.globalAlpha = isUsed ? 0.25 : 0.92;

    if (!isUsed) {
      const grad = ctx.createRadialGradient(0, 0, 2, 0, 0, ts * 0.65 * pulse);
      grad.addColorStop(0, color);
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(0, 0, ts * 0.65 * pulse, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.rotate(this.globalTime * (isUsed ? 0.3 : 1.8));
    ctx.strokeStyle = color;
    ctx.lineWidth = Math.max(1.8, ts * 0.055);
    const s = ts * 0.28 * (isUsed ? 0.85 : pulse);
    ctx.strokeRect(-s, -s, s * 2, s * 2);

    ctx.rotate(Math.PI / 4);
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 1.4;
    ctx.strokeRect(-s * 0.72, -s * 0.72, s * 1.44, s * 1.44);

    if (!isUsed) {
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(0, 0, ts * 0.1 * pulse, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  /**
   * Рендеринг светящегося квантового портала
   */
  private renderPortal(ctx: CanvasRenderingContext2D, ts: number): void {
    const cx = (this.portalPos.gx + 0.5) * ts;
    const cy = (this.portalPos.gy + 0.5) * ts;
    const r = ts * 0.38;

    ctx.save();
    // Если враги ещё живы — портал приглушён; когда все враги уничтожены — сияет на полную мощь
    const color = this.portalOpen ? '#00F5D4' : '#64748B';
    const glowGrad = ctx.createRadialGradient(cx, cy, 2, cx, cy, r * 1.5);
    glowGrad.addColorStop(0, this.portalOpen ? 'rgba(0, 245, 212, 0.7)' : 'rgba(100, 116, 139, 0.35)');
    glowGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = glowGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, r * 1.5, 0, Math.PI * 2);
    ctx.fill();

    // Вращающееся энергетическое кольцо
    ctx.translate(cx, cy);
    ctx.rotate(this.globalTime * (this.portalOpen ? 3.2 : 0.8));
    ctx.strokeStyle = color;
    ctx.lineWidth = Math.max(2, ts * 0.07);
    ctx.setLineDash([ts * 0.16, ts * 0.1]);
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.85, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Ядро портала
    ctx.fillStyle = this.portalOpen ? '#FFFFFF' : '#334155';
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.36, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  /**
   * Рендеринг 7 типов бонусов с понятными иконками:
   * +1 Бомба, +Радиус взрыва, +Скорость роликов, Сфера Стихии, Энергощит, Крио-импульс, Ядро Шторма
   */
  private renderPowerUp(ctx: CanvasRenderingContext2D, item: PowerUpItem, ts: number): void {
    const cx = item.x * ts;
    const bob = Math.sin(item.bobPhase) * ts * 0.08;
    const cy = item.y * ts + bob;
    const r = ts * 0.32;

    const palette: Record<PowerUpType, { bg: string; border: string; label: string }> = {
      BOMB: { bg: '#1E293B', border: '#FBBF24', label: '+B' },
      RANGE: { bg: '#2E150A', border: '#FB923C', label: '+R' },
      SPEED: { bg: '#09261E', border: '#34D399', label: '⚡' },
      ELEMENT: { bg: '#0D214F', border: '#38BDF8', label: '✦' },
      SHIELD: { bg: '#082E36', border: '#00F5D4', label: '🛡' },
      FREEZE: { bg: '#082F49', border: '#67E8F9', label: '❄' },
      STORM_CORE: { bg: '#3B0764', border: '#FDE047', label: '💠' },
      RAM: { bg: '#3B1508', border: '#FB923C', label: '💥' },
      PHASE_WALL: { bg: '#0C1A3A', border: '#67E8F9', label: '👻' },
      ROCKET_BOMB: { bg: '#3B0A14', border: '#FB923C', label: '🚀' },
    };

    const style = palette[item.type];

    ctx.save();
    // Тень на полу
    ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
    ctx.beginPath();
    ctx.ellipse(cx, (item.y + 0.28) * ts, r * 0.75, r * 0.28, 0, 0, Math.PI * 2);
    ctx.fill();

    // Особое внешнее сияющее кольцо для редкого 1-на-уровень бонуса «Сквозь стены»
    if (item.type === 'PHASE_WALL') {
      const auraR = r * (1.26 + 0.14 * Math.sin(this.globalTime * 7));
      ctx.strokeStyle = 'rgba(103, 232, 249, 0.78)';
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.arc(cx, cy, auraR, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Капсула бонуса
    ctx.fillStyle = style.bg;
    ctx.strokeStyle = style.border;
    ctx.lineWidth = Math.max(2, ts * 0.065);
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Понятная векторная иконка внутри бонуса
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = style.border;

    if (item.type === 'BOMB') {
      ctx.beginPath();
      ctx.arc(cx - r * 0.12, cy + r * 0.08, r * 0.42, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FBBF24';
      ctx.font = `bold ${Math.floor(ts * 0.24)}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('+1', cx + r * 0.25, cy - r * 0.25);
    } else if (item.type === 'RANGE') {
      ctx.lineWidth = Math.max(2, ts * 0.07);
      ctx.beginPath();
      ctx.moveTo(cx - r * 0.55, cy);
      ctx.lineTo(cx + r * 0.55, cy);
      ctx.moveTo(cx, cy - r * 0.55);
      ctx.lineTo(cx, cy + r * 0.55);
      ctx.stroke();
    } else if (item.type === 'SPEED') {
      ctx.fillStyle = '#34D399';
      ctx.beginPath();
      ctx.moveTo(cx - r * 0.4, cy + r * 0.15);
      ctx.lineTo(cx + r * 0.35, cy + r * 0.15);
      ctx.lineTo(cx + r * 0.15, cy - r * 0.45);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(cx - r * 0.22, cy + r * 0.35, r * 0.16, 0, Math.PI * 2);
      ctx.arc(cx + r * 0.22, cy + r * 0.35, r * 0.16, 0, Math.PI * 2);
      ctx.fill();
    } else if (item.type === 'ELEMENT') {
      ctx.fillStyle = '#38BDF8';
      ctx.beginPath();
      ctx.moveTo(cx + r * 0.15, cy - r * 0.6);
      ctx.lineTo(cx - r * 0.35, cy + r * 0.05);
      ctx.lineTo(cx + r * 0.05, cy + r * 0.05);
      ctx.lineTo(cx - r * 0.15, cy + r * 0.6);
      ctx.lineTo(cx + r * 0.4, cy - r * 0.05);
      ctx.lineTo(cx, cy - r * 0.05);
      ctx.closePath();
      ctx.fill();
    } else if (item.type === 'SHIELD') {
      ctx.strokeStyle = '#00F5D4';
      ctx.lineWidth = Math.max(2, ts * 0.07);
      ctx.beginPath();
      ctx.moveTo(cx, cy - r * 0.52);
      ctx.lineTo(cx + r * 0.45, cy - r * 0.22);
      ctx.lineTo(cx + r * 0.35, cy + r * 0.35);
      ctx.lineTo(cx, cy + r * 0.58);
      ctx.lineTo(cx - r * 0.35, cy + r * 0.35);
      ctx.lineTo(cx - r * 0.45, cy - r * 0.22);
      ctx.closePath();
      ctx.stroke();
    } else if (item.type === 'FREEZE') {
      ctx.strokeStyle = '#67E8F9';
      ctx.lineWidth = Math.max(1.8, ts * 0.06);
      for (let i = 0; i < 3; i++) {
        const a = (i * Math.PI) / 3;
        ctx.beginPath();
        ctx.moveTo(cx - Math.cos(a) * r * 0.55, cy - Math.sin(a) * r * 0.55);
        ctx.lineTo(cx + Math.cos(a) * r * 0.55, cy + Math.sin(a) * r * 0.55);
        ctx.stroke();
      }
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(cx, cy, r * 0.18, 0, Math.PI * 2);
      ctx.fill();
    } else if (item.type === 'STORM_CORE') {
      ctx.fillStyle = '#FDE047';
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        const rad = i % 2 === 0 ? r * 0.62 : r * 0.25;
        const px = cx + Math.cos(a) * rad;
        const py = cy + Math.sin(a) * rad;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(cx, cy, r * 0.18, 0, Math.PI * 2);
      ctx.fill();
    } else if (item.type === 'RAM') {
      // Двойной ударный шеврон тарана (пробой блоков за 3 касания)
      ctx.strokeStyle = '#FEF08A';
      ctx.lineWidth = Math.max(2.2, ts * 0.075);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(cx - r * 0.42, cy - r * 0.36);
      ctx.lineTo(cx + r * 0.02, cy);
      ctx.lineTo(cx - r * 0.42, cy + r * 0.36);
      ctx.moveTo(cx + r * 0.02, cy - r * 0.36);
      ctx.lineTo(cx + r * 0.46, cy);
      ctx.lineTo(cx + r * 0.02, cy + r * 0.36);
      ctx.stroke();
    } else if (item.type === 'PHASE_WALL') {
      // Призрачный фазовый куб с пунктирной стеной (10 сек сквозь стены)
      ctx.strokeStyle = '#67E8F9';
      ctx.lineWidth = Math.max(1.8, ts * 0.06);
      ctx.setLineDash([3, 2]);
      ctx.strokeRect(cx - r * 0.42, cy - r * 0.42, r * 0.84, r * 0.84);
      ctx.setLineDash([]);
      ctx.fillStyle = '#E0F2FE';
      ctx.beginPath();
      ctx.arc(cx, cy, r * 0.22, 0, Math.PI * 2);
      ctx.fill();
    } else if (item.type === 'ROCKET_BOMB') {
      // Векторная боеголовка ракеты внутри капсулы бонуса
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(-Math.PI / 4);
      // Огненный хвост
      ctx.fillStyle = '#FDE047';
      ctx.beginPath();
      ctx.moveTo(-r * 0.62, 0);
      ctx.lineTo(-r * 0.26, -r * 0.18);
      ctx.lineTo(-r * 0.26, r * 0.18);
      ctx.closePath();
      ctx.fill();
      // Корпус ракеты
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.moveTo(r * 0.56, 0);
      ctx.lineTo(r * 0.14, -r * 0.24);
      ctx.lineTo(-r * 0.3, -r * 0.22);
      ctx.lineTo(-r * 0.3, r * 0.22);
      ctx.lineTo(r * 0.14, r * 0.24);
      ctx.closePath();
      ctx.fill();
      // Красный нос и стабилизаторы
      ctx.fillStyle = '#EF4444';
      ctx.beginPath();
      ctx.moveTo(r * 0.56, 0);
      ctx.lineTo(r * 0.2, -r * 0.21);
      ctx.lineTo(r * 0.2, r * 0.21);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    ctx.restore();
  }

  /**
   * Рендеринг стационарного Кристалла Энергии (+24 энергии эволюции)
   */
  private renderEnergyOrb(ctx: CanvasRenderingContext2D, orb: EnergyOrb, ts: number): void {
    const cx = orb.x * ts;
    const bob = Math.sin(orb.bobPhase) * ts * 0.09;
    const cy = orb.y * ts + bob;
    const r = ts * 0.22;

    ctx.save();
    // Мягкая тень на полу
    ctx.fillStyle = 'rgba(0, 0, 0, 0.32)';
    ctx.beginPath();
    ctx.ellipse(cx, (orb.y + 0.22) * ts, r * 0.75, r * 0.3, 0, 0, Math.PI * 2);
    ctx.fill();

    // Сияние кристалла
    const glow = ctx.createRadialGradient(cx, cy, 1, cx, cy, r * 1.9);
    glow.addColorStop(0, orb.color);
    glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.globalAlpha = 0.55 + 0.25 * Math.sin(orb.bobPhase * 1.5);
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, cy, r * 1.9, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;

    // Кристалл-ромб
    ctx.fillStyle = orb.color;
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(cx, cy - r * 1.25);
    ctx.lineTo(cx + r * 0.88, cy);
    ctx.lineTo(cx, cy + r * 1.25);
    ctx.lineTo(cx - r * 0.88, cy);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Блик в центре кристалла
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(cx, cy - r * 0.15, r * 0.28, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  /**
   * Рендеринг бомбы для всех 20 уровней спектра эволюции:
   * - Ур. 1–13: полный спектр от Оранжевой Плазмы до Розовой Плазмы
   * - Ур. 14: Красная Электробомба
   * - Ур. 15–18: Рубиновый Пробой -> Платина -> Радужная Призма -> Золотая Сверхновая
   * - Ур. 19 (ПРЕДПОСЛЕДНИЙ): Чёрная Сингулярность (чёрная бомба с чёрными молниями)
   * - Ур. 20 (ФИНАЛЬНЫЙ): Астральный Шторм (переплетающиеся светло-синие и фиолетовые искры!)
   */
  private renderBomb(ctx: CanvasRenderingContext2D, bomb: BombEntity, ts: number): void {
    const cx = (bomb.gx + 0.5) * ts;
    const cy = (bomb.gy + 0.5) * ts;
    const progress = 1 - bomb.timer / bomb.maxTime;
    const pulseFreq = 7 + progress * 18;
    const scale = 1 + Math.sin(this.globalTime * pulseFreq) * (0.08 + progress * 0.1);
    const r = ts * 0.34 * scale;
    const t = bomb.tier;
    const style = TIER_STYLES[t];

    ctx.save();
    // Тень под бомбой
    ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
    ctx.beginPath();
    ctx.ellipse(cx, cy + ts * 0.28, r * 0.85, r * 0.35, 0, 0, Math.PI * 2);
    ctx.fill();

    // Золотой ореол Суперзаряда (после повышения уровня!)
    if (bomb.supercharged) {
      ctx.strokeStyle = '#FEF08A';
      ctx.lineWidth = 2.2;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.arc(cx, cy, r * (1.45 + 0.1 * Math.sin(this.globalTime * 14)), 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    if (bomb.isApocalypseBomb) {
      // ШТОРМОВОЙ АПОКАЛИПСИС (каждая 50-я бомба): сфера молний Зевса с фиолетово-голубым переплетением!
      const ar = r * 1.28;
      const stormGrad = ctx.createRadialGradient(cx - ar * 0.2, cy - ar * 0.2, ar * 0.08, cx, cy, ar);
      stormGrad.addColorStop(0, '#FFFFFF');
      stormGrad.addColorStop(0.28, '#7DD3FC');
      stormGrad.addColorStop(0.65, '#9333EA');
      stormGrad.addColorStop(1, '#1E1B4B');
      ctx.fillStyle = stormGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, ar, 0, Math.PI * 2);
      ctx.fill();

      // Две вращающиеся переплетённые орбиты Зевса (светло-синяя и фиолетовая)
      ctx.save();
      ctx.translate(cx, cy);
      for (let orbit = 0; orbit < 2; orbit++) {
        ctx.save();
        ctx.rotate(this.globalTime * (orbit === 0 ? 5.5 : -4.8) + orbit * Math.PI * 0.5);
        ctx.strokeStyle = orbit === 0 ? '#BAE6FD' : '#E879F9';
        ctx.lineWidth = Math.max(2, ts * 0.055);
        ctx.beginPath();
        ctx.ellipse(0, 0, ar * 1.38, ar * 0.52, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Изящный знак молнии Зевса в центре
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.moveTo(ar * 0.1, -ar * 0.62);
      ctx.lineTo(-ar * 0.34, ar * 0.06);
      ctx.lineTo(ar * 0.02, ar * 0.06);
      ctx.lineTo(-ar * 0.14, ar * 0.64);
      ctx.lineTo(ar * 0.36, -ar * 0.08);
      ctx.lineTo(0, -ar * 0.08);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      ctx.restore();
      return;
    }

    if (bomb.isRocketBomb) {
      // БОМБА-РАКЕТНИЦА: бронированная 4-ствольная пусковая установка с 4 мини-ракетами!
      const rr = r * 1.14;
      // Вращающееся тактическое кольцо наведения
      ctx.strokeStyle = '#FB923C';
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.arc(cx, cy, rr * (1.24 + 0.08 * Math.sin(this.globalTime * 16)), 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      // 4 выступающие боеголовки ракет (вверх, вниз, влево, вправо)
      const podDirs = [0, Math.PI / 2, Math.PI, -Math.PI / 2];
      for (const ang of podDirs) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(ang);
        ctx.fillStyle = '#E2E8F0';
        ctx.fillRect(rr * 0.45, -rr * 0.2, rr * 0.48, rr * 0.4);
        ctx.fillStyle = '#EF4444';
        ctx.beginPath();
        ctx.moveTo(rr * 1.16, 0);
        ctx.lineTo(rr * 0.88, -rr * 0.22);
        ctx.lineTo(rr * 0.88, rr * 0.22);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      // Центральный реактор ракетницы
      const podGrad = ctx.createRadialGradient(cx - rr * 0.2, cy - rr * 0.2, rr * 0.1, cx, cy, rr * 0.86);
      podGrad.addColorStop(0, '#FEF08A');
      podGrad.addColorStop(0.4, '#F97316');
      podGrad.addColorStop(0.85, '#7C2D12');
      podGrad.addColorStop(1, '#1C1917');
      ctx.fillStyle = podGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, rr * 0.84, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#FDBA74';
      ctx.lineWidth = Math.max(2, ts * 0.06);
      ctx.stroke();

      // Яркое ядро пуска
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(cx, cy, rr * 0.26, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
      return;
    }

    if (bomb.isTsarBomb) {
      // ЦАРЬ-БОМБА (каждая 10-я бомба): тяжёлый титаново-золотой корпус с алым ободом и символом ☢
      const tr = r * 1.22;

      // Пульсирующее внешнее аварийное кольцо
      ctx.strokeStyle = progress > 0.6 ? '#EF4444' : '#FDE047';
      ctx.lineWidth = 2.6;
      ctx.setLineDash([5, 3]);
      ctx.beginPath();
      ctx.arc(cx, cy, tr * (1.28 + 0.1 * Math.sin(this.globalTime * 18)), 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      // Основная сфера боеголовки
      const tsarGrad = ctx.createRadialGradient(cx - tr * 0.25, cy - tr * 0.25, tr * 0.1, cx, cy, tr);
      tsarGrad.addColorStop(0, '#FEF08A');
      tsarGrad.addColorStop(0.28, '#DC2626');
      tsarGrad.addColorStop(0.7, '#271315');
      tsarGrad.addColorStop(1, '#09090B');
      ctx.fillStyle = tsarGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, tr, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#FACC15';
      ctx.lineWidth = Math.max(2.4, ts * 0.075);
      ctx.stroke();

      // Процедурный трилистник радиации ☢ в центре
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(this.globalTime * (3.5 + progress * 8));
      ctx.fillStyle = '#FDE047';
      for (let i = 0; i < 3; i++) {
        const a0 = (i * Math.PI * 2) / 3 - 0.38;
        const a1 = a0 + 0.76;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.arc(0, 0, tr * 0.68, a0, a1);
        ctx.closePath();
        ctx.fill();
      }
      ctx.fillStyle = '#18181B';
      ctx.beginPath();
      ctx.arc(0, 0, tr * 0.24, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(0, 0, tr * 0.12, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      ctx.restore();
      return;
    }

    if (t === 1) {
      const grad = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.3, r * 0.1, cx, cy, r);
      grad.addColorStop(0, '#475569');
      grad.addColorStop(0.65, '#1E293B');
      grad.addColorStop(1, '#0F172A');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = progress > 0.65 ? '#EF4444' : '#FB923C';
      ctx.lineWidth = Math.max(2, ts * 0.06);
      ctx.stroke();
      ctx.fillStyle = '#FBBF24';
      ctx.beginPath();
      ctx.arc(cx + r * 0.35, cy - r * 0.85, r * 0.24, 0, Math.PI * 2);
      ctx.fill();
    } else if (t === 14) {
      // Ур. 14 — КРАСНАЯ ЭЛЕКТРОБОМБА (алый корпус + трескучие красно-белые разряды высокого напряжения!)
      const grad = ctx.createRadialGradient(cx - r * 0.2, cy - r * 0.2, r * 0.12, cx, cy, r * 1.08);
      grad.addColorStop(0, '#FFF1F2');
      grad.addColorStop(0.32, '#FF1744');
      grad.addColorStop(0.75, '#B91C1C');
      grad.addColorStop(1, '#450A0A');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, r * 1.06, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#FF1744';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2 + this.globalTime * 11;
        const rad = i % 2 === 0 ? r * 1.38 : r * 0.98;
        const rx = cx + Math.cos(a) * rad;
        const ry = cy + Math.sin(a) * rad;
        if (i === 0) ctx.moveTo(rx, ry);
        else ctx.lineTo(rx, ry);
      }
      ctx.closePath();
      ctx.stroke();

      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(cx + r * 0.12, cy - r * 0.52);
      ctx.lineTo(cx - r * 0.25, cy + r * 0.04);
      ctx.lineTo(cx + r * 0.08, cy + r * 0.04);
      ctx.lineTo(cx - r * 0.14, cy + r * 0.54);
      ctx.stroke();
    } else if (t === 17) {
      // Ур. 17 — РАДУЖНАЯ ПРИЗМА (переливающийся спектр)
      const hue = (this.globalTime * 200) % 360;
      const grad = ctx.createRadialGradient(cx, cy, r * 0.1, cx, cy, r * 1.1);
      grad.addColorStop(0, '#FFFFFF');
      grad.addColorStop(0.45, `hsl(${hue}, 95%, 65%)`);
      grad.addColorStop(1, `hsl(${(hue + 140) % 360}, 90%, 45%)`);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, r * 1.08, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2 + this.globalTime * 6;
        const rx = cx + Math.cos(a) * r * 1.3;
        const ry = cy + Math.sin(a) * r * 1.3;
        if (i === 0) ctx.moveTo(rx, ry);
        else ctx.lineTo(rx, ry);
      }
      ctx.closePath();
      ctx.stroke();
    } else if (t === 18) {
      // Ур. 18 — ЗОЛОТАЯ СВЕРХНОВАЯ
      const grad = ctx.createRadialGradient(cx, cy, r * 0.1, cx, cy, r * 1.12);
      grad.addColorStop(0, '#FFFFFF');
      grad.addColorStop(0.45, '#FDE047');
      grad.addColorStop(0.85, '#D97706');
      grad.addColorStop(1, '#78350F');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, r * 1.08, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#FEF08A';
      ctx.lineWidth = 2.2;
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 + this.globalTime * 5;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * r * 0.95, cy + Math.sin(a) * r * 0.95);
        ctx.lineTo(cx + Math.cos(a) * r * 1.4, cy + Math.sin(a) * r * 1.4);
        ctx.stroke();
      }
    } else if (t === 19) {
      // Ур. 19 (ПРЕДПОСЛЕДНИЙ) — ЧЁРНАЯ БОМБА СИНГУЛЯРНОСТИ
      const aura = ctx.createRadialGradient(cx, cy, r * 0.85, cx, cy, r * 1.55);
      aura.addColorStop(0, 'rgba(192, 132, 252, 0.92)');
      aura.addColorStop(0.55, 'rgba(126, 34, 206, 0.45)');
      aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(cx, cy, r * 1.55, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#020106';
      ctx.beginPath();
      ctx.arc(cx, cy, r * 1.1, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#E9D5FF';
      ctx.lineWidth = 2.4;
      ctx.stroke();

      ctx.strokeStyle = '#A855F7';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2 - this.globalTime * 10;
        const rad = i % 2 === 0 ? r * 1.44 : r * 1.06;
        const rx = cx + Math.cos(a) * rad;
        const ry = cy + Math.sin(a) * rad;
        if (i === 0) ctx.moveTo(rx, ry);
        else ctx.lineTo(rx, ry);
      }
      ctx.closePath();
      ctx.stroke();

      ctx.strokeStyle = '#020106';
      ctx.lineWidth = 1.6;
      ctx.stroke();
    } else if (t === 20) {
      // Ур. 20 (ФИНАЛЬНЫЙ) — АСТРАЛЬНЫЙ ШТОРМ: искрящееся светло-синее и фиолетовое переплетённое ядро!
      const aura = ctx.createRadialGradient(cx, cy, r * 0.2, cx, cy, r * 1.6);
      aura.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
      aura.addColorStop(0.4, 'rgba(125, 211, 252, 0.72)');
      aura.addColorStop(0.75, 'rgba(192, 132, 252, 0.45)');
      aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(cx, cy, r * 1.6, 0, Math.PI * 2);
      ctx.fill();

      // Переливающееся светло-сине-фиолетовое ядро
      const coreGrad = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
      coreGrad.addColorStop(0, '#7DD3FC');
      coreGrad.addColorStop(0.5, '#FFFFFF');
      coreGrad.addColorStop(1, '#C084FC');
      ctx.fillStyle = coreGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, r * 1.06, 0, Math.PI * 2);
      ctx.fill();

      // Два переплетающихся эллиптических кольца: светло-синее и фиолетовое!
      ctx.strokeStyle = '#7DD3FC';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.ellipse(cx, cy, r * 1.46, r * 0.52, this.globalTime * 5.5, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = '#C084FC';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.ellipse(cx, cy, r * 1.46, r * 0.52, -this.globalTime * 5.5 + Math.PI / 2, 0, Math.PI * 2);
      ctx.stroke();

      // Искрящиеся белые звёздочки вокруг бомбы
      ctx.fillStyle = '#FFFFFF';
      for (let i = 0; i < 4; i++) {
        const a = this.globalTime * 7 + (i * Math.PI) / 2;
        const sx = cx + Math.cos(a) * r * 1.32;
        const sy = cy + Math.sin(a) * r * 1.32;
        ctx.beginPath();
        ctx.arc(sx, sy, Math.max(1.8, r * 0.16), 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      // Уровни 2..13, 15, 16: богатая цветовая и геометрическая прогрессия всего спектра
      const grad = ctx.createRadialGradient(cx - r * 0.2, cy - r * 0.2, r * 0.1, cx, cy, r * 1.04);
      grad.addColorStop(0, style.core);
      grad.addColorStop(0.52, style.mid);
      grad.addColorStop(1, '#0F172A');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, r * (t >= 12 ? 1.06 : 1.0), 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = style.accent;
      ctx.lineWidth = 2;
      if (t <= 4) {
        // Солнечные / Лаймовые лучи
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * Math.PI * 2 + this.globalTime * (3 + t);
          ctx.beginPath();
          ctx.moveTo(cx + Math.cos(a) * r * 0.9, cy + Math.sin(a) * r * 0.9);
          ctx.lineTo(cx + Math.cos(a) * r * 1.24, cy + Math.sin(a) * r * 1.24);
          ctx.stroke();
        }
      } else if (t <= 8) {
        // Кристаллический многоугольник (Изумруд -> Мята -> Крио -> Сапфир)
        const sides = t === 7 ? 3 : 6;
        ctx.beginPath();
        for (let i = 0; i < sides; i++) {
          const a = (i / sides) * Math.PI * 2 + this.globalTime * 4.5;
          const rx = cx + Math.cos(a) * r * 1.22;
          const ry = cy + Math.sin(a) * r * 1.22;
          if (i === 0) ctx.moveTo(rx, ry);
          else ctx.lineTo(rx, ry);
        }
        ctx.closePath();
        ctx.stroke();
      } else if (t <= 13) {
        // Электро-орбиты (Молния -> Индиго -> УФ -> Маджента -> Розовая Плазма)
        ctx.beginPath();
        ctx.ellipse(cx, cy, r * 1.32, r * 0.5, this.globalTime * 5, 0, Math.PI * 2);
        ctx.stroke();
        if (t >= 11) {
          ctx.strokeStyle = style.lightningSecondary;
          ctx.beginPath();
          ctx.ellipse(cx, cy, r * 1.32, r * 0.5, -this.globalTime * 5, 0, Math.PI * 2);
          ctx.stroke();
        }
      } else {
        // Ур. 15 (Рубин) и Ур. 16 (Платина) — пробивные двойные кольца
        ctx.beginPath();
        ctx.arc(cx, cy, r * 1.28, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = style.spark;
        ctx.beginPath();
        ctx.ellipse(cx, cy, r * 1.36, r * 0.44, this.globalTime * 6, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    ctx.restore();
  }

  /**
   * 2. ГЛАВНАЯ ГЕРОИНЯ — Стильная Бомбергёрл в кибер-броне (с визуализацией Тарана и 10-сек фазы «Сквозь стены»)
   */
  private renderBombergirl(ctx: CanvasRenderingContext2D, ts: number): void {
    const px = this.player.x * ts;
    const py = this.player.y * ts;
    const isPhasing = this.player.phaseWallTimer > 0;

    ctx.save();

    // Полупрозрачная голограмма в режиме «Сквозь стены» + мерцание при неуязвимости
    if (isPhasing) {
      ctx.globalAlpha = 0.72 + 0.14 * Math.sin(this.globalTime * 12);
    } else if (this.player.invincibleTimer > 0 && Math.floor(this.globalTime * 16) % 2 === 0) {
      ctx.globalAlpha = 0.6;
    }

    const stepBob = Math.abs(Math.sin(this.player.walkCycle)) * ts * 0.08;
    const footSwing = Math.sin(this.player.walkCycle) * ts * 0.12;

    // Тень под героиней
    ctx.fillStyle = isPhasing ? 'rgba(103, 232, 249, 0.32)' : 'rgba(0, 0, 0, 0.45)';
    ctx.beginPath();
    ctx.ellipse(px, py + ts * 0.34, ts * 0.28, ts * 0.12, 0, 0, Math.PI * 2);
    ctx.fill();

    // Развевающийся неоновый энергетический хвостик (позади шлема)
    const tailAngle = Math.atan2(-this.player.facingY || -1, -this.player.facingX) + Math.sin(this.globalTime * 9) * 0.35;
    const tailX = px + Math.cos(tailAngle) * ts * 0.38;
    const tailY = py - ts * 0.24 - stepBob + Math.sin(tailAngle) * ts * 0.22;

    ctx.strokeStyle = isPhasing ? '#67E8F9' : '#FF2A85';
    ctx.lineWidth = Math.max(3, ts * 0.11);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(px, py - ts * 0.26 - stepBob);
    ctx.quadraticCurveTo(
      (px + tailX) * 0.5,
      py - ts * 0.42 - stepBob,
      tailX,
      tailY
    );
    ctx.stroke();

    // Кибер-ботинки (анимация шагов)
    ctx.fillStyle = '#00F5D4';
    ctx.beginPath();
    ctx.arc(px - ts * 0.13, py + ts * 0.24 + footSwing, ts * 0.09, 0, Math.PI * 2);
    ctx.arc(px + ts * 0.13, py + ts * 0.24 - footSwing, ts * 0.09, 0, Math.PI * 2);
    ctx.fill();

    // Корпус кибер-брони
    ctx.fillStyle = isPhasing ? '#CFFAFE' : '#F8FAFC';
    ctx.strokeStyle = isPhasing ? '#06B6D4' : '#0F172A';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(px - ts * 0.2, py - ts * 0.08 - stepBob, ts * 0.4, ts * 0.3, ts * 0.1);
    ctx.fill();
    ctx.stroke();

    // Кибер-отбойники Тарана на плечах (когда собран бонус Тарана блоков)
    if (this.player.hasRam) {
      ctx.fillStyle = '#FB923C';
      ctx.strokeStyle = '#FEF08A';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.roundRect(px - ts * 0.27, py - ts * 0.04 - stepBob, ts * 0.1, ts * 0.18, 3);
      ctx.roundRect(px + ts * 0.17, py - ts * 0.04 - stepBob, ts * 0.1, ts * 0.18, 3);
      ctx.fill();
      ctx.stroke();
    }

    // Акцентный нагрудный реактор
    ctx.fillStyle = isPhasing ? '#22D3EE' : '#FF2A85';
    ctx.beginPath();
    ctx.arc(px, py + ts * 0.06 - stepBob, ts * 0.07, 0, Math.PI * 2);
    ctx.fill();

    // Шлем Бомбергёрл с ушками-антеннами
    const headY = py - ts * 0.22 - stepBob;
    const headR = ts * 0.24;
    ctx.fillStyle = isPhasing ? '#ECFEFF' : '#FFFFFF';
    ctx.beginPath();
    ctx.arc(px, headY, headR, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Кибер-антенны на шлеме
    ctx.fillStyle = isPhasing ? '#22D3EE' : '#FF2A85';
    ctx.beginPath();
    ctx.arc(px - headR * 0.85, headY - headR * 0.55, ts * 0.065, 0, Math.PI * 2);
    ctx.arc(px + headR * 0.85, headY - headR * 0.55, ts * 0.065, 0, Math.PI * 2);
    ctx.fill();

    // Светящийся неоновый визор (повёрнут в сторону движения)
    const visorOffsetX = this.player.facingX * ts * 0.07;
    const visorOffsetY = this.player.facingY * ts * 0.04;
    ctx.fillStyle = '#0F172A';
    ctx.beginPath();
    ctx.roundRect(
      px - ts * 0.16 + visorOffsetX,
      headY - ts * 0.08 + visorOffsetY,
      ts * 0.32,
      ts * 0.15,
      ts * 0.06
    );
    ctx.fill();

    // Сияющие глаза на визоре
    ctx.fillStyle = '#00F5D4';
    ctx.fillRect(px - ts * 0.09 + visorOffsetX, headY - ts * 0.04 + visorOffsetY, ts * 0.06, ts * 0.07);
    ctx.fillRect(px + ts * 0.03 + visorOffsetX, headY - ts * 0.04 + visorOffsetY, ts * 0.06, ts * 0.07);

    // Купол Энергощита (если активен бонус Щита или Возрождение)
    if (this.player.hasShield) {
      ctx.strokeStyle = '#00F5D4';
      ctx.lineWidth = Math.max(2, ts * 0.055);
      ctx.fillStyle = 'rgba(0, 245, 212, 0.14)';
      ctx.beginPath();
      ctx.arc(px, py - ts * 0.05, ts * 0.46, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Кольцевой индикатор обратного отсчёта 10 секунд фазы «Сквозь стены»
    if (isPhasing) {
      const ratio = Math.max(0, Math.min(1, this.player.phaseWallTimer / 10.0));
      ctx.globalAlpha = 0.95;
      ctx.strokeStyle = '#67E8F9';
      ctx.lineWidth = Math.max(2.5, ts * 0.07);
      ctx.beginPath();
      ctx.arc(px, py - ts * 0.05, ts * 0.56, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * ratio);
      ctx.stroke();
    }

    ctx.restore();
  }

  /**
   * Рендеринг обычных врагов, 5 чудовищных БОССОВ (каждые 2 уровня) и бегающих уродцев
   */
  private renderEnemy(ctx: CanvasRenderingContext2D, enemy: EnemyEntity, ts: number): void {
    if (enemy.isBoss) {
      this.renderBoss(ctx, enemy, ts);
      return;
    }
    if (enemy.type === 'MINION') {
      this.renderGrotesqueMinion(ctx, enemy, ts);
      return;
    }

    const ex = enemy.x * ts;
    const ey = enemy.y * ts;
    const bob = Math.sin(enemy.animPhase) * ts * 0.06;
    const isEnraged = this.overload.isEnraged;

    ctx.save();

    if (enemy.type === 'GHOST') {
      ctx.globalAlpha = 0.78;
    }

    // Тень
    ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
    ctx.beginPath();
    ctx.ellipse(ex, ey + ts * 0.32, ts * 0.26, ts * 0.11, 0, 0, Math.PI * 2);
    ctx.fill();

    // Цветовая дифференциация архетипов
    const bodyColors: Record<'PATROL' | 'SPRINTER' | 'GHOST' | 'DODGER', { main: string; rim: string }> = {
      PATROL: { main: '#F97316', rim: '#7C2D12' },
      SPRINTER: { main: '#E11D48', rim: '#881337' },
      GHOST: { main: '#A855F7', rim: '#4C1D95' },
      DODGER: { main: '#EAB308', rim: '#713F12' },
    };

    const col = bodyColors[enemy.type as 'PATROL' | 'SPRINTER' | 'GHOST' | 'DODGER'] || bodyColors.PATROL;
    const r = ts * 0.3;

    // Корпус врага
    ctx.fillStyle = enemy.hitFlash > 0 ? '#FFFFFF' : col.main;
    ctx.strokeStyle = isEnraged ? '#EF4444' : col.rim;
    ctx.lineWidth = isEnraged ? 2.5 : 2;

    if (enemy.type === 'SPRINTER') {
      ctx.beginPath();
      ctx.moveTo(ex, ey - r * 1.2 + bob);
      ctx.lineTo(ex + r * 1.1, ey + bob);
      ctx.lineTo(ex, ey + r * 0.95 + bob);
      ctx.lineTo(ex - r * 1.1, ey + bob);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (enemy.type === 'GHOST') {
      ctx.beginPath();
      ctx.arc(ex, ey - r * 0.2 + bob, r, Math.PI, 0);
      ctx.lineTo(ex + r, ey + r * 0.85 + bob);
      ctx.lineTo(ex + r * 0.35, ey + r * 0.55 + bob);
      ctx.lineTo(ex, ey + r * 0.85 + bob);
      ctx.lineTo(ex - r * 0.35, ey + r * 0.55 + bob);
      ctx.lineTo(ex - r, ey + r * 0.85 + bob);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(ex, ey - r * 0.1 + bob, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    const eyeColor = isEnraged ? '#FF003C' : '#FFFFFF';
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(ex - r * 0.55, ey - r * 0.35 + bob, r * 1.1, r * 0.42);

    ctx.fillStyle = eyeColor;
    ctx.beginPath();
    ctx.arc(ex - r * 0.26, ey - r * 0.14 + bob, r * 0.16, 0, Math.PI * 2);
    ctx.arc(ex + r * 0.26, ey - r * 0.14 + bob, r * 0.16, 0, Math.PI * 2);
    ctx.fill();

    if (enemy.stunTimer > 0) {
      ctx.strokeStyle = '#38BDF8';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(ex, ey + bob, r * 1.25, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.restore();
  }

  /**
   * 5 УСТРАШАЮЩИХ ЧУДОВИЩНЫХ БОССОВ (появляются каждые 2 уровня):
   * 1. Железный Циклоп — шипастый титан с огромным алым глазом и рогами
   * 2. Кислотный Кракен — шевелящиеся щупальца, 3 ядовитых глаза и клыки
   * 3. Огненный Демон — обсидиановые рога, огненная зубастая пасть и лавовые трещины
   * 4. Паук-Пожиратель — 8 суставчатых лап, 6 хищных глаз и жвалы
   * 5. Повелитель Бездны — парящая корона осколков, вихревая пасть и 4 ока ужаса
   */
  private renderBoss(ctx: CanvasRenderingContext2D, boss: EnemyEntity, ts: number): void {
    const bx = boss.x * ts;
    const by = boss.y * ts;
    const bob = Math.sin(boss.animPhase * 0.9) * ts * 0.06;
    const pulse = 1 + Math.sin(this.globalTime * 5) * 0.04;
    const r = ts * 0.44 * pulse;
    const variant = boss.bossVariant || 'IRON_CYCLOPS';
    const flash = boss.hitFlash > 0;
    const isChargingSummon = (boss.summonTimer ?? 30) <= 3.0;

    ctx.save();

    // Зловещая пульсирующая аура босса на полу (усиливается за 3 сек до призыва 3 уродцев!)
    const auraColor =
      variant === 'ACID_KRAKEN'
        ? 'rgba(132, 204, 22, 0.42)'
        : variant === 'INFERNO_DEMON'
        ? 'rgba(249, 115, 22, 0.48)'
        : variant === 'VENOM_ARACHNID'
        ? 'rgba(244, 63, 94, 0.48)'
        : variant === 'ABYSSAL_OVERLORD'
        ? 'rgba(168, 85, 247, 0.55)'
        : 'rgba(239, 68, 68, 0.42)';
    const auraR = r * (isChargingSummon ? 1.85 + 0.25 * Math.sin(this.globalTime * 18) : 1.5);
    const auraGrad = ctx.createRadialGradient(bx, by, r * 0.2, bx, by, auraR);
    auraGrad.addColorStop(0, auraColor);
    auraGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = auraGrad;
    ctx.beginPath();
    ctx.arc(bx, by, auraR, 0, Math.PI * 2);
    ctx.fill();

    // Кольцо предупреждения о призыве 3 уродцев!
    if (isChargingSummon) {
      ctx.strokeStyle = '#FEF08A';
      ctx.lineWidth = 2.4;
      ctx.setLineDash([5, 4]);
      ctx.beginPath();
      ctx.arc(bx, by, r * (1.42 + 0.14 * Math.sin(this.globalTime * 20)), 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Тяжёлая тень босса
    ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
    ctx.beginPath();
    ctx.ellipse(bx, by + ts * 0.38, r * 0.95, r * 0.36, 0, 0, Math.PI * 2);
    ctx.fill();

    if (variant === 'IRON_CYCLOPS') {
      // 1. ЖЕЛЕЗНЫЙ ЦИКЛОП
      // Тяжёлые изогнутые стальные рога
      ctx.fillStyle = '#CBD5E1';
      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(bx - r * 0.55, by - r * 0.55 + bob);
      ctx.quadraticCurveTo(bx - r * 1.25, by - r * 0.95 + bob, bx - r * 0.85, by - r * 1.35 + bob);
      ctx.quadraticCurveTo(bx - r * 0.65, by - r * 0.85 + bob, bx - r * 0.22, by - r * 0.78 + bob);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(bx + r * 0.55, by - r * 0.55 + bob);
      ctx.quadraticCurveTo(bx + r * 1.25, by - r * 0.95 + bob, bx + r * 0.85, by - r * 1.35 + bob);
      ctx.quadraticCurveTo(bx + r * 0.65, by - r * 0.85 + bob, bx + r * 0.22, by - r * 0.78 + bob);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Шипастый бронированный корпус
      ctx.fillStyle = flash ? '#FFFFFF' : '#334155';
      ctx.strokeStyle = '#EF4444';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
        const rad = i % 2 === 0 ? r * 1.05 : r * 0.92;
        const px = bx + Math.cos(a) * rad;
        const py = by - r * 0.05 + bob + Math.sin(a) * rad;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Огромный зловещий красный глаз циклопа
      ctx.fillStyle = '#09090B';
      ctx.beginPath();
      ctx.arc(bx, by - r * 0.22 + bob, r * 0.42, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FF1744';
      ctx.beginPath();
      ctx.arc(bx, by - r * 0.22 + bob, r * 0.3, 0, Math.PI * 2);
      ctx.fill();
      // Вертикальный хищный зрачок
      ctx.fillStyle = '#FEF08A';
      ctx.fillRect(bx - r * 0.05, by - r * 0.42 + bob, r * 0.1, r * 0.4);

      // Зубастая металлическая челюсть
      ctx.fillStyle = '#09090B';
      ctx.fillRect(bx - r * 0.48, by + r * 0.24 + bob, r * 0.96, r * 0.34);
      ctx.fillStyle = '#F8FAFC';
      for (let t = -2; t <= 2; t++) {
        ctx.beginPath();
        ctx.moveTo(bx + t * r * 0.19 - r * 0.07, by + r * 0.24 + bob);
        ctx.lineTo(bx + t * r * 0.19, by + r * 0.46 + bob);
        ctx.lineTo(bx + t * r * 0.19 + r * 0.07, by + r * 0.24 + bob);
        ctx.closePath();
        ctx.fill();
      }
    } else if (variant === 'ACID_KRAKEN') {
      // 2. КИСЛОТНЫЙ КРАКЕН — 6 извивающихся щупалец + 3 ядовитых глаза
      ctx.strokeStyle = flash ? '#FFFFFF' : '#4D7C0F';
      ctx.lineWidth = Math.max(3.5, ts * 0.1);
      ctx.lineCap = 'round';
      for (let i = 0; i < 6; i++) {
        const baseA = (i / 6) * Math.PI * 2 + Math.sin(this.globalTime * 4 + i) * 0.25;
        const midX = bx + Math.cos(baseA + 0.25) * r * 0.95;
        const midY = by + bob + Math.sin(baseA + 0.25) * r * 0.95;
        const endX = bx + Math.cos(baseA - 0.18) * r * 1.45;
        const endY = by + bob + Math.sin(baseA - 0.18) * r * 1.45;
        ctx.beginPath();
        ctx.moveTo(bx, by + bob);
        ctx.quadraticCurveTo(midX, midY, endX, endY);
        ctx.stroke();
      }

      // Бугристое био-тело
      ctx.fillStyle = flash ? '#FFFFFF' : '#365314';
      ctx.strokeStyle = '#A3E635';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(bx, by - r * 0.08 + bob, r * 0.96, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // 3 разноразмерных ядовитых глаза
      const eyes = [
        { ox: -0.34, oy: -0.25, er: 0.2 },
        { ox: 0.34, oy: -0.22, er: 0.17 },
        { ox: 0.02, oy: -0.52, er: 0.14 },
      ];
      for (const e of eyes) {
        ctx.fillStyle = '#BEF264';
        ctx.beginPath();
        ctx.arc(bx + e.ox * r, by + e.oy * r + bob, e.er * r, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#09090B';
        ctx.beginPath();
        ctx.arc(bx + e.ox * r, by + e.oy * r + bob, e.er * r * 0.45, 0, Math.PI * 2);
        ctx.fill();
      }

      // Кислотная пасть с клыками
      ctx.fillStyle = '#052E16';
      ctx.beginPath();
      ctx.ellipse(bx, by + r * 0.34 + bob, r * 0.48, r * 0.24, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#D9F99D';
      for (let t = -2; t <= 2; t++) {
        ctx.beginPath();
        ctx.moveTo(bx + t * r * 0.18 - r * 0.06, by + r * 0.18 + bob);
        ctx.lineTo(bx + t * r * 0.18, by + r * 0.42 + bob);
        ctx.lineTo(bx + t * r * 0.18 + r * 0.06, by + r * 0.18 + bob);
        ctx.closePath();
        ctx.fill();
      }
    } else if (variant === 'INFERNO_DEMON') {
      // 3. ОГНЕННЫЙ ДЕМОН — огромные закрученные рога, лавовая шкура и огненная пасть
      ctx.fillStyle = '#18181B';
      ctx.strokeStyle = '#F97316';
      ctx.lineWidth = 2;
      // Левый и правый демонические рога
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(bx + side * r * 0.4, by - r * 0.65 + bob);
        ctx.quadraticCurveTo(bx + side * r * 1.45, by - r * 1.2 + bob, bx + side * r * 1.05, by - r * 1.5 + bob);
        ctx.quadraticCurveTo(bx + side * r * 0.78, by - r * 0.95 + bob, bx + side * r * 0.15, by - r * 0.8 + bob);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }

      const bodyGrad = ctx.createRadialGradient(bx, by + bob, r * 0.1, bx, by + bob, r * 1.05);
      bodyGrad.addColorStop(0, flash ? '#FFFFFF' : '#F97316');
      bodyGrad.addColorStop(0.55, flash ? '#FFFFFF' : '#991B1B');
      bodyGrad.addColorStop(1, '#270909');
      ctx.fillStyle = bodyGrad;
      ctx.strokeStyle = '#FDE047';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(bx, by - r * 0.04 + bob, r * 1.0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Горящие злобные глаза-щели
      ctx.fillStyle = '#FEF08A';
      ctx.beginPath();
      ctx.moveTo(bx - r * 0.56, by - r * 0.36 + bob);
      ctx.lineTo(bx - r * 0.12, by - r * 0.16 + bob);
      ctx.lineTo(bx - r * 0.48, by - r * 0.08 + bob);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(bx + r * 0.56, by - r * 0.36 + bob);
      ctx.lineTo(bx + r * 0.12, by - r * 0.16 + bob);
      ctx.lineTo(bx + r * 0.48, by - r * 0.08 + bob);
      ctx.closePath();
      ctx.fill();

      // Пылающая зубастая пасть
      ctx.fillStyle = '#FEF08A';
      ctx.beginPath();
      ctx.arc(bx, by + r * 0.32 + bob, r * 0.45, 0, Math.PI);
      ctx.fill();
      ctx.fillStyle = '#18181B';
      for (let t = -2; t <= 2; t++) {
        ctx.beginPath();
        ctx.moveTo(bx + t * r * 0.16 - r * 0.05, by + r * 0.32 + bob);
        ctx.lineTo(bx + t * r * 0.16, by + r * 0.52 + bob);
        ctx.lineTo(bx + t * r * 0.16 + r * 0.05, by + r * 0.32 + bob);
        ctx.closePath();
        ctx.fill();
      }
    } else if (variant === 'VENOM_ARACHNID') {
      // 4. ПАУК-ПОЖИРАТЕЛЬ — 8 суставчатых паучьих лап, 6 красных глаз и жвалы
      ctx.strokeStyle = flash ? '#FFFFFF' : '#F43F5E';
      ctx.lineWidth = Math.max(2.6, ts * 0.075);
      for (const side of [-1, 1]) {
        for (let leg = 0; leg < 4; leg++) {
          const swing = Math.sin(this.globalTime * 11 + leg * 1.4 + side) * 0.16;
          const ang = (leg - 1.5) * 0.38 + swing;
          const kneeX = bx + side * Math.cos(ang) * r * 1.1;
          const kneeY = by + bob + Math.sin(ang) * r * 0.9 - r * 0.25;
          const footX = bx + side * Math.cos(ang) * r * 1.5;
          const footY = by + bob + Math.sin(ang) * r * 1.2 + r * 0.25;
          ctx.beginPath();
          ctx.moveTo(bx + side * r * 0.4, by + bob);
          ctx.lineTo(kneeX, kneeY);
          ctx.lineTo(footX, footY);
          ctx.stroke();
        }
      }

      // Тёмно-рубиновый хитиновый панцирь
      ctx.fillStyle = flash ? '#FFFFFF' : '#1F0714';
      ctx.strokeStyle = '#FB7185';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.ellipse(bx, by - r * 0.05 + bob, r * 0.95, r * 0.85, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // 6 сверкающих паучьих глаз
      ctx.fillStyle = '#FF1744';
      const spiderEyes = [
        [-0.36, -0.22, 0.13],
        [-0.14, -0.32, 0.17],
        [0.14, -0.32, 0.17],
        [0.36, -0.22, 0.13],
        [-0.22, -0.06, 0.1],
        [0.22, -0.06, 0.1],
      ];
      for (const [exOff, eyOff, er] of spiderEyes) {
        ctx.beginPath();
        ctx.arc(bx + exOff * r, by + eyOff * r + bob, er * r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Острые ядовитые жвалы
      ctx.strokeStyle = '#BEF264';
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(bx - r * 0.32, by + r * 0.3 + bob);
      ctx.quadraticCurveTo(bx - r * 0.45, by + r * 0.72 + bob, bx - r * 0.12, by + r * 0.75 + bob);
      ctx.moveTo(bx + r * 0.32, by + r * 0.3 + bob);
      ctx.quadraticCurveTo(bx + r * 0.45, by + r * 0.72 + bob, bx + r * 0.12, by + r * 0.75 + bob);
      ctx.stroke();
    } else {
      // 5. ПОВЕЛИТЕЛЬ БЕЗДНЫ — парящие обсидиановые шипы, вихрь бездны и 4 ока ужаса
      ctx.strokeStyle = '#C084FC';
      ctx.lineWidth = 2.5;
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2 + this.globalTime * 2.2;
        const sx = bx + Math.cos(a) * r * 1.38;
        const sy = by + bob + Math.sin(a) * r * 1.38;
        ctx.fillStyle = '#090314';
        ctx.beginPath();
        ctx.moveTo(sx + Math.cos(a) * r * 0.25, sy + Math.sin(a) * r * 0.25);
        ctx.lineTo(sx + Math.cos(a + 2.2) * r * 0.2, sy + Math.sin(a + 2.2) * r * 0.2);
        ctx.lineTo(sx + Math.cos(a - 2.2) * r * 0.2, sy + Math.sin(a - 2.2) * r * 0.2);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }

      // Чёрно-фиолетовое тело бездны
      ctx.fillStyle = flash ? '#FFFFFF' : '#090314';
      ctx.strokeStyle = '#E879F9';
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.arc(bx, by - r * 0.06 + bob, r * 1.02, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // 4 светящихся ока бездны
      ctx.fillStyle = '#7DD3FC';
      const abyssEyes = [
        [-0.38, -0.25, 0.15],
        [0.38, -0.25, 0.15],
        [-0.2, -0.52, 0.12],
        [0.2, -0.52, 0.12],
      ];
      for (const [exOff, eyOff, er] of abyssEyes) {
        ctx.beginPath();
        ctx.arc(bx + exOff * r, by + eyOff * r + bob, er * r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Зияющий вихрь-пасть
      ctx.strokeStyle = '#F472B6';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(bx, by + r * 0.3 + bob, r * 0.36, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#D946EF';
      ctx.beginPath();
      ctx.arc(bx, by + r * 0.3 + bob, r * 0.18, 0, Math.PI * 2);
      ctx.fill();
    }

    // Электрический паралич босса
    if (boss.stunTimer > 0) {
      ctx.strokeStyle = '#38BDF8';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(bx, by + bob, r * 1.28, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Компактная полоска HP прямо над головой босса на арене
    const hpRatio = Math.max(0, (boss.hp ?? 1) / Math.max(1, boss.maxHp ?? 4));
    const barW = ts * 1.1;
    const barH = Math.max(4, ts * 0.11);
    const barX = bx - barW / 2;
    const barY = by - r * 1.48 + bob;
    ctx.fillStyle = 'rgba(2, 6, 23, 0.88)';
    ctx.fillRect(barX - 1, barY - 1, barW + 2, barH + 2);
    ctx.fillStyle = hpRatio > 0.45 ? '#F43F5E' : '#FACC15';
    ctx.fillRect(barX, barY, barW * hpRatio, barH);

    ctx.restore();
  }

  /**
   * Бегающие УРОДЦЫ (3 шт. каждые 30 сек от босса):
   * Асимметричные горбатые зубастые монстрики с разными по размеру выпученными глазами и суетливыми лапками!
   */
  private renderGrotesqueMinion(ctx: CanvasRenderingContext2D, minion: EnemyEntity, ts: number): void {
    const mx = minion.x * ts;
    const my = minion.y * ts;
    const hop = Math.abs(Math.sin(minion.animPhase)) * ts * 0.1;
    const wobble = Math.sin(minion.animPhase * 1.3) * 0.18;
    const r = ts * 0.25;
    const mainCol = minion.hitFlash > 0 ? '#FFFFFF' : minion.minionColor || '#84CC16';

    ctx.save();
    // Тень
    ctx.fillStyle = 'rgba(0, 0, 0, 0.38)';
    ctx.beginPath();
    ctx.ellipse(mx, my + ts * 0.26, r * 0.85, r * 0.35, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.translate(mx, my - hop);
    ctx.rotate(wobble);

    // Суетливые кривые ножки
    const legKick = Math.sin(minion.animPhase * 1.5) * r * 0.4;
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-r * 0.38, r * 0.55);
    ctx.lineTo(-r * 0.52, r * 1.05 + legKick);
    ctx.moveTo(r * 0.38, r * 0.55);
    ctx.lineTo(r * 0.52, r * 1.05 - legKick);
    ctx.stroke();

    // Кривые усики-рожки
    ctx.strokeStyle = mainCol;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-r * 0.4, -r * 0.6);
    ctx.lineTo(-r * 0.85, -r * 1.15);
    ctx.moveTo(r * 0.35, -r * 0.65);
    ctx.lineTo(r * 0.72, -r * 1.0);
    ctx.stroke();

    // Бугристое асимметричное тельце уродца
    ctx.fillStyle = mainCol;
    ctx.strokeStyle = '#09090B';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 1.05, r * 0.88, -0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Два РАЗНЫХ по размеру выпученных глаза (один огромный, один крошечный косой!)
    ctx.fillStyle = '#FEF08A';
    ctx.beginPath();
    ctx.arc(-r * 0.36, -r * 0.16, r * 0.38, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#09090B';
    ctx.beginPath();
    ctx.arc(-r * 0.32, -r * 0.18, r * 0.16, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(r * 0.42, -r * 0.24, r * 0.22, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#EF4444';
    ctx.beginPath();
    ctx.arc(r * 0.44, -r * 0.22, r * 0.1, 0, Math.PI * 2);
    ctx.fill();

    // Кривая зубастая ухмылка
    ctx.strokeStyle = '#09090B';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-r * 0.52, r * 0.34);
    ctx.quadraticCurveTo(0, r * 0.62, r * 0.55, r * 0.26);
    ctx.stroke();

    // Один торчащий клык
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.moveTo(r * 0.12, r * 0.38);
    ctx.lineTo(r * 0.24, r * 0.68);
    ctx.lineTo(r * 0.34, r * 0.34);
    ctx.closePath();
    ctx.fill();

    ctx.restore();

    if (minion.stunTimer > 0) {
      ctx.save();
      ctx.strokeStyle = '#38BDF8';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(mx, my - hop, r * 1.3, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }

  /**
   * Рендеринг клетки луча взрыва (20 уникальных цветов и геометрических анимаций, строго внутри коридора!)
   */
  private renderBlastCell(ctx: CanvasRenderingContext2D, b: BlastCell, ts: number): void {
    const ratio = Math.max(0, b.timer / b.maxTime);
    const cx = (b.gx + 0.5) * ts;
    const cy = (b.gy + 0.5) * ts;
    const half = ts * 0.44 * (0.76 + 0.24 * Math.sin(ratio * Math.PI));
    const style = TIER_STYLES[b.tier];
    const t = b.tier;

    ctx.save();
    if (b.isApocalypseBlast) {
      // ШТОРМОВОЙ АПОКАЛИПСИС: воздушная сияющая вуаль с журчащими переплетениями молний Зевса
      const pulse = 0.78 + 0.22 * Math.sin(this.globalTime * 22 + b.gx * 1.7 + b.gy * 1.3);
      const halfA = ts * 0.48 * (0.86 + 0.14 * Math.sin(ratio * Math.PI));
      ctx.globalCompositeOperation = 'lighter';

      const grad = ctx.createRadialGradient(cx, cy, halfA * 0.06, cx, cy, halfA * 1.15);
      grad.addColorStop(0, `rgba(224, 242, 254, ${0.52 * ratio * pulse})`);
      grad.addColorStop(0.42, `rgba(125, 211, 252, ${0.34 * ratio})`);
      grad.addColorStop(0.76, `rgba(168, 85, 247, ${0.38 * ratio})`);
      grad.addColorStop(1, 'rgba(88, 28, 135, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.roundRect(cx - halfA, cy - halfA, halfA * 2, halfA * 2, ts * 0.2);
      ctx.fill();

      // Тонкие танцующие нити тока внутри клетки (фиолетовая + светло-синяя)
      const phase = this.globalTime * 16 + b.gx * 2.1 + b.gy * 3.4;
      ctx.globalAlpha = Math.min(1, ratio * 1.15);
      for (let s = 0; s < 2; s++) {
        ctx.strokeStyle = s === 0 ? '#BAE6FD' : '#D8B4FE';
        ctx.lineWidth = Math.max(1.2, ts * 0.036);
        ctx.beginPath();
        const rInner = halfA * (0.48 + s * 0.18);
        for (let k = 0; k <= 8; k++) {
          const a = (k / 8) * Math.PI * 2 + phase * (s === 0 ? 1 : -1.2);
          const wobble = 1 + 0.18 * Math.sin(k * 3 + phase * 1.6);
          const px = cx + Math.cos(a) * rInner * wobble;
          const py = cy + Math.sin(a) * rInner * wobble;
          if (k === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.stroke();
      }
    } else if (b.isTsarBlast) {
      // ГИПЕР-ЛУЧ ЦАРЬ-БОМБЫ: ослепительный золотисто-алый пробойный поток от стены до стены!
      const tsarHalf = ts * 0.49 * (0.82 + 0.18 * Math.sin(ratio * Math.PI));
      const grad = ctx.createRadialGradient(cx, cy, tsarHalf * 0.1, cx, cy, tsarHalf * 1.15);
      grad.addColorStop(0, '#FFFFFF');
      grad.addColorStop(0.4, '#FDE047');
      grad.addColorStop(0.75, '#F97316');
      grad.addColorStop(1, 'rgba(220, 38, 38, 0.92)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.roundRect(cx - tsarHalf, cy - tsarHalf, tsarHalf * 2, tsarHalf * 2, ts * 0.14);
      ctx.fill();

      // Яркое белое гипер-ядро пробоя
      const inner = tsarHalf * 0.58;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
      ctx.beginPath();
      ctx.roundRect(cx - inner, cy - inner, inner * 2, inner * 2, ts * 0.08);
      ctx.fill();

      // Искровое обрамление
      ctx.strokeStyle = '#FEF08A';
      ctx.lineWidth = Math.max(2, ts * 0.06);
      ctx.strokeRect(cx - tsarHalf * 0.86, cy - tsarHalf * 0.86, tsarHalf * 1.72, tsarHalf * 1.72);
    } else if (t === 19) {
      // Ур. 19 (ПРЕДПОСЛЕДНИЙ) — ЧЁРНАЯ МОЛНИЯ: фиолетово-белая корона и абсолютно чёрная пустота внутри!
      ctx.fillStyle = 'rgba(192, 132, 252, 0.92)';
      ctx.beginPath();
      ctx.roundRect(cx - half, cy - half, half * 2, half * 2, ts * 0.18);
      ctx.fill();

      const darkHalf = half * 0.78;
      ctx.fillStyle = '#04010A';
      ctx.beginPath();
      ctx.roundRect(cx - darkHalf, cy - darkHalf, darkHalf * 2, darkHalf * 2, ts * 0.14);
      ctx.fill();

      ctx.strokeStyle = '#E9D5FF';
      ctx.lineWidth = Math.max(1.6, ts * 0.05);
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4 + this.globalTime * 10;
        const rad = i % 2 === 0 ? half * 0.68 : half * 0.24;
        const rx = cx + Math.cos(a) * rad;
        const ry = cy + Math.sin(a) * rad;
        if (i === 0) ctx.moveTo(rx, ry);
        else ctx.lineTo(rx, ry);
      }
      ctx.closePath();
      ctx.stroke();
    } else if (t === 20) {
      // Ур. 20 (ФИНАЛЬНЫЙ) — АСТРАЛЬНЫЙ ШТОРМ: искрящийся светло-синий и фиолетовый переплетённый взрыв!
      const grad = ctx.createLinearGradient(cx - half, cy - half, cx + half, cy + half);
      grad.addColorStop(0, 'rgba(125, 211, 252, 0.92)');
      grad.addColorStop(0.5, 'rgba(192, 132, 252, 0.92)');
      grad.addColorStop(1, 'rgba(56, 189, 248, 0.92)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.roundRect(cx - half, cy - half, half * 2, half * 2, ts * 0.18);
      ctx.fill();

      // Внутренняя переплетённая двойная 4-лучевая астральная звезда (светло-синяя + фиолетовая + белое сияние)
      ctx.strokeStyle = '#E0F2FE';
      ctx.lineWidth = Math.max(1.8, ts * 0.055);
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4 + this.globalTime * 9;
        const rad = i % 2 === 0 ? half * 0.85 : half * 0.3;
        const rx = cx + Math.cos(a) * rad;
        const ry = cy + Math.sin(a) * rad;
        if (i === 0) ctx.moveTo(rx, ry);
        else ctx.lineTo(rx, ry);
      }
      ctx.closePath();
      ctx.stroke();

      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4 - this.globalTime * 7;
        const rad = i % 2 === 0 ? half * 0.62 : half * 0.22;
        const rx = cx + Math.cos(a) * rad;
        const ry = cy + Math.sin(a) * rad;
        if (i === 0) ctx.moveTo(rx, ry);
        else ctx.lineTo(rx, ry);
      }
      ctx.closePath();
      ctx.fill();
    } else {
      // Внешняя оболочка цвета текущего уровня (1..18)
      if (style.isRainbow) {
        const hue = (this.globalTime * 260 + (b.gx + b.gy) * 35) % 360;
        ctx.fillStyle = `hsla(${hue}, 95%, 60%, 0.9)`;
      } else {
        ctx.fillStyle = style.outer;
      }
      ctx.beginPath();
      ctx.roundRect(cx - half, cy - half, half * 2, half * 2, ts * 0.16);
      ctx.fill();

      const coreHalf = half * 0.58;
      if (t === 2 || t === 3 || t === 18) {
        // Солнечные / Золотые вращающиеся лучи
        ctx.fillStyle = style.core;
        ctx.beginPath();
        for (let i = 0; i < 8; i++) {
          const a = (i * Math.PI) / 4 + this.globalTime * 8;
          const rad = i % 2 === 0 ? half * 0.85 : half * 0.34;
          if (i === 0) ctx.moveTo(cx + Math.cos(a) * rad, cy + Math.sin(a) * rad);
          else ctx.lineTo(cx + Math.cos(a) * rad, cy + Math.sin(a) * rad);
        }
        ctx.closePath();
        ctx.fill();
      } else if (t === 4 || t === 5 || t === 6) {
        // Лайм / Изумруд / Мята — кристальный ромб
        ctx.fillStyle = style.core;
        ctx.beginPath();
        ctx.moveTo(cx, cy - half * 0.82);
        ctx.lineTo(cx + half * 0.82, cy);
        ctx.lineTo(cx, cy + half * 0.82);
        ctx.lineTo(cx - half * 0.82, cy);
        ctx.closePath();
        ctx.fill();
      } else if (t === 7 || t === 8) {
        // Крио-Плазма / Сапфир — 6-лучевая ледяная звезда
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = Math.max(2, ts * 0.06);
        for (let i = 0; i < 3; i++) {
          const a = (i * Math.PI) / 3 + this.globalTime * 4.5;
          ctx.beginPath();
          ctx.moveTo(cx - Math.cos(a) * half * 0.85, cy - Math.sin(a) * half * 0.85);
          ctx.lineTo(cx + Math.cos(a) * half * 0.85, cy + Math.sin(a) * half * 0.85);
          ctx.stroke();
        }
        ctx.fillStyle = style.core;
        ctx.beginPath();
        ctx.arc(cx, cy, coreHalf * 0.72, 0, Math.PI * 2);
        ctx.fill();
      } else if (t === 14) {
        // КРАСНАЯ ЭЛЕКТРОБОМБА — алая плазма с крестом бело-красных разрядов
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.roundRect(cx - coreHalf * 0.85, cy - coreHalf * 0.85, coreHalf * 1.7, coreHalf * 1.7, ts * 0.1);
        ctx.fill();
        ctx.strokeStyle = '#FF1744';
        ctx.lineWidth = Math.max(2.2, ts * 0.07);
        ctx.beginPath();
        ctx.moveTo(cx - half * 0.8, cy - half * 0.8);
        ctx.lineTo(cx + half * 0.8, cy + half * 0.8);
        ctx.moveTo(cx + half * 0.8, cy - half * 0.8);
        ctx.lineTo(cx - half * 0.8, cy + half * 0.8);
        ctx.stroke();
      } else if (t >= 10 && t <= 17) {
        // Индиго..Радужная Призма — вращающийся полигон + энергетическое кольцо
        ctx.strokeStyle = style.core;
        ctx.lineWidth = Math.max(2, ts * 0.065);
        ctx.beginPath();
        ctx.arc(cx, cy, half * 0.76, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = style.core;
        ctx.beginPath();
        const pts = t >= 15 ? 6 : 4;
        for (let i = 0; i < pts; i++) {
          const a = (i / pts) * Math.PI * 2 + this.globalTime * (t >= 15 ? 9 : 6);
          const rx = cx + Math.cos(a) * coreHalf * 1.08;
          const ry = cy + Math.sin(a) * coreHalf * 1.08;
          if (i === 0) ctx.moveTo(rx, ry);
          else ctx.lineTo(rx, ry);
        }
        ctx.closePath();
        ctx.fill();
      } else {
        // Ур. 1 (Огненная Плазма) и Ур. 9 (Стихия Молнии)
        ctx.fillStyle = style.core;
        ctx.beginPath();
        ctx.roundRect(cx - coreHalf, cy - coreHalf, coreHalf * 2, coreHalf * 2, ts * 0.11);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  /**
   * Рендеринг ветвистых разрядов молний:
   * - Ур. 9–18: яркие цветные / красные молнии через 'lighter'
   * - Ур. 19 (ПРЕДПОСЛЕДНИЙ): ЧЁРНАЯ МОЛНИЯ через 'source-over'
   * - Ур. 20 (ФИНАЛЬНЫЙ): Искрящиеся СВЕТЛО-СИНИЕ (#7DD3FC) и ФИОЛЕТОВЫЕ (#C084FC) ПЕРЕПЛЕТАЮЩИЕСЯ МОЛНИИ со звёздными искрами!
   */
  private renderLightningArcs(ctx: CanvasRenderingContext2D, ts: number): void {
    if (this.lightningArcs.length === 0) return;
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    for (const arc of this.lightningArcs) {
      const alpha = Math.max(0, arc.timer / arc.maxTime);
      const scale = arc.widthScale ?? 1.0;
      const flicker = 0.78 + 0.22 * Math.sin(this.globalTime * 55 + arc.x1 * 10);

      if (arc.isZeusStream) {
        // ШТОРМОВОЙ АПОКАЛИПСИС: изящные журчащие молнии Зевса с фиолетовыми переплетениями!
        ctx.globalCompositeOperation = 'lighter';
        const dx = arc.x2 - arc.x1;
        const dy = arc.y2 - arc.y1;
        const dist = Math.max(0.01, Math.hypot(dx, dy));
        const perpX = -dy / dist;
        const perpY = dx / dist;
        const flow = (arc.strandPhase ?? 0) + this.globalTime * 28;
        const steps = 14;
        const zeusPts: Array<{ x: number; y: number }> = [];
        const violetPts: Array<{ x: number; y: number }> = [];
        const gossamerPts: Array<{ x: number; y: number }> = [];

        for (let i = 0; i <= steps; i++) {
          const u = i / steps;
          const env = Math.sin(u * Math.PI);
          const wave1 = Math.sin(u * Math.PI * 2.5 - flow) * 0.16 * env;
          const wave2 = Math.sin(u * Math.PI * 4.5 + flow * 1.3) * 0.045 * env;
          const ripple = Math.sin(i * 11.7 + this.globalTime * 40) * 0.024 * env;
          const bx = arc.x1 + dx * u;
          const by = arc.y1 + dy * u;

          const offZ = wave1 + ripple;
          const offV = -wave1 * 1.08 + wave2;
          const offG = Math.cos(u * Math.PI * 3.0 - flow * 1.15) * 0.13 * env;

          zeusPts.push({ x: (bx + perpX * offZ) * ts, y: (by + perpY * offZ) * ts });
          violetPts.push({ x: (bx + perpX * offV) * ts, y: (by + perpY * offV) * ts });
          gossamerPts.push({ x: (bx + perpX * offG) * ts, y: (by + perpY * offG) * ts });
        }

        // Мягкое королевское фиолетовое сияние
        ctx.globalAlpha = alpha * 0.48 * flicker;
        ctx.strokeStyle = '#9333EA';
        ctx.lineWidth = Math.max(6.0, ts * 0.17 * scale);
        ctx.beginPath();
        violetPts.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
        ctx.stroke();

        // Фиолетовая переплетённая нить (#C084FC -> #F5D0FE)
        ctx.globalAlpha = alpha * 0.92 * flicker;
        ctx.strokeStyle = '#C084FC';
        ctx.lineWidth = Math.max(2.6, ts * 0.072 * scale);
        ctx.stroke();

        // Тонкая сиренево-пурпурная журчащая нить (#E879F9)
        ctx.globalAlpha = alpha * 0.72 * flicker;
        ctx.strokeStyle = '#E879F9';
        ctx.lineWidth = Math.max(1.5, ts * 0.042 * scale);
        ctx.beginPath();
        gossamerPts.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
        ctx.stroke();

        // Изящная молния Зевса (небесно-голубое сияние + хрустально-белая сердцевина)
        ctx.globalAlpha = alpha * 0.55 * flicker;
        ctx.strokeStyle = '#38BDF8';
        ctx.lineWidth = Math.max(5.2, ts * 0.145 * scale);
        ctx.beginPath();
        zeusPts.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
        ctx.stroke();

        ctx.globalAlpha = alpha * flicker;
        ctx.strokeStyle = '#BAE6FD';
        ctx.lineWidth = Math.max(2.4, ts * 0.068 * scale);
        ctx.stroke();

        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = Math.max(1.2, ts * 0.034 * scale);
        ctx.stroke();

        // Искрящиеся звёздные блики в точках переплетения молний
        const glintIdx = Math.floor(((this.globalTime * 18 + (arc.strandPhase ?? 0)) % 1) * (steps - 2)) + 1;
        const gp = zeusPts[glintIdx];
        if (gp) {
          const sr = Math.max(2.8, ts * 0.1 * alpha);
          ctx.globalAlpha = alpha;
          ctx.strokeStyle = '#FFFFFF';
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(gp.x - sr, gp.y);
          ctx.lineTo(gp.x + sr, gp.y);
          ctx.moveTo(gp.x, gp.y - sr);
          ctx.lineTo(gp.x, gp.y + sr);
          ctx.stroke();
        }
      } else if (arc.isAstralBraided) {
        // Ур. 20 (ФИНАЛЬНЫЙ): Две живые переплетающиеся спиралью молнии — СВЕТЛО-СИНЯЯ и ФИОЛЕТОВАЯ + звёздные искры!
        ctx.globalCompositeOperation = 'lighter';
        const dx = arc.x2 - arc.x1;
        const dy = arc.y2 - arc.y1;
        const dist = Math.max(0.01, Math.hypot(dx, dy));
        const perpX = -dy / dist;
        const perpY = dx / dist;
        const phaseBase = (arc.strandPhase ?? 0) + this.globalTime * 22;
        const waves = Math.max(2.0, dist * 2.2);
        const amp = Math.min(0.26, 0.14 + dist * 0.03);
        const steps = Math.max(12, Math.min(26, Math.ceil(dist * 8)));

        const bluePts: Array<{ x: number; y: number }> = [];
        const violetPts: Array<{ x: number; y: number }> = [];

        for (let i = 0; i <= steps; i++) {
          const t = i / steps;
          const env = Math.sin(t * Math.PI);
          const angle = t * Math.PI * 2 * waves + phaseBase;
          const jitterA = i === 0 || i === steps ? 0 : Math.sin(i * 19.3 + this.globalTime * 45) * 0.045 * env;
          const jitterB = i === 0 || i === steps ? 0 : Math.cos(i * 23.7 + this.globalTime * 42) * 0.045 * env;
          const offsetBlue = Math.sin(angle) * amp * env + jitterA;
          const offsetViolet = -Math.sin(angle) * amp * env + jitterB;
          const bx = arc.x1 + dx * t;
          const by = arc.y1 + dy * t;
          bluePts.push({ x: (bx + perpX * offsetBlue) * ts, y: (by + perpY * offsetBlue) * ts });
          violetPts.push({ x: (bx + perpX * offsetViolet) * ts, y: (by + perpY * offsetViolet) * ts });
        }

        // Нить 1: Светло-синяя искрящаяся молния (#7DD3FC / #38BDF8)
        ctx.globalAlpha = alpha * 0.52 * flicker;
        ctx.strokeStyle = '#38BDF8';
        ctx.lineWidth = Math.max(6.5, ts * 0.19 * scale);
        ctx.beginPath();
        bluePts.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
        ctx.stroke();

        ctx.globalAlpha = alpha * flicker;
        ctx.strokeStyle = '#7DD3FC';
        ctx.lineWidth = Math.max(3.2, ts * 0.095 * scale);
        ctx.stroke();

        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = Math.max(1.4, ts * 0.04 * scale);
        ctx.stroke();

        // Нить 2: Фиолетовая переплетающаяся молния (#C084FC / #A855F7)
        ctx.globalAlpha = alpha * 0.52 * flicker;
        ctx.strokeStyle = '#A855F7';
        ctx.lineWidth = Math.max(6.5, ts * 0.19 * scale);
        ctx.beginPath();
        violetPts.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
        ctx.stroke();

        ctx.globalAlpha = alpha * flicker;
        ctx.strokeStyle = '#C084FC';
        ctx.lineWidth = Math.max(3.2, ts * 0.095 * scale);
        ctx.stroke();

        ctx.strokeStyle = '#FAF5FF';
        ctx.lineWidth = Math.max(1.3, ts * 0.038 * scale);
        ctx.stroke();

        // Искрящиеся 4-лучевые звёздочки в точках переплетения нитей!
        ctx.globalAlpha = alpha;
        for (let i = 2; i < steps; i += 3) {
          const sp = i % 2 === 0 ? bluePts[i] : violetPts[i];
          const sr = Math.max(3, ts * 0.11 * (0.7 + 0.5 * Math.sin(this.globalTime * 35 + i)));
          ctx.strokeStyle = '#FFFFFF';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(sp.x - sr, sp.y);
          ctx.lineTo(sp.x + sr, sp.y);
          ctx.moveTo(sp.x, sp.y - sr);
          ctx.lineTo(sp.x, sp.y + sr);
          ctx.stroke();
        }
      } else if (arc.isBlack) {
        // Ур. 19 (ПРЕДПОСЛЕДНИЙ): ЧЁРНАЯ МОЛНИЯ (source-over — чтобы чистый чёрный цвет чётко прорезал экран!)
        ctx.globalCompositeOperation = 'source-over';

        ctx.globalAlpha = alpha * 0.65 * flicker;
        ctx.strokeStyle = '#9333EA';
        ctx.lineWidth = Math.max(9, ts * 0.28 * scale);
        ctx.beginPath();
        arc.points.forEach((pt, idx) => {
          if (idx === 0) ctx.moveTo(pt.x * ts, pt.y * ts);
          else ctx.lineTo(pt.x * ts, pt.y * ts);
        });
        ctx.stroke();

        ctx.globalAlpha = alpha * 0.95 * flicker;
        ctx.strokeStyle = '#F3E8FF';
        ctx.lineWidth = Math.max(5.5, ts * 0.16 * scale);
        ctx.stroke();

        ctx.globalAlpha = alpha;
        ctx.strokeStyle = '#020106';
        ctx.lineWidth = Math.max(3.2, ts * 0.095 * scale);
        ctx.stroke();

        if (arc.branches && arc.branches.length > 0) {
          for (const branch of arc.branches) {
            ctx.globalAlpha = alpha * 0.9 * flicker;
            ctx.strokeStyle = '#C084FC';
            ctx.lineWidth = Math.max(3.6, ts * 0.1 * scale);
            ctx.beginPath();
            branch.forEach((pt, idx) => {
              if (idx === 0) ctx.moveTo(pt.x * ts, pt.y * ts);
              else ctx.lineTo(pt.x * ts, pt.y * ts);
            });
            ctx.stroke();

            ctx.globalAlpha = alpha;
            ctx.strokeStyle = '#020106';
            ctx.lineWidth = Math.max(1.9, ts * 0.055 * scale);
            ctx.stroke();
          }
        }
      } else {
        // Обычные, цветные и Красные высоковольтные молнии (Ур. 9–18 и вспомогательные ветви)
        ctx.globalCompositeOperation = 'lighter';

        ctx.globalAlpha = alpha * 0.45 * flicker;
        ctx.strokeStyle = arc.color;
        ctx.lineWidth = Math.max(7, ts * 0.22 * scale);
        ctx.beginPath();
        arc.points.forEach((pt, idx) => {
          if (idx === 0) ctx.moveTo(pt.x * ts, pt.y * ts);
          else ctx.lineTo(pt.x * ts, pt.y * ts);
        });
        ctx.stroke();

        ctx.globalAlpha = alpha * flicker;
        ctx.strokeStyle = arc.color;
        ctx.lineWidth = Math.max(3.5, ts * 0.1 * scale);
        ctx.stroke();

        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = Math.max(1.6, ts * 0.045 * scale);
        ctx.stroke();

        if (arc.branches && arc.branches.length > 0) {
          for (const branch of arc.branches) {
            ctx.globalAlpha = alpha * 0.85 * flicker;
            ctx.strokeStyle = arc.color;
            ctx.lineWidth = Math.max(2.2, ts * 0.065 * scale);
            ctx.beginPath();
            branch.forEach((pt, idx) => {
              if (idx === 0) ctx.moveTo(pt.x * ts, pt.y * ts);
              else ctx.lineTo(pt.x * ts, pt.y * ts);
            });
            ctx.stroke();

            ctx.strokeStyle = '#FFFFFF';
            ctx.lineWidth = Math.max(1, ts * 0.028 * scale);
            ctx.stroke();
          }
        }
      }
    }
    ctx.restore();
  }

  /**
   * Рендеринг самонаводящихся бомб «Орбитального залпа»
   */
  private renderOrbitalMissiles(ctx: CanvasRenderingContext2D, ts: number): void {
    if (this.orbitalMissiles.length === 0) return;
    ctx.save();
    for (const m of this.orbitalMissiles) {
      const tx = (m.targetGx + 0.5) * ts;
      const ty = (m.targetGy + 0.5) * ts;

      // Прицел на земле
      ctx.strokeStyle = '#F43F5E';
      ctx.lineWidth = 2;
      const targetR = ts * 0.42 * (1.2 - m.progress * 0.5);
      ctx.beginPath();
      ctx.arc(tx, ty, targetR, 0, Math.PI * 2);
      ctx.stroke();

      // Летящая с орбиты боеголовка
      const curX = (m.startX + (m.targetGx + 0.5 - m.startX) * m.progress) * ts;
      const curY = (m.startY + (m.targetGy + 0.5 - m.startY) * m.progress) * ts;

      ctx.fillStyle = '#38BDF8';
      ctx.beginPath();
      ctx.arc(curX, curY, ts * 0.22, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(curX, curY, ts * 0.1, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  /**
   * Рендеринг летящих самонаводящихся ракет Бомбы-Ракетницы
   */
  private renderRockets(ctx: CanvasRenderingContext2D, ts: number): void {
    if (this.rockets.length === 0) return;
    ctx.save();
    for (const r of this.rockets) {
      const rx = r.x * ts;
      const ry = r.y * ts;
      const ang = Math.atan2(r.vy, r.vx);
      const len = ts * 0.56;

      ctx.save();
      ctx.translate(rx, ry);
      ctx.rotate(ang);

      // Реактивный форсажный хвост ракеты
      ctx.globalCompositeOperation = 'lighter';
      const flameLen = len * (0.75 + 0.35 * Math.sin(this.globalTime * 65 + r.id));
      const fGrad = ctx.createLinearGradient(-len * 0.3, 0, -len * 0.3 - flameLen, 0);
      fGrad.addColorStop(0, '#FFFFFF');
      fGrad.addColorStop(0.35, '#FDE047');
      fGrad.addColorStop(0.75, '#F97316');
      fGrad.addColorStop(1, 'rgba(239, 68, 68, 0)');
      ctx.fillStyle = fGrad;
      ctx.beginPath();
      ctx.moveTo(-len * 0.28, -len * 0.16);
      ctx.lineTo(-len * 0.3 - flameLen, 0);
      ctx.lineTo(-len * 0.28, len * 0.16);
      ctx.closePath();
      ctx.fill();
      ctx.globalCompositeOperation = 'source-over';

      // Хвостовые стабилизаторы
      ctx.fillStyle = '#DC2626';
      ctx.beginPath();
      ctx.moveTo(-len * 0.32, -len * 0.3);
      ctx.lineTo(-len * 0.08, -len * 0.14);
      ctx.lineTo(-len * 0.32, -len * 0.1);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-len * 0.32, len * 0.3);
      ctx.lineTo(-len * 0.08, len * 0.14);
      ctx.lineTo(-len * 0.32, len * 0.1);
      ctx.closePath();
      ctx.fill();

      // Титановый корпус ракеты
      ctx.fillStyle = '#F8FAFC';
      ctx.beginPath();
      ctx.roundRect(-len * 0.3, -len * 0.15, len * 0.52, len * 0.3, len * 0.08);
      ctx.fill();

      // Алая боеголовка
      ctx.fillStyle = '#EF4444';
      ctx.beginPath();
      ctx.moveTo(len * 0.44, 0);
      ctx.lineTo(len * 0.16, -len * 0.16);
      ctx.lineTo(len * 0.16, len * 0.16);
      ctx.closePath();
      ctx.fill();

      ctx.restore();
    }
    ctx.restore();
  }

  /**
   * Рендеринг РЕАКТИВНОГО СЛЕДА Квантового Рывка:
   * - Сверхзвуковой форсажный шлейф с ромбами Маха (Mach shock diamonds)
   * - Ударный конус Маха на острие рывка
   * - Полупрозрачные неоновые фантомы скорости Бомбергёрл
   */
  private renderDashJetTrails(ctx: CanvasRenderingContext2D, ts: number): void {
    if (this.dashJetTrails.length === 0) return;
    ctx.save();

    for (const tr of this.dashJetTrails) {
      const ratio = Math.max(0, tr.life / tr.maxLife);
      const x1 = tr.x1 * ts;
      const y1 = tr.y1 * ts;
      const x2 = tr.x2 * ts;
      const y2 = tr.y2 * ts;
      const len = Math.max(8, Math.hypot(x2 - x1, y2 - y1));
      const ang = Math.atan2(y2 - y1, x2 - x1);

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      // 1. Голографические неоновые фантомы Бомбергёрл вдоль траектории
      tr.ghosts.forEach((g, idx) => {
        const gAlpha = ratio * (0.2 + idx * 0.14);
        const gx = g.x * ts;
        const gy = g.y * ts;
        ctx.globalAlpha = gAlpha;
        const gGrad = ctx.createRadialGradient(gx, gy, ts * 0.04, gx, gy, ts * 0.38);
        gGrad.addColorStop(0, '#FFFFFF');
        gGrad.addColorStop(0.45, '#00F5D4');
        gGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
        ctx.fillStyle = gGrad;
        ctx.beginPath();
        ctx.arc(gx, gy, ts * 0.38, 0, Math.PI * 2);
        ctx.fill();
      });

      // 2. Главный реактивный форсажный факел
      ctx.translate(x1, y1);
      ctx.rotate(ang);

      const flicker = 0.88 + 0.16 * Math.sin(this.globalTime * 75);
      const outerW = ts * 0.38 * ratio * flicker;
      const midW = ts * 0.22 * ratio * flicker;
      const coreW = ts * 0.1 * ratio * flicker;

      // Внешняя кобальтово-голубая ударная оболочка
      const outerGrad = ctx.createLinearGradient(0, 0, len, 0);
      outerGrad.addColorStop(0, 'rgba(99, 102, 241, 0)');
      outerGrad.addColorStop(0.25, `rgba(56, 189, 248, ${0.55 * ratio})`);
      outerGrad.addColorStop(0.85, `rgba(0, 245, 212, ${0.78 * ratio})`);
      outerGrad.addColorStop(1, `rgba(255, 255, 255, ${0.9 * ratio})`);
      ctx.globalAlpha = 1;
      ctx.fillStyle = outerGrad;
      ctx.beginPath();
      ctx.moveTo(0, -outerW * 0.18);
      ctx.lineTo(len, -outerW);
      ctx.lineTo(len + ts * 0.22, 0);
      ctx.lineTo(len, outerW);
      ctx.lineTo(0, outerW * 0.18);
      ctx.closePath();
      ctx.fill();

      // Горячий золотисто-оранжевый внутренний выхлоп сопла
      const hotGrad = ctx.createLinearGradient(0, 0, len, 0);
      hotGrad.addColorStop(0, 'rgba(251, 146, 60, 0)');
      hotGrad.addColorStop(0.45, `rgba(251, 146, 60, ${0.7 * ratio})`);
      hotGrad.addColorStop(0.85, `rgba(254, 240, 138, ${0.9 * ratio})`);
      hotGrad.addColorStop(1, '#FFFFFF');
      ctx.fillStyle = hotGrad;
      ctx.beginPath();
      ctx.moveTo(len * 0.1, 0);
      ctx.lineTo(len * 0.96, -midW);
      ctx.lineTo(len + ts * 0.14, 0);
      ctx.lineTo(len * 0.96, midW);
      ctx.closePath();
      ctx.fill();

      // Раскалённый белый стержень тяги
      ctx.fillStyle = `rgba(255, 255, 255, ${0.95 * ratio})`;
      ctx.beginPath();
      ctx.moveTo(len * 0.22, 0);
      ctx.lineTo(len * 0.95, -coreW);
      ctx.lineTo(len + ts * 0.1, 0);
      ctx.lineTo(len * 0.95, coreW);
      ctx.closePath();
      ctx.fill();

      // 3. Ромбы Маха (Mach shock diamonds) внутри реактивной струи!
      const diamondCount = 4;
      for (let d = 1; d <= diamondCount; d++) {
        const dxPos = (len * d) / (diamondCount + 0.6);
        const dw = ts * (0.09 + 0.03 * (d / diamondCount)) * ratio;
        const dh = ts * (0.14 + 0.04 * (d / diamondCount)) * ratio;
        ctx.fillStyle = d % 2 === 0 ? `rgba(254, 240, 138, ${0.92 * ratio})` : `rgba(255, 255, 255, ${0.95 * ratio})`;
        ctx.beginPath();
        ctx.moveTo(dxPos + dw * 1.4, 0);
        ctx.lineTo(dxPos, -dh);
        ctx.lineTo(dxPos - dw * 1.4, 0);
        ctx.lineTo(dxPos, dh);
        ctx.closePath();
        ctx.fill();
      }

      // 4. Сверхзвуковой ударный шеврон (Mach cone) в точке завершения рывка
      ctx.strokeStyle = `rgba(186, 230, 253, ${0.92 * ratio})`;
      ctx.lineWidth = Math.max(2.2, ts * 0.075 * ratio);
      ctx.beginPath();
      ctx.moveTo(len - ts * 0.25, -ts * 0.48 * ratio);
      ctx.lineTo(len + ts * 0.22, 0);
      ctx.lineTo(len - ts * 0.25, ts * 0.48 * ratio);
      ctx.stroke();

      ctx.restore();
    }

    ctx.restore();
  }

  private renderShockwavesAndParticles(ctx: CanvasRenderingContext2D, ts: number): void {
    ctx.save();
    // Кольцевые ударные волны
    for (const sw of this.shockwaves) {
      ctx.globalAlpha = Math.max(0, sw.life / sw.maxLife);
      ctx.strokeStyle = sw.color;
      ctx.lineWidth = Math.max(2.5, ts * 0.09);
      ctx.beginPath();
      ctx.arc(sw.x * ts, sw.y * ts, sw.radius * ts, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Объёмные 2.5D-осколки разрушенных блоков (особенно эпичные на 10 уровне мощности!)
    for (const s of this.debrisShards) {
      const alpha = Math.min(1, (s.life / s.maxLife) * 1.4);
      const sx = s.x * ts;
      const groundY = s.y * ts;
      const sy = (s.y - s.z * 0.58) * ts;
      const rad = s.size * ts;

      // Тень осколка на полу
      ctx.globalAlpha = alpha * 0.35;
      ctx.fillStyle = '#000000';
      ctx.beginPath();
      ctx.ellipse(sx, groundY, rad * 0.85, rad * 0.35, 0, 0, Math.PI * 2);
      ctx.fill();

      // Вращающийся 2.5D-многоугольник осколка со светящейся гранью
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(sx, sy);
      ctx.rotate(s.rot);
      ctx.fillStyle = s.color;
      ctx.strokeStyle = s.trimColor;
      ctx.lineWidth = s.isVoidShard ? 2 : 1.5;

      ctx.beginPath();
      if (s.shape === 'TRI') {
        ctx.moveTo(0, -rad);
        ctx.lineTo(rad * 0.95, rad * 0.72);
        ctx.lineTo(-rad * 0.85, rad * 0.52);
      } else if (s.shape === 'QUAD') {
        ctx.moveTo(-rad * 0.85, -rad * 0.65);
        ctx.lineTo(rad * 0.9, -rad * 0.45);
        ctx.lineTo(rad * 0.7, rad * 0.8);
        ctx.lineTo(-rad * 0.75, rad * 0.6);
      } else {
        ctx.moveTo(0, -rad);
        ctx.lineTo(rad * 0.9, -rad * 0.25);
        ctx.lineTo(rad * 0.55, rad * 0.85);
        ctx.lineTo(-rad * 0.65, rad * 0.7);
        ctx.lineTo(-rad * 0.92, -rad * 0.3);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Светящийся блик на сколе
      ctx.fillStyle = s.edgeGlow;
      ctx.globalAlpha = alpha * 0.75;
      ctx.beginPath();
      ctx.arc(-rad * 0.18, -rad * 0.18, rad * 0.22, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 2.5D Частицы с высотой z
    for (const p of this.particles) {
      ctx.globalAlpha = p.alpha;
      ctx.fillStyle = p.color;
      const px = p.x * ts;
      const py = (p.y - p.z * 0.5) * ts;
      ctx.beginPath();
      ctx.arc(px, py, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  /**
   * 2. ЗАЦЕП В ПЕРВЫЕ 5 СЕКУНД:
   * Над ближайшим разрушаемым блоком и врагом мягко пульсирует стрелка-подсказка «Поставь бомбу!»,
   * которая исчезает после первого взрыва.
   */
  private renderFirst5SecTutorial(ctx: CanvasRenderingContext2D, ts: number): void {
    const bounce = Math.sin(this.globalTime * 7) * ts * 0.14;
    const label = I18N[this.lang].tutorialPlaceBomb;

    ctx.save();
    // 1. Стрелка над ближайшим разрушаемым ящиком
    if (this.tutorialTargetCrate && this.grid[this.tutorialTargetCrate.gy]?.[this.tutorialTargetCrate.gx] === TileType.CRATE_SOFT) {
      const cx = (this.tutorialTargetCrate.gx + 0.5) * ts;
      const cy = this.tutorialTargetCrate.gy * ts - ts * 0.25 + bounce;
      this.drawTutorialPointer(ctx, cx, cy, label, '#00F5D4', ts);
    }

    // 2. Стрелка над ближайшим врагом
    if (this.enemies.length > 0) {
      let nearest = this.enemies[0];
      let minDist = Infinity;
      for (const e of this.enemies) {
        const d = Math.hypot(e.x - this.player.x, e.y - this.player.y);
        if (d < minDist) {
          minDist = d;
          nearest = e;
        }
      }
      const ex = nearest.x * ts;
      const ey = (nearest.y - 0.65) * ts + bounce;
      this.drawTutorialPointer(ctx, ex, ey, '⚡', '#F43F5E', ts);
    }
    ctx.restore();
  }

  private drawTutorialPointer(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    text: string,
    color: string,
    ts: number
  ): void {
    ctx.save();
    ctx.font = `bold ${Math.max(12, Math.floor(ts * 0.28))}px sans-serif`;
    const metrics = ctx.measureText(text);
    const padX = 10;
    const boxW = metrics.width + padX * 2;
    const boxH = Math.max(24, ts * 0.48);

    // Плашка подсказки
    ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(x - boxW / 2, y - boxH - 8, boxW, boxH, 6);
    ctx.fill();
    ctx.stroke();

    // Треугольная стрелка вниз
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x - 6, y - 8);
    ctx.lineTo(x + 6, y - 8);
    ctx.lineTo(x, y);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, x, y - boxH / 2 - 8);
    ctx.restore();
  }

  private renderFloatingTexts(ctx: CanvasRenderingContext2D, ts: number): void {
    if (this.floatingTexts.length === 0) return;
    ctx.save();
    ctx.font = `bold ${Math.max(13, Math.floor(ts * 0.3))}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    for (const ft of this.floatingTexts) {
      ctx.globalAlpha = Math.max(0, ft.life / ft.maxLife);
      const x = ft.x * ts;
      const y = ft.y * ts;
      ctx.strokeStyle = '#070A12';
      ctx.lineWidth = 3.5;
      ctx.strokeText(ft.text, x, y);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, x, y);
    }
    ctx.restore();
  }
}
