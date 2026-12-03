import React, { useState, useEffect } from 'react';
import { 
  Weapon, 
  Survivor, 
  BarricadeState, 
  Resources, 
  AmmoStock, 
  CraftingRecipe,
  Language, 
  WeaponId,
  ResourceId,
  BossPerkId,
  PlannedTacticalMine
} from '../types/game';
import { CRAFTING_RECIPES, SUPERMARKET_AISLES, BOSS_PERKS } from '../data/gameData';
import { audio } from '../utils/audio';
import { AcidNeutralizerCutscene } from './AcidNeutralizerCutscene';
import { TacticalMinePlannerModal } from './TacticalMinePlannerModal';
import { 
  Wrench, 
  Search, 
  Users, 
  Hammer, 
  Shield, 
  Crosshair, 
  Radio, 
  Heart, 
  Utensils, 
  Droplet, 
  Plus, 
  Minus, 
  Clock, 
  Flame, 
  Sparkles,
  ShoppingBag,
  CheckCircle2,
  AlertCircle,
  PackageCheck,
  ChevronRight,
  ArrowRight,
  ArrowLeft,
  Zap,
  X,
  Trophy,
  Lock,
  MapPin
} from 'lucide-react';

interface DaytimeHubProps {
  day: number;
  playerHealth: number;
  maxPlayerHealth: number;
  setPlayerHealth: React.Dispatch<React.SetStateAction<number>>;
  activeWeapon: Weapon;
  setActiveWeapon: (w: Weapon) => void;
  secondaryWeapon: Weapon | null;
  setSecondaryWeapon: (w: Weapon | null) => void;
  allWeapons: Record<WeaponId, Weapon>;
  setAllWeapons: React.Dispatch<React.SetStateAction<Record<WeaponId, Weapon>>>;
  barricade: BarricadeState;
  setBarricade: React.Dispatch<React.SetStateAction<BarricadeState>>;
  resources: Resources;
  setResources: React.Dispatch<React.SetStateAction<Resources>>;
  ammoStock: AmmoStock;
  setAmmoStock: React.Dispatch<React.SetStateAction<AmmoStock>>;
  survivors: Survivor[];
  setSurvivors: React.Dispatch<React.SetStateAction<Survivor[]>>;
  molotovCount: number;
  setMolotovCount: React.Dispatch<React.SetStateAction<number>>;
  pipeBombCount: number;
  setPipeBombCount: React.Dispatch<React.SetStateAction<number>>;
  mineCount: number;
  setMineCount: React.Dispatch<React.SetStateAction<number>>;
  firstAidKitCount: number;
  setFirstAidKitCount: React.Dispatch<React.SetStateAction<number>>;
  equippedAbilityId: string | null;
  setEquippedAbilityId: (id: string | null) => void;
  availableDaylightHours?: number;
  setAvailableDaylightHours?: React.Dispatch<React.SetStateAction<number>>;
  hasUsedDayHours?: boolean;
  setHasUsedDayHours?: React.Dispatch<React.SetStateAction<boolean>>;
  bossSystemUnlocked?: boolean;
  bossTokens?: number;
  unlockedBossPerks?: BossPerkId[];
  onUnlockBossPerk?: (perkId: BossPerkId) => void;
  onAssignSurvivorWeapon?: (survivorId: string, weaponId: WeaponId | null) => void;
  hasAcidNeutralizer?: boolean;
  night4NoteDiscovered?: boolean;
  onAcidNeutralizerCrafted?: () => void;
  plannedTacticalMines?: PlannedTacticalMine[];
  setPlannedTacticalMines?: React.Dispatch<React.SetStateAction<PlannedTacticalMine[]>>;
  onStartNight: () => void;
  language: Language;
}

interface ExecutionReport {
  repairedHp: number;
  foundWeapon: Weapon | null;
  foundWeapons?: Weapon[];
  foundSurvivor: Survivor | null;
  foundResources: Partial<Resources>;
  foundAmmo: Partial<AmmoStock>;
}

export const DaytimeHub: React.FC<DaytimeHubProps> = ({
  day,
  playerHealth,
  maxPlayerHealth,
  setPlayerHealth,
  activeWeapon,
  setActiveWeapon,
  secondaryWeapon,
  setSecondaryWeapon,
  allWeapons,
  setAllWeapons,
  barricade,
  setBarricade,
  resources,
  setResources,
  ammoStock,
  setAmmoStock,
  survivors,
  setSurvivors,
  molotovCount,
  setMolotovCount,
  pipeBombCount,
  setPipeBombCount,
  mineCount,
  setMineCount,
  firstAidKitCount,
  setFirstAidKitCount,
  equippedAbilityId,
  setEquippedAbilityId,
  availableDaylightHours = 12,
  setAvailableDaylightHours,
  hasUsedDayHours = false,
  setHasUsedDayHours,
  bossSystemUnlocked = false,
  bossTokens = 0,
  unlockedBossPerks = [],
  onUnlockBossPerk,
  onAssignSurvivorWeapon,
  hasAcidNeutralizer = false,
  night4NoteDiscovered = false,
  onAcidNeutralizerCrafted,
  plannedTacticalMines = [],
  setPlannedTacticalMines,
  onStartNight,
  language
}) => {
  const [isMinePlannerOpen, setIsMinePlannerOpen] = useState(false);
  const hasMineMastery = unlockedBossPerks.includes('mine_mastery');
  // Navigation Tabs: 'HOURS' | 'ARMORY' | 'CRAFTING' | 'SURVIVORS' | 'BOSS_UPGRADES'
  const [activeTab, setActiveTab] = useState<'HOURS' | 'ARMORY' | 'CRAFTING' | 'SURVIVORS' | 'BOSS_UPGRADES'>('HOURS');

  // 12 daylight hours to distribute
  // 1. Repair Barricade
  // 2. Scavenge Supplies & Parts (Unified location: 1 hour = 3 parts/materials)
  // 3. Search Weapons Warehouse (Requires exactly 5 hours per weapon! 1st = Shotgun, 2nd = MP40)
  // 4. Search Survivors (Requires 10 hours in the same day)
  const [repairHours, setRepairHours] = useState<number>(0);
  const [scavengeHours, setScavengeHours] = useState<number>(0);
  const [weaponHours, setWeaponHours] = useState<number>(0);
  const [survivorHours, setSurvivorHours] = useState<number>(0);

  // Execution state & report
  const [hasExecutedToday, setHasExecutedToday] = useState<boolean>(false);
  const [showReportModal, setShowReportModal] = useState<boolean>(false);
  const [executionReport, setExecutionReport] = useState<ExecutionReport | null>(null);
  const [showSprayerCutscene, setShowSprayerCutscene] = useState<boolean>(false);

  // Reset hour allocations to 0 for each new daytime period so player deliberately chooses where to spend hours
  useEffect(() => {
    if (!hasUsedDayHours) {
      setRepairHours(0);
      setScavengeHours(0);
      setWeaponHours(0);
      setSurvivorHours(0);
      setHasExecutedToday(false);
    }
  }, [hasUsedDayHours, availableDaylightHours]);

  const maxPool = hasUsedDayHours ? 0 : availableDaylightHours;
  const totalAllocated = hasUsedDayHours ? 0 : (repairHours + scavengeHours + weaponHours + survivorHours);
  const remainingHours = Math.max(0, maxPool - totalAllocated);

  // Survivor Perk bonuses
  const hasZiad = survivors.some(s => s.id === 'ziad' && s.isRecruited && !s.isDead);

  // Quick Preset Allocations
  const applyPreset = (r: number, s: number, w: number, surv: number) => {
    if (hasUsedDayHours || availableDaylightHours <= 0) return;
    audio.playMechanicalClick();
    setRepairHours(r);
    setScavengeHours(s);
    setWeaponHours(w);
    setSurvivorHours(surv);
  };

  // Stepper handlers
  const adjustHours = (type: 'repair' | 'scavenge' | 'weapon' | 'survivor', delta: number) => {
    if (hasUsedDayHours || availableDaylightHours <= 0) return;
    audio.playMechanicalClick();
    if (delta > 0 && remainingHours < delta) return;

    if (type === 'repair') {
      const next = Math.max(0, Math.min(12, repairHours + delta));
      setRepairHours(next);
    } else if (type === 'scavenge') {
      const next = Math.max(0, Math.min(12, scavengeHours + delta));
      setScavengeHours(next);
    } else if (type === 'weapon') {
      const next = Math.max(0, Math.min(10, weaponHours + delta));
      setWeaponHours(next);
    } else if (type === 'survivor') {
      const next = Math.max(0, Math.min(10, survivorHours + delta));
      setSurvivorHours(next);
    }
  };

  // EXECUTE DAYTIME ACTIVITIES IMMEDIATELY & REVEAL RESULTS! (Single use per won night!)
  // "استخدام ساعات تكون مرة واحدة لكل ليلة... اكو قلتش بلعبة يجعل لاعب يحصل على عدد ساعات لامنتهية وهو لم يفز بليلة"
  const handleExecuteDaytimeActivities = () => {
    if (hasUsedDayHours || availableDaylightHours <= 0) return;
    audio.playCashRegister();

    // 1. Barricade Repair
    let repairedHp = 0;
    if (repairHours > 0) {
      const rate = hasZiad ? 35 : 25;
      repairedHp = repairHours * rate;
      setBarricade(prev => ({
        ...prev,
        hp: Math.min(prev.maxHp, prev.hp + repairedHp)
      }));
    }

    // 2. Scavenge Supplies & Spare Parts (Unified location: 1 hour = 3 parts/materials)
    const gatheredResources: Partial<Resources> = {};
    const gatheredAmmo: Partial<AmmoStock> = {};
    if (scavengeHours > 0) {
      const totalParts = scavengeHours * 3; // Exactly 3 parts per hour as user requested!
      gatheredResources.scrapMetal = Math.ceil(totalParts * 0.45);
      gatheredResources.cloth = Math.floor(totalParts * 0.25);
      gatheredResources.chemicals = Math.floor(totalParts * 0.2);
      gatheredResources.medkit = Math.max(1, Math.floor(scavengeHours * 0.6));
      gatheredResources.alcohol = Math.floor(scavengeHours * 0.7);
      gatheredResources.food = scavengeHours * 2;
      gatheredResources.water = scavengeHours * 2;
      // Battery calculation: 2 hours = 1 battery; with Shahd (id: 'layla'), 2 batteries per 2 hours!
      const hasShahd = survivors.some(s => s.id === 'layla' && s.isRecruited && !s.isDead);
      let batts = Math.floor(scavengeHours / 2);
      if (hasShahd && scavengeHours >= 2) {
        batts = Math.floor(scavengeHours / 2) * 2;
      } else if (scavengeHours === 1) {
        batts = Math.random() < 0.5 ? 1 : 0;
      }
      gatheredResources.battery = batts;

      gatheredAmmo.nails = scavengeHours * 16;
      gatheredAmmo.smg = scavengeHours * 12;
      gatheredAmmo.shell = Math.floor(scavengeHours * 5);
      gatheredAmmo.rifle = Math.floor(scavengeHours * 8);
      gatheredAmmo.magnum = Math.floor(scavengeHours * 4);
      gatheredAmmo.awm = Math.floor(scavengeHours * 3);
      gatheredAmmo.gas = scavengeHours * 10;

      setResources(prev => ({
        food: prev.food + (gatheredResources.food || 0),
        water: prev.water + (gatheredResources.water || 0),
        medkit: prev.medkit + (gatheredResources.medkit || 0),
        alcohol: prev.alcohol + (gatheredResources.alcohol || 0),
        cloth: prev.cloth + (gatheredResources.cloth || 0),
        scrapMetal: prev.scrapMetal + (gatheredResources.scrapMetal || 0),
        battery: prev.battery + (gatheredResources.battery || 0),
        chemicals: prev.chemicals + (gatheredResources.chemicals || 0)
      }));

      setAmmoStock(prev => ({
        ...prev,
        nails: (prev.nails || 0) + (gatheredAmmo.nails || 0),
        smg: (prev.smg || 0) + (gatheredAmmo.smg || 0),
        shell: (prev.shell || 0) + (gatheredAmmo.shell || 0),
        rifle: (prev.rifle || 0) + (gatheredAmmo.rifle || 0),
        magnum: (prev.magnum || 0) + (gatheredAmmo.magnum || 0),
        awm: (prev.awm || 0) + (gatheredAmmo.awm || 0),
        gas: (prev.gas || 0) + (gatheredAmmo.gas || 0)
      }));
    }

    // 3. Search Weapons Warehouse (5 hours per search, 3-tier random progression)
    // - 1st 5h & 2nd 5h (5h, 10h): Random unowned from ['magnum', 'shotgun', 'mp40']
    // - 3rd 5h (15h cumulative): Random unowned ONLY from ['pkc', 'flamethrower']
    // - 4th+ 5h (20h+ cumulative): Random unowned from 'awm' + any remaining unowned weapons
    const unlockedWeaponsList: Weapon[] = [];
    if (weaponHours >= 5) {
      const weaponsToFind = Math.floor(weaponHours / 5);
      const updatedWeapons = { ...allWeapons };
      const WAREHOUSE_IDS: WeaponId[] = ['magnum', 'shotgun', 'mp40', 'pkc', 'flamethrower', 'awm'];
      const TIER1_IDS: WeaponId[] = ['magnum', 'shotgun', 'mp40'];
      const TIER2_IDS: WeaponId[] = ['pkc', 'flamethrower'];

      for (let w = 0; w < weaponsToFind; w++) {
        const unlockedCount = WAREHOUSE_IDS.filter(id => updatedWeapons[id]?.unlocked).length;
        const tier1Locked = TIER1_IDS.filter(id => updatedWeapons[id] && !updatedWeapons[id].unlocked);
        const tier2Locked = TIER2_IDS.filter(id => updatedWeapons[id] && !updatedWeapons[id].unlocked);
        const allLocked = WAREHOUSE_IDS.filter(id => updatedWeapons[id] && !updatedWeapons[id].unlocked);

        let pool: WeaponId[] = [];
        if (unlockedCount < 2 && tier1Locked.length > 0) {
          pool = tier1Locked;
        } else if (unlockedCount === 2 && tier2Locked.length > 0) {
          pool = tier2Locked;
        } else {
          pool = allLocked;
        }

        const targetId = pool.length > 0
          ? pool[Math.floor(Math.random() * pool.length)]
          : (Object.keys(updatedWeapons) as WeaponId[]).find(id => !updatedWeapons[id].unlocked) || null;

        if (targetId && updatedWeapons[targetId]) {
          const unlockedW: Weapon = { ...updatedWeapons[targetId], unlocked: true };
          updatedWeapons[targetId] = unlockedW;
          unlockedWeaponsList.push(unlockedW);

          // Grant dedicated starter ammo for discovered weapon
          if (targetId === 'shotgun') {
            setAmmoStock(prev => ({ ...prev, shell: (prev.shell || 0) + 60 }));
          } else if (targetId === 'mp40') {
            setAmmoStock(prev => ({ ...prev, smg: (prev.smg || 0) + 90 }));
          } else if (targetId === 'pkc') {
            setAmmoStock(prev => ({ ...prev, rifle: (prev.rifle || 0) + 120 }));
          } else if (targetId === 'awm') {
            setAmmoStock(prev => ({ ...prev, awm: (prev.awm || 0) + 30 }));
          } else if (targetId === 'magnum') {
            setAmmoStock(prev => ({ ...prev, magnum: (prev.magnum || 0) + 35 }));
          } else if (targetId === 'flamethrower') {
            setAmmoStock(prev => ({ ...prev, gas: (prev.gas || 0) + 60 }));
          }

          if (!secondaryWeapon && unlockedWeaponsList.length === 1) {
            setSecondaryWeapon(unlockedW);
          }
        }
      }

      if (unlockedWeaponsList.length > 0) {
        setAllWeapons(updatedWeapons);
      }
    }

    // 4. Search for Survivors (Requires 10 hours in the same day - Randomly rescues Baraq or Shahd)
    let rescuedSurvivor: Survivor | null = null;
    if (survivorHours >= 10) {
      const unrecruited = survivors.filter(s => !s.isRecruited && !s.isDead);
      if (unrecruited.length > 0) {
        const randomIndex = Math.floor(Math.random() * unrecruited.length);
        const nextUnrecruited = unrecruited[randomIndex];
        rescuedSurvivor = { ...nextUnrecruited, isRecruited: true };
        setSurvivors(prev => prev.map(s => s.id === nextUnrecruited.id ? { ...s, isRecruited: true } : s));

        // The recruited survivor uses their weapon independently to defend the store.
        // The player must spend 5 hours in the weapons warehouse to unlock weapons for personal loadout.

        // Auto-select their ability if no ability currently equipped
        if (!equippedAbilityId) {
          setEquippedAbilityId(nextUnrecruited.abilityId);
        }
      }
    }

    // Set Execution Report
    setExecutionReport({
      repairedHp,
      foundWeapon: unlockedWeaponsList[0] || null,
      foundWeapons: unlockedWeaponsList,
      foundSurvivor: rescuedSurvivor,
      foundResources: gatheredResources,
      foundAmmo: gatheredAmmo
    });

    setHasExecutedToday(true);
    if (setHasUsedDayHours) setHasUsedDayHours(true);
    if (setAvailableDaylightHours) setAvailableDaylightHours(0);
    setShowReportModal(true);
  };

  // Crafting check
  const canCraft = (recipe: CraftingRecipe) => {
    return Object.entries(recipe.cost).every(([res, amount]) => {
      return (resources[res as ResourceId] || 0) >= (amount || 0);
    });
  };

  const handleCraft = (recipe: CraftingRecipe) => {
    if (!canCraft(recipe)) return;
    audio.playCraftSound();

    setResources(prev => {
      const next = { ...prev };
      Object.entries(recipe.cost).forEach(([res, amount]) => {
        next[res as ResourceId] -= (amount || 0);
      });
      return next;
    });

    if (recipe.id === 'molotov') {
      setMolotovCount(prev => prev + 2);
    } else if (recipe.id === 'pipe_bomb') {
      setPipeBombCount(prev => prev + 2);
    } else if (recipe.id === 'first_aid_kit') {
      setFirstAidKitCount(prev => prev + 1);
    } else if (recipe.id === 'barbed_wire') {
      setBarricade(prev => ({
        ...prev,
        hasBarbedWire: true,
        maxHp: prev.maxHp + 100,
        hp: prev.hp + 100
      }));
    } else if (recipe.id === 'electric_grid') {
      setBarricade(prev => ({ ...prev, hasElectricGrid: true }));
    } else if (recipe.id === 'craft_nails') {
      setAmmoStock(prev => ({ ...prev, nails: (prev.nails || 0) + 60 }));
    } else if (recipe.id === 'craft_smg') {
      setAmmoStock(prev => ({ ...prev, smg: (prev.smg || 0) + 60 }));
    } else if (recipe.id === 'craft_shells') {
      setAmmoStock(prev => ({ ...prev, shell: (prev.shell || 0) + 60 }));
    } else if (recipe.id === 'craft_rifle') {
      setAmmoStock(prev => ({ ...prev, rifle: (prev.rifle || 0) + 60 }));
    } else if (recipe.id === 'craft_magnum') {
      setAmmoStock(prev => ({ ...prev, magnum: (prev.magnum || 0) + 35 }));
    } else if (recipe.id === 'craft_awm') {
      setAmmoStock(prev => ({ ...prev, awm: (prev.awm || 0) + 30 }));
    } else if (recipe.id === 'craft_gas' || recipe.id === 'craft_flame_fuel') {
      setAmmoStock(prev => ({ ...prev, gas: (prev.gas || 0) + 60 }));
    } else if (recipe.id === 'landmine' || recipe.id === 'floor_trap') {
      setMineCount(prev => prev + 2);
    }
  };

  // Use First Aid Kit
  const handleUseMedkit = (target: 'player' | string) => {
    if (firstAidKitCount <= 0) return;
    audio.playHealSound();
    setFirstAidKitCount(prev => prev - 1);

    if (target === 'player') {
      setPlayerHealth(prev => Math.min(maxPlayerHealth, prev + 55));
    } else {
      setSurvivors(prev => prev.map(s => {
        if (s.id === target) {
          return { ...s, health: Math.min(s.maxHealth, s.health + 55) };
        }
        return s;
      }));
    }
  };

  // Give Food / Water
  const handleGiveFood = (target: string) => {
    if (resources.food <= 0) return;
    audio.playEatDrinkSound();
    setResources(prev => ({ ...prev, food: prev.food - 1 }));
    setSurvivors(prev => prev.map(s => s.id === target ? { ...s, hunger: Math.min(100, s.hunger + 35) } : s));
  };

  const handleGiveWater = (target: string) => {
    if (resources.water <= 0) return;
    audio.playEatDrinkSound();
    setResources(prev => ({ ...prev, water: prev.water - 1 }));
    setSurvivors(prev => prev.map(s => s.id === target ? { ...s, thirst: Math.min(100, s.thirst + 40) } : s));
  };

  return (
    <div className="w-full max-w-5xl mx-auto flex flex-col gap-4 text-slate-100" dir={language === 'ar' ? 'rtl' : 'ltr'}>
      {/* Top Banner & Radio */}
      <div className="bg-slate-900 border border-slate-700/80 rounded-xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 shrink-0">
            <Radio className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs uppercase tracking-wider text-amber-400 font-mono font-bold">
                {language === 'ar' ? 'نداء الطوارئ الوطني' : 'NATIONAL GUARD RADIO'}
              </span>
              <span className="text-xs text-slate-500">·</span>
              <span className="text-xs text-slate-400">
                {language === 'ar' ? `اليوم ${day} من 10` : `Day ${day} of 10`}
              </span>
            </div>
            <p className="text-sm text-slate-300 font-medium">
              {language === 'ar'
                ? 'استغل ساعات النهار في تمشيط السوبرماركت للحصول على الأسلحة والمؤن، ثم استعد لليلة الدفاع القادمة.'
                : 'Spend your daylight hours to scavenge store aisles for guns & supplies, then brace for the incoming night!'}
            </p>
          </div>
        </div>

        {/* Start Night Action Button (Always prominent) */}
        <button
          onClick={() => {
            if (hasMineMastery && plannedTacticalMines.length === 0) {
              setIsMinePlannerOpen(true);
            } else {
              onStartNight();
            }
          }}
          className="w-full sm:w-auto px-6 py-3 bg-red-600 hover:bg-red-500 text-white font-bold text-sm rounded-xl shadow-lg shadow-red-950/60 flex items-center justify-center gap-2 transition-all transform hover:-translate-y-0.5 active:translate-y-0"
        >
          <Flame className="w-4 h-4 text-amber-300" />
          <span>{language === 'ar' ? 'بدء ليلة الدفاع عن السوبرماركت' : 'Start Night Defense'}</span>
        </button>
      </div>

      {/* Tactical Mines Pre-Night Quick Bar (shown automatically once Mine Mastery perk is unlocked) */}
      {hasMineMastery && (
        <div className="bg-slate-900/95 border border-amber-500/50 rounded-xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5 text-xs">
            <span className="font-extrabold text-amber-300 flex items-center gap-1.5">
              <span>💣</span>
              <span>
                {language === 'ar'
                  ? `الألغام التكتيكية المجانية (${plannedTacticalMines.length}/2):`
                  : `Free Night Mines (${plannedTacticalMines.length}/2):`}
              </span>
            </span>
            {plannedTacticalMines.length === 0 ? (
              <span className="text-rose-300 font-medium">
                {language === 'ar'
                  ? 'لم تضع ألغامك على الخريطة بعد'
                  : 'Not positioned on the map yet'}
              </span>
            ) : (
              <div className="flex items-center gap-1.5 flex-wrap">
                {plannedTacticalMines.map((m, idx) => (
                  <span
                    key={m.id}
                    className={`px-2 py-0.5 rounded-md border text-[11px] font-bold ${
                      m.kind === 'explosive'
                        ? 'bg-red-500/15 border-red-500/50 text-red-300'
                        : 'bg-black/70 border-yellow-400/70 text-yellow-300'
                    }`}
                  >
                    #{idx + 1}{' '}
                    {m.kind === 'explosive'
                      ? (language === 'ar' ? 'متفجر' : 'Explosive')
                      : (language === 'ar' ? 'صمغ (6ث)' : 'Glue (6s)')}
                  </span>
                ))}
                <span className="text-[11px] text-emerald-300/90">
                  {language === 'ar' ? '· جاهزة في مواقعها لبدء اللعب فوراً' : '· Ready at previous spots'}
                </span>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => setIsMinePlannerOpen(true)}
            className="px-3.5 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-xs flex items-center gap-1.5 shadow-sm transition-all"
          >
            <MapPin className="w-3.5 h-3.5" />
            <span>
              {plannedTacticalMines.length > 0
                ? (language === 'ar' ? 'تغيير مواقع الألغام على الخريطة' : 'Reposition Mines on Map')
                : (language === 'ar' ? 'فتح خريطة وضع الألغام (2 مجاناً)' : 'Open Mine Map Planner')}
            </span>
          </button>
        </div>
      )}

      {/* Stockpile Bar */}
      <div className="bg-slate-900/90 border border-slate-700/80 rounded-xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex items-center gap-1.5 text-slate-300">
            <span>🥫</span>
            <span>{language === 'ar' ? 'طعام:' : 'Food:'}</span>
            <span className="font-bold font-mono text-amber-400">{resources.food}</span>
          </div>

          <div className="flex items-center gap-1.5 text-slate-300">
            <span>💧</span>
            <span>{language === 'ar' ? 'ماء:' : 'Water:'}</span>
            <span className="font-bold font-mono text-sky-400">{resources.water}</span>
          </div>

          <div className="flex items-center gap-1.5 text-slate-300">
            <span>💊</span>
            <span>{language === 'ar' ? 'مؤن طبية:' : 'Meds:'}</span>
            <span className="font-bold font-mono text-emerald-400">{resources.medkit}</span>
          </div>

          <div className="flex items-center gap-1.5 text-slate-300">
            <span>⚙️</span>
            <span>{language === 'ar' ? 'خردة:' : 'Scrap:'}</span>
            <span className="font-bold font-mono text-slate-200">{resources.scrapMetal}</span>
          </div>

          <div className="flex items-center gap-1.5 text-slate-300">
            <span>🧪</span>
            <span>{language === 'ar' ? 'كحول:' : 'Alcohol:'}</span>
            <span className="font-bold font-mono text-purple-400">{resources.alcohol}</span>
          </div>

          <div className="flex items-center gap-1.5 text-slate-300">
            <span>🧨</span>
            <span>{language === 'ar' ? 'بارود/كيماويات:' : 'Chemicals:'}</span>
            <span className="font-bold font-mono text-orange-400">{resources.chemicals}</span>
          </div>

          <div className="flex items-center gap-1.5 text-slate-300">
            <span>🔋</span>
            <span>{language === 'ar' ? 'بطاريات:' : 'Battery:'}</span>
            <span className="font-bold font-mono text-cyan-400">{resources.battery}</span>
          </div>
        </div>

        {/* Consumables */}
        <div className="flex items-center gap-3 border-t sm:border-t-0 sm:border-s border-slate-700 sm:ps-3">
          {bossSystemUnlocked && (
            <span
              className="flex items-center gap-1 px-2 py-0.5 rounded bg-amber-500/15 border border-amber-500/50 text-amber-300 font-bold"
              title={language === 'ar' ? 'توكنات الزعماء المتاحة' : 'Boss Tokens Available'}
            >
              <span>🪙</span>
              <span>{bossTokens}</span>
            </span>
          )}
          <span className="text-orange-400 font-bold" title="Molotovs">🔥 {molotovCount}</span>
          <span className="text-red-400 font-bold" title="Pipe Bombs">💣 {pipeBombCount}</span>
          <span className="text-amber-400 font-bold" title="Landmines / Traps">💥 {mineCount}</span>
          <span className="text-emerald-400 font-bold" title="First Aid Kits">🩹 {firstAidKitCount}</span>
        </div>
      </div>

      {/* Modern Navigation Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-800 pb-2">
        <button
          onClick={() => setActiveTab('HOURS')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all ${
            activeTab === 'HOURS'
              ? 'bg-amber-500 text-slate-950 shadow-md'
              : 'text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <Clock className="w-4 h-4" />
          <span>{language === 'ar' ? 'خطة ساعات النهار (12 ساعة)' : 'Daytime Hours Plan (12h)'}</span>
        </button>

        <button
          onClick={() => setActiveTab('ARMORY')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all ${
            activeTab === 'ARMORY'
              ? 'bg-amber-500 text-slate-950 shadow-md'
              : 'text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <Crosshair className="w-4 h-4" />
          <span>{language === 'ar' ? 'المخزن وتجهيز الأسلحة' : 'Armory & Weapons'}</span>
        </button>

        <button
          onClick={() => setActiveTab('CRAFTING')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all ${
            activeTab === 'CRAFTING'
              ? 'bg-amber-500 text-slate-950 shadow-md'
              : 'text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <Hammer className="w-4 h-4" />
          <span>{language === 'ar' ? 'ورشة التصنيع والتركيب' : 'Crafting Workshop'}</span>
        </button>

        <button
          onClick={() => setActiveTab('SURVIVORS')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all ${
            activeTab === 'SURVIVORS'
              ? 'bg-amber-500 text-slate-950 shadow-md'
              : 'text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>{language === 'ar' ? 'فريق الناجين واحتياجاتهم' : 'Survivors Team'}</span>
        </button>

        <button
          onClick={() => setActiveTab('BOSS_UPGRADES')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all ${
            activeTab === 'BOSS_UPGRADES'
              ? 'bg-gradient-to-r from-amber-500 to-yellow-400 text-slate-950 shadow-md'
              : bossSystemUnlocked
              ? 'text-amber-300 bg-amber-500/10 border border-amber-500/40 hover:bg-amber-500/20'
              : 'text-slate-500 hover:text-slate-300 hover:bg-slate-800/70'
          }`}
        >
          {bossSystemUnlocked ? <Trophy className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
          <span>{language === 'ar' ? 'ترقيات الزعماء' : 'Boss Upgrades'}</span>
          {bossSystemUnlocked && (
            <span className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-black ${
              activeTab === 'BOSS_UPGRADES'
                ? 'bg-slate-950/20 text-slate-950'
                : 'bg-amber-500/20 text-amber-300'
            }`}>
              🪙 {bossTokens}
            </span>
          )}
        </button>
      </div>

      {/* TAB 1: HOURS ALLOCATION (SMOOTH, INTUITIVE, IMMEDIATE RESULTS) */}
      {activeTab === 'HOURS' && (
        <div className="flex flex-col gap-4">
          {/* Top 12-Hour Timeline Visualizer */}
          <div className="bg-slate-900 border border-slate-700/80 rounded-xl p-4">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs uppercase font-mono text-amber-400 font-bold block">
                    {language === 'ar' ? 'مخطط ساعات النهار (12 ساعة)' : 'DAYLIGHT HOURS TIMELINE (12h)'}
                  </span>
                  {hasUsedDayHours && (
                    <span className="bg-emerald-950/80 border border-emerald-700/80 text-emerald-300 text-[10px] px-2 py-0.5 rounded font-mono font-bold">
                      {language === 'ar' ? '✓ تم الاستخدام لهذا اليوم' : '✓ Used For Today'}
                    </span>
                  )}
                </div>
                <h3 className="text-sm font-bold text-white mt-0.5">
                  {hasUsedDayHours
                    ? (language === 'ar' 
                      ? 'تم استهلاك 12 ساعة لهذا اليوم بنجاح · لا تضاف ساعات جديدة إلا بعد الفوز بليلة الدفاع القادمة'
                      : 'All 12 hours spent today · New hours unlocked only after defending successfully tonight')
                    : (language === 'ar' 
                      ? `المتبقي: ${remainingHours} ساعات غير موزعة (استخدام الساعات متاح مرة واحدة فقط)`
                      : `Remaining: ${remainingHours} hours unallocated (Single execution per won night)`)}
                </h3>
              </div>

              {/* Quick Presets */}
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-[11px] text-slate-400">{language === 'ar' ? 'خطط سريعة:' : 'Presets:'}</span>
                <button
                  onClick={() => applyPreset(2, 5, 5, 0)}
                  disabled={hasUsedDayHours}
                  className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed border border-slate-700 text-amber-400 text-xs font-medium"
                >
                  {language === 'ar' ? '🔫 سلاح ومؤن (5س أسلحة)' : '🔫 Weapon Focus (5h)'}
                </button>
                <button
                  onClick={() => applyPreset(1, 1, 0, 10)}
                  disabled={hasUsedDayHours}
                  className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed border border-slate-700 text-emerald-400 text-xs font-medium"
                >
                  {language === 'ar' ? '👥 إنقاذ ناجٍ (10س)' : '👥 Survivor Focus (10h)'}
                </button>
                <button
                  onClick={() => applyPreset(2, 10, 0, 0)}
                  disabled={hasUsedDayHours}
                  className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed border border-slate-700 text-purple-400 text-xs font-medium"
                >
                  {language === 'ar' ? '📦 تمشيط مكثف (30 قطعة)' : '📦 Max Scavenge (30 parts)'}
                </button>
              </div>
            </div>

            {/* Visual 12 Segments Bar */}
            <div className="w-full bg-slate-950 p-1.5 rounded-xl border border-slate-800 flex gap-1 h-9">
              {Array.from({ length: 12 }).map((_, idx) => {
                let color = 'bg-slate-800';
                let label = '';
                if (idx < repairHours) {
                  color = 'bg-sky-500';
                  label = '🛠️';
                } else if (idx < repairHours + scavengeHours) {
                  color = 'bg-purple-500';
                  label = '📦';
                } else if (idx < repairHours + scavengeHours + weaponHours) {
                  color = 'bg-amber-500';
                  label = '🔫';
                } else if (idx < repairHours + scavengeHours + weaponHours + survivorHours) {
                  color = 'bg-emerald-500';
                  label = '👥';
                }

                return (
                  <div
                    key={idx}
                    className={`flex-1 rounded flex items-center justify-center text-[10px] font-bold text-slate-950 transition-all ${color}`}
                    title={`Hour ${idx + 1}`}
                  >
                    {label}
                  </div>
                );
              })}
            </div>

            <div className="flex items-center justify-between text-[11px] text-slate-400 mt-2 px-1 flex-wrap gap-2">
              <span className="flex items-center gap-1.5 text-sky-400">
                <span className="w-2 h-2 rounded-full bg-sky-500 inline-block" />
                {language === 'ar' ? `إصلاح المتراس (${repairHours}س)` : `Barricade (${repairHours}h)`}
              </span>
              <span className="flex items-center gap-1.5 text-purple-400">
                <span className="w-2 h-2 rounded-full bg-purple-500 inline-block" />
                {language === 'ar' ? `المؤن وقطع الغيار (${scavengeHours}س = ${scavengeHours * 3} قطع)` : `Parts & Meds (${scavengeHours}h)`}
              </span>
              <span className="flex items-center gap-1.5 text-amber-400">
                <span className="w-2 h-2 rounded-full bg-amber-500 inline-block" />
                {language === 'ar' ? `مخزن الأسلحة (${weaponHours}س)` : `Warehouse (${weaponHours}h)`}
              </span>
              <span className="flex items-center gap-1.5 text-emerald-400">
                <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" />
                {language === 'ar' ? `إنقاذ ناجين (${survivorHours}س)` : `Survivors (${survivorHours}h)`}
              </span>
            </div>
          </div>

          {/* 4 Main Interactive Activity Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Card 1: Unified Scavenging (Meds, Spare Parts, Tools) */}
            <div className="bg-slate-900 border border-purple-500/60 rounded-xl p-4 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <ShoppingBag className="w-5 h-5 text-purple-400" />
                    <h4 className="font-bold text-white text-sm">
                      {language === 'ar' ? 'تمشيط المؤن وقطع الغيار' : 'Scavenge Supplies & Parts'}
                    </h4>
                  </div>
                  <span className="font-mono text-sm text-purple-400 font-bold">{scavengeHours}س</span>
                </div>

                <p className="text-xs text-slate-400 mb-3 leading-relaxed">
                  {language === 'ar'
                    ? 'مكان موحد لجمع قطع الغيار والأدوات والعلاجات والبطاريات. كل ساعة = 3 قطع غيار، وكل ساعتين = بطارية واحدة (مع شهد الصيدلانية تتضاعف إلى بطاريتين لكل ساعتين)!'
                    : 'Unified location for spare parts, meds, and batteries. 1h = 3 parts, 2h = 1 battery (doubles with Shahd)!'}
                </p>

                {/* Expected Return Box */}
                <div className="bg-purple-950/40 border border-purple-800/50 rounded-lg p-2.5 text-xs text-purple-200 mb-3">
                  <div className="font-bold mb-1 flex items-center gap-1 text-purple-300">
                    <PackageCheck className="w-3.5 h-3.5" />
                    <span>{language === 'ar' ? 'العائد المحسوب:' : 'Calculated Yield:'}</span>
                  </div>
                  <span className="font-bold text-purple-300 block">
                    {language === 'ar'
                      ? `+${scavengeHours * 3} قطع غيار وعلاجات + ${Math.floor(scavengeHours / 2) * (survivors.some(s => s.id === 'layla' && s.isRecruited && !s.isDead) ? 2 : 1)} بطارية 🔋 + ذخيرة متنوعة`
                      : `+${scavengeHours * 3} spare parts/meds + ${Math.floor(scavengeHours / 2) * (survivors.some(s => s.id === 'layla' && s.isRecruited && !s.isDead) ? 2 : 1)} battery 🔋 + ammo`}
                  </span>
                </div>
              </div>

              {/* Stepper */}
              <div className="flex items-center justify-between pt-2 border-t border-slate-800">
                <button
                  onClick={() => adjustHours('scavenge', -1)}
                  disabled={scavengeHours <= 0}
                  className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-30 text-white flex items-center justify-center font-bold"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="font-mono text-sm font-bold text-white">{scavengeHours} / 12</span>
                <button
                  onClick={() => adjustHours('scavenge', 1)}
                  disabled={remainingHours <= 0}
                  className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-30 text-white flex items-center justify-center font-bold"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Card 2: Weapons Warehouse (5h per weapon) */}
            <div className="bg-slate-900 border border-amber-500/70 rounded-xl p-4 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <Crosshair className="w-5 h-5 text-amber-400" />
                    <h4 className="font-bold text-white text-sm">
                      {language === 'ar' ? 'مخزن الأسلحة (شرط 5س)' : 'Weapons Warehouse (5h)'}
                    </h4>
                  </div>
                  <span className="font-mono text-sm text-amber-400 font-bold">{weaponHours}س</span>
                </div>

                <p className="text-xs text-slate-400 mb-3 leading-relaxed">
                  {language === 'ar'
                    ? 'يتطلب 5 ساعات بالضبط لكل سلاح ناري من المستودع (شوزن، MP40، رشاش PKC، قناص الأوم AWM، مسدس ماغنوم، قاذف اللهب).'
                    : 'Requires exactly 5 hours per warehouse firearm (Shotgun, MP40, PKC, AWM Sniper, Magnum Revolver, Flamethrower).'}
                </p>

                {/* Expected Return Box */}
                <div className="bg-amber-950/40 border border-amber-800/50 rounded-lg p-2.5 text-xs text-amber-200 mb-3">
                  <div className="font-bold mb-1 flex items-center gap-1 text-amber-300">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>{language === 'ar' ? 'السلاح المتوقع:' : 'Expected Weapon:'}</span>
                  </div>
                  {weaponHours >= 5 ? (() => {
                    const WAREHOUSE_IDS: WeaponId[] = ['magnum', 'shotgun', 'mp40', 'pkc', 'flamethrower', 'awm'];
                    const TIER1_IDS: WeaponId[] = ['magnum', 'shotgun', 'mp40'];
                    const TIER2_IDS: WeaponId[] = ['pkc', 'flamethrower'];
                    const currentUnlocked = WAREHOUSE_IDS.filter(id => allWeapons[id]?.unlocked).length;
                    const totalLocked = WAREHOUSE_IDS.filter(id => allWeapons[id] && !allWeapons[id].unlocked).length;
                    if (totalLocked === 0) {
                      return (
                        <span className="font-bold text-emerald-400 block">
                          {language === 'ar' ? '✅ تم العثور على جميع أسلحة المستودع!' : '✅ All warehouse weapons already unlocked!'}
                        </span>
                      );
                    }
                    const count = Math.min(totalLocked, Math.floor(weaponHours / 5));
                    const labels: string[] = [];
                    for (let i = 0; i < count; i++) {
                      const simIdx = currentUnlocked + i;
                      const t1Names = TIER1_IDS.filter(id => !allWeapons[id]?.unlocked).map(id => language === 'ar' ? allWeapons[id].nameAr : allWeapons[id].name);
                      const t2Names = TIER2_IDS.filter(id => !allWeapons[id]?.unlocked).map(id => language === 'ar' ? allWeapons[id].nameAr : allWeapons[id].name);
                      if (simIdx < 2 && t1Names.length > 0) {
                        labels.push(language === 'ar'
                          ? `عشوائي من (${t1Names.join(' / ')})`
                          : `Random (${t1Names.join(' / ')})`);
                      } else if (simIdx === 2 && t2Names.length > 0) {
                        labels.push(language === 'ar'
                          ? `عشوائي (15س): (${t2Names.join(' أو ')})`
                          : `Random (15h): (${t2Names.join(' or ')})`);
                      } else {
                        labels.push(language === 'ar'
                          ? 'عشوائي (قناص الأوم AWM أو باقي الأسلحة)'
                          : 'Random (AWM Sniper or remaining)');
                      }
                    }
                    return (
                      <span className="font-bold text-emerald-400 block">
                        {language === 'ar' ? `🎲 ${labels.join(' + ')} + ذخيرة` : `🎲 ${labels.join(' + ')} + Ammo`}
                      </span>
                    );
                  })() : (
                    <span className="text-amber-400/80 block">
                      {language === 'ar' ? '⚠️ يحتاج 5 ساعات على الأقل للحصول على سلاح' : '⚠️ Requires 5h minimum for a weapon'}
                    </span>
                  )}
                </div>
              </div>

              {/* Stepper with 5h step buttons */}
              <div className="flex items-center justify-between pt-2 border-t border-slate-800 gap-2">
                <button
                  onClick={() => setWeaponHours(0)}
                  className={`flex-1 py-1 rounded text-xs font-bold transition-all ${
                    weaponHours === 0 ? 'bg-slate-700 text-white' : 'bg-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  0س
                </button>
                <button
                  onClick={() => {
                    if (weaponHours !== 5 && remainingHours >= (5 - weaponHours)) {
                      setWeaponHours(5);
                    }
                  }}
                  disabled={weaponHours !== 5 && remainingHours < (5 - weaponHours)}
                  className={`flex-1 py-1 rounded text-xs font-bold transition-all disabled:opacity-30 ${
                    weaponHours === 5 ? 'bg-amber-500 text-slate-950 font-black' : 'bg-slate-800 text-amber-400 hover:bg-slate-700'
                  }`}
                >
                  5س (سلاح 1)
                </button>
                <button
                  onClick={() => {
                    if (weaponHours !== 10 && remainingHours >= (10 - weaponHours)) {
                      setWeaponHours(10);
                    }
                  }}
                  disabled={weaponHours !== 10 && remainingHours < (10 - weaponHours)}
                  className={`flex-1 py-1 rounded text-xs font-bold transition-all disabled:opacity-30 ${
                    weaponHours === 10 ? 'bg-amber-500 text-slate-950 font-black' : 'bg-slate-800 text-amber-400 hover:bg-slate-700'
                  }`}
                >
                  10س (سلاحان)
                </button>
              </div>
            </div>

            {/* Card 3: Search Survivors (10h same-day rule) */}
            <div className="bg-slate-900 border border-emerald-500/60 rounded-xl p-4 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <Users className="w-5 h-5 text-emerald-400" />
                    <h4 className="font-bold text-white text-sm">
                      {language === 'ar' ? 'إنقاذ ناجين (شرط 10س)' : 'Rescue Survivors (10h)'}
                    </h4>
                  </div>
                  <span className="font-mono text-sm text-emerald-400 font-bold">{survivorHours}س</span>
                </div>

                <p className="text-xs text-slate-400 mb-3 leading-relaxed">
                  {language === 'ar'
                    ? 'شرط أساسي: 10 ساعات في نفس اليوم للعثور على ناجٍ جديد! لا يمكن تقسيمها بين الأيام.'
                    : 'Must spend 10 hours in the same day to rescue a survivor! No rollover across days.'}
                </p>

                {/* Expected Return Box */}
                <div className="bg-emerald-950/40 border border-emerald-800/50 rounded-lg p-2.5 text-xs text-emerald-200 mb-3">
                  <div className="font-bold mb-1 flex items-center gap-1 text-emerald-300">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>{language === 'ar' ? 'حالة الإنقاذ:' : 'Rescue Status:'}</span>
                  </div>
                  {survivorHours >= 10 ? (
                    <span className="font-bold text-emerald-300 block">
                      {language === 'ar'
                        ? '🎉 مؤكد: إنقاذ ناجٍ جديد اليوم بسلاحه وقدرته القتالية!'
                        : '🎉 Guaranteed: Rescue a new survivor today!'}
                    </span>
                  ) : (
                    <span className="text-amber-400 block font-medium">
                      {language === 'ar'
                        ? '⚠️ خصص 10 ساعات في هذا اليوم لضمان الإنقاذ'
                        : '⚠️ Must allocate 10 hours in this day'}
                    </span>
                  )}
                </div>
              </div>

              {/* Stepper with 10h toggle */}
              <div className="flex items-center justify-between pt-2 border-t border-slate-800 gap-2">
                <button
                  onClick={() => setSurvivorHours(0)}
                  className={`flex-1 py-1 rounded text-xs font-bold transition-all ${
                    survivorHours === 0 ? 'bg-slate-700 text-white' : 'bg-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  0س
                </button>
                <button
                  onClick={() => {
                    if (survivorHours !== 10 && remainingHours >= (10 - survivorHours)) {
                      setSurvivorHours(10);
                    }
                  }}
                  disabled={survivorHours !== 10 && remainingHours < (10 - survivorHours)}
                  className={`flex-1 py-1 rounded text-xs font-bold transition-all disabled:opacity-30 ${
                    survivorHours === 10 ? 'bg-emerald-500 text-slate-950 font-black' : 'bg-slate-800 text-emerald-400 hover:bg-slate-700'
                  }`}
                >
                  10س (ناجٍ مؤكد)
                </button>
              </div>
            </div>

            {/* Card 4: Repair Barricade */}
            <div className="bg-slate-900 border border-sky-500/60 rounded-xl p-4 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <Wrench className="w-5 h-5 text-sky-400" />
                    <h4 className="font-bold text-white text-sm">
                      {language === 'ar' ? 'إصلاح المتاريس' : 'Repair Barricade'}
                    </h4>
                  </div>
                  <span className="font-mono text-sm text-sky-400 font-bold">{repairHours}س</span>
                </div>

                <p className="text-xs text-slate-400 mb-3 leading-relaxed">
                  {language === 'ar'
                    ? 'لحام عربات التسوق وتقويتها. كل ساعة تستعيد +25 نقطة صحة (+35 مع زياد).'
                    : 'Reinforce shopping carts. Restores +25 HP per hour (+35 with Ziad).'}
                </p>

                {/* Expected Return Box */}
                <div className="bg-sky-950/40 border border-sky-800/50 rounded-lg p-2.5 text-xs text-sky-200 mb-3">
                  <div className="font-bold mb-1 flex items-center gap-1 text-sky-300">
                    <Shield className="w-3.5 h-3.5" />
                    <span>{language === 'ar' ? 'استعادة الصحة:' : 'HP Restored:'}</span>
                  </div>
                  <span className="font-bold text-sky-300 block">
                    +{repairHours * (hasZiad ? 35 : 25)} HP ({barricade.hp}/{barricade.maxHp})
                  </span>
                </div>
              </div>

              {/* Stepper */}
              <div className="flex items-center justify-between pt-2 border-t border-slate-800">
                <button
                  onClick={() => adjustHours('repair', -1)}
                  disabled={repairHours <= 0}
                  className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-30 text-white flex items-center justify-center font-bold"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="font-mono text-sm font-bold text-white">{repairHours} / 12</span>
                <button
                  onClick={() => adjustHours('repair', 1)}
                  disabled={remainingHours <= 0}
                  className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-30 text-white flex items-center justify-center font-bold"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* SPECIAL NIGHT 4 BLUEPRINT PROJECT: 12-HOUR ANTI-ACID NEUTRALIZER SPRAYER */}
          {(day >= 5 || night4NoteDiscovered) && (
            <div className={`rounded-xl p-4 border-2 transition-all ${
              hasAcidNeutralizer
                ? 'bg-emerald-950/25 border-emerald-500/60'
                : 'bg-gradient-to-br from-slate-900 via-emerald-950/20 to-amber-950/20 border-emerald-500/80 shadow-lg shadow-emerald-950/30'
            }`}>
              <div className="flex flex-col md:flex-row items-center gap-4">
                <div className="w-28 h-24 rounded-xl bg-slate-950/80 border border-emerald-500/40 flex items-center justify-center p-2 shrink-0">
                  <img
                    src="/assets/sprites/acid_neutralizer_sprayer.png"
                    alt="Anti-Acid Neutralizer Sprayer"
                    style={{ imageRendering: 'pixelated' }}
                    className="w-full h-full object-contain select-none"
                  />
                </div>

                <div className="flex-1 space-y-2 text-center md:text-start">
                  <div className="flex flex-wrap items-center justify-center md:justify-start gap-2">
                    <span className="text-[11px] font-mono uppercase px-2 py-0.5 rounded bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 font-bold">
                      {language === 'ar' ? 'مخطط ورقة الليلة الرابعة · 12 ساعة' : 'NIGHT 4 NOTE BLUEPRINT · 12 HOURS'}
                    </span>
                    {hasAcidNeutralizer ? (
                      <span className="text-[11px] font-bold px-2.5 py-0.5 rounded bg-emerald-500 text-slate-950 flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>{language === 'ar' ? 'مُثبَّت فوق الحصن' : 'Mounted On Fort'}</span>
                      </span>
                    ) : (
                      <span className="text-[11px] font-bold px-2.5 py-0.5 rounded bg-amber-500/20 border border-amber-500/50 text-amber-300">
                        {language === 'ar' ? '⏱️ يتطلب 12 ساعة كاملة' : '⏱️ Requires 12 Full Hours'}
                      </span>
                    )}
                  </div>

                  <h4 className="text-base font-extrabold text-white">
                    {language === 'ar'
                      ? 'جهاز الرذاذ المعادِل والمضاد للحامض'
                      : 'Anti-Acid Neutralizer Sprayer'}
                  </h4>

                  <p className="text-xs text-slate-300 leading-relaxed">
                    {hasAcidNeutralizer
                      ? (language === 'ar'
                        ? 'الجهاز جاهز ومُثبَّت فوق الحصن! يطلق رذاذاً تلقائياً لاعتراض وتحييد مقذوف حامض واحد عند قدومه، ثم يحتاج 4 ثوانٍ لإعادة الشحن.'
                        : 'Mounted on your fort! Automatically fires neutralizing mist to destroy 1 incoming acid projectile, then recharges for 4 seconds.')
                      : (language === 'ar'
                        ? 'اجمع الأدوات الخمس من السوبرماركت واربطها معاً على طاولة العمل (يستغرق 12 ساعة كاملة من الصباح حتى ظهور القمر):'
                        : 'Gather all 5 parts from the supermarket and assemble them on the workbench (takes 12 full hours from sun to moon):')}
                  </p>

                  {!hasAcidNeutralizer && (
                    <div className="flex flex-wrap items-center justify-center md:justify-start gap-1.5 pt-0.5">
                      {[
                        'عبوة ضغط / أسطوانة',
                        'أنابيب وخراطيم',
                        'صمامات وحنفيات',
                        'رأس رش / فوهة ومكونات محرك أو مثقاب',
                        'قاعدة خشبية وصفيحة معدنية'
                      ].map((part, i) => (
                        <span
                          key={i}
                          className="text-[11px] px-2 py-0.5 rounded bg-slate-950/80 border border-slate-700 text-amber-200 font-medium"
                        >
                          • {part}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {!hasAcidNeutralizer && (
                  <div className="w-full md:w-auto shrink-0 flex flex-col items-center gap-1.5">
                    <button
                      type="button"
                      disabled={hasUsedDayHours || availableDaylightHours < 12}
                      onClick={() => {
                        if (hasUsedDayHours || availableDaylightHours < 12) return;
                        audio.playCashRegister();
                        setRepairHours(0);
                        setScavengeHours(0);
                        setWeaponHours(0);
                        setSurvivorHours(0);
                        setHasExecutedToday(true);
                        if (setHasUsedDayHours) setHasUsedDayHours(true);
                        if (setAvailableDaylightHours) setAvailableDaylightHours(0);
                        setShowSprayerCutscene(true);
                      }}
                      className={`w-full md:w-auto px-5 py-3 rounded-xl font-extrabold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all shadow-lg ${
                        hasUsedDayHours || availableDaylightHours < 12
                          ? 'bg-slate-800 text-slate-500 border border-slate-700 cursor-not-allowed shadow-none'
                          : 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-emerald-950/50 cursor-pointer active:scale-95'
                      }`}
                    >
                      <Hammer className="w-4 h-4" />
                      <span>
                        {language === 'ar'
                          ? 'بحث وتركيب الجهاز (12 ساعة)'
                          : 'Search & Build Device (12h)'}
                      </span>
                    </button>
                    {(hasUsedDayHours || availableDaylightHours < 12) && (
                      <span className="text-[10px] text-amber-400 text-center">
                        {language === 'ar'
                          ? 'استُنفدت ساعات اليوم (أكمل الليلة القادمة لتتوفر 12 ساعة)'
                          : 'Today\'s 12h used (survive tonight for fresh 12h)'}
                      </span>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ACTIVE SURVIVOR ULTIMATE ABILITY SELECTOR CARD */}
          <div className="bg-slate-900 border border-slate-700 rounded-xl p-4">
            <div className="flex items-center justify-between mb-3 border-b border-slate-800 pb-2">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-amber-400" />
                <h4 className="font-bold text-white text-sm">
                  {language === 'ar' ? 'اختيار القدرة الخارقة للناجي (تتفعل كل 20 ثانية أثناء المعركة [E])' : 'Equip Survivor Ultimate Ability (20s Cooldown [E])'}
                </h4>
              </div>
              <span className="text-xs text-slate-400">
                {language === 'ar' ? 'اختر قدرة واحدة فقط للمعركة' : 'Select only 1 active ability'}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {survivors.map(s => {
                const isSelected = equippedAbilityId === s.abilityId;
                const canUse = s.isRecruited && !s.isDead;

                return (
                  <button
                    key={s.id}
                    onClick={() => {
                      if (canUse) {
                        audio.playMechanicalClick();
                        setEquippedAbilityId(s.abilityId);
                      }
                    }}
                    disabled={!canUse}
                    className={`p-3 rounded-xl border text-start transition-all relative ${
                      isSelected
                        ? 'bg-amber-500/20 border-amber-500 shadow-md ring-1 ring-amber-500'
                        : canUse
                        ? 'bg-slate-800/80 border-slate-700 hover:border-slate-500'
                        : 'bg-slate-950/40 border-slate-800/40 opacity-40 cursor-not-allowed'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="font-bold text-white text-xs">
                        {language === 'ar' ? s.nameAr : s.name}
                      </span>
                      {isSelected && (
                        <span className="bg-amber-500 text-slate-950 font-extrabold text-[10px] px-2 py-0.5 rounded-full font-mono">
                          {language === 'ar' ? 'مجهزة ✓' : 'ACTIVE'}
                        </span>
                      )}
                    </div>

                    <div className="text-xs font-bold text-amber-400 mb-1">
                      {s.abilityNameAr}
                    </div>

                    <p className="text-[11px] text-slate-300 leading-relaxed">
                      {s.abilityDescAr}
                    </p>

                    {!canUse && (
                      <span className="text-[10px] text-red-400 block mt-1 font-mono">
                        {language === 'ar' ? 'غير منقذ بعد' : 'Not rescued yet'}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Big Action Bar: Execute Plan Now */}
          <div className="bg-slate-900 border border-amber-500/60 rounded-xl p-5 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-xl">
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-amber-400" />
                <span>
                  {hasUsedDayHours 
                    ? (language === 'ar' ? 'تم استنفاد ساعات هذا اليوم بنجاح ✓' : 'Today\'s Daylight Hours Exhausted ✓')
                    : (language === 'ar' ? 'تنفيذ خطة ساعات النهار الآن (12 ساعة)' : 'Execute Daytime Activities (12h)')}
                </span>
              </h3>
              <p className="text-xs text-slate-400">
                {hasUsedDayHours
                  ? (language === 'ar'
                    ? 'لقد استخدمت ساعاتك النهارية بالفعل لهذا اليوم وحصلت على الغنائم. جهّز أسلحتك وابدأ ليلة الدفاع!'
                    : 'You have already spent your daylight hours for this day and collected your loot. Gear up for night combat!')
                  : (language === 'ar'
                    ? 'انقر للحصول على الأسلحة والمؤن وإصلاح المتراس فوراً ومشاهدة تقرير الغنائم قبل بدء الليل (استخدام الساعات متاح مرة واحدة لكل ليلة فائزة).'
                    : 'Click to collect your weapons, loot, and barricade repairs immediately before the night battle (single use per won night).')}
              </p>
            </div>

            <button
              onClick={handleExecuteDaytimeActivities}
              disabled={hasUsedDayHours || availableDaylightHours <= 0}
              className={`w-full sm:w-auto px-8 py-3.5 font-black text-sm rounded-xl shadow-lg flex items-center justify-center gap-2 transition-all ${
                hasUsedDayHours || availableDaylightHours <= 0
                  ? 'bg-slate-800 text-slate-500 border border-slate-700 cursor-not-allowed shadow-none'
                  : 'bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-amber-950/50 transform hover:-translate-y-0.5 active:translate-y-0'
              }`}
            >
              <PackageCheck className="w-5 h-5" />
              <span>
                {hasUsedDayHours || availableDaylightHours <= 0
                  ? (language === 'ar' ? '✓ تم استنفاد ساعات اليوم (استعد لليلة الدفاع)' : '✓ Hours Used (Prepare For Night)')
                  : (language === 'ar' ? 'تنفيذ الساعات وجمع الغنائم 📦' : 'Execute Plan & Collect Loot 📦')}
              </span>
            </button>
          </div>
        </div>
      )}

      {/* DISCOVERY & LOOT REPORT MODAL */}
      {showReportModal && executionReport && (
        <div 
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 overflow-y-auto"
          dir={language === 'ar' ? 'rtl' : 'ltr'}
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowReportModal(false);
          }}
        >
          <div className="bg-slate-900 border-2 border-amber-500/90 rounded-2xl max-w-lg w-full p-4 sm:p-5 shadow-2xl flex flex-col max-h-[90vh] text-slate-100 animate-in fade-in zoom-in-95 duration-200 my-auto">
            {/* Modal Header with Close Button */}
            <div className="shrink-0 flex items-center justify-between border-b border-slate-800 pb-3 mb-2">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-amber-500/20 border border-amber-500 flex items-center justify-center text-amber-400">
                  <PackageCheck className="w-5 h-5 sm:w-6 sm:h-6 animate-bounce" />
                </div>
                <div>
                  <span className="text-[11px] font-mono uppercase text-amber-400 font-bold block">
                    {language === 'ar' ? 'تقرير تمشيط النهار' : 'DAYTIME MISSION REPORT'}
                  </span>
                  <h3 className="text-base sm:text-lg font-extrabold text-white">
                    {language === 'ar' ? 'تم تنفيذ خطة الساعات بنجاح!' : 'Daytime Activities Completed!'}
                  </h3>
                </div>
              </div>
              <button
                onClick={() => setShowReportModal(false)}
                className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-400 hover:text-white flex items-center justify-center transition-colors"
                title={language === 'ar' ? 'إغلاق' : 'Close'}
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Scrollable Content Body */}
            <div className="flex-1 overflow-y-auto pr-1 space-y-3 py-1">
              {/* NEW WEAPONS HIGHLIGHT CARDS (IF FOUND!) */}
              {executionReport.foundWeapons && executionReport.foundWeapons.length > 0 ? (
                executionReport.foundWeapons.map((wpn, idx) => (
                  <div key={wpn.id} className="bg-gradient-to-r from-amber-950/60 to-slate-900 border-2 border-amber-500 rounded-xl p-3 sm:p-4 flex items-center gap-3 sm:gap-4 shadow-lg shadow-amber-950/40">
                    {(wpn.id === 'pkc' || wpn.id === 'mp40' || wpn.id === 'nail_gun' || wpn.id === 'shotgun' || wpn.id === 'awm' || wpn.id === 'magnum' || wpn.id === 'flamethrower') ? (
                      <img
                        src={
                          wpn.id === 'pkc'
                            ? '/assets/sprites/pkc.png'
                            : wpn.id === 'mp40'
                            ? '/assets/sprites/mp40.png'
                            : wpn.id === 'shotgun'
                            ? '/assets/sprites/shotgun.png'
                            : wpn.id === 'awm'
                            ? '/assets/sprites/awm.png'
                            : wpn.id === 'magnum'
                            ? '/assets/sprites/magnum.png'
                            : wpn.id === 'flamethrower'
                            ? '/assets/sprites/flamethrower.png'
                            : '/assets/sprites/nail_gun.png'
                        }
                        alt={wpn.name}
                        style={{ imageRendering: 'pixelated' }}
                        className="w-24 sm:w-28 h-10 object-contain shrink-0 select-none"
                      />
                    ) : (
                      <div className="text-2xl sm:text-3xl">🔫</div>
                    )}
                    <div className="flex-1">
                      <span className="text-[10px] sm:text-[11px] font-mono text-amber-400 uppercase font-bold block">
                        {language === 'ar' 
                          ? `🎉 سلاح ناري جديد تم العثور عليه (${idx + 1}/${executionReport.foundWeapons!.length})!` 
                          : `🎉 NEW WEAPON DISCOVERED (${idx + 1}/${executionReport.foundWeapons!.length})!`}
                      </span>
                      <h4 className="text-sm sm:text-base font-extrabold text-white">
                        {language === 'ar' ? wpn.nameAr : wpn.name}
                      </h4>
                      <p className="text-[11px] sm:text-xs text-slate-300">
                        {language === 'ar' ? wpn.descriptionAr : wpn.description}
                      </p>
                    </div>
                  </div>
                ))
              ) : executionReport.foundWeapon ? (
                <div className="bg-gradient-to-r from-amber-950/60 to-slate-900 border-2 border-amber-500 rounded-xl p-3 sm:p-4 flex items-center gap-3 sm:gap-4 shadow-lg shadow-amber-950/40">
                  {(executionReport.foundWeapon.id === 'pkc' || executionReport.foundWeapon.id === 'mp40' || executionReport.foundWeapon.id === 'nail_gun' || executionReport.foundWeapon.id === 'shotgun' || executionReport.foundWeapon.id === 'awm' || executionReport.foundWeapon.id === 'magnum' || executionReport.foundWeapon.id === 'flamethrower') ? (
                    <img
                      src={
                        executionReport.foundWeapon.id === 'pkc'
                          ? '/assets/sprites/pkc.png'
                          : executionReport.foundWeapon.id === 'mp40'
                          ? '/assets/sprites/mp40.png'
                          : executionReport.foundWeapon.id === 'shotgun'
                          ? '/assets/sprites/shotgun.png'
                          : executionReport.foundWeapon.id === 'awm'
                          ? '/assets/sprites/awm.png'
                          : executionReport.foundWeapon.id === 'magnum'
                          ? '/assets/sprites/magnum.png'
                          : executionReport.foundWeapon.id === 'flamethrower'
                          ? '/assets/sprites/flamethrower.png'
                          : '/assets/sprites/nail_gun.png'
                      }
                      alt={executionReport.foundWeapon.name}
                      style={{ imageRendering: 'pixelated' }}
                      className="w-24 sm:w-28 h-10 object-contain shrink-0 select-none"
                    />
                  ) : (
                    <div className="text-2xl sm:text-3xl">🔫</div>
                  )}
                  <div>
                    <span className="text-[10px] sm:text-[11px] font-mono text-amber-400 uppercase font-bold block">
                      {language === 'ar' ? '🎉 سلاح ناري جديد تم العثور عليه!' : '🎉 NEW WEAPON DISCOVERED!'}
                    </span>
                    <h4 className="text-sm sm:text-base font-extrabold text-white">
                      {language === 'ar' ? executionReport.foundWeapon.nameAr : executionReport.foundWeapon.name}
                    </h4>
                    <p className="text-[11px] sm:text-xs text-slate-300">
                      {language === 'ar' ? executionReport.foundWeapon.descriptionAr : executionReport.foundWeapon.description}
                    </p>
                  </div>
                </div>
              ) : null}

              {/* NEW SURVIVOR HIGHLIGHT CARD (IF FOUND!) */}
              {executionReport.foundSurvivor && (
                <div className="bg-gradient-to-r from-emerald-950/60 to-slate-900 border-2 border-emerald-500 rounded-xl p-3 sm:p-4 flex items-center gap-3 sm:gap-4 shadow-lg shadow-emerald-950/40">
                  {executionReport.foundSurvivor.id === 'layla' ? (
                    <img
                      src="/assets/sprites/shahd_pharmacist.png"
                      alt={executionReport.foundSurvivor.name}
                      referrerPolicy="no-referrer"
                      style={{ imageRendering: 'pixelated' }}
                      className="w-12 h-16 object-contain shrink-0 drop-shadow"
                    />
                  ) : executionReport.foundSurvivor.id === 'omar' ? (
                    <img
                      src="/assets/sprites/baraq_security.png"
                      alt={executionReport.foundSurvivor.name}
                      referrerPolicy="no-referrer"
                      style={{ imageRendering: 'pixelated' }}
                      className="w-12 h-16 object-contain shrink-0 drop-shadow"
                    />
                  ) : (
                    <div className="text-2xl sm:text-3xl">👥</div>
                  )}
                  <div>
                    <span className="text-[10px] sm:text-[11px] font-mono text-emerald-400 uppercase font-bold block">
                      {language === 'ar' ? '🎉 تم إنقاذ ناجٍ جديد!' : '🎉 NEW SURVIVOR RESCUED!'}
                    </span>
                    <h4 className="text-sm sm:text-base font-extrabold text-white">
                      {language === 'ar' ? executionReport.foundSurvivor.nameAr : executionReport.foundSurvivor.name} ({language === 'ar' ? executionReport.foundSurvivor.roleAr : executionReport.foundSurvivor.role})
                    </h4>
                    <p className="text-[11px] sm:text-xs text-slate-300">
                      {language === 'ar' ? executionReport.foundSurvivor.perkAr : executionReport.foundSurvivor.perkEn}
                    </p>
                  </div>
                </div>
              )}

              {/* Summary Breakdown Grid */}
              <div className="grid grid-cols-2 gap-2 sm:gap-3 text-xs">
                <div className="bg-slate-800/80 p-2.5 sm:p-3 rounded-xl border border-slate-700">
                  <span className="text-slate-400 block mb-0.5 text-[11px]">
                    {language === 'ar' ? 'صيانة المتراس:' : 'Barricade Repaired:'}
                  </span>
                  <span className="font-mono text-sm sm:text-base font-bold text-sky-400">
                    +{executionReport.repairedHp} HP
                  </span>
                </div>

                <div className="bg-slate-800/80 p-2.5 sm:p-3 rounded-xl border border-slate-700">
                  <span className="text-slate-400 block mb-0.5 text-[11px]">
                    {language === 'ar' ? 'المؤن والخامات المجمعة:' : 'Supplies Gathered:'}
                  </span>
                  <div className="flex items-center gap-1.5 flex-wrap font-mono font-bold text-amber-300 text-[11px]">
                    {Object.entries(executionReport.foundResources).map(([k, v]) => (
                      <span key={k}>{k}: +{v}</span>
                    ))}
                    {Object.keys(executionReport.foundResources).length === 0 && <span>-</span>}
                  </div>
                </div>
              </div>

              {/* Ammo Added */}
              <div className="bg-slate-800/60 p-2.5 rounded-xl border border-slate-700/60 flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
                <span className="text-slate-400 text-[11px]">{language === 'ar' ? 'ذخيرة أضيفت للمخزن:' : 'Ammo added:'}</span>
                <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-slate-200 text-[11px]">
                  <span>{language === 'ar' ? 'مسامير' : 'Nails'}: +{executionReport.foundAmmo.nails || 0}</span>
                  <span>SMG: +{executionReport.foundAmmo.smg || 0}</span>
                  <span>{language === 'ar' ? 'شوزن' : 'Shells'}: +{executionReport.foundAmmo.shell || 0}</span>
                  <span>PKC: +{executionReport.foundAmmo.rifle || 0}</span>
                  <span>{language === 'ar' ? 'ماغنوم' : 'Magnum'}: +{executionReport.foundAmmo.magnum || 0}</span>
                  <span>AWM: +{executionReport.foundAmmo.awm || 0}</span>
                  <span>{language === 'ar' ? 'قنينة غاز' : 'Gas'}: +{executionReport.foundAmmo.gas || 0}</span>
                </div>
              </div>
            </div>

            {/* Sticky Actions Footer */}
            <div className="shrink-0 flex items-center gap-2 sm:gap-3 pt-3 border-t border-slate-800 mt-1">
              <button
                onClick={() => {
                  setShowReportModal(false);
                  setActiveTab('ARMORY'); // Take user straight to Armory to view their new weapon!
                }}
                className="flex-1 py-2.5 sm:py-3 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-white font-bold text-xs transition-colors flex items-center justify-center gap-1.5 shadow"
              >
                <Crosshair className="w-4 h-4 text-sky-400" />
                <span>{language === 'ar' ? 'تجهيز السلاح في المخزن' : 'Equip Weapon in Armory'}</span>
              </button>

              <button
                onClick={() => setShowReportModal(false)}
                className="flex-1 py-2.5 sm:py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs transition-colors flex items-center justify-center gap-1.5 shadow-lg shadow-amber-950/40"
              >
                <span>{language === 'ar' ? 'ممتاز، متابعة' : 'Done, Continue'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: ARMORY (EQUIP WEAPONS) */}
      {activeTab === 'ARMORY' && (
        <div className="bg-slate-900 border border-slate-700/80 rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Crosshair className="w-5 h-5 text-sky-400" />
                <span>{language === 'ar' ? 'مخزن الأسلحة وتجهيز العتاد' : 'Armory & Weapon Loadout'}</span>
              </h3>
              <p className="text-xs text-slate-400">
                {language === 'ar'
                  ? 'اختر سلاحك الأساسي والثانوي للقتال الليلي من الأسلحة التي عثرت عليها في السوبرماركت.'
                  : 'Equip your primary and secondary weapons from guns scavenged in the supermarket.'}
              </p>
            </div>

            {/* Ammo Stocks */}
            <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 bg-slate-800 px-3 py-1.5 rounded-lg border border-slate-700 text-xs font-mono">
              <span className="text-slate-400">{language === 'ar' ? 'مسامير' : 'Nails'}: <b className="text-slate-200">{ammoStock.nails ?? 0}</b></span>
              <span className="text-slate-400">SMG: <b className="text-slate-200">{ammoStock.smg ?? 0}</b></span>
              <span className="text-slate-400">{language === 'ar' ? 'شوزن' : 'Shells'}: <b className="text-slate-200">{ammoStock.shell ?? 0}</b></span>
              <span className="text-slate-400">PKC: <b className="text-slate-200">{ammoStock.rifle ?? 0}</b></span>
              <span className="text-slate-400">{language === 'ar' ? 'ماغنوم' : 'Magnum'}: <b className="text-amber-300">{ammoStock.magnum ?? 0}</b></span>
              <span className="text-slate-400">AWM: <b className="text-emerald-300">{ammoStock.awm ?? 0}</b></span>
              <span className="text-slate-400">{language === 'ar' ? 'قنينة غاز' : 'Gas'}: <b className="text-orange-300">{ammoStock.gas ?? 0}</b></span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {Object.values(allWeapons).map(w => {
              const isPrimary = activeWeapon.id === w.id;
              const isSecondary = secondaryWeapon?.id === w.id;
              const holderSurvivor = survivors.find(sv => sv.isRecruited && !sv.isDead && sv.equippedWeaponId === w.id);

              return (
                <div
                  key={`armory-card-${w.id}`}
                  className={`border rounded-xl p-4 flex flex-col justify-between transition-all ${
                    w.unlocked
                      ? isPrimary
                        ? 'bg-amber-950/20 border-amber-500 text-white shadow-md'
                        : isSecondary
                        ? 'bg-sky-950/20 border-sky-500 text-white shadow-md'
                        : 'bg-slate-800/80 border-slate-700 text-slate-200'
                      : 'bg-slate-900/60 border-slate-800 text-slate-600 opacity-60'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <h4 className="font-bold text-sm">
                        {language === 'ar' ? w.nameAr : w.name}
                      </h4>
                      <span className="text-[10px] font-mono uppercase text-slate-400">
                        {w.category}
                      </span>
                    </div>

                    {(w.id === 'pkc' || w.id === 'mp40' || w.id === 'nail_gun' || w.id === 'shotgun' || w.id === 'awm' || w.id === 'magnum' || w.id === 'flamethrower') && (
                      <div className="my-2 px-3 py-2 rounded-lg bg-slate-950/70 border border-slate-800/90 flex items-center justify-center">
                        <img
                          src={
                            w.id === 'pkc'
                              ? '/assets/sprites/pkc.png'
                              : w.id === 'mp40'
                              ? '/assets/sprites/mp40.png'
                              : w.id === 'shotgun'
                              ? '/assets/sprites/shotgun.png'
                              : w.id === 'awm'
                              ? '/assets/sprites/awm.png'
                              : w.id === 'magnum'
                              ? '/assets/sprites/magnum.png'
                              : w.id === 'flamethrower'
                              ? '/assets/sprites/flamethrower.png'
                              : '/assets/sprites/nail_gun.png'
                          }
                          alt={w.name}
                          style={{ imageRendering: 'pixelated' }}
                          className="w-full h-14 object-contain select-none"
                        />
                      </div>
                    )}

                    <p className="text-xs text-slate-400 mb-3 leading-relaxed">
                      {language === 'ar' ? w.descriptionAr : w.description}
                    </p>

                    <div className="grid grid-cols-2 gap-2 text-[11px] font-mono text-slate-300 bg-slate-950/70 p-2.5 rounded-lg mb-3 border border-slate-800">
                      <div>
                        <span className="text-slate-400 block text-[9px]">{language === 'ar' ? 'الدمج / الضرر:' : 'Damage:'}</span>
                        <b className="text-amber-400 text-xs">💥 {w.damage * w.pellets}</b>
                      </div>
                      <div>
                        <span className="text-slate-400 block text-[9px]">{language === 'ar' ? 'سعة الخزنة:' : 'Clip Size:'}</span>
                        <b className="text-sky-400 text-xs">🎯 {w.clipSize} {language === 'ar' ? 'طلقة' : 'rds'}</b>
                      </div>
                      <div>
                        <span className="text-slate-400 block text-[9px]">{language === 'ar' ? 'الرصيد بالمخزن:' : 'Stock Reserve:'}</span>
                        <b className="text-emerald-400 text-xs">📦 {w.ammoType === 'none' ? '∞' : (ammoStock[w.ammoType as keyof AmmoStock] ?? 0)}</b>
                      </div>
                      <div>
                        <span className="text-slate-400 block text-[9px]">{language === 'ar' ? 'نمط الإطلاق:' : 'Fire Mode:'}</span>
                        <b className="text-slate-300 text-[10px]">
                          {w.isAutomatic 
                            ? (language === 'ar' ? 'آلي رشاش' : 'Auto') 
                            : w.category === 'shotgun' 
                            ? (language === 'ar' ? 'ضخ يدوي' : 'Pump') 
                            : (language === 'ar' ? 'نصف آلي' : 'Semi-Auto')}
                        </b>
                      </div>
                    </div>
                  </div>

                    {holderSurvivor && (
                      <div className="mb-2.5 px-2.5 py-1 rounded-md bg-emerald-950/40 border border-emerald-700/50 text-[11px] text-emerald-300 flex items-center justify-between">
                        <span>🤝 {language === 'ar' ? `بحوزة الناجي: ${holderSurvivor.nameAr}` : `Carried by: ${holderSurvivor.name}`}</span>
                      </div>
                    )}

                  {w.unlocked ? (
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => {
                          audio.playMechanicalClick();
                          if (secondaryWeapon?.id === w.id) {
                            setSecondaryWeapon(activeWeapon.id === w.id ? null : activeWeapon);
                          }
                          setActiveWeapon(w);
                        }}
                        disabled={isPrimary}
                        className={`flex-1 py-1.5 rounded-lg font-bold text-xs transition-colors ${
                          isPrimary
                            ? 'bg-amber-500 text-slate-950 cursor-default'
                            : 'bg-slate-700 hover:bg-slate-600 text-slate-200'
                        }`}
                      >
                        {isPrimary ? (language === 'ar' ? 'سلاح أساسي' : 'Primary') : (language === 'ar' ? 'تحديد كأساسي' : 'Set Primary')}
                      </button>

                      <button
                        onClick={() => {
                          audio.playMechanicalClick();
                          if (activeWeapon.id === w.id) {
                            return;
                          }
                          setSecondaryWeapon(w);
                        }}
                        disabled={isSecondary || isPrimary}
                        className={`flex-1 py-1.5 rounded-lg font-bold text-xs transition-colors ${
                          isSecondary
                            ? 'bg-sky-500 text-slate-950 cursor-default'
                            : 'bg-slate-700 hover:bg-slate-600 text-slate-200 disabled:opacity-40'
                        }`}
                      >
                        {isSecondary ? (language === 'ar' ? 'سلاح ثانوي' : 'Secondary') : (language === 'ar' ? 'تحديد كثانوي' : 'Set Secondary')}
                      </button>
                    </div>
                  ) : (
                    <div className="text-center py-2 text-xs font-mono text-amber-500/80 bg-amber-950/20 border border-dashed border-amber-900/60 rounded-lg">
                      🔒 {language === 'ar' ? 'يتطلب تخصيص 5 ساعات في مستودع الأسلحة بالنهار لفتحه' : 'Requires allocating 5h in Weapons Warehouse during daytime'}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 3: CRAFTING WORKSHOP */}
      {activeTab === 'CRAFTING' && (
        <div className="bg-slate-900 border border-slate-700/80 rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Hammer className="w-5 h-5 text-amber-400" />
                <span>{language === 'ar' ? 'طاولة التصنيع والتركيب' : 'Crafting Workbench'}</span>
              </h3>
              <p className="text-xs text-slate-400">
                {language === 'ar'
                  ? 'اصنع زجاجات المولوتوف، قنابل الأنابيب، ترقيات المتاريس، والحقائب الطبية.'
                  : 'Craft Molotov cocktails, pipe bombs, barbed wire upgrades, and medical kits.'}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {CRAFTING_RECIPES.map(recipe => {
              const affordable = canCraft(recipe);
              return (
                <div 
                  key={recipe.id}
                  className="bg-slate-800/80 border border-slate-700 rounded-xl p-4 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <h4 className="font-bold text-slate-100 text-sm">
                        {language === 'ar' ? recipe.nameAr : recipe.name}
                      </h4>
                      <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-900 text-slate-300 border border-slate-700">
                        {recipe.category}
                      </span>
                    </div>

                    <p className="text-xs text-slate-400 mb-3">
                      {language === 'ar' ? recipe.descriptionAr : recipe.description}
                    </p>

                    <div className="flex flex-wrap items-center gap-2 mb-3">
                      <span className="text-[11px] text-slate-500">{language === 'ar' ? 'المتطلبات:' : 'Cost:'}</span>
                      {Object.entries(recipe.cost).map(([res, amount]) => {
                        const current = resources[res as ResourceId] || 0;
                        const hasEnough = current >= (amount || 0);
                        return (
                          <span 
                            key={res} 
                            className={`text-xs px-2 py-0.5 rounded border font-mono ${
                              hasEnough 
                                ? 'bg-slate-900 border-slate-700 text-slate-300' 
                                : 'bg-red-950/40 border-red-800 text-red-400'
                            }`}
                          >
                            {res}: {current}/{amount}
                          </span>
                        );
                      })}
                    </div>
                  </div>

                  <button
                    onClick={() => handleCraft(recipe)}
                    disabled={!affordable}
                    className="w-full py-2 px-3 rounded-lg bg-amber-500 hover:bg-amber-400 disabled:bg-slate-800 disabled:text-slate-600 disabled:border-slate-700 text-slate-950 font-bold text-xs flex items-center justify-center gap-2 transition-colors border border-amber-600"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>{language === 'ar' ? 'صناعة العنصر' : 'Craft Item'}</span>
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 4: SURVIVORS TEAM */}
      {activeTab === 'SURVIVORS' && (
        <div className="bg-slate-900 border border-slate-700/80 rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Users className="w-5 h-5 text-emerald-400" />
                <span>{language === 'ar' ? 'فريق المدافعين وشؤون البقاء' : 'Defenders & Survival'}</span>
              </h3>
              <p className="text-xs text-slate-400">
                {language === 'ar'
                  ? 'اطعم واسقِ رفاقك بالمعلبات والمياه لمنع الإرهاق. استخدم الحقائب الطبية لعلاج المصابين.'
                  : 'Feed and hydrate defenders to prevent fatigue. Use first aid kits to heal injuries.'}
              </p>
            </div>

            <div className="flex items-center gap-2 bg-slate-800 px-3 py-1.5 rounded-lg border border-slate-700 text-xs">
              <span className="text-slate-300">{language === 'ar' ? 'الحقائب المتوفرة:' : 'Medkits:'}</span>
              <span className="font-mono font-bold text-emerald-400">{firstAidKitCount}</span>
            </div>
          </div>

          {survivors.every(s => !s.isRecruited) && (
            <div className="bg-slate-800/90 border border-amber-500/40 rounded-xl p-3.5 mb-4 flex items-center gap-3 text-xs text-amber-200">
              <span className="text-2xl">🔒</span>
              <div>
                <p className="font-bold text-white mb-0.5">
                  {language === 'ar' ? 'لا توجد قدرة خارقة مجهزة حالياً' : 'No Ultimate Ability Equipped'}
                </p>
                <p className="text-slate-300">
                  {language === 'ar'
                    ? 'تبدأ الدفاع بدون أي قدرة. خصص 10 ساعات في خريطة النهار لإنقاذ براق أو شهد لفتح قدرتهما فوراً!'
                    : 'You start defense with no ability. Spend 10 hours in daytime to rescue Baraq or Shahd and unlock their ultimate ability!'}
                </p>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Player Card */}
            <div className="bg-slate-800/90 border border-amber-500/50 rounded-xl p-4">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <div className="w-9 h-9 rounded-full bg-amber-500/20 border border-amber-500/50 flex items-center justify-center font-bold text-amber-400">
                    P1
                  </div>
                  <div>
                    <h4 className="font-bold text-white text-sm">
                      {language === 'ar' ? 'أنت (قائد الدفاع)' : 'You (Leader)'}
                    </h4>
                    <span className="text-[11px] text-amber-400">
                      {language === 'ar' ? 'الناجي المتمرس' : 'Hardened Survivor'}
                    </span>
                  </div>
                </div>

                <button
                  onClick={() => handleUseMedkit('player')}
                  disabled={firstAidKitCount <= 0 || playerHealth >= maxPlayerHealth}
                  className="px-2.5 py-1 rounded bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-700 text-white text-xs font-semibold disabled:opacity-40 transition-colors"
                >
                  🩹 {language === 'ar' ? 'علاج (+55)' : 'Heal (+55)'}
                </button>
              </div>

              <div className="space-y-1 mb-3">
                <div className="flex justify-between text-xs text-slate-300">
                  <span>{language === 'ar' ? 'الصحة:' : 'Health:'}</span>
                  <span className="font-mono font-bold text-red-400">{playerHealth} / {maxPlayerHealth}</span>
                </div>
                <div className="w-full bg-slate-950 rounded-full h-2 overflow-hidden border border-slate-800">
                  <div 
                    className="bg-red-500 h-full transition-all"
                    style={{ width: `${Math.round((playerHealth / maxPlayerHealth) * 100)}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Recruited Survivors Cards */}
            {survivors.map(s => (
              <div 
                key={s.id}
                className={`border rounded-xl p-4 ${
                  s.isRecruited
                    ? 'bg-slate-800/90 border-slate-700'
                    : 'bg-slate-900/60 border-slate-800 opacity-60'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    {s.id === 'layla' ? (
                      <div className="w-10 h-11 rounded-lg bg-slate-900 border border-emerald-500/50 overflow-hidden flex items-center justify-center shrink-0">
                        <img
                          src="/assets/sprites/shahd_pharmacist.png"
                          alt={s.name}
                          referrerPolicy="no-referrer"
                          style={{ imageRendering: 'pixelated' }}
                          className="w-full h-full object-cover object-top scale-125"
                        />
                      </div>
                    ) : s.id === 'omar' ? (
                      <div className="w-10 h-11 rounded-lg bg-slate-900 border border-sky-500/50 overflow-hidden flex items-center justify-center shrink-0">
                        <img
                          src="/assets/sprites/baraq_security.png"
                          alt={s.name}
                          referrerPolicy="no-referrer"
                          style={{ imageRendering: 'pixelated' }}
                          className="w-full h-full object-cover object-top scale-125"
                        />
                      </div>
                    ) : (
                      <div className="w-9 h-9 rounded-full bg-sky-500/20 border border-sky-500/50 flex items-center justify-center font-bold text-sky-400 text-sm">
                        {s.name.charAt(0)}
                      </div>
                    )}
                    <div>
                      <h4 className="font-bold text-white text-sm">
                        {language === 'ar' ? s.nameAr : s.name}
                      </h4>
                      <span className="text-[11px] text-slate-400">
                        {language === 'ar' ? s.roleAr : s.role}
                      </span>
                    </div>
                  </div>

                  {s.isRecruited && !s.isDead && (
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => handleGiveFood(s.id)}
                        disabled={resources.food <= 0 || s.hunger >= 95}
                        className="p-1.5 rounded bg-slate-700 hover:bg-slate-600 disabled:opacity-40 text-xs"
                        title="Give Food"
                      >
                        🥫
                      </button>
                      <button
                        onClick={() => handleGiveWater(s.id)}
                        disabled={resources.water <= 0 || s.thirst >= 95}
                        className="p-1.5 rounded bg-slate-700 hover:bg-slate-600 disabled:opacity-40 text-xs"
                        title="Give Water"
                      >
                        💧
                      </button>
                      <button
                        onClick={() => handleUseMedkit(s.id)}
                        disabled={firstAidKitCount <= 0 || s.health >= s.maxHealth}
                        className="p-1.5 rounded bg-emerald-700 hover:bg-emerald-600 disabled:opacity-40 text-xs"
                        title="Heal"
                      >
                        🩹
                      </button>
                    </div>
                  )}
                </div>

                {s.isRecruited ? (
                  <div>
                    <div className="grid grid-cols-2 gap-2 text-xs mb-2">
                      <div>
                        <div className="flex justify-between text-[11px] text-slate-400 mb-0.5">
                          <span>{language === 'ar' ? 'الشبع:' : 'Hunger:'}</span>
                          <span className="font-mono">{s.hunger}%</span>
                        </div>
                        <div className="w-full bg-slate-950 rounded-full h-1.5 overflow-hidden">
                          <div 
                            className={`h-full ${s.hunger < 30 ? 'bg-red-500' : 'bg-amber-500'}`}
                            style={{ width: `${s.hunger}%` }}
                          />
                        </div>
                      </div>

                      <div>
                        <div className="flex justify-between text-[11px] text-slate-400 mb-0.5">
                          <span>{language === 'ar' ? 'الارتواء:' : 'Thirst:'}</span>
                          <span className="font-mono">{s.thirst}%</span>
                        </div>
                        <div className="w-full bg-slate-950 rounded-full h-1.5 overflow-hidden">
                          <div 
                            className={`h-full ${s.thirst < 30 ? 'bg-red-500' : 'bg-sky-500'}`}
                            style={{ width: `${s.thirst}%` }}
                          />
                        </div>
                      </div>
                    </div>

                    <p className="text-[11px] text-emerald-400 bg-emerald-950/30 p-2 rounded border border-emerald-800/40 mb-2">
                      ⚡ {language === 'ar' ? s.perkAr : s.perkEn}
                    </p>

                    {/* Active Ability Equip Button */}
                    <div className="pt-2 border-t border-slate-700/80 flex items-center justify-between">
                      <div className="flex items-center gap-1.5 text-xs text-amber-300">
                        <Zap className="w-3.5 h-3.5 text-amber-400" />
                        <span className="font-semibold">{language === 'ar' ? s.abilityNameAr : s.name}</span>
                      </div>
                      <button
                        onClick={() => {
                          audio.playMechanicalClick();
                          setEquippedAbilityId(s.abilityId);
                        }}
                        className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                          equippedAbilityId === s.abilityId
                            ? 'bg-amber-500 text-slate-950 font-black shadow-md'
                            : 'bg-slate-700 hover:bg-slate-600 text-slate-200'
                        }`}
                      >
                        {equippedAbilityId === s.abilityId
                          ? (language === 'ar' ? '✓ مجهزة للقتال' : '✓ Equipped')
                          : (language === 'ar' ? 'تجهيز هذه القدرة' : 'Equip Ability')}
                      </button>
                    </div>

                    {/* Survivor Weapon Assignment (1 Scavenged Weapon Slot — requires 1 Token Boss Perk) */}
                    {!s.isDead && (() => {
                      const arsenalUnlocked = unlockedBossPerks.includes('survivor_arsenal');
                      const assignableWeapons = Object.values(allWeapons).filter(
                        w => w.unlocked && w.ammoType !== 'none'
                      );
                      const equippedWeapon = s.equippedWeaponId ? allWeapons[s.equippedWeaponId] : null;

                      return (
                        <div className="mt-2.5 pt-2.5 border-t border-slate-700/80">
                          <div className="flex items-center justify-between gap-2 mb-2">
                            <div className="flex items-center gap-1.5 text-xs text-sky-300 font-bold">
                              <span>🔫</span>
                              <span>{language === 'ar' ? 'سلاح الناجي (سلاح واحد)' : 'Survivor Weapon (1 Slot)'}</span>
                            </div>
                            {arsenalUnlocked && equippedWeapon && (
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-500/20 border border-emerald-500/50 text-emerald-300">
                                {language === 'ar' ? equippedWeapon.nameAr : equippedWeapon.name}
                              </span>
                            )}
                          </div>

                          {!arsenalUnlocked ? (
                            <div className="bg-slate-950/75 border border-slate-800 rounded-lg p-2.5 flex items-center justify-between gap-2 text-[11px]">
                              <div className="flex items-center gap-2 text-slate-400">
                                <Lock className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                                <span>
                                  {language === 'ar'
                                    ? 'مقفول — افتح ميزة تسليح الناجين بـ 1 توكن من خانة التطوير'
                                    : 'Locked — Unlock in Upgrades tab for 1 Token'}
                                </span>
                              </div>
                              <button
                                type="button"
                                onClick={() => {
                                  audio.playMechanicalClick();
                                  setActiveTab('BOSS_UPGRADES');
                                }}
                                className="px-2 py-1 rounded bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/50 text-amber-300 font-bold shrink-0"
                              >
                                {language === 'ar' ? 'التطوير 🪙' : 'Upgrades 🪙'}
                              </button>
                            </div>
                          ) : (
                            <div className="space-y-2">
                              <p className="text-[10px] text-slate-400 leading-relaxed">
                                {language === 'ar'
                                  ? 'اختر سلاحاً واحداً حصلت عليه بالبحث بشرط أنك لا تستعمله الآن:'
                                  : 'Pick 1 unlocked weapon you are not currently using:'}
                              </p>
                              <div className="grid grid-cols-2 gap-1.5">
                                {assignableWeapons.map(w => {
                                  const usedByPlayer = activeWeapon.id === w.id || secondaryWeapon?.id === w.id;
                                  const isSelected = s.equippedWeaponId === w.id;
                                  const heldByOther = survivors.find(
                                    other => other.id !== s.id && other.isRecruited && !other.isDead && other.equippedWeaponId === w.id
                                  );

                                  return (
                                    <button
                                      key={`${s.id}-weap-${w.id}`}
                                      type="button"
                                      disabled={usedByPlayer}
                                      onClick={() => {
                                        if (usedByPlayer) return;
                                        audio.playMechanicalClick();
                                        onAssignSurvivorWeapon?.(s.id, isSelected ? null : w.id);
                                      }}
                                      className={`px-2 py-1.5 rounded-lg border text-right flex items-center gap-1.5 text-[11px] transition-all ${
                                        isSelected
                                          ? 'bg-emerald-600/25 border-emerald-400 text-emerald-200 font-bold shadow-sm'
                                          : usedByPlayer
                                          ? 'bg-slate-900/70 border-slate-800 text-slate-500 opacity-55 cursor-not-allowed'
                                          : 'bg-slate-900/90 hover:bg-slate-700/80 border-slate-700 text-slate-200'
                                      }`}
                                    >
                                      <img
                                        src={`/assets/sprites/${w.id}.png`}
                                        alt={w.name}
                                        style={{ imageRendering: 'pixelated' }}
                                        className="w-7 h-4 object-contain shrink-0 pointer-events-none"
                                      />
                                      <div className="min-w-0 flex-1">
                                        <div className="truncate font-semibold">
                                          {language === 'ar' ? w.nameAr : w.name}
                                        </div>
                                        <div className="text-[9px] text-slate-400 truncate">
                                          {usedByPlayer
                                            ? (language === 'ar' ? 'تستعمله أنت حالياً' : 'Used by you')
                                            : isSelected
                                            ? (language === 'ar' ? '✓ يحمله الآن (اضغط للإزالة)' : '✓ Equipped (tap to remove)')
                                            : heldByOther
                                            ? (language === 'ar' ? `مع ${heldByOther.nameAr}` : `With ${heldByOther.name}`)
                                            : (language === 'ar' ? 'جاهز للتسليم' : 'Available')}
                                        </div>
                                      </div>
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })()}
                  </div>
                ) : (
                  <p className="text-xs text-slate-500 italic">
                    {language === 'ar' 
                      ? 'مفقود داخل أروقة السوبرماركت... خصص 10 ساعات كاملة في نفس اليوم في خانة إنقاذ الناجين للعثور عليه.'
                      : 'Missing in the supermarket... Allocate 10 full hours on the same day to rescue.'}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 5: BOSS TOKENS & MASTER UPGRADES */}
      {activeTab === 'BOSS_UPGRADES' && (
        <div className="bg-slate-900 border border-amber-500/40 rounded-xl p-5 flex flex-col gap-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Trophy className="w-5 h-5 text-amber-400" />
                <span>
                  {language === 'ar'
                    ? 'نظام التوكن وترقيات الزعماء'
                    : 'Boss Token Mastery System'}
                </span>
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                {language === 'ar'
                  ? 'يفتح عند قتل الزعيم الأول. كل زعيم تقتله يمنحك +1 توكن (ترك الزعيم حياً مثل زعيم الكلاب لا يمنحك أي توكن).'
                  : 'Unlocks when you kill your 1st Boss. Each killed boss awards +1 Token (sparing a boss like Blind Dog grants 0 Tokens).'}
              </p>
            </div>

            <div className={`flex items-center gap-2 px-4 py-2 rounded-xl border font-mono text-sm font-black shrink-0 ${
              bossSystemUnlocked
                ? 'bg-amber-500/15 border-amber-400/70 text-amber-300'
                : 'bg-slate-800/80 border-slate-700 text-slate-400'
            }`}>
              <span>🪙</span>
              <span>
                {language === 'ar'
                  ? `التوكن المتاح: ${bossTokens}`
                  : `Available Tokens: ${bossTokens}`}
              </span>
            </div>
          </div>

          {!bossSystemUnlocked ? (
            <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-8 text-center flex flex-col items-center gap-3">
              <div className="w-14 h-14 rounded-2xl bg-slate-900 border border-slate-700 flex items-center justify-center text-slate-400">
                <Lock className="w-7 h-7" />
              </div>
              <h4 className="text-base font-bold text-white">
                {language === 'ar'
                  ? 'النظام مقفل — اهزم الزعيم الأول لفتحه!'
                  : 'System Locked — Defeat the 1st Boss to Unlock!'}
              </h4>
              <p className="text-xs text-slate-400 max-w-md leading-relaxed">
                {language === 'ar'
                  ? 'عندما تقتل الزعيم الأول (الزعيم الأكول في الليلة 3) سيفتح هذا النظام فوراً وتحصل على أول توكن لتطوير قدرات القتال والأسلحة والناجين.'
                  : 'Killing your first boss (Glutton Boss on Night 3) unlocks this upgrade tree and awards your first Boss Token.'}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {BOSS_PERKS.map(perk => {
                const isUnlocked = unlockedBossPerks.includes(perk.id);
                const canAfford = bossTokens >= perk.tokenCost;

                return (
                  <div
                    key={perk.id}
                    className={`border rounded-xl p-4 flex flex-col justify-between gap-3 transition-all ${
                      isUnlocked
                        ? 'bg-emerald-950/25 border-emerald-500/60 shadow-inner'
                        : 'bg-slate-800/80 border-slate-700 hover:border-amber-500/50'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3">
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-xl shrink-0 border ${
                          isUnlocked
                            ? 'bg-emerald-500/20 border-emerald-500/50'
                            : 'bg-amber-500/15 border-amber-500/40'
                        }`}>
                          {perk.icon}
                        </div>
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <h4 className="font-bold text-sm text-white">
                              {language === 'ar' ? perk.nameAr : perk.name}
                            </h4>
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${
                              isUnlocked
                                ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300'
                                : 'bg-amber-500/15 border-amber-500/40 text-amber-300'
                            }`}>
                              {language === 'ar' ? perk.shortTagAr : perk.shortTag}
                            </span>
                          </div>
                          <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">
                            {language === 'ar' ? perk.descriptionAr : perk.description}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-slate-700/70">
                      <span className="text-[11px] font-mono text-amber-300 font-bold">
                        {language === 'ar' ? `التكلفة: ${perk.tokenCost} توكن 🪙` : `Cost: ${perk.tokenCost} Token 🪙`}
                      </span>

                      {isUnlocked ? (
                        <div className="flex items-center gap-2 flex-wrap">
                          {perk.id === 'mine_mastery' && (
                            <button
                              type="button"
                              onClick={() => setIsMinePlannerOpen(true)}
                              className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-xs flex items-center gap-1 transition-all"
                            >
                              <MapPin className="w-3.5 h-3.5" />
                              <span>{language === 'ar' ? 'فتح خريطة الألغام' : 'Open Mine Map'}</span>
                            </button>
                          )}
                          <span className="px-3 py-1.5 rounded-lg bg-emerald-600/25 border border-emerald-500/60 text-emerald-300 text-xs font-extrabold flex items-center gap-1.5">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>{language === 'ar' ? 'مفعّل دائماً' : 'Active'}</span>
                          </span>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onUnlockBossPerk?.(perk.id)}
                          disabled={!canAfford}
                          className="px-3.5 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 disabled:bg-slate-700 text-slate-950 disabled:text-slate-400 font-extrabold text-xs transition-all disabled:opacity-50 active:scale-95"
                        >
                          {canAfford
                            ? (language === 'ar'
                                ? `تطوير (${perk.tokenCost} توكن 🪙)`
                                : `Unlock (${perk.tokenCost} ${perk.tokenCost > 1 ? 'Tokens' : 'Token'} 🪙)`)
                            : (language === 'ar'
                                ? `تحتاج ${perk.tokenCost} توكن 🪙`
                                : `Need ${perk.tokenCost} ${perk.tokenCost > 1 ? 'Tokens' : 'Token'} 🪙`)}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      <TacticalMinePlannerModal
        isOpen={isMinePlannerOpen}
        onClose={() => setIsMinePlannerOpen(false)}
        mines={plannedTacticalMines}
        onSaveMines={next => setPlannedTacticalMines?.(next)}
        onSaveAndStartNight={next => {
          setPlannedTacticalMines?.(next);
          onStartNight();
        }}
        language={language}
        day={day}
      />

      {/* Animated 12-Hour Sun-to-Moon Workbench Crafting Cutscene */}
      {showSprayerCutscene && (
        <AcidNeutralizerCutscene
          language={language}
          onComplete={() => {
            setShowSprayerCutscene(false);
            onAcidNeutralizerCrafted?.();
          }}
        />
      )}
    </div>
  );
};
