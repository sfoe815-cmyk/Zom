export type GamePhase = 
  | 'TITLE'
  | 'DAY_HUB'
  | 'NIGHT_COMBAT'
  | 'NIGHT_SUMMARY'
  | 'GAME_OVER'
  | 'VICTORY';

export type GameMode = 'CAMPAIGN' | 'ENDLESS';

export type Language = 'ar' | 'en';

export type WeaponId = 
  | 'knife'
  | 'nail_gun'
  | 'mp40'
  | 'shotgun'
  | 'pkc'
  | 'awm'
  | 'magnum'
  | 'flamethrower';

export interface Weapon {
  id: WeaponId;
  name: string;
  nameAr: string;
  category: 'melee' | 'pistol' | 'smg' | 'shotgun' | 'rifle';
  damage: number;
  fireRate: number; // milliseconds between shots
  clipSize: number;
  reloadTime: number; // seconds
  spread: number; // angle radians
  pellets: number; // 1 for single bullet, 2 for twin nails, 5-8 for shotgun
  range: number;
  unlocked: boolean;
  ammoType: 'nails' | 'smg' | 'shell' | 'rifle' | 'magnum' | 'awm' | 'gas' | 'none';
  isAutomatic?: boolean;
  description: string;
  descriptionAr: string;
}

export type ResourceId = 
  | 'food'
  | 'water'
  | 'medkit'
  | 'scrapMetal'
  | 'alcohol'
  | 'cloth'
  | 'chemicals'
  | 'battery';

export interface Resources {
  food: number;
  water: number;
  medkit: number;
  scrapMetal: number;
  alcohol: number;
  cloth: number;
  chemicals: number;
  battery: number;
}

export interface AmmoStock {
  nails: number;
  smg: number;
  shell: number;
  rifle: number;
  magnum: number;
  awm: number;
  gas: number;
}

export interface CraftingRecipe {
  id: string;
  name: string;
  nameAr: string;
  category: 'medical' | 'weapon' | 'barricade' | 'ammo';
  cost: Partial<Resources>;
  outputCount: number;
  description: string;
  descriptionAr: string;
  craftEffect: (state: any) => void;
}

export interface Survivor {
  id: string;
  name: string;
  nameAr: string;
  role: string;
  roleAr: string;
  bioAr: string;
  bioEn: string;
  health: number;
  maxHealth: number;
  hunger: number; // 0 (starving) to 100 (full)
  thirst: number; // 0 (dehydrated) to 100 (hydrated)
  isRecruited: boolean;
  isDead: boolean;
  weaponId: WeaponId;
  equippedWeaponId?: WeaponId | null;
  perkAr: string;
  perkEn: string;
  accuracy: number; // 0.6 - 0.95
  abilityId: 'baraq_snipe' | 'shahd_fire_arrow' | 'abu_fahad_shockwave' | 'ziad_reinforce';
  abilityNameAr: string;
  abilityDescAr: string;
}

export interface BarricadeState {
  hp: number;
  maxHp: number;
  hasBarbedWire: boolean;
  hasElectricGrid: boolean;
  reinforcedLevel: number;
}

export type BossPerkId =
  | 'piercing_rounds'
  | 'swift_cooldown'
  | 'fast_reload'
  | 'iron_vitality'
  | 'lethal_precision'
  | 'fortress_blueprint'
  | 'survivor_arsenal'
  | 'mine_mastery';

export interface BossPerkDefinition {
  id: BossPerkId;
  name: string;
  nameAr: string;
  shortTag: string;
  shortTagAr: string;
  description: string;
  descriptionAr: string;
  tokenCost: number;
  icon: string;
  category: 'combat' | 'survivor' | 'weapon' | 'defense';
}

export interface NightStats {
  day: number;
  zombiesKilled: number;
  headshots: number;
  shotsFired: number;
  shotsHit: number;
  barricadeDamageTaken: number;
  bossKilled?: boolean;
  bossSpared?: boolean;
  bossTokenEarned?: number;
  bossSystemJustUnlocked?: boolean;
  doctorFate?: 'killed' | 'spared';
  prisonersBookFound?: boolean;
}

export type ZombieType = 
  | 'shopper'
  | 'dog'
  | 'fat_zombie'
  | 'armored_swat'
  | 'boss_glutton'
  | 'boss_dog'
  | 'boss_woman'
  | 'boss_two_arms'
  | 'boss_armored'
  | 'brute'
  | 'spitter';

export interface ZombieEntity {
  id: number;
  type: ZombieType;
  x: number;
  y: number;
  baseY?: number;
  waveOffset?: number;
  waveSpeed?: number;
  waveAmplitude?: number;
  hp: number;
  maxHp: number;
  speed: number;
  damage: number;
  attackCooldown: number;
  lastAttackTime: number;
  isAttackingFort?: boolean;
  width: number;
  height: number;
  isDead: boolean;
  isBoss?: boolean;
  isDying?: boolean;
  headless?: boolean;
  variant?: number; // 0: Suit & Tie, 1: Tracksuit, 2: Red Hoodie
  dogVariant?: 0 | 1; // 0: Lean Undead Hound (Doberman), 1: Heavy Rotting Mastiff Beast
  isFrenzy?: boolean; // Frenzy event boosted zombie
  bellyPulse?: number;
  bossEatTimer?: number;
  deathAnimTimer: number;
  color: string;
  headRadius: number;
  stepsTaken?: number;
  hasSpit?: boolean;
  spitterTargetX?: number;
  spitterStationary?: boolean;
  spitterCooldownMs?: number;
  spitterLastSpitTime?: number;
  spitterStaggerIndex?: number;
  isBurning?: boolean;
  burnTimer?: number;
  // First Boss (Glutton) 3-second Tongue-Grab & Devour state
  bossEatCooldownMs?: number;
  gluttonEatRemaining?: number;
  tongueState?: 'idle' | 'windup' | 'shooting' | 'latched' | 'reeling' | 'devouring';
  tongueTimerMs?: number;
  tongueTargetId?: number | null;
  tongueTipX?: number;
  tongueTipY?: number;
  tongueStartX?: number;
  tongueStartY?: number;
  tongueTargetStartX?: number;
  tongueTargetStartY?: number;
  isGrabbedByBoss?: boolean;
  grabAngle?: number;
  grabScale?: number;
  // Night 6 Dog Boss ("زعيم الكلاب") 3-Head Abilities & Linked Devour state
  dogAcidCooldownMs?: number;
  dogAcidAnimTimerMs?: number;
  dogAcidSpitFired?: boolean;
  dogSummonCooldownMs?: number;
  dogGrowlAnimTimerMs?: number;
  dogSummonBatchId?: number;
  dogEatState?: 'idle' | 'pending' | 'emerging' | 'lunging' | 'biting' | 'chewing' | 'retracting';
  dogEatTimerMs?: number;
  dogEatTargetId?: number | null;
  dogEatTargetStartX?: number;
  dogEatTargetStartY?: number;
  dogEatRemaining?: number;
  dogRightEmerge?: number; // 0 = retracted inside body, 1 = emerged out
  dogRightLookAngle?: number;
  dogRightReachX?: number;
  dogRightReachY?: number;
  dogHealGlowTimerMs?: number;
  dogSittingWaiting?: boolean;
  dogSitTransitionMs?: number;
  dogSitPromptShown?: boolean;
  dogSitWhimperCooldownMs?: number;
  summonedByBossDog?: boolean;
  summonBatchId?: number;
  dogHeadHp?: { acid: number; mid: number; right: number };
  dogHeadMaxHp?: number;
  dogHeadExplodeMs?: { acid: number; mid: number; right: number };
  dogFinisherMode?: 'none' | 'bite_decapitate' | 'claw_slash';
  dogFinisherPhase?: 'crouch' | 'leap' | 'impact' | 'done';
  dogFinisherTimerMs?: number;
  dogFinisherStartX?: number;
  dogFinisherStartY?: number;
  dogFinisherJumpArcY?: number;
  neckBitePhase?: 'grab_bite' | 'collapse' | 'bite_loop';
  neckBiteTimerMs?: number;
  fatCinematicPhase?: 'weapon_jam' | 'grab_tear_arms' | 'collapse_armless' | 'approach_belly' | 'eat_arms_loop';
  fatCinematicTimerMs?: number;
  // Night 9 Crawler Woman Boss ("زعيمة المرأة") quadruped hide & zigzag leap state
  womanHostId?: number | null;
  womanJumpState?: 'none' | 'leaping' | 'falling';
  womanFallVelY?: number;
  womanLandRecoveryMs?: number;
  womanJumpTimerMs?: number;
  womanJumpDurationMs?: number;
  womanJumpStartX?: number;
  womanJumpStartY?: number;
  womanJumpTargetX?: number;
  womanJumpTargetY?: number;
  womanJumpArcY?: number;
  womanSoloLeapCooldownMs?: number;
  womanSoloNextDir?: 'north' | 'south';
  womanCrawlDist?: number;
  night9GroupIndex?: number;
  glueRemainingMs?: number;
  // Night 12 Muscular Boss ("زعيم المعضل") & natural thrown zombies
  twoArmsThrowCooldownMs?: number;
  twoArmsThrowState?: 'idle' | 'reach' | 'lift' | 'windup' | 'throw_follow';
  twoArmsThrowTimerMs?: number;
  twoArmsThrowTargetId?: number | null;
  twoArmsThrowTargetIds?: number[];
  twoArmsShieldSparkMs?: number;
  twoArmsShieldLost?: boolean;
  twoArmsThrowLost?: boolean;
  twoArmsScreamTimerMs?: number;
  twoArmsLost?: boolean;
  twoArmsLaughTimerMs?: number;
  isThrownByBoss?: boolean;
  thrownPhase?: 'grabbed' | 'airborne';
  throwStartX?: number;
  throwStartY?: number;
  throwTargetX?: number;
  throwTargetY?: number;
  throwArcY?: number;
  throwFlightTimerMs?: number;
  throwFlightDurMs?: number;
  throwAngle?: number;
  throwDamagesFortOnImpact?: boolean;
  // Night 15 Armored Boss ("المدرع") Riot Shield, Internal Struggle & 20-Zombie Escort state
  armoredStage?: 'human' | 'half_zombie' | 'full_zombie';
  armoredShieldHp?: number;
  armoredShieldMaxHp?: number;
  armoredShieldBroken?: boolean;
  armoredHeadHp?: number;
  armoredHeadMaxHp?: number;
  armoredPunchCooldownMs?: number;
  armoredPunchAnimMs?: number;
  armoredMidMapTriggered?: boolean;
  armoredRapidPunchesLeft?: number;
  armoredRapidPunchTimerMs?: number;
  armoredUnconsciousMs?: number;
  armoredShieldFlashMs?: number;
  armoredEscort?: boolean;
  armoredEscortOffsetX?: number;
  armoredEscortOffsetY?: number;
  armoredMarchTimeMs?: number;
  armoredStruggleAudioPlayed?: boolean;
}

export interface AcidProjectile {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  gravity?: number;
  radius: number;
  meltDamageLeft: number;
  isBossAcid?: boolean;
  isAimedAtFace?: boolean;
  totalMeltDamage?: number;
  isAttached?: boolean;
  meltTimer?: number;
}

export interface LandmineEntity {
  id: number;
  x: number;
  y: number;
  radius: number;
  damage: number;
  isArmed: boolean;
  type: 'mine' | 'trap';
  mineKind?: 'explosive' | 'glue';
  zoneWidth?: number;
  zoneHeight?: number;
  glueActiveTimerMs?: number;
  triggeredZombieIds?: number[];
}

export interface PlannedTacticalMine {
  id: string;
  kind: 'explosive' | 'glue';
  x: number;
  y: number;
}

export interface BulletEntity {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  damage: number;
  isHeadshotCapable: boolean;
  isPlayerBullet: boolean;
  weaponId?: WeaponId;
  isNail?: boolean;
  isPkc?: boolean;
  isAwm?: boolean;
  isMagnum?: boolean;
  isFlame?: boolean;
  maxPierceHits?: number;
  lethalHits?: number;
  ownerName?: string;
  life: number;
  startX?: number;
  startY?: number;
  maxRange?: number;
  hitZombieIds?: number[];
  isPiercingShot?: boolean;
}

export interface ParticleEntity {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
  life: number;
  maxLife: number;
  kind?: 'default' | 'casing' | 'spark' | 'smoke' | 'flash' | 'flame';
  gravity?: number;
  drag?: number;
  angle?: number;
  spin?: number;
  groundY?: number;
  bounces?: number;
  width?: number;
  height?: number;
  highlightColor?: string;
  startX?: number;
  startY?: number;
  maxRange?: number;
}

export interface ThrowableEntity {
  id: number;
  type: 'molotov' | 'pipe_bomb';
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  vx: number;
  vy: number;
  fuseTimer: number;
  exploded: boolean;
}

export interface FireZoneEntity {
  id: number;
  x: number;
  y: number;
  radius: number;
  duration: number; // ms remaining
  damagePerSec: number;
}

export interface FloatingText {
  id: number;
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
}

export interface BloodStainEntity {
  x: number;
  y: number;
  r: number;
  alpha: number;
  life: number;
  maxLife: number;
}

export interface SavedCombatState {
  playerLane: number;
  playerY: number;
  targetPlayerY: number;
  mouseX: number;
  mouseY: number;
  clip: number;
  weaponClips: Record<string, number>;
  isReloading: boolean;
  pkcReloadRemainingMs: number;
  pkcReloadTotalMs: number;
  normalReloadRemainingMs: number;
  normalReloadTotalMs: number;
  normalReloadWeaponId: WeaponId | null;
  abilityCooldownRemainingMs: number;
  zombies: ZombieEntity[];
  bullets: BulletEntity[];
  particles: ParticleEntity[];
  throwables: ThrowableEntity[];
  fireZones: FireZoneEntity[];
  landmines: LandmineEntity[];
  acidProjectiles: AcidProjectile[];
  floatingTexts: FloatingText[];
  bloodStains: BloodStainEntity[];
  totalZombiesToSpawn: number;
  zombiesSpawned: number;
  zombiesKilled: number;
  shotsFired: number;
  shotsHit: number;
  headshots: number;
  barricadeDamageTaken: number;
  wave: number;
  batchWaveStep: number;
  batchWaveIndex: number;
  lastFormationIndex: number;
  activeFormationName: string;
  formationBannerTimer: number;
  zombiesSpawnedInWave: number;
  zombiesPerWave: number;
  isWaitingNextWave: boolean;
  nextWaveWaitRemainingMs: number;
  nextZombieSpawnRemainingMs: number;
  trioSpawnedInCurrentWave: boolean;
  bossSpawned: boolean;
  bossDefeated: boolean;
  bossKilledInNight?: boolean;
  bossSparedInNight?: boolean;
  bossMinionRemainingMs: number;
  bloodFlashAlpha: number;
  frenzyWarningTimer: number;
  frenzyActiveTimer: number;
  frenzyThresholdIndex: number;
  frenzyThresholds: number[];
  score: number;
  acidSprayerCooldownMs?: number;
  night9Stage?: number;
  night9Group1AnchorX?: number;
  night9Group2AnchorX?: number;
}

export interface SavedGameSnapshot {
  version: number;
  savedAt: number;
  phase: GamePhase;
  gameMode: GameMode;
  day: number;
  score: number;
  playerHealth: number;
  maxPlayerHealth: number;
  barricade: BarricadeState;
  allWeapons: Record<WeaponId, Weapon>;
  activeWeaponId: WeaponId;
  secondaryWeaponId: WeaponId | null;
  equippedAbilityId: string | null;
  resources: Resources;
  ammoStock: AmmoStock;
  survivors: Survivor[];
  molotovCount: number;
  pipeBombCount: number;
  mineCount: number;
  firstAidKitCount: number;
  availableDaylightHours: number;
  hasUsedDayHours: boolean;
  lastNightStats: NightStats | null;
  combatState: SavedCombatState | null;
  hasBlindDogAlly?: boolean;
  bossSystemUnlocked?: boolean;
  bossTokens?: number;
  unlockedBossPerks?: BossPerkId[];
  hasAcidNeutralizer?: boolean;
  night4NoteDiscovered?: boolean;
  rageNoteDiscovered?: boolean;
  doctorFate?: 'killed' | 'spared' | null;
  prisonersBookFound?: boolean;
  plannedTacticalMines?: PlannedTacticalMine[];
}

export interface DeveloperGameConfig {
  day: number;
  weaponIds: WeaponId[];
  survivorIds: string[];
  spawnMode: 'normal' | 'single';
  singleZombieType?: ZombieType;
  zeroBarricade: boolean;
  previewCinematicNight?: number;
}


