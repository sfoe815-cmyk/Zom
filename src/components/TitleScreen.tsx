import React, { useState } from 'react';
import { Language, WeaponId, ZombieType, DeveloperGameConfig } from '../types/game';
import { INITIAL_WEAPONS, INITIAL_SURVIVORS } from '../data/gameData';
import { Shield, Crosshair, Wrench, Play, Globe, RotateCw, X, Check, Users, Moon, AlertTriangle, Plus, Minus, Skull, ShieldOff } from 'lucide-react';
import supermarketCoverImage from '../assets/images/supermarket_game_cover_1793184846233.jpg';
import hospitalTrapBaitImg from '../assets/images/hospital_armored_horde_v4_1796044231328.jpg';
import ratsBurstArmorImg from '../assets/images/hospital_fat_bait_rats_v4_1796044231935.jpg';
import friendlyFireNeckImg from '../assets/images/hospital_rats_friendly_fire_v2_1796044248789.jpg';
import armoredTurnedZombiesImg from '../assets/images/hospital_armored_turned_v3_1796044229870.jpg';

interface TitleScreenProps {
  onStartGame: (mode: 'CAMPAIGN' | 'ENDLESS') => void;
  onStartDeveloperGame: (config: DeveloperGameConfig) => void;
  onContinueGame: () => void;
  hasSave: boolean;
  savedNightDay?: number;
  language: Language;
  setLanguage: (lang: Language) => void;
}

const WEAPON_LIST = Object.values(INITIAL_WEAPONS);

const DEV_ZOMBIE_OPTIONS: { type: ZombieType; nameAr: string; nameEn: string; descAr: string; descEn: string }[] = [
  { type: 'shopper', nameAr: 'زومبي عادي', nameEn: 'Normal Zombie', descAr: 'يمتلك أنيميشن عض الرقبة عند هدم الحصن', descEn: 'Neck-bite death finisher when fort falls' },
  { type: 'dog', nameAr: 'كلب زومبي', nameEn: 'Zombie Dog', descAr: 'سريع الحركة وهجوم شرس', descEn: 'Fast rusher & relentless bites' },
  { type: 'fat_zombie', nameAr: 'زومبي سمين', nameEn: 'Fat Zombie', descAr: 'صحة عالية وضربة ثقيلة', descEn: 'Heavy tank with high HP' },
  { type: 'armored_swat', nameAr: 'زومبي مدرع', nameEn: 'Armored SWAT Zombie', descAr: 'بطيء جداً ودرع تكتيكي ثقيل (يظهر ليالي 13-14)', descEn: 'Very slow heavy tactical armor unit (Nights 13-14)' },
  { type: 'spitter', nameAr: 'زومبي باصق', nameEn: 'Spitter Zombie', descAr: 'يبصق حمضاً عن بُعد كل 4 ثوانٍ', descEn: 'Ranged acid spitter every 4s' },
  { type: 'boss_glutton', nameAr: 'الزعيم الأكول', nameEn: 'Glutton Boss', descAr: 'زعيم الليلة 3 الضخم', descEn: 'Night 3 giant boss' },
  { type: 'boss_dog', nameAr: 'زعيم الكلاب', nameEn: 'Cerberus Dog Boss', descAr: 'زعيم الليلة 6 بثلاثة رؤوس', descEn: 'Night 6 three-headed boss' },
  { type: 'boss_woman', nameAr: 'زعيمة المرأة', nameEn: 'Crawler Woman Boss', descAr: 'زعيمة الليلة 9 الزاحفة على أربع', descEn: 'Night 9 quadruped crawler boss' },
  { type: 'boss_two_arms', nameAr: 'زعيم المعضل', nameEn: 'Muscular Boss', descAr: 'زعيم الليلة 12 المنيع ذو العضلات والذراعين الضخمتين', descEn: 'Night 12 armored muscular boss' },
  { type: 'boss_armored', nameAr: 'المدرع', nameEn: 'The Armored Boss', descAr: 'زعيم الليلة 15 صاحب الدرع (8000) والرأس (1500)', descEn: 'Night 15 riot-shield half-zombie boss' }
];

function getDevZombieStats(type: ZombieType, day: number): { hpText: string; dmgAr: string; dmgEn: string } {
  switch (type) {
    case 'shopper':
      return { hpText: `${50 + day * 10}`, dmgAr: '3 / كل 3ث', dmgEn: '3 / 3s' };
    case 'dog':
      return { hpText: `${42 + day * 8}`, dmgAr: '5 / كل 2.5ث', dmgEn: '5 / 2.5s' };
    case 'fat_zombie':
      return { hpText: `${135 + day * 20}`, dmgAr: '7 / كل 5ث', dmgEn: '7 / 5s' };
    case 'armored_swat':
      return { hpText: '2000', dmgAr: '12 / كل 4.2ث (بطيء جداً)', dmgEn: '12 / 4.2s (Very Slow)' };
    case 'spitter': {
      const dmg = 12 + day * 2;
      return { hpText: `${68 + day * 12}`, dmgAr: `${dmg} (حمض 15% حصن)`, dmgEn: `${dmg} (15% Fort Acid)` };
    }
    case 'boss_glutton':
      return { hpText: '7000', dmgAr: '28 / كل 1.1ث', dmgEn: '28 / 1.1s' };
    case 'boss_dog':
      return { hpText: '5000 (2×2500)', dmgAr: '28 + حمض 15', dmgEn: '28 + 15 Acid' };
    case 'boss_woman':
      return { hpText: '3000', dmgAr: '24 / كل 1.2ث', dmgEn: '24 / 1.2s' };
    case 'boss_two_arms':
      return { hpText: 'منيع (RBG)', dmgAr: 'يرمي الزومبي كل 3ث', dmgEn: 'Throws Zombies / 3s' };
    case 'boss_armored':
      return { hpText: 'درع 8000 + رأس 1500', dmgAr: 'يحمي 20 زومبي خلفه', dmgEn: 'Shields 20 zombies behind' };
    default:
      return { hpText: `${50 + day * 10}`, dmgAr: '3', dmgEn: '3' };
  }
}

export const TitleScreen: React.FC<TitleScreenProps> = ({
  onStartGame,
  onStartDeveloperGame,
  onContinueGame,
  hasSave,
  savedNightDay,
  language,
  setLanguage
}) => {
  const [isDevOpen, setIsDevOpen] = useState(false);
  const [devTab, setDevTab] = useState<'setup' | 'dialogues'>('setup');
  const [devDay, setDevDay] = useState<number>(1);
  const [selectedWeaponIds, setSelectedWeaponIds] = useState<WeaponId[]>(['nail_gun', 'knife']);
  const [selectedSurvivorIds, setSelectedSurvivorIds] = useState<string[]>([]);
  const [spawnMode, setSpawnMode] = useState<'normal' | 'single'>('normal');
  const [singleZombieType, setSingleZombieType] = useState<ZombieType>('shopper');
  const [zeroBarricade, setZeroBarricade] = useState<boolean>(false);

  const isAr = language === 'ar';

  const toggleWeapon = (id: WeaponId) => {
    setSelectedWeaponIds(prev => {
      if (prev.includes(id)) {
        return prev.filter(w => w !== id);
      }
      if (prev.length >= 2) {
        return prev;
      }
      return [...prev, id];
    });
  };

  const toggleSurvivor = (id: string) => {
    setSelectedSurvivorIds(prev =>
      prev.includes(id) ? prev.filter(s => s !== id) : [...prev, id]
    );
  };

  const handleLaunchDev = () => {
    if (selectedWeaponIds.length === 0) return;
    onStartDeveloperGame({
      day: devDay,
      weaponIds: selectedWeaponIds.slice(0, 2),
      survivorIds: selectedSurvivorIds,
      spawnMode,
      singleZombieType: spawnMode === 'single' ? singleZombieType : undefined,
      zeroBarricade
    });
  };

  return (
    <div 
      className="relative w-full max-w-5xl mx-auto rounded-2xl overflow-hidden border border-slate-700/80 shadow-2xl bg-slate-950 flex flex-col"
      dir={isAr ? 'rtl' : 'ltr'}
    >
      {/* Hero Visual Area with Cover Art */}
      <div className="relative w-full aspect-[16/8] sm:aspect-[16/7] overflow-hidden">
        <img
          src={supermarketCoverImage}
          alt="Aisle of the Dead: Supermarket Last Stand"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/60 to-transparent" />

        {/* Language switch button in top corner */}
        <div className="absolute top-4 end-4 z-10">
          <button
            onClick={() => setLanguage(isAr ? 'en' : 'ar')}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-black/60 hover:bg-black/80 backdrop-blur-md border border-slate-700 text-xs text-white font-medium transition-colors"
          >
            <Globe className="w-3.5 h-3.5 text-amber-400" />
            <span>{isAr ? 'English' : 'العربية'}</span>
          </button>
        </div>

        {/* Game Title overlay */}
        <div className="absolute bottom-6 inset-x-6 flex flex-col items-start gap-2">
          <div className="flex items-center gap-2 text-xs font-mono text-amber-400 font-bold uppercase tracking-wider">
            <Shield className="w-4 h-4" />
            <span>{isAr ? 'مستوحاة من أسطورة المتصفح The Last Stand' : 'Inspired by the Flash classic The Last Stand'}</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight drop-shadow-md">
            {isAr ? 'سوبرماركت الموتى: الوقفة الأخيرة' : 'Aisle of the Dead: Supermarket Stand'}
          </h1>

          <p className="text-sm sm:text-base text-slate-300 max-w-2xl leading-relaxed">
            {isAr
              ? 'صمد متاريس عربات التسوق، نظّم ساعات النهار لتمشيط أروقة السوبرماركت، اصنع الأسلحة والمولوتوف، وأنقذ الناجين حتى وصول مروحية الإخلاء على السطح في اليوم العشرين!'
              : 'Defend your shopping cart barricade, allocate daylight hours to scavenge store aisles, craft improvised weapons & Molotovs, and hold until the Day 20 rooftop extraction!'}
          </p>
        </div>
      </div>

      {/* Action Buttons & Game Controls */}
      <div className="p-6 bg-slate-950 flex flex-col sm:flex-row items-stretch sm:items-start justify-between gap-6 border-t border-slate-800">
        {/* Buttons */}
        <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-start gap-3">
          <button
            onClick={onContinueGame}
            disabled={!hasSave}
            className={`w-full sm:w-auto px-6 py-3.5 font-bold text-base rounded-xl border flex items-center justify-center gap-2.5 transition-all ${
              hasSave
                ? 'bg-emerald-600 hover:bg-emerald-500 border-emerald-400 text-white shadow-lg shadow-emerald-950/60 transform hover:-translate-y-0.5 active:translate-y-0 cursor-pointer'
                : 'bg-slate-900/70 border-slate-800 text-slate-500 opacity-45 cursor-not-allowed'
            }`}
          >
            <RotateCw className="w-5 h-5" />
            <span>{isAr ? 'إكمال اللعبة' : 'Continue'}</span>
            {hasSave && savedNightDay !== undefined && (
              <span className="text-xs font-mono px-2 py-0.5 rounded bg-black/40 text-emerald-200">
                {isAr ? `الليلة ${savedNightDay}` : `Night ${savedNightDay}`}
              </span>
            )}
          </button>

          <button
            onClick={() => onStartGame('CAMPAIGN')}
            className="w-full sm:w-auto px-7 py-3.5 bg-red-600 hover:bg-red-500 text-white font-bold text-base rounded-xl shadow-lg shadow-red-950/60 flex items-center justify-center gap-2.5 transition-all transform hover:-translate-y-0.5 active:translate-y-0"
          >
            <Play className="w-5 h-5 fill-current" />
            <span>{isAr ? 'بدء الحملة (20 يوم صمود)' : 'Start Campaign (20 Days)'}</span>
          </button>

          {/* Survival Mode + Developer Option directly underneath it */}
          <div className="flex flex-col gap-2 w-full sm:w-auto">
            <button
              onClick={() => onStartGame('ENDLESS')}
              className="w-full sm:w-auto px-5 py-3.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-bold text-sm rounded-xl transition-colors flex items-center justify-center gap-2"
            >
              <Shield className="w-4 h-4 text-sky-400" />
              <span>{isAr ? 'طور الصمود اللانهائي' : 'Endless Survival Mode'}</span>
            </button>

            <button
              onClick={() => setIsDevOpen(true)}
              className="w-full sm:w-auto px-5 py-2.5 bg-amber-950/50 hover:bg-amber-900/60 text-amber-300 border border-amber-600/60 font-bold text-xs rounded-xl transition-all flex items-center justify-center gap-2 shadow-md shadow-amber-950/30"
            >
              <Wrench className="w-4 h-4 text-amber-400" />
              <span>{isAr ? 'خيار المطور' : 'Developer Option'}</span>
            </button>
          </div>
        </div>

        {/* Quick Controls Cheat Sheet */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px] font-mono text-slate-400 bg-slate-900/90 p-3 rounded-xl border border-slate-800">
          <div>
            <b className="text-amber-400 block">{isAr ? '[W / S]' : '[W / S]'}</b>
            <span>{isAr ? 'تحريك اللاعب' : 'Move along barrier'}</span>
          </div>
          <div>
            <b className="text-amber-400 block">{isAr ? '[الفأرة]' : '[Mouse]'}</b>
            <span>{isAr ? 'تصويب + إطلاق' : 'Aim & Fire'}</span>
          </div>
          <div>
            <b className="text-amber-400 block">{isAr ? '[R]' : '[R]'}</b>
            <span>{isAr ? 'تلقيم السلاح' : 'Reload Weapon'}</span>
          </div>
          <div>
            <b className="text-amber-400 block">{isAr ? '[G / T]' : '[G / T]'}</b>
            <span>{isAr ? 'مولوتوف / قنبلة' : 'Molotov / Pipe Bomb'}</span>
          </div>
        </div>
      </div>

      {/* Developer Mode Setup Modal */}
      {isDevOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6">
          <div
            className="w-full max-w-3xl max-h-[90vh] bg-slate-950 border border-amber-600/50 rounded-2xl shadow-2xl flex flex-col overflow-hidden"
            dir={isAr ? 'rtl' : 'ltr'}
          >
            {/* Header */}
            <div className="px-5 py-4 bg-slate-900/95 border-b border-slate-800 flex items-center justify-between flex-wrap gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-amber-500/15 border border-amber-500/40 flex items-center justify-center">
                  <Wrench className="w-5 h-5 text-amber-400" />
                </div>
                <div>
                  <h2 className="text-base sm:text-lg font-extrabold text-white">
                    {isAr ? 'خيار المطور — تخصيص الصمود ومستعرض الحوارات' : 'Developer Option — Setup & Dialogues'}
                  </h2>
                  <p className="text-xs text-slate-400">
                    {isAr
                      ? 'تخصيص بدء الليلة أو استعراض جميع حوارات وقصص الليالي'
                      : 'Customize survival or inspect all night dialogues & story scripts'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <div className="flex bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs font-bold">
                  <button
                    type="button"
                    onClick={() => setDevTab('setup')}
                    className={`px-3 py-1.5 rounded-lg transition-colors ${
                      devTab === 'setup' ? 'bg-amber-500 text-slate-950' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {isAr ? 'تخصيص اللعبة' : 'Game Setup'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setDevTab('dialogues')}
                    className={`px-3 py-1.5 rounded-lg transition-colors ${
                      devTab === 'dialogues' ? 'bg-amber-500 text-slate-950' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {isAr ? 'مستعرض الحوارات 💬' : 'Dialogues Inspector 💬'}
                  </button>
                </div>

                <button
                  onClick={() => setIsDevOpen(false)}
                  className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                  aria-label={isAr ? 'إغلاق' : 'Close'}
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Body */}
            <div className="p-5 overflow-y-auto space-y-6 flex-1">
              {devTab === 'dialogues' ? (
                <div className="space-y-4">
                  <div className="bg-amber-500/10 border border-amber-500/30 p-3.5 rounded-xl text-xs text-amber-200">
                    {isAr
                      ? '💬 مستعرض حوارات وقصص الليالي (وضع المطور): استعرض جميع نصوص الحوارات، الرسائل تحت الباب، ومشاهد الزعماء لكل ليلة مباشرة دون الحاجة للعبها.'
                      : '💬 Night Dialogues & Story Inspector (Dev Mode): Inspect all story scripts, notes under doors, and boss cutscene dialogues for every night without playing.'}
                  </div>

                  <div className="space-y-4">
                    {[
                      {
                        night: 3,
                        titleAr: 'الليلة 3 — نهاية الزعيم السمين ورسالة تحت الباب',
                        titleEn: 'Night 3 — Glutton Boss Defeat & Note Under Door',
                        speakers: [
                          { nameAr: 'ورقة من تحت الباب', textAr: '«تهانينا، لقد أرحت الزعيم السمين من معاناته الآن يستطيع أن يرتاح لكن ما ينتظرك في الليالي القادمة ليس سهلاً... هل ستصمد؟»' }
                        ]
                      },
                      {
                        night: 4,
                        titleAr: 'الليلة 4 — رسالة الباصق ومخطط بخاخ الحامض',
                        titleEn: 'Night 4 — Spitter Note & Acid Neutralizer Blueprint',
                        speakers: [
                          { nameAr: 'ورقة من تحت الباب', textAr: '«يبدو أنك استطعت النجاة هذه الليلة ولم يُذِب وجهك الزومبي الباصق... اجمع هذه الأدوات من السوبر ماركت واربطها معاً لتصنع بخاخ رذاذ معادِل يصدّ الحامض قبل أن يصل إليك. سيساعدك هذا قليلاً في الليالي القادمة.»' }
                        ]
                      },
                      {
                        night: 6,
                        titleAr: 'الليلة 6 — زعيم الكلاب (ثلاثة رؤوس) ومصيره',
                        titleEn: 'Night 6 — Three-Headed Dog Boss Encounter',
                        speakers: [
                          { nameAr: 'كلب الأعمى (جريح)', textAr: '«كلب الأعمى يتألم بمفرده... بعد مقتل رأسي الكيمياوي والزمجرة، سقط عاجزاً على الأرض. هل تقضي عليه بمسدس المسامير أم تتركه يعيش؟»' }
                        ]
                      },
                      {
                        night: 9,
                        titleAr: 'الليلة 9 — زعيمة المرأة وزحفها ومواجهتها',
                        titleEn: 'Night 9 — Crawler Woman Boss Defeat & Conversation',
                        speakers: [
                          { nameAr: 'زعيمة المرأة (تزحف وتنزف بشدة)', textAr: '«لا أريد أن أكون معوقة من جديد... أرجوك اقتلني!»' },
                          { nameAr: 'أنت (غاضب ومذهول)', textAr: '«يا غبية! ماذا فعلتُ لكم حتى تهاجموني؟ ما خطبكم؟!»' },
                          { nameAr: 'أنت (في الحوار الطويل)', textAr: '«من أنتم؟ ولماذا تحوّل الجميع لزومبي؟ ولماذا تهاجموني؟ ومن هذا الذي يرسل الرسائل من تحت الباب؟»' },
                          { nameAr: 'زعيمة المرأة (تبكي بمرارة)', textAr: '«لا أستطيع أن أجيب على كل أسئلتك... ولكننا فعلنا أشياءً سيئة في حياتنا عندما كنا بشراً، وعانينا جداً للحصول على فرصة ثانية... الإبر والألم والوحدة... لا أريدها!»' }
                        ]
                      },
                      {
                        night: 12,
                        titleAr: 'الليلة 12 — زعيم المعضل والدكتور إسحاق (14 مشهد اعتراف)',
                        titleEn: 'Night 12 — Muscular Boss & Dr. Isaac 14 Confession Slides',
                        speakers: [
                          { nameAr: 'أنت (بغضب شديد)', textAr: '«ما خطبكم؟! أنتم تهاجمونني كل ليلة كأنني فعلتُ لكم شيئاً! وعندما تحين نهايتكم أصبحُ أنا الشرير وأنتم الأبرياء المساكين؟ لماذا تلعبون دور الضحية دائماً؟!»' },
                          { nameAr: 'زعيم المعضل (ينزف ويحدّق نحو الباب)', textAr: '«أيها الأحمق... هل تعتقد أن المسألة كلها بين الخير والشر؟ انظر إلى هذا الواقف بجانب الباب! يرتدي نظارات شمسية في الليل والمعطف... دكتور زيرو سيزار والقصة الكاملة للتجارب والشريحة الدماغية وجهاز التعطيل EMP...»' },
                          { nameAr: 'دكتور إسحاق (اعترافات الأقسام 1 إلى 14)', textAr: '«اسمي الحقيقي دكتور إسحاق... كنت أعمل في المختبر السري تحت الأرض مع دكتور زيرو قبل أن تنقلب الكارثة ونهرب من قبو المزرعة المهجورة نحو السوبرماركت...»' }
                        ]
                      },
                      {
                        night: 15,
                        titleAr: 'الليلة 15 — المدرّع والزعيم الأخير وتحول المدرّع',
                        titleEn: 'Night 15 — The Armored SWAT Boss & Final Boss Cinematic',
                        speakers: [
                          { nameAr: 'المدرّع (مصعوقاً عند رؤية أصدقائه)', textAr: '«ماذا حلّ بأصدقائي؟! لقد أرسلتهم إلى هذا السوبر ماركت ليجلبوا الطعام للناجين المدنيين الذين فرّوا من الزومبي... لكن الأكل أصبح قليلاً عندهم، لذلك أرسلتهم إلى هنا وانتظرتهم، لكن لم يأتِ أحدٌ منهم!»' },
                          { nameAr: 'أنت (بأسف)', textAr: '«أنا آسف... لو وصلوا أحياءً لأعطيتهم الطعام وكل شيء يحتاجونه، لكنهم كانوا متحولين وبدأوا يهاجمونني بشكل مجموعات!»' },
                          { nameAr: 'المدرّع (تفاصيل إرسالهم والغموض حول الدروع)', textAr: '«لقد ارسلتهم منذ اربعة ايام للبحث عن طعام الى هنا وايضا مجموعة تبحث عن علاجات في مستشفى القريبة من هنا لكن لم ترجع اي مجموعة لذالك قررت خروج وترك حماية الناجيين ومعرفة مصير اصدقاىي والان عرفت ماذا حصل لهم ... لكن كيف حدث هذا لقد كانوا يلبسون دروع تحميهم من العض والعدوا ان الامر صعب ان تخترق دروعهم الا اذا نزعوا خوذتهم او تعرضوا لكثير من اطلاق النار»' },
                          { nameAr: 'أنت', textAr: '«لم تكن دروعهم مصابة لقد عانينا في كسرها واختراقاها»' },
                          { nameAr: 'المدرّع', textAr: '«نعم من صعب اختراق الدروع لقد حاول واحد له راس نصفين يبصق حامضا يذيب كل شيى لقد اذاب وجه المدنيين لكن لم يستطع اذابة الدروع وايضا هنالك امراة مجنونة ارادت ان تخترق دروع اقدام اصدقاىي لكن لم يحالفها الامر لقد تعبت ورحلت لقد كانت تقفز كثيرا وتحتمي بالزومبي لم نستطيع قتلها»' },
                          { nameAr: 'أنت', textAr: '«نعم لقد هاجموني ايضا لكن هنالك شخص لا اعرف هل هو صديق ام عدو ساعدني بصنع جهاز يقوم بصد الحامض وايضا لقد هجمت عليا هذه المراة وايضا تستطيع ان تتكلم كانت تعرف الكثير من الامور لكنها رفضت ان تتكلم وارادت ان اقتلها حتى لا تعيش العذاب من جديد»' },
                          { nameAr: 'الزعيم الأخير (دكتور زيرو)', textAr: '«مرحباً... وأخيراً التقينا وجهاً لوجه! لقد كنت أراقبك من بعيد ورأيت كم أنت مزعج، وأن هؤلاء الذين أرسلتهم لك لا فائدة منهم. لو نجوت هذه الليلة ستُفتح عليك أبواب الجحيم بعد خمسة أيام، وسأريك من أكون... لكن الليلة سأجعلك تلعب بهذه الدمية جيداً!»' },
                          {
                            nameAr: 'الزعيم الأخير (دكتور زيرو) — كمين المستشفى',
                            imageSrc: hospitalTrapBaitImg,
                            textAr: '«أنتم المدرّعون من تظنون أنفسكم؟! هل تعتقدون أن قطعة حديد ستحميكم مني ومن جيشي؟ أصدقاؤك كانوا يظنون أنهم محميون داخل المستشفى... نعم، قتلوا الكثير من جنودي، لكنني نصبت لهم كميناً. وضعت الجرذان داخل بطون مجموعة من الزومبي السمين وجعلتهم طُعماً؛ وحين رأى أصدقاؤك تلك المجموعة أخذهم الغرور واندفعوا بحماس لقتلهم، دون أن يدركوا أنهم صنعوا قبورهم بأيديهم!»'
                          },
                          {
                            nameAr: 'الزعيم الأخير (دكتور زيرو) — انفجار الجرذان',
                            imageSrc: ratsBurstArmorImg,
                            textAr: '«لم يعرفوا أن بطونهم ستنفجر وتخرج الجرذان لتتسلّق أجسادهم وتعضّهم لتحويلهم. ليتك رأيت منظرهم وهم يطلقون النار على بعضهم محاولين إبعاد الجرذان عن الأماكن التي لا تطولها أيديهم...»'
                          },
                          {
                            nameAr: 'الزعيم الأخير (دكتور زيرو) — رصاص الرفاق وتهديد السحق',
                            imageSrc: friendlyFireNeckImg,
                            textAr: '«...وبعضهم مات برصاص رفاقه الذي اخترق رقابهم لضعف حمايتها! أستطيع سحقك وأنت داخل الدرع وأجعلك كرة دائرية من اللحم والحديد... لكن لا، سأجعلك دمية تقاتل وتحمي جنودي وتضحي من أجلي.»'
                          },
                          {
                            nameAr: 'المدرّع (يبدأ بالتحرك بكثرة ويحاول التحرر دون أن يستطيع)',
                            textAr: '«لن أكون بيدقاً بيدك!»'
                          },
                          {
                            nameAr: 'الزعيم الأخير (دكتور زيرو) — يعصره ويحطم جزءاً من رئتيه',
                            imageSrc: armoredTurnedZombiesImg,
                            textAr: '«لا تقلق... سأجعلك الآن تلتقي بأصدقائك.»'
                          },
                          { nameAr: 'المدرّع (يواجه صعوبة في التنفس ويتحول إلى نصف زومبي)', textAr: '«آآآه!! صدري... بالكاد أتنفس... لا أستطيع التحكم بجسدي... إنه مؤلم جداً!!»' },
                          { nameAr: 'المدرّع (يحمل الدرع رغماً عنه)', textAr: '«آسف... جسدي يتجه نحوك رغماً عني!»' }
                        ]
                      }
                    ].map(item => (
                      <div key={item.night} className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3">
                        <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                          <span className="font-extrabold text-sm text-amber-300">
                            {isAr ? item.titleAr : item.titleEn}
                          </span>
                          <span className="text-xs font-mono px-2 py-0.5 rounded bg-amber-500/15 text-amber-400 border border-amber-500/30">
                            {isAr ? `ليلة ${item.night}` : `Night ${item.night}`}
                          </span>
                        </div>
                        <div className="space-y-2.5">
                          {item.speakers.map((spk: { nameAr: string; textAr: string; imageSrc?: string }, idx) => (
                            <div key={idx} className="bg-slate-950 p-3 rounded-lg border border-slate-800/80 space-y-2">
                              {spk.imageSrc && (
                                <img
                                  src={spk.imageSrc}
                                  alt={spk.nameAr}
                                  referrerPolicy="no-referrer"
                                  className="w-full max-h-48 object-contain rounded-lg border border-slate-800 bg-black"
                                  style={{ imageRendering: 'pixelated' }}
                                />
                              )}
                              <div className="text-xs font-bold text-sky-400">
                                {spk.nameAr}
                              </div>
                              <div className="text-xs text-slate-200 leading-relaxed font-medium">
                                {spk.textAr}
                              </div>
                            </div>
                          ))}
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            onStartDeveloperGame({
                              day: item.night,
                              weaponIds: ['nail_gun', 'shotgun'],
                              survivorIds: INITIAL_SURVIVORS.map(s => s.id),
                              spawnMode: 'normal',
                              zeroBarricade: false,
                              previewCinematicNight: item.night
                            });
                          }}
                          className="w-full py-2.5 px-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-md shadow-amber-950/40 cursor-pointer mt-3"
                        >
                          <Play className="w-3.5 h-3.5 fill-current" />
                          <span>{isAr ? `مشاهدة الليلة ${item.night} وحواراتها مباشرة (بدون لعب)` : `Preview Night ${item.night} & Cutscenes Directly`}</span>
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <>
              {/* 1. Starting Night Selection */}
              <section className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-sm font-bold text-white">
                    <Moon className="w-4 h-4 text-sky-400" />
                    <span>{isAr ? '1. الليلة التي تبدأ بها' : '1. Starting Night'}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setDevDay(d => Math.max(1, d - 1))}
                      className="w-7 h-7 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 flex items-center justify-center text-slate-200"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <input
                      type="number"
                      min={1}
                      max={99}
                      value={devDay}
                      onChange={e => {
                        const val = parseInt(e.target.value, 10);
                        if (!Number.isNaN(val)) {
                          setDevDay(Math.max(1, Math.min(99, val)));
                        }
                      }}
                      className="w-16 text-center py-1 rounded-lg bg-slate-900 border border-slate-700 text-amber-400 font-mono font-bold text-sm focus:outline-none focus:border-amber-500"
                    />
                    <button
                      type="button"
                      onClick={() => setDevDay(d => Math.min(99, d + 1))}
                      className="w-7 h-7 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 flex items-center justify-center text-slate-200"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(n => {
                    const isSelected = devDay === n;
                    const bossLabel =
                      n === 3
                        ? isAr ? 'الزعيم 1' : 'Boss 1'
                        : n === 6
                        ? isAr ? 'زعيم الكلاب' : 'Dog Boss'
                        : n === 9
                        ? isAr ? 'زعيمة 9' : 'Boss 3'
                        : n === 12
                        ? isAr ? 'المعضل' : 'Boss 4'
                        : null;
                    return (
                      <button
                        key={n}
                        type="button"
                        onClick={() => setDevDay(n)}
                        className={`relative py-2 px-1 rounded-xl border text-center transition-all flex flex-col items-center justify-center ${
                          isSelected
                            ? 'bg-amber-500/20 border-amber-400 text-amber-300 shadow-md shadow-amber-950/40'
                            : bossLabel
                            ? 'bg-red-950/30 border-red-800/60 text-red-200 hover:bg-red-900/40'
                            : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-600'
                        }`}
                      >
                        <span className="text-xs font-mono font-bold">
                          {isAr ? `ليلة ${n}` : `N${n}`}
                        </span>
                        {bossLabel && (
                          <span className="text-[9px] text-red-300 font-bold leading-tight mt-0.5">
                            {bossLabel}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </section>

              {/* 2. Weapons Selection (STRICT MAX 2) */}
              <section className="space-y-3">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div className="flex items-center gap-2 text-sm font-bold text-white">
                    <Crosshair className="w-4 h-4 text-amber-400" />
                    <span>{isAr ? '2. اختر الأسلحة (بحد أقصى سلاحين فقط)' : '2. Choose Weapons (Max 2 Only)'}</span>
                  </div>
                  <span
                    className={`text-xs font-mono px-2.5 py-1 rounded-lg border font-bold ${
                      selectedWeaponIds.length === 2
                        ? 'bg-amber-500/20 border-amber-500/60 text-amber-300'
                        : selectedWeaponIds.length === 1
                        ? 'bg-emerald-500/15 border-emerald-500/50 text-emerald-300'
                        : 'bg-red-500/15 border-red-500/50 text-red-300'
                    }`}
                  >
                    {selectedWeaponIds.length} / 2 {isAr ? 'مختار' : 'selected'}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  {WEAPON_LIST.map(weapon => {
                    const idx = selectedWeaponIds.indexOf(weapon.id);
                    const isSelected = idx !== -1;
                    const isLimitReached = !isSelected && selectedWeaponIds.length >= 2;
                    return (
                      <button
                        key={weapon.id}
                        type="button"
                        onClick={() => toggleWeapon(weapon.id)}
                        disabled={isLimitReached}
                        className={`p-3 rounded-xl border text-start transition-all flex flex-col justify-between gap-1.5 ${
                          isSelected
                            ? 'bg-amber-500/15 border-amber-400 text-white shadow-md shadow-amber-950/40'
                            : isLimitReached
                            ? 'bg-slate-900/40 border-slate-800/60 text-slate-500 opacity-45 cursor-not-allowed'
                            : 'bg-slate-900 border-slate-800 text-slate-200 hover:border-slate-600'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <span className="font-bold text-sm leading-snug">
                            {isAr ? weapon.nameAr : weapon.name}
                          </span>
                          {isSelected ? (
                            <span className="shrink-0 text-[10px] font-bold px-2 py-0.5 rounded bg-amber-400 text-slate-950">
                              {idx === 0
                                ? (isAr ? 'أساسي 1' : 'Slot 1')
                                : (isAr ? 'ثانوي 2' : 'Slot 2')}
                            </span>
                          ) : (
                            <span className="w-4 h-4 rounded border border-slate-600 shrink-0 mt-0.5" />
                          )}
                        </div>
                        {(weapon.id === 'pkc' || weapon.id === 'mp40' || weapon.id === 'nail_gun' || weapon.id === 'shotgun' || weapon.id === 'awm' || weapon.id === 'magnum' || weapon.id === 'flamethrower') && (
                          <div className="w-full py-1 px-2 rounded-lg bg-slate-950/60 border border-slate-800 flex items-center justify-center">
                            <img
                              src={
                                weapon.id === 'pkc'
                                  ? '/assets/sprites/pkc.png'
                                  : weapon.id === 'mp40'
                                  ? '/assets/sprites/mp40.png'
                                  : weapon.id === 'shotgun'
                                  ? '/assets/sprites/shotgun.png'
                                  : weapon.id === 'awm'
                                  ? '/assets/sprites/awm.png'
                                  : weapon.id === 'magnum'
                                  ? '/assets/sprites/magnum.png'
                                  : weapon.id === 'flamethrower'
                                  ? '/assets/sprites/flamethrower.png'
                                  : '/assets/sprites/nail_gun.png'
                              }
                              alt={weapon.name}
                              style={{ imageRendering: 'pixelated' }}
                              className="h-9 w-full object-contain select-none"
                            />
                          </div>
                        )}
                        <div className="text-[11px] font-mono text-slate-400 flex items-center gap-3">
                          <span>{isAr ? `ضرر: ${weapon.damage}` : `DMG: ${weapon.damage}`}</span>
                          <span>
                            {weapon.ammoType === 'none'
                              ? (isAr ? 'بدون ذخيرة' : 'Melee')
                              : (isAr ? `مخزن: ${weapon.clipSize}` : `Clip: ${weapon.clipSize}`)}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {selectedWeaponIds.length === 0 && (
                  <div className="flex items-center gap-2 text-xs text-red-400 font-medium">
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                    <span>{isAr ? 'يرجى اختيار سلاح واحد على الأقل (الحد الأقصى سلاحان).' : 'Please select at least 1 weapon (max 2).'}</span>
                  </div>
                )}
              </section>

              {/* 3. Allowed Survivors Selection */}
              <section className="space-y-3">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div className="flex items-center gap-2 text-sm font-bold text-white">
                    <Users className="w-4 h-4 text-emerald-400" />
                    <span>{isAr ? '3. الناجون المسموح بوجودهم في الليلة' : '3. Allowed Survivors for This Night'}</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs">
                    <button
                      type="button"
                      onClick={() => setSelectedSurvivorIds([])}
                      className="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300"
                    >
                      {isAr ? 'بدون ناجين' : 'Solo (None)'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedSurvivorIds(INITIAL_SURVIVORS.map(s => s.id))}
                      className="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-emerald-300"
                    >
                      {isAr ? 'السماح للكل' : 'Allow All'}
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {INITIAL_SURVIVORS.map(survivor => {
                    const isAllowed = selectedSurvivorIds.includes(survivor.id);
                    const survivorWeapon = INITIAL_WEAPONS[survivor.weaponId];
                    return (
                      <button
                        key={survivor.id}
                        type="button"
                        onClick={() => toggleSurvivor(survivor.id)}
                        className={`p-3.5 rounded-xl border text-start transition-all flex items-start justify-between gap-3 ${
                          isAllowed
                            ? 'bg-emerald-500/15 border-emerald-400 text-white shadow-md shadow-emerald-950/30'
                            : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-600'
                        }`}
                      >
                        <div className="space-y-1">
                          <div className="font-bold text-sm">
                            {isAr ? survivor.nameAr : survivor.name}
                          </div>
                          <div className="text-xs text-slate-400">
                            {isAr ? survivor.roleAr : survivor.role} ·{' '}
                            <span className="text-amber-300">
                              {isAr ? survivorWeapon.nameAr : survivorWeapon.name}
                            </span>
                          </div>
                          <div className="text-[11px] text-emerald-300/90 leading-relaxed">
                            {isAr ? survivor.perkAr : survivor.perkEn}
                          </div>
                        </div>
                        <div
                          className={`w-6 h-6 rounded-lg border flex items-center justify-center shrink-0 mt-0.5 ${
                            isAllowed
                              ? 'bg-emerald-500 border-emerald-400 text-slate-950'
                              : 'border-slate-600 bg-slate-950'
                          }`}
                        >
                          {isAllowed && <Check className="w-4 h-4 stroke-[3]" />}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </section>

              {/* 4. Attack Mode: Normal Night vs Single Chosen Zombie */}
              <section className="space-y-3">
                <div className="flex items-center gap-2 text-sm font-bold text-white">
                  <Skull className="w-4 h-4 text-red-400" />
                  <span>
                    {isAr
                      ? '4. نوع هجوم الليلة (ليلة طبيعية أو زومبي واحد محدد)'
                      : '4. Enemy Attack Mode (Normal Night or 1 Chosen Zombie)'}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setSpawnMode('normal')}
                    className={`p-3 rounded-xl border text-start transition-all flex items-center justify-between gap-2 ${
                      spawnMode === 'normal'
                        ? 'bg-amber-500/15 border-amber-400 text-white shadow-md shadow-amber-950/30'
                        : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-600'
                    }`}
                  >
                    <div>
                      <div className="font-bold text-sm">
                        {isAr ? 'بدء ليلة طبيعية' : 'Start Normal Night'}
                      </div>
                      <div className="text-[11px] text-slate-400 mt-0.5">
                        {isAr ? 'موجات الزومبي الكاملة حسب رقم الليلة' : 'Full night waves matching selected night'}
                      </div>
                    </div>
                    <div
                      className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 ${
                        spawnMode === 'normal' ? 'bg-amber-400 border-amber-300 text-slate-950' : 'border-slate-600'
                      }`}
                    >
                      {spawnMode === 'normal' && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setSpawnMode('single')}
                    className={`p-3 rounded-xl border text-start transition-all flex items-center justify-between gap-2 ${
                      spawnMode === 'single'
                        ? 'bg-red-500/15 border-red-400 text-white shadow-md shadow-red-950/30'
                        : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-600'
                    }`}
                  >
                    <div>
                      <div className="font-bold text-sm">
                        {isAr ? 'هجوم زومبي واحد محدد' : '1 Specific Zombie Only'}
                      </div>
                      <div className="text-[11px] text-slate-400 mt-0.5">
                        {isAr ? 'يهجم زومبي واحد فقط من اختيارك فوراً' : 'Spawns only 1 chosen zombie immediately'}
                      </div>
                    </div>
                    <div
                      className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 ${
                        spawnMode === 'single' ? 'bg-red-500 border-red-300 text-white' : 'border-slate-600'
                      }`}
                    >
                      {spawnMode === 'single' && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                    </div>
                  </button>
                </div>

                {spawnMode === 'single' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 pt-1">
                    {DEV_ZOMBIE_OPTIONS.map(opt => {
                      const active = singleZombieType === opt.type;
                      const stats = getDevZombieStats(opt.type, devDay);
                      return (
                        <button
                          key={opt.type}
                          type="button"
                          onClick={() => setSingleZombieType(opt.type)}
                          className={`p-2.5 rounded-xl border text-start transition-all flex flex-col justify-between gap-2 ${
                            active
                              ? 'bg-red-600/20 border-red-400 text-white shadow-sm'
                              : 'bg-slate-900/90 border-slate-800 text-slate-300 hover:border-slate-600'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2 w-full">
                            <div>
                              <div className="font-bold text-xs">
                                {isAr ? opt.nameAr : opt.nameEn}
                              </div>
                              <div className="text-[10px] text-slate-400 leading-snug mt-0.5">
                                {isAr ? opt.descAr : opt.descEn}
                              </div>
                            </div>
                            {active && <Check className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />}
                          </div>

                          <div className="flex flex-wrap items-center gap-1.5 pt-1.5 border-t border-slate-800/80 text-[10px] font-mono w-full">
                            <span className="px-1.5 py-0.5 rounded bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 font-bold">
                              ❤️ {isAr ? `صحة: ${stats.hpText}` : `HP: ${stats.hpText}`}
                            </span>
                            <span className="px-1.5 py-0.5 rounded bg-rose-500/15 border border-rose-500/40 text-rose-300 font-bold">
                              ⚔️ {isAr ? `دمج: ${stats.dmgAr}` : `DMG: ${stats.dmgEn}`}
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </section>

              {/* 5. Barricade State (Full vs Zero for Death Animation Testing) */}
              <section className="space-y-3">
                <div className="flex items-center gap-2 text-sm font-bold text-white">
                  <ShieldOff className="w-4 h-4 text-rose-400" />
                  <span>
                    {isAr
                      ? '5. صحة الحصن (لتجربة أنيميشن قتل الشخصية)'
                      : '5. Barricade Health (Death Animation Testing)'}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setZeroBarricade(false)}
                    className={`p-3 rounded-xl border text-start transition-all flex items-center justify-between gap-2 ${
                      !zeroBarricade
                        ? 'bg-sky-500/15 border-sky-400 text-white'
                        : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-600'
                    }`}
                  >
                    <div>
                      <div className="font-bold text-sm">
                        {isAr ? 'حصن طبيعي (كامل)' : 'Normal Barricade (Full HP)'}
                      </div>
                      <div className="text-[11px] text-slate-400 mt-0.5">
                        {isAr ? 'يبدأ الحصن بكامل طاقته الدفاعية' : 'Barricade starts intact at full HP'}
                      </div>
                    </div>
                    <div
                      className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 ${
                        !zeroBarricade ? 'bg-sky-400 border-sky-300 text-slate-950' : 'border-slate-600'
                      }`}
                    >
                      {!zeroBarricade && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setZeroBarricade(true)}
                    className={`p-3 rounded-xl border text-start transition-all flex items-center justify-between gap-2 ${
                      zeroBarricade
                        ? 'bg-rose-500/20 border-rose-400 text-white shadow-md shadow-rose-950/30'
                        : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-600'
                    }`}
                  >
                    <div>
                      <div className="font-bold text-sm text-rose-200">
                        {isAr ? 'جعل الحصن = 0 (مهدوم)' : 'Barricade = 0 (Breached)'}
                      </div>
                      <div className="text-[11px] text-slate-400 mt-0.5">
                        {isAr
                          ? 'يدخل الزومبي مباشرة لتجربة أنيميشن قتل اللاعب'
                          : 'Zombies breach straight through to test death animation'}
                      </div>
                    </div>
                    <div
                      className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 ${
                        zeroBarricade ? 'bg-rose-500 border-rose-300 text-white' : 'border-slate-600'
                      }`}
                    >
                      {zeroBarricade && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                    </div>
                  </button>
                </div>
              </section>
                </>
              )}
            </div>

            {/* Footer */}
            <div className="px-5 py-4 bg-slate-900/95 border-t border-slate-800 flex items-center justify-between gap-3">
              <div className="text-xs text-slate-400 hidden sm:block">
                {isAr
                  ? `الليلة ${devDay} · ${selectedWeaponIds.length} سلاح · ${
                      spawnMode === 'single'
                        ? (DEV_ZOMBIE_OPTIONS.find(o => o.type === singleZombieType)?.nameAr ?? singleZombieType)
                        : 'ليلة طبيعية'
                    }${zeroBarricade ? ' · الحصن 0' : ''}`
                  : `Night ${devDay} · ${selectedWeaponIds.length} weapon(s) · ${
                      spawnMode === 'single'
                        ? `1x ${DEV_ZOMBIE_OPTIONS.find(o => o.type === singleZombieType)?.nameEn ?? singleZombieType}`
                        : 'Normal Night'
                    }${zeroBarricade ? ' · Fort 0' : ''}`}
              </div>
              <div className="flex items-center gap-2.5 ms-auto">
                <button
                  type="button"
                  onClick={() => setIsDevOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-sm transition-colors"
                >
                  {isAr ? 'إلغاء' : 'Cancel'}
                </button>
                <button
                  type="button"
                  onClick={handleLaunchDev}
                  disabled={selectedWeaponIds.length === 0}
                  className={`px-6 py-2.5 rounded-xl font-bold text-sm flex items-center gap-2 transition-all ${
                    selectedWeaponIds.length > 0
                      ? 'bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-lg shadow-amber-950/50 cursor-pointer'
                      : 'bg-slate-800 text-slate-500 cursor-not-allowed opacity-50'
                  }`}
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>
                    {isAr ? `بدء الليلة ${devDay}` : `Start Night ${devDay}`}
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

