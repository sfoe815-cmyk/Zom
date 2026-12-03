import React, { useState, useEffect, useCallback } from 'react';
import { 
  GamePhase, 
  GameMode, 
  Language, 
  Weapon, 
  WeaponId, 
  BarricadeState, 
  Resources, 
  AmmoStock, 
  Survivor, 
  NightStats,
  SavedCombatState,
  SavedGameSnapshot,
  DeveloperGameConfig,
  BossPerkId,
  PlannedTacticalMine
} from './types/game';
import { INITIAL_WEAPONS, INITIAL_SURVIVORS, BOSS_PERKS } from './data/gameData';
import { TitleScreen } from './components/TitleScreen';
import { CombatCanvas } from './components/CombatCanvas';
import { DaytimeHub } from './components/DaytimeHub';
import { NightSummaryModal } from './components/NightSummaryModal';
import { GameOverModal } from './components/GameOverModal';
import { VictoryModal } from './components/VictoryModal';
import { InstallModal } from './components/InstallModal';
import { audio } from './utils/audio';
import { loadGameSnapshot, saveGameSnapshot } from './utils/saveSystem';
import { Globe, RotateCcw, Shield, ShoppingCart, Volume2, VolumeX, Download } from 'lucide-react';

export default function App() {
  const [phase, setPhase] = useState<GamePhase>('TITLE');
  const [gameMode, setGameMode] = useState<GameMode>('CAMPAIGN');
  const [language, setLanguage] = useState<Language>('ar');
  const [day, setDay] = useState<number>(1);
  const [score, setScore] = useState<number>(0);

  // Active survivor ultimate ability (20s cooldown - unlocked only when a survivor is recruited)
  const [equippedAbilityId, setEquippedAbilityId] = useState<string | null>(null);

  // Saved Game & Resume Combat Snapshot
  const [savedSnapshot, setSavedSnapshot] = useState<SavedGameSnapshot | null>(() => loadGameSnapshot());
  const [loadedCombatState, setLoadedCombatState] = useState<SavedCombatState | null>(null);
  const [combatSessionKey, setCombatSessionKey] = useState<number>(0);
  const [developerConfig, setDeveloperConfig] = useState<DeveloperGameConfig | null>(null);

  // Install / PWA Modal
  const [isInstallModalOpen, setIsInstallModalOpen] = useState<boolean>(false);
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  // Player Stats
  const [playerHealth, setPlayerHealth] = useState<number>(100);
  const [maxPlayerHealth, setMaxPlayerHealth] = useState<number>(100);

  // Barricade State
  const [barricade, setBarricade] = useState<BarricadeState>({
    hp: 300,
    maxHp: 300,
    hasBarbedWire: false,
    hasElectricGrid: false,
    reinforcedLevel: 1
  });

  // Weapons & Loadout
  const [allWeapons, setAllWeapons] = useState<Record<WeaponId, Weapon>>(INITIAL_WEAPONS);
  const [activeWeapon, setActiveWeapon] = useState<Weapon>(INITIAL_WEAPONS.nail_gun);
  const [secondaryWeapon, setSecondaryWeapon] = useState<Weapon | null>(INITIAL_WEAPONS.knife);

  // Scavenged Survival Resources
  const [resources, setResources] = useState<Resources>({
    food: 4,
    water: 4,
    medkit: 2,
    scrapMetal: 4,
    alcohol: 2,
    cloth: 3,
    chemicals: 2,
    battery: 1
  });

  // Ammo Reserves
  const [ammoStock, setAmmoStock] = useState<AmmoStock>({
    nails: 120,
    smg: 60,
    shell: 24,
    rifle: 80,
    magnum: 35,
    awm: 30,
    gas: 60
  });

  // Survivors
  const [survivors, setSurvivors] = useState<Survivor[]>(INITIAL_SURVIVORS);

  // Crafted Consumables
  const [molotovCount, setMolotovCount] = useState<number>(1);
  const [pipeBombCount, setPipeBombCount] = useState<number>(1);
  const [mineCount, setMineCount] = useState<number>(2);
  const [firstAidKitCount, setFirstAidKitCount] = useState<number>(1);

  // Night Statistics
  const [lastNightStats, setLastNightStats] = useState<NightStats | null>(null);

  // Daylight Hours Management: strictly 12 hours awarded ONLY upon winning a night defense, usable ONCE per night!
  const [availableDaylightHours, setAvailableDaylightHours] = useState<number>(0);
  const [hasUsedDayHours, setHasUsedDayHours] = useState<boolean>(true);
  const [hasBlindDogAlly, setHasBlindDogAlly] = useState<boolean>(false);

  // Boss Mastery & Token Upgrade System (Unlocks ONLY on killing 1st Boss; +1 Token per boss killed; 0 if spared)
  const [bossSystemUnlocked, setBossSystemUnlocked] = useState<boolean>(false);
  const [bossTokens, setBossTokens] = useState<number>(0);
  const [unlockedBossPerks, setUnlockedBossPerks] = useState<BossPerkId[]>([]);

  // Night 4 Note & Acid Neutralizer Sprayer Turret Progression
  const [night4NoteDiscovered, setNight4NoteDiscovered] = useState<boolean>(false);
  const [hasAcidNeutralizer, setHasAcidNeutralizer] = useState<boolean>(false);
  const [rageNoteDiscovered, setRageNoteDiscovered] = useState<boolean>(false);
  const [doctorFate, setDoctorFate] = useState<'killed' | 'spared' | null>(null);
  const [prisonersBookFound, setPrisonersBookFound] = useState<boolean>(false);
  const [plannedTacticalMines, setPlannedTacticalMines] = useState<PlannedTacticalMine[]>([]);

  // Sound State (synced with SoundManager persisted settings)
  const [isMuted, setIsMuted] = useState<boolean>(audio.isMuted);

  const resetRunState = () => {
    setDay(1);
    setScore(0);
    setPlayerHealth(100);
    setMaxPlayerHealth(100);
    setBarricade({
      hp: 300,
      maxHp: 300,
      hasBarbedWire: false,
      hasElectricGrid: false,
      reinforcedLevel: 1
    });
    setAllWeapons(INITIAL_WEAPONS);
    setActiveWeapon(INITIAL_WEAPONS.nail_gun);
    setSecondaryWeapon(INITIAL_WEAPONS.knife);
    setResources({
      food: 4,
      water: 4,
      medkit: 2,
      scrapMetal: 4,
      alcohol: 2,
      cloth: 3,
      chemicals: 2,
      battery: 1
    });
    setAmmoStock({
      nails: 120,
      smg: 60,
      shell: 24,
      rifle: 80,
      magnum: 35,
      awm: 30,
      gas: 60
    });
    setSurvivors(INITIAL_SURVIVORS.map(s => ({ ...s, isRecruited: false, isDead: false, health: s.maxHealth, equippedWeaponId: null })));
    setEquippedAbilityId(null);
    setMolotovCount(1);
    setPipeBombCount(1);
    setMineCount(2);
    setFirstAidKitCount(1);
    setLastNightStats(null);
    setAvailableDaylightHours(0);
    setHasUsedDayHours(true);
    setHasBlindDogAlly(false);
    setBossSystemUnlocked(false);
    setBossTokens(0);
    setUnlockedBossPerks([]);
    setNight4NoteDiscovered(false);
    setHasAcidNeutralizer(false);
    setRageNoteDiscovered(false);
    setDoctorFate(null);
    setPrisonersBookFound(false);
    setPlannedTacticalMines([]);
    setLoadedCombatState(null);
  };

  // Restart / Reset Game
  const handleRestart = () => {
    audio.stopCombatMusic();
    audio.stopBloodFlowLoop();
    audio.stopArmoredStruggleSound();
    audio.stopArmoredBloodPourSound();
    audio.stopArmoredSqueezeScreamSound();
    audio.stopFinalBossLaugh();
    audio.stopFinalBossTremor();
    resetRunState();
    setDeveloperConfig(null);
    setSavedSnapshot(loadGameSnapshot());
    setPhase('TITLE');
  };

  const handleStartGame = (mode: 'CAMPAIGN' | 'ENDLESS') => {
    resetRunState();
    setDeveloperConfig(null);
    setGameMode(mode);
    setCombatSessionKey(k => k + 1);
    setPhase('NIGHT_COMBAT'); // Start right into the night 1 action like The Last Stand!
  };

  const handleStartDeveloperGame = (config: DeveloperGameConfig) => {
    resetRunState();
    const targetDay = Math.max(1, Math.min(99, Math.floor(config.day || 1)));
    const pickedWeaponIds = Array.from(new Set(config.weaponIds)).slice(0, 2);
    const safeWeaponIds: WeaponId[] = pickedWeaponIds.length > 0 ? pickedWeaponIds : ['nail_gun'];

    const devWeapons: Record<WeaponId, Weapon> = {
      nail_gun: { ...INITIAL_WEAPONS.nail_gun, unlocked: safeWeaponIds.includes('nail_gun') },
      mp40: { ...INITIAL_WEAPONS.mp40, unlocked: safeWeaponIds.includes('mp40') },
      shotgun: { ...INITIAL_WEAPONS.shotgun, unlocked: safeWeaponIds.includes('shotgun') },
      pkc: { ...INITIAL_WEAPONS.pkc, unlocked: safeWeaponIds.includes('pkc') },
      awm: { ...INITIAL_WEAPONS.awm, unlocked: safeWeaponIds.includes('awm') },
      magnum: { ...INITIAL_WEAPONS.magnum, unlocked: safeWeaponIds.includes('magnum') },
      flamethrower: { ...INITIAL_WEAPONS.flamethrower, unlocked: safeWeaponIds.includes('flamethrower') },
      knife: { ...INITIAL_WEAPONS.knife, unlocked: safeWeaponIds.includes('knife') }
    };

    const primaryWeapon = devWeapons[safeWeaponIds[0]];
    const secondary = safeWeaponIds[1] ? devWeapons[safeWeaponIds[1]] : null;

    const allowedSurvivorIds = new Set(config.survivorIds);
    const devSurvivors = INITIAL_SURVIVORS.map(s => ({
      ...s,
      isRecruited: allowedSurvivorIds.has(s.id),
      isDead: false,
      health: s.maxHealth,
      equippedWeaponId: null
    }));
    const firstAllowedSurvivor = devSurvivors.find(s => s.isRecruited);

    const devBarricadeHp = targetDay >= 6 ? 450 : targetDay >= 3 ? 350 : 300;

    setDeveloperConfig({
      ...config,
      day: targetDay,
      weaponIds: safeWeaponIds
    });
    setGameMode('ENDLESS');
    setDay(targetDay);
    setAllWeapons(devWeapons);
    setActiveWeapon(primaryWeapon);
    setSecondaryWeapon(secondary);
    setSurvivors(devSurvivors);
    setEquippedAbilityId(firstAllowedSurvivor ? firstAllowedSurvivor.abilityId : null);
    setBarricade({
      hp: config.zeroBarricade ? 0 : devBarricadeHp,
      maxHp: devBarricadeHp,
      hasBarbedWire: false,
      hasElectricGrid: false,
      reinforcedLevel: targetDay >= 6 ? 2 : 1
    });
    setAmmoStock({
      nails: 300,
      smg: 360,
      shell: 120,
      rifle: 320,
      magnum: 70,
      awm: 60,
      gas: 240
    });
    setMolotovCount(2);
    setPipeBombCount(2);
    setMineCount(3);
    setFirstAidKitCount(2);
    setCombatSessionKey(k => k + 1);
    setPhase('NIGHT_COMBAT');
  };

  // Save Full Exact State (including live combat entities/coordinates/wave/health/ammo) to localStorage
  const handleSaveGame = useCallback((combatState: SavedCombatState | null): boolean => {
    const currentScore = combatState ? combatState.score : score;
    setScore(currentScore);
    const snapshot: SavedGameSnapshot = {
      version: 1,
      savedAt: Date.now(),
      phase,
      gameMode,
      day,
      score: currentScore,
      playerHealth,
      maxPlayerHealth,
      barricade,
      allWeapons,
      activeWeaponId: activeWeapon.id,
      secondaryWeaponId: secondaryWeapon ? secondaryWeapon.id : null,
      equippedAbilityId,
      resources,
      ammoStock,
      survivors,
      molotovCount,
      pipeBombCount,
      mineCount,
      firstAidKitCount,
      availableDaylightHours,
      hasUsedDayHours,
      lastNightStats,
      combatState,
      hasBlindDogAlly,
      bossSystemUnlocked,
      bossTokens,
      unlockedBossPerks,
      hasAcidNeutralizer,
      night4NoteDiscovered,
      rageNoteDiscovered,
      doctorFate,
      prisonersBookFound,
      plannedTacticalMines
    };
    const ok = saveGameSnapshot(snapshot);
    if (ok) {
      setSavedSnapshot(snapshot);
    }
    return ok;
  }, [
    phase,
    gameMode,
    day,
    score,
    playerHealth,
    maxPlayerHealth,
    barricade,
    allWeapons,
    activeWeapon.id,
    secondaryWeapon,
    equippedAbilityId,
    resources,
    ammoStock,
    survivors,
    molotovCount,
    pipeBombCount,
    mineCount,
    firstAidKitCount,
    availableDaylightHours,
    hasUsedDayHours,
    lastNightStats,
    hasBlindDogAlly,
    bossSystemUnlocked,
    bossTokens,
    unlockedBossPerks,
    hasAcidNeutralizer,
    night4NoteDiscovered,
    rageNoteDiscovered,
    doctorFate,
    prisonersBookFound,
    plannedTacticalMines
  ]);

  // Continue from exact saved snapshot
  const handleContinueGame = useCallback(() => {
    const snap = loadGameSnapshot();
    if (!snap) return;

    const restoredWeapons: Record<WeaponId, Weapon> = (Object.keys(INITIAL_WEAPONS) as WeaponId[]).reduce((acc, wId) => {
      const savedW = snap.allWeapons?.[wId];
      acc[wId] = {
        ...INITIAL_WEAPONS[wId],
        unlocked: savedW ? Boolean(savedW.unlocked) : INITIAL_WEAPONS[wId].unlocked
      };
      return acc;
    }, {} as Record<WeaponId, Weapon>);
    const restoredActive = restoredWeapons[snap.activeWeaponId] || restoredWeapons.nail_gun;
    const restoredSecondary = snap.secondaryWeaponId ? (restoredWeapons[snap.secondaryWeaponId] || null) : null;

    setGameMode(snap.gameMode || 'CAMPAIGN');
    setDay(snap.day);
    setScore(snap.score || 0);
    setPlayerHealth(snap.playerHealth);
    setMaxPlayerHealth(snap.maxPlayerHealth || 100);
    setBarricade(snap.barricade);
    setAllWeapons(restoredWeapons);
    setActiveWeapon(restoredActive);
    setSecondaryWeapon(restoredSecondary);
    setEquippedAbilityId(snap.equippedAbilityId ?? null);
    setResources(snap.resources);
    const rawAmmo = (snap.ammoStock || {}) as Partial<AmmoStock> & { energy?: number };
    setAmmoStock({
      nails: rawAmmo.nails ?? 120,
      smg: rawAmmo.smg ?? 60,
      shell: rawAmmo.shell ?? 24,
      rifle: rawAmmo.rifle ?? 80,
      magnum: rawAmmo.magnum ?? 35,
      awm: rawAmmo.awm ?? 30,
      gas: rawAmmo.gas ?? rawAmmo.energy ?? 60
    });
    const restoredPerks = Array.isArray(snap.unlockedBossPerks) ? snap.unlockedBossPerks : [];
    const canArmSurvivors = restoredPerks.includes('survivor_arsenal');
    setSurvivors((snap.survivors || INITIAL_SURVIVORS).map(s => {
      const ew = s.equippedWeaponId ?? null;
      const validEw =
        canArmSurvivors &&
        ew &&
        restoredWeapons[ew]?.unlocked &&
        restoredWeapons[ew].ammoType !== 'none' &&
        ew !== restoredActive.id &&
        ew !== restoredSecondary?.id
          ? ew
          : null;
      return { ...s, equippedWeaponId: validEw };
    }));
    setMolotovCount(snap.molotovCount);
    setPipeBombCount(snap.pipeBombCount);
    setMineCount(snap.mineCount);
    setFirstAidKitCount(snap.firstAidKitCount);
    setAvailableDaylightHours(snap.availableDaylightHours);
    setHasUsedDayHours(snap.hasUsedDayHours);
    setLastNightStats(snap.lastNightStats ?? null);
    setHasBlindDogAlly(Boolean(snap.hasBlindDogAlly));
    setBossSystemUnlocked(Boolean(snap.bossSystemUnlocked));
    setBossTokens(typeof snap.bossTokens === 'number' ? snap.bossTokens : 0);
    setUnlockedBossPerks(Array.isArray(snap.unlockedBossPerks) ? snap.unlockedBossPerks : []);
    setHasAcidNeutralizer(Boolean(snap.hasAcidNeutralizer));
    setNight4NoteDiscovered(Boolean(snap.night4NoteDiscovered));
    setRageNoteDiscovered(Boolean(snap.rageNoteDiscovered));
    setDoctorFate(snap.doctorFate === 'killed' || snap.doctorFate === 'spared' ? snap.doctorFate : null);
    setPrisonersBookFound(Boolean(snap.prisonersBookFound));
    setPlannedTacticalMines(Array.isArray(snap.plannedTacticalMines) ? snap.plannedTacticalMines : []);
    setLoadedCombatState(snap.combatState ?? null);
    setDeveloperConfig(null);
    setCombatSessionKey(k => k + 1);

    const targetPhase: GamePhase = snap.phase && snap.phase !== 'TITLE' ? snap.phase : 'NIGHT_COMBAT';
    setPhase(targetPhase);
  }, []);

  const handleReturnToMainMenu = useCallback(() => {
    audio.stopCombatMusic();
    audio.stopBloodFlowLoop();
    audio.stopArmoredStruggleSound();
    audio.stopArmoredBloodPourSound();
    audio.stopArmoredSqueezeScreamSound();
    audio.stopFinalBossLaugh();
    audio.stopFinalBossTremor();
    setDeveloperConfig(null);
    setSavedSnapshot(loadGameSnapshot());
    setPhase('TITLE');
  }, []);

  const handleNightComplete = useCallback((stats: NightStats) => {
    const killedBoss = Boolean(stats.bossKilled && !stats.bossSpared);
    const earnedToken = killedBoss ? 1 : 0;
    const justUnlocked = killedBoss && !bossSystemUnlocked;

    if (killedBoss) {
      setBossSystemUnlocked(true);
      setBossTokens(prev => prev + 1);
    }

    setLastNightStats({
      ...stats,
      bossTokenEarned: earnedToken,
      bossSystemJustUnlocked: justUnlocked
    });
    setScore(prev => prev + stats.zombiesKilled * 100 + stats.headshots * 50);
    setLoadedCombatState(null);
    setDeveloperConfig(null);
    // Player survived and won the night! Award exactly 12 daylight hours, usable ONCE:
    setAvailableDaylightHours(12);
    setHasUsedDayHours(false);

    // Apply survivor hunger/thirst degradation between days
    setSurvivors(prev => prev.map(s => {
      if (s.isRecruited && !s.isDead) {
        // Layla passive healing
        const laylaRecruited = prev.some(p => p.id === 'layla' && p.isRecruited && !p.isDead);
        const healBonus = laylaRecruited ? 15 : 0;
        return {
          ...s,
          hunger: Math.max(0, s.hunger - 20),
          thirst: Math.max(0, s.thirst - 25),
          health: Math.min(s.maxHealth, s.health + healBonus)
        };
      }
      return s;
    }));

    if (stats.day >= 4) {
      setNight4NoteDiscovered(true);
    }
    if (stats.doctorFate === 'killed' || stats.doctorFate === 'spared') {
      setDoctorFate(stats.doctorFate);
    }
    if (stats.prisonersBookFound) {
      setPrisonersBookFound(true);
    }
    if (gameMode === 'CAMPAIGN' && day >= 20) {
      setPhase('VICTORY');
    } else {
      setPhase('NIGHT_SUMMARY');
    }
  }, [gameMode, day, bossSystemUnlocked]);

  const handleUnlockBossPerk = useCallback((perkId: BossPerkId) => {
    if (!bossSystemUnlocked) return;
    if (unlockedBossPerks.includes(perkId)) return;
    const perkDef = BOSS_PERKS.find(p => p.id === perkId);
    const cost = perkDef?.tokenCost ?? 1;
    if (bossTokens < cost) return;

    audio.playCraftSound();
    setBossTokens(prev => prev - cost);
    setUnlockedBossPerks(prev => [...prev, perkId]);

    if (perkId === 'iron_vitality') {
      setMaxPlayerHealth(prev => prev + 35);
      setPlayerHealth(prev => prev + 35);
    } else if (perkId === 'fortress_blueprint') {
      setBarricade(prev => ({
        ...prev,
        maxHp: prev.maxHp + 100,
        hp: prev.hp + 100
      }));
    }
  }, [bossSystemUnlocked, bossTokens, unlockedBossPerks]);

  // Ensure no survivor ever holds a weapon currently used by the player (primary or secondary)
  useEffect(() => {
    const playerWeaponIds = new Set<WeaponId>([activeWeapon.id]);
    if (secondaryWeapon) {
      playerWeaponIds.add(secondaryWeapon.id);
    }
    setSurvivors(prev => {
      let changed = false;
      const next = prev.map(s => {
        if (s.equippedWeaponId && playerWeaponIds.has(s.equippedWeaponId)) {
          changed = true;
          return { ...s, equippedWeaponId: null };
        }
        return s;
      });
      return changed ? next : prev;
    });
  }, [activeWeapon.id, secondaryWeapon?.id]);

  const handleAssignSurvivorWeapon = useCallback((survivorId: string, weaponId: WeaponId | null) => {
    if (weaponId === null) {
      setSurvivors(prev => prev.map(s => s.id === survivorId ? { ...s, equippedWeaponId: null } : s));
      return;
    }
    if (!unlockedBossPerks.includes('survivor_arsenal')) return;
    const weaponDef = allWeapons[weaponId];
    if (!weaponDef || !weaponDef.unlocked || weaponDef.ammoType === 'none') return;
    if (weaponId === activeWeapon.id || weaponId === secondaryWeapon?.id) return;

    setSurvivors(prev => prev.map(s => {
      if (s.id === survivorId) {
        return { ...s, equippedWeaponId: weaponId };
      }
      if (s.equippedWeaponId === weaponId) {
        return { ...s, equippedWeaponId: null };
      }
      return s;
    }));
  }, [unlockedBossPerks, allWeapons, activeWeapon.id, secondaryWeapon?.id]);

  const handleGameOver = useCallback(() => {
    setPhase('GAME_OVER');
  }, []);

  const handleContinueToDayHub = () => {
    setDay(prev => prev + 1);
    setPhase('DAY_HUB');
  };

  const handleStartNextNight = () => {
    setLoadedCombatState(null);
    setDeveloperConfig(null);
    setCombatSessionKey(k => k + 1);
    setPhase('NIGHT_COMBAT');
  };

  // Strictly lock document scroll & bounce during NIGHT_COMBAT so tapping top/bottom inside game never shifts screen
  useEffect(() => {
    if (phase !== 'NIGHT_COMBAT') return;
    window.scrollTo(0, 0);
    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;
    const prevOverscroll = document.body.style.overscrollBehavior;
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
    document.body.style.overscrollBehavior = 'none';
    return () => {
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
      document.body.style.overscrollBehavior = prevOverscroll;
    };
  }, [phase]);

  const isCombat = phase === 'NIGHT_COMBAT';

  return (
    <div 
      className={
        isCombat
          ? 'h-[100dvh] max-h-[100dvh] overflow-hidden overscroll-none bg-slate-950 text-slate-100 flex flex-col font-sans'
          : 'min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans'
      }
      dir={language === 'ar' ? 'rtl' : 'ltr'}
    >
      {/* Top Bar Contract: Zone 1 (Wordmark) - Zone 2 (4-5 Nav Links) - Zone 3 (1 Primary Action) */}
      <header className={`flex items-center justify-between gap-4 sm:gap-8 px-4 sm:px-6 ${isCombat ? 'py-2' : 'py-3.5'} border-b border-slate-800 bg-slate-950/95 sticky top-0 z-40 backdrop-blur-md shrink-0`}>
        {/* Zone 1: Single text element wordmark */}
        <div 
          onClick={handleReturnToMainMenu}
          className="text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0 flex items-center gap-2 cursor-pointer"
        >
          <span className="text-amber-400">Aisle of the Dead</span>
          <span className="text-slate-600">/</span>
          <span className="text-xs text-slate-400 font-normal">
            {language === 'ar' ? 'سوبرماركت الموتى' : 'The Last Stand'}
          </span>
        </div>

        {/* Zone 2: Clean single-line text navigation links */}
        <nav className="hidden md:flex items-center gap-6 text-xs font-medium text-slate-400">
          <button 
            onClick={handleReturnToMainMenu} 
            className="hover:text-white transition-colors whitespace-nowrap shrink-0"
          >
            {language === 'ar' ? 'الرئيسية' : 'Home'}
          </button>
          <button 
            onClick={() => {
              if (phase !== 'TITLE' && phase !== 'NIGHT_COMBAT') {
                setPhase('DAY_HUB');
              }
            }} 
            disabled={phase === 'NIGHT_COMBAT'}
            className={`transition-colors whitespace-nowrap shrink-0 ${phase === 'NIGHT_COMBAT' ? 'text-slate-600 cursor-not-allowed opacity-50' : 'hover:text-white'}`}
            title={phase === 'NIGHT_COMBAT' ? (language === 'ar' ? 'المتجر متاح بالنهار فقط بعد الفوز بالليلة' : 'Store open in daytime only after night defense') : ''}
          >
            {language === 'ar' ? 'المتجر والورشة' : 'Store & Workshop'}
          </button>
          <button 
            onClick={() => {
              const nextMuted = !isMuted;
              setIsMuted(nextMuted);
              audio.setMuted(nextMuted);
              if (!nextMuted && phase === 'NIGHT_COMBAT') {
                audio.startCombatMusic();
              }
            }} 
            className="hover:text-white transition-colors whitespace-nowrap shrink-0 flex items-center gap-1"
          >
            {isMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
            <span>{isMuted ? (language === 'ar' ? 'تشغيل الصوت' : 'Unmute') : (language === 'ar' ? 'كتم الصوت' : 'Mute')}</span>
          </button>
          <button 
            onClick={handleRestart} 
            className="hover:text-red-400 transition-colors whitespace-nowrap shrink-0 flex items-center gap-1 text-slate-500"
          >
            <RotateCcw className="w-3 h-3" />
            <span>{language === 'ar' ? 'إعادة اللعبة' : 'Reset'}</span>
          </button>
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            onClick={() => setIsInstallModalOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-slate-950 bg-gradient-to-r from-amber-400 to-amber-500 rounded-lg hover:brightness-110 shadow-md shadow-amber-500/20 transition-all whitespace-nowrap shrink-0"
            title={language === 'ar' ? 'تحميل وتثبيت اللعبة على هاتفك أو حاسوبك' : 'Download and install game'}
          >
            <Download className="w-3.5 h-3.5" />
            <span>{language === 'ar' ? 'تحميل اللعبة 📲' : 'Install Game 📲'}</span>
          </button>

          <button
            onClick={() => setLanguage(language === 'ar' ? 'en' : 'ar')}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-200 bg-slate-900 border border-slate-700 rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
          >
            <Globe className="w-3.5 h-3.5 text-amber-400" />
            <span>{language === 'ar' ? 'English' : 'العربية'}</span>
          </button>
        </div>
      </header>

      {/* Main Game Surface */}
      <main className={
        isCombat
          ? 'flex-1 min-h-0 overflow-hidden w-full max-w-6xl mx-auto px-2 py-1.5 sm:px-4 sm:py-2 flex flex-col justify-center'
          : 'flex-1 w-full max-w-6xl mx-auto p-4 sm:p-6 flex flex-col justify-center'
      }>
        {phase === 'TITLE' && (
          <TitleScreen
            onStartGame={handleStartGame}
            onStartDeveloperGame={handleStartDeveloperGame}
            onContinueGame={handleContinueGame}
            hasSave={Boolean(savedSnapshot)}
            savedNightDay={savedSnapshot?.day}
            language={language}
            setLanguage={setLanguage}
          />
        )}

        {phase === 'NIGHT_COMBAT' && (
          <CombatCanvas
            key={`${day}-${combatSessionKey}`}
            day={day}
            initialScore={score}
            initialCombatSave={loadedCombatState}
            playerHealth={playerHealth}
            maxPlayerHealth={maxPlayerHealth}
            setPlayerHealth={setPlayerHealth}
            activeWeapon={activeWeapon}
            secondaryWeapon={secondaryWeapon}
            setActiveWeapon={setActiveWeapon}
            setSecondaryWeapon={setSecondaryWeapon}
            allWeapons={allWeapons}
            setAllWeapons={setAllWeapons}
            equippedAbilityId={equippedAbilityId}
            setEquippedAbilityId={setEquippedAbilityId}
            barricade={barricade}
            setBarricade={setBarricade}
            resources={resources}
            setResources={setResources}
            ammoStock={ammoStock}
            setAmmoStock={setAmmoStock}
            survivors={survivors}
            setSurvivors={setSurvivors}
            molotovCount={molotovCount}
            setMolotovCount={setMolotovCount}
            pipeBombCount={pipeBombCount}
            setPipeBombCount={setPipeBombCount}
            mineCount={mineCount}
            setMineCount={setMineCount}
            onNightComplete={handleNightComplete}
            onGameOver={handleGameOver}
            onSaveGame={handleSaveGame}
            onMainMenu={handleReturnToMainMenu}
            onAudioMuteSync={setIsMuted}
            hasBlindDogAlly={hasBlindDogAlly}
            onBlindDogSpared={() => setHasBlindDogAlly(true)}
            hasAcidNeutralizer={hasAcidNeutralizer}
            unlockedBossPerks={unlockedBossPerks}
            plannedTacticalMines={plannedTacticalMines}
            rageNoteDiscovered={rageNoteDiscovered}
            onRageNoteDiscovered={() => setRageNoteDiscovered(true)}
            developerConfig={developerConfig}
            language={language}
          />
        )}

        {phase === 'DAY_HUB' && (
          <DaytimeHub
            day={day}
            playerHealth={playerHealth}
            maxPlayerHealth={maxPlayerHealth}
            setPlayerHealth={setPlayerHealth}
            activeWeapon={activeWeapon}
            setActiveWeapon={setActiveWeapon}
            secondaryWeapon={secondaryWeapon}
            setSecondaryWeapon={setSecondaryWeapon}
            allWeapons={allWeapons}
            setAllWeapons={setAllWeapons}
            barricade={barricade}
            setBarricade={setBarricade}
            resources={resources}
            setResources={setResources}
            ammoStock={ammoStock}
            setAmmoStock={setAmmoStock}
            survivors={survivors}
            setSurvivors={setSurvivors}
            molotovCount={molotovCount}
            setMolotovCount={setMolotovCount}
            pipeBombCount={pipeBombCount}
            setPipeBombCount={setPipeBombCount}
            mineCount={mineCount}
            setMineCount={setMineCount}
            firstAidKitCount={firstAidKitCount}
            setFirstAidKitCount={setFirstAidKitCount}
            equippedAbilityId={equippedAbilityId}
            setEquippedAbilityId={setEquippedAbilityId}
            availableDaylightHours={availableDaylightHours}
            setAvailableDaylightHours={setAvailableDaylightHours}
            hasUsedDayHours={hasUsedDayHours}
            setHasUsedDayHours={setHasUsedDayHours}
            bossSystemUnlocked={bossSystemUnlocked}
            bossTokens={bossTokens}
            unlockedBossPerks={unlockedBossPerks}
            onUnlockBossPerk={handleUnlockBossPerk}
            onAssignSurvivorWeapon={handleAssignSurvivorWeapon}
            hasAcidNeutralizer={hasAcidNeutralizer}
            night4NoteDiscovered={night4NoteDiscovered}
            onAcidNeutralizerCrafted={() => setHasAcidNeutralizer(true)}
            plannedTacticalMines={plannedTacticalMines}
            setPlannedTacticalMines={setPlannedTacticalMines}
            onStartNight={handleStartNextNight}
            language={language}
          />
        )}

        {/* Modal: Night Summary */}
        {phase === 'NIGHT_SUMMARY' && lastNightStats && (
          <NightSummaryModal
            stats={lastNightStats}
            survivors={survivors}
            activeWeapon={activeWeapon}
            secondaryWeapon={secondaryWeapon}
            allWeapons={allWeapons}
            ammoStock={ammoStock}
            onContinue={handleContinueToDayHub}
            language={language}
          />
        )}

        {/* Modal: Game Over */}
        {phase === 'GAME_OVER' && (
          <GameOverModal
            day={day}
            onRestart={handleRestart}
            language={language}
          />
        )}

        {/* Modal: Campaign Victory */}
        {phase === 'VICTORY' && (
          <VictoryModal
            survivors={survivors}
            onRestart={handleRestart}
            language={language}
          />
        )}

        {/* Modal: Download & Install Guide */}
        <InstallModal
          isOpen={isInstallModalOpen}
          onClose={() => setIsInstallModalOpen(false)}
          deferredPrompt={deferredPrompt}
          language={language}
        />
      </main>

      {/* Subtle Footer (hidden during active combat so screen fits 100% fixed in 100dvh) */}
      {!isCombat && (
        <footer className="border-t border-slate-900 py-3 px-6 text-center text-xs text-slate-500 font-mono">
          <span>Aisle of the Dead: Supermarket Stand · 2D Flash-Inspired Barricade Defense & Crafting System</span>
        </footer>
      )}
    </div>
  );
}
