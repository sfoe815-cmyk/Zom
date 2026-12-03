import { Weapon, Survivor, CraftingRecipe, WeaponId, BossPerkDefinition } from '../types/game';

export const INITIAL_WEAPONS: Record<WeaponId, Weapon> = {
  nail_gun: {
    id: 'nail_gun',
    name: 'Twin Nail Gun',
    nameAr: 'مسدس المسامير (مسدس البسامير)',
    category: 'pistol',
    damage: 22, // 22 damage per nail = 44 total twin impact (balanced power)
    fireRate: 380, // Balanced semi-automatic cycling rate (neither machine gun nor sluggish)
    clipSize: 20,
    reloadTime: 1.5,
    spread: 0.04,
    pellets: 2, // Fires 2 nails per trigger pull
    range: 850,
    unlocked: true, // Player starts with this on Night 1!
    ammoType: 'nails',
    isAutomatic: false,
    description: 'Hardware pneumatic nail gun modified for survival. Fires two heavy steel nails per pull with balanced recoil and steady cadence.',
    descriptionAr: 'مسدس مسامير هوائي متوازن القوة والسرعة، يطلق مسمارين فولاذيين متوازيين مع كل ضغطة زناد للدفاع عن السوبرماركت في الليلة الأولى.'
  },
  mp40: {
    id: 'mp40',
    name: 'MP40 Submachine Gun',
    nameAr: 'رشاش MP40',
    category: 'smg',
    damage: 24,
    fireRate: 140, // Fast fire rate slightly below average (~430 RPM)
    clipSize: 30, // 30-round magazine
    reloadTime: 1.8,
    spread: 0.07,
    pellets: 1,
    range: 850,
    unlocked: false,
    ammoType: 'smg', // SMG ammo
    isAutomatic: true,
    description: 'Classic durable submachine gun. Delivers controlled, rapid automatic bursts using 30-round SMG box magazines.',
    descriptionAr: 'رشاش أوتوماتيكي بمخزن يتسع لـ 30 طلقة، ومعدل إطلاق سريع متزن ومحكوم بذخيرة SMG.'
  },
  shotgun: {
    id: 'shotgun',
    name: 'Remington 870 Pump Shotgun',
    nameAr: 'بندقية صيد بامب شوزن',
    category: 'shotgun',
    damage: 20, // per pellet
    fireRate: 920,
    clipSize: 7,
    reloadTime: 2.6,
    spread: 0.16,
    pellets: 5,
    range: 650,
    unlocked: false,
    ammoType: 'shell',
    isAutomatic: false,
    description: 'Manual pump-action shotgun. Fires 5 deadly buckshot pellets with a deliberate pump between each blast.',
    descriptionAr: 'بندقية صيد بضخ يدوي، تطلق 5 خراطيش رش فتاكة وتتطلب سحب المقبض بين كل طلقة.'
  },
  pkc: {
    id: 'pkc',
    name: 'PKC Heavy Machine Gun',
    nameAr: 'رشاش بي كي سي (PKC)',
    category: 'rifle',
    damage: 46,
    fireRate: 120,
    clipSize: 80,
    reloadTime: 10, // 10 seconds magazine reload
    spread: 0.08,
    pellets: 1,
    range: 1100,
    unlocked: false,
    ammoType: 'rifle',
    isAutomatic: true,
    description: 'Heavy squad automatic machine gun with an 80-round belt box. Requires 10 seconds to change its heavy ammunition box.',
    descriptionAr: 'رشاش آلي ثقيل بحزام 80 طلقة وقوة هائلة. يتطلب 10 ثوانٍ كاملة لتبديل مخزن الذخيرة الثقيل.'
  },
  awm: {
    id: 'awm',
    name: 'AWM Sniper Rifle',
    nameAr: 'قناص الأوم (AWM)',
    category: 'rifle',
    damage: 185,
    fireRate: 1350,
    clipSize: 5,
    reloadTime: 2.8,
    spread: 0.004,
    pellets: 1,
    range: 1200,
    unlocked: false,
    ammoType: 'awm',
    isAutomatic: false,
    description: 'Heavy .338 bolt-action sniper rifle. Deploys on its bipod onto the supermarket fort barricade rather than being held in hand, firing devastating precision rounds.',
    descriptionAr: 'بندقية قنص ثقيلة عيار .338 تُثبّت على متراس الحصن بدلاً من حملها باليد، وتطلق رصاصاً خارقاً فائق الدقة والضرر.'
  },
  magnum: {
    id: 'magnum',
    name: '.357 Magnum Revolver',
    nameAr: 'مسدس ماغنوم (.357)',
    category: 'pistol',
    damage: 165,
    fireRate: 560,
    clipSize: 6,
    reloadTime: 2.1,
    spread: 0.015,
    pellets: 1,
    range: 950,
    unlocked: false,
    ammoType: 'magnum',
    isAutomatic: false,
    description: 'Heavy 6-shot .357 Magnum revolver. Fires lethal high-stopping-power rounds that pierce straight through 2 lined-up zombies.',
    descriptionAr: 'مسدس ماغنوم ثقيل بـ 6 طلقات في الأسطوانة. يطلق رصاصاً قاتلاً ذا قوة إيقاف فائقة يخترق زومبيين مصطفين خلف بعضهما.'
  },
  flamethrower: {
    id: 'flamethrower',
    name: 'Improvised Flamethrower',
    nameAr: 'قاذف اللهب',
    category: 'rifle',
    damage: 2,
    fireRate: 90,
    clipSize: 100,
    reloadTime: 2.6,
    spread: 0.11,
    pellets: 1,
    range: 430,
    unlocked: false,
    ammoType: 'gas',
    isAutomatic: true,
    description: 'Pressurized extinguisher flamethrower. Blasts a medium-range stream of roaring fire that drains 2 HP continuously while trained on zombies.',
    descriptionAr: 'قاذف لهب يدوي بأسطوانة ضغط، يطلق تياراً متواصلاً من النار بمدى متوسط يُفقد الزومبي 2 من دمه باستمرار طالما كانت النار مسلّطة عليه.'
  },
  knife: {
    id: 'knife',
    name: 'Tactical Survival Knife',
    nameAr: 'سكين بقاء تكتيكي',
    category: 'melee',
    damage: 35,
    fireRate: 450,
    clipSize: 1,
    reloadTime: 0.1,
    spread: 0.1,
    pellets: 1,
    range: 90,
    unlocked: true,
    ammoType: 'none',
    isAutomatic: false,
    description: 'Sharp store utility blade. Zero ammo required for desperate close encounters.',
    descriptionAr: 'سكين حاد لا يحتاج لأي ذخيرة للمواجهات القريبة الطارئة.'
  }
};

export const INITIAL_SURVIVORS: Survivor[] = [
  {
    id: 'omar',
    name: 'Baraq - Security Guard',
    nameAr: 'براق رجل الأمن',
    role: 'Security Guard',
    roleAr: 'حارس أمن السوبرماركت',
    bioAr: 'كان في نوبة الحراسة الليلية عند بدء تفشي الوباء. قناص ماهر يعرف كل زوايا المتجر ويحمل الشوزن الدفاعي.',
    bioEn: 'Store security guard with razor-sharp aim. Carries a shotgun and executes instant headshots.',
    health: 100,
    maxHealth: 100,
    hunger: 70,
    thirst: 65,
    isRecruited: false,
    isDead: false,
    weaponId: 'shotgun',
    perkAr: 'قناص الرؤوس الخماسي: يصيب 5 زومبي هيدشوت فوري كل 20 ثانية.',
    perkEn: 'Five-fold Headshot: Instantly snipes 5 zombies with lethal headshots every 20 seconds.',
    accuracy: 0.88,
    abilityId: 'baraq_snipe',
    abilityNameAr: 'قنص الرؤوس (براق)',
    abilityDescAr: 'يصيب 5 زومبي إصابات رأس قاتلة فوراً (تتجدد كل 20 ثانية)'
  },
  {
    id: 'layla',
    name: 'Shahd - Pharmacist',
    nameAr: 'شهد الصيدلانية',
    role: 'Pharmacist',
    roleAr: 'صيدلانية السوبرماركت',
    bioAr: 'اختبأت داخل صيدلية المتجر ومعها مواد كيميائية حارقة وإمدادات طبية. تحمل رشاش MP40 وتطلق سهاماً كيميائية حارقة وتزيد فرص العثور على بطاريات.',
    bioEn: 'Supermarket pharmacist armed with MP40 SMG and chemical incendiary arrows. Doubles battery scavenge chances.',
    health: 90,
    maxHealth: 90,
    hunger: 60,
    thirst: 50,
    isRecruited: false,
    isDead: false,
    weaponId: 'mp40',
    perkAr: 'السهم الناري الحارق ومضاعفة البطاريات: تحرق كل الزومبي 5 ثوانٍ، وتضاعف فرصة استخراج بطاريات البلازما.',
    perkEn: 'Incendiary Arrow & Battery Bonus: Ignites zombies for 5s and gives chance for 2 batteries during scavenging.',
    accuracy: 0.78,
    abilityId: 'shahd_fire_arrow',
    abilityNameAr: 'السهم الناري (شهد)',
    abilityDescAr: 'يحرق كل زومبي في الشاشة لمدة 5 ثوانٍ مستمرة (تتجدد كل 20 ثانية)'
  }
];

export const CRAFTING_RECIPES: CraftingRecipe[] = [
  {
    id: 'first_aid_kit',
    name: 'Advanced First Aid Kit',
    nameAr: 'حقيبة إسعافات متطورة',
    category: 'medical',
    cost: { medkit: 1, alcohol: 1, cloth: 1 },
    outputCount: 1,
    description: 'A sterile medical kit that heals 55 HP to the player or a wounded survivor.',
    descriptionAr: 'حقيبة معقمة بالكامل تستعيد 55 نقطة صحة للاعب أو لأحد الناجين الجرحى.',
    craftEffect: (state) => {
      state.inventoryItems.firstAidKits = (state.inventoryItems.firstAidKits || 0) + 1;
    }
  },
  {
    id: 'energy_ration',
    name: 'Survival Ration Pack',
    nameAr: 'وجبة صمود مقواة',
    category: 'medical',
    cost: { food: 2, water: 1 },
    outputCount: 1,
    description: 'Nutritious meal pack that completely eliminates hunger and thirst for one defender.',
    descriptionAr: 'وجبة غذائية مشبعة تملأ مؤشر الجوع والعطش بالكامل لمدافع واحد.',
    craftEffect: (state) => {
      state.inventoryItems.rations = (state.inventoryItems.rations || 0) + 1;
    }
  },
  {
    id: 'molotov',
    name: 'Molotov Cocktail (Fire Bottle)',
    nameAr: 'زجاجة مولوتوف حارقة',
    category: 'weapon',
    cost: { alcohol: 1, cloth: 1 },
    outputCount: 2,
    description: 'Improvised firebomb. Press [G] during night combat to ignite a fire wall in the aisles.',
    descriptionAr: 'قنبلة حارقة مرتجلة. اضغط [G] أثناء الدفاع الليلي لإشعال جدار ناري يحرق الزومبي.',
    craftEffect: (state) => {
      state.inventoryItems.molotovs = (state.inventoryItems.molotovs || 0) + 2;
    }
  },
  {
    id: 'pipe_bomb',
    name: 'Supermarket Shrapnel Bomb',
    nameAr: 'قنبلة أنابيب وشظايا مسمارية',
    category: 'weapon',
    cost: { scrapMetal: 2, chemicals: 1, battery: 1 },
    outputCount: 2,
    description: 'High-yield pipe bomb packed with store nails. Press [T] to cause massive area devastation.',
    descriptionAr: 'عبوة ناسفة محشوة بالمسامير والخردة. اضغط [T] لإبادة حشود الزومبي فوراً.',
    craftEffect: (state) => {
      state.inventoryItems.pipeBombs = (state.inventoryItems.pipeBombs || 0) + 2;
    }
  },
  {
    id: 'landmine',
    name: 'Spike Landmine (Proximity)',
    nameAr: 'لغم أرضي شظوي متفجر',
    category: 'weapon',
    cost: { scrapMetal: 2, chemicals: 1, battery: 1 },
    outputCount: 2,
    description: 'Proximity defensive mine. Press [F] to plant on store floor. Detonates when zombies step near.',
    descriptionAr: 'لغم أرضي دفاعي متفجر. اضغط [F] لزرعه في ممرات السوبرماركت لينفجر فور اقتراب الزومبي.',
    craftEffect: (state) => {
      state.inventoryItems.landmines = (state.inventoryItems.landmines || 0) + 2;
    }
  },
  {
    id: 'floor_trap',
    name: 'Mechanical Steel Trap',
    nameAr: 'فخ أرضي حديدي مسنن',
    category: 'weapon',
    cost: { scrapMetal: 2, cloth: 1 },
    outputCount: 2,
    description: 'Sharp store bear trap. Snaps shut on zombie legs, dealing heavy damage and stopping them.',
    descriptionAr: 'فخ فكي مسنن يثبت في الأرض، يقبض على أرجل الزومبي ويفتك بهم فور مرورهم عليه.',
    craftEffect: (state) => {
      state.inventoryItems.traps = (state.inventoryItems.traps || 0) + 2;
    }
  },
  {
    id: 'spiked_bat_craft',
    name: 'Reinforced Spiked Bat',
    nameAr: 'صناعة مضرب مسماري مسنن',
    category: 'weapon',
    cost: { scrapMetal: 2, cloth: 1 },
    outputCount: 1,
    description: 'Crafts the Barbed Spiked Bat melee weapon for high-damage defense without ammo.',
    descriptionAr: 'يصنع مضرب البيسبول المسنن بالمسامير للاشتباك القريب القوي دون حاجة للذخيرة.',
    craftEffect: (state) => {
      if (state.weapons.spiked_bat) {
        state.weapons.spiked_bat.unlocked = true;
      }
    }
  },
  {
    id: 'barbed_wire',
    name: 'Barbed Wire Cart Barrier',
    nameAr: 'تثبيت أسلاك شائكة لعربات التسوق',
    category: 'barricade',
    cost: { scrapMetal: 3, cloth: 1 },
    outputCount: 1,
    description: 'Wraps razor wire around the shopping carts. +100 Max Barricade HP and deals damage to attacking zombies.',
    descriptionAr: 'يلف أسلاكاً شائكة حادة حول عربات التسوق: +100 صحة قصوى للمتراس ويلحق ضرراً بالزومبي المهاجم.',
    craftEffect: (state) => {
      state.barricade.hasBarbedWire = true;
      state.barricade.maxHp += 100;
      state.barricade.hp += 100;
    }
  },
  {
    id: 'electric_grid',
    name: 'Electrified Cart System',
    nameAr: 'صدمات كهربائية لعربات التسوق',
    category: 'barricade',
    cost: { scrapMetal: 2, battery: 2 },
    outputCount: 1,
    description: 'Connects store car batteries to the metal carts. Periodically shocks and stuns zombies touching the carts.',
    descriptionAr: 'يوصل بطاريات المتجر بهيكل العربات المعدنية، لصعق وشل حركة الزومبي الملتصق بالمتراس.',
    craftEffect: (state) => {
      state.barricade.hasElectricGrid = true;
    }
  },
  {
    id: 'craft_nails',
    name: 'Craft Steel Nails (60 nails)',
    nameAr: 'تصنيع مسامير فولاذية (60 مسمار)',
    category: 'ammo',
    cost: { scrapMetal: 1 },
    outputCount: 60,
    description: 'Forges supermarket scrap wire and metal into 60 sharp nails for the Twin Nail Gun.',
    descriptionAr: 'يعيد تدوير الخردة والأسلاك لصناعة 60 مسماراً فولاذياً لمسدس المسامير.',
    craftEffect: (state) => {
      state.ammoStock.nails += 60;
    }
  },
  {
    id: 'craft_smg',
    name: 'Craft SMG Ammunition (60 rounds)',
    nameAr: 'تصنيع ذخيرة SMG لرشاش MP40 (60 طلقة)',
    category: 'ammo',
    cost: { scrapMetal: 1, chemicals: 1 },
    outputCount: 60,
    description: 'Molds scrap lead and gunpowder into 60 rounds of SMG ammunition for the MP40.',
    descriptionAr: 'يعيد تدوير الخردة والبارود لصناعة 60 طلقة ذخيرة SMG لرشاش MP40.',
    craftEffect: (state) => {
      state.ammoStock.smg += 60;
    }
  },
  {
    id: 'craft_shells',
    name: 'Handload Shotgun Shells (60 shells)',
    nameAr: 'تصنيع خراطيش الشوزن (60 خرطوشة)',
    category: 'ammo',
    cost: { scrapMetal: 1, chemicals: 1 },
    outputCount: 60,
    description: 'Loads empty plastic shells with metal ball bearings. Yields 60 shotgun shells.',
    descriptionAr: 'يملأ أظرف البنادق بالكرات الفولاذية والبارود للحصول على 60 طلقة شوزن.',
    craftEffect: (state) => {
      state.ammoStock.shell += 60;
    }
  },
  {
    id: 'craft_rifle',
    name: 'PKC Machine Gun Ammunition (60 rounds)',
    nameAr: 'تصنيع ذخيرة رشاش PKC (60 طلقة)',
    category: 'ammo',
    cost: { scrapMetal: 2, chemicals: 2 },
    outputCount: 60,
    description: 'High-caliber 7.62mm belt ammunition exclusively for the PKC Heavy Machine Gun (60 rounds).',
    descriptionAr: 'ذخيرة ثقيلة عيار 7.62 ملم مخصصة لرشاش بي كي سي PKC الثقيل (60 طلقة).',
    craftEffect: (state) => {
      state.ammoStock.rifle += 60;
    }
  },
  {
    id: 'craft_magnum',
    name: '.357 Magnum Ammunition (35 rounds)',
    nameAr: 'تصنيع ذخيرة مسدس ماغنوم (35 طلقة)',
    category: 'ammo',
    cost: { scrapMetal: 1, chemicals: 1 },
    outputCount: 35,
    description: 'Presses 35 heavy-stopping-power .357 Magnum revolver cartridges.',
    descriptionAr: 'تصنيع 35 طلقة قوية مخصصة حصرياً لمسدس الماغنوم.',
    craftEffect: (state) => {
      state.ammoStock.magnum += 35;
    }
  },
  {
    id: 'craft_awm',
    name: 'AWM Sniper Ammunition (30 rounds)',
    nameAr: 'تصنيع ذخيرة قناص الأوم AWM (30 طلقة)',
    category: 'ammo',
    cost: { scrapMetal: 2, chemicals: 1 },
    outputCount: 30,
    description: 'Machined .338 armor-piercing sniper cartridges exclusively for the AWM Sniper Rifle (30 rounds).',
    descriptionAr: 'تصنيع 30 طلقة قنص فائقة الاختراق مخصصة حصرياً لسلاح الأوم AWM.',
    craftEffect: (state) => {
      state.ammoStock.awm += 30;
    }
  },
  {
    id: 'craft_gas',
    name: 'Flamethrower Gas Canister (60 ammo)',
    nameAr: 'تصنيع قنينة غاز لقاذف اللهب (60 ذخيرة)',
    category: 'ammo',
    cost: { alcohol: 1, chemicals: 1 },
    outputCount: 60,
    description: 'Pressurizes alcohol and store chemicals into a gas canister yielding 60 ammo for the Flamethrower.',
    descriptionAr: 'تعبئة قنينة غاز مضغوطة لقاذف اللهب تمنح 60 ذخيرة احتراق.',
    craftEffect: (state) => {
      state.ammoStock.gas += 60;
    }
  }
];

export const SUPERMARKET_AISLES = [
  {
    id: 'grocery',
    name: 'Aisle 1 & 2: Food & Drinks',
    nameAr: 'الرواق 1 و 2: الأغذية والمشروبات',
    descEn: 'Packed with canned soup, beans, tuna, and bottled mineral water.',
    descAr: 'رفوف المعلبات، التونة، العصائر، وقوارير المياه الصالحة للشرب.',
    icon: '🥫',
    lootFocus: 'High Food & Water'
  },
  {
    id: 'pharmacy',
    name: 'Aisle 3: Pharmacy & Health',
    nameAr: 'الرواق 3: الصيدلية والعناية الطبية',
    descEn: 'Medicine shelves, rubbing alcohol, sterile bandages, and antiseptics.',
    descAr: 'أدراج الأدوية، الكحول المطهر، الشاش الطبي، والمضادات الحيوية.',
    icon: '💊',
    lootFocus: 'High Medical, Alcohol & Cloth'
  },
  {
    id: 'hardware',
    name: 'Aisle 4: Hardware & Electronics',
    nameAr: 'الرواق 4: الخردوات والإلكترونيات',
    descEn: 'Wire coils, heavy nails, power tool batteries, and duct tape.',
    descAr: 'لفائف الأسلاك، المسامير، بطاريات المعدات، وأدوات الصيانة.',
    icon: '🔧',
    lootFocus: 'High Scrap Metal, Wire & Batteries'
  },
  {
    id: 'warehouse',
    name: 'Back Area: Loading Bay & Security',
    nameAr: 'المنطقة الخلفية: المستودع وغرفة الأمن',
    descEn: 'Chemical cleaning barrels, security lockboxes, and weapon caches.',
    descAr: 'براميل المنظفات والبارود، خزائن الحراسة، ومخابئ الأسلحة.',
    icon: '📦',
    lootFocus: 'Weapons, Ammo & Chemicals'
  }
];

export const BOSS_PERKS: BossPerkDefinition[] = [
  {
    id: 'piercing_rounds',
    name: 'Armor-Piercing Rounds',
    nameAr: 'رصاص خارق للزومبي',
    shortTag: '5% Pierce',
    shortTagAr: 'اختراق 5%',
    description: 'Bullets fired by you have a 5% chance to pierce straight through a zombie and strike enemies behind it.',
    descriptionAr: 'يمنح كل طلقة تطلقها احتمال 5% لاختراق جسد الزومبي وإكمال مسارها لإصابة الزومبي خلفه.',
    tokenCost: 1,
    icon: '⚡',
    category: 'weapon'
  },
  {
    id: 'swift_cooldown',
    name: 'Rapid Survivor Readiness',
    nameAr: 'تسريع قدرات الناجين (15ث)',
    shortTag: '15s Cooldown',
    shortTagAr: 'تجهيز 15 ثانية',
    description: 'Reduces all survivor ultimate ability cooldowns (Baraq, Shahd, etc.) from 20 seconds down to 15 seconds.',
    descriptionAr: 'يقلص مدة انتظار قدرات جميع الناجين (مثل قنص براق وسهم شهد الحارق) من 20 ثانية إلى 15 ثانية فقط.',
    tokenCost: 1,
    icon: '⏱️',
    category: 'survivor'
  },
  {
    id: 'fast_reload',
    name: 'Tactical Speed Reload',
    nameAr: 'تبديل مخازن سريع للجميع',
    shortTag: '+40% Reload Speed',
    shortTagAr: 'تلقيم أسرع 40%',
    description: 'All weapons (including PKC Heavy MG, Shotgun, MP40 & Nail Gun) swap magazines 40% faster.',
    descriptionAr: 'يجعل جميع الأسلحة (بما فيها رشاش PKC والشوزن وMP40 ومسدس المسامير) تبدّل المخزن أسرع بنسبة 40%.',
    tokenCost: 2,
    icon: '🔄',
    category: 'weapon'
  },
  {
    id: 'iron_vitality',
    name: 'Iron Survivor Vitality',
    nameAr: 'حيوية وصلابة القائد',
    shortTag: '+35 Max HP & -20% Dmg',
    shortTagAr: '+35 صحة و -20% ضرر',
    description: 'Permanently increases Max Hero HP by +35 (and heals +35 immediately) and reduces incoming damage by 20%.',
    descriptionAr: 'يرفع الحد الأقصى لصحة شخصيتك +35 نقطة دائمة (مع شفاء فوري)، ويقلل الضرر المستلم بنسبة 20%.',
    tokenCost: 1,
    icon: '❤️',
    category: 'combat'
  },
  {
    id: 'lethal_precision',
    name: 'Lethal Precision & Cadence',
    nameAr: 'دقة فتاكة وسرعة إطلاق',
    shortTag: '6x Headshot & +15% Fire Rate',
    shortTagAr: 'هيدشوت 6x وسرعة +15%',
    description: 'Boosts headshot critical multiplier from 5x to 6x and increases fire rate across all weapons by +15%.',
    descriptionAr: 'يرفع مضاعف إصابات الرأس القاتلة (الهيدشوت) من 5x إلى 6x ويزيد سرعة إطلاق النار لجميع الأسلحة +15%.',
    tokenCost: 1,
    icon: '🎯',
    category: 'combat'
  },
  {
    id: 'fortress_blueprint',
    name: 'Self-Mending Fortress',
    nameAr: 'تحصين هندسي متجدد',
    shortTag: '+100 Cart HP & +3 HP/s',
    shortTagAr: '+100 متانة وتجدد تلقائي',
    description: 'Reinforces shopping cart barricade with +100 Max HP and repairs +3 HP/sec automatically during combat.',
    descriptionAr: 'يزيد متانة متاريس عربات التسوق +100 نقطة ويجدد +3 نقاط صحة تلقائياً كل ثانية أثناء القتال الليلي.',
    tokenCost: 1,
    icon: '🛡️',
    category: 'defense'
  },
  {
    id: 'survivor_arsenal',
    name: 'Survivor Weapon Assignment',
    nameAr: 'تسليح الناجين بأسلحة المخزن',
    shortTag: '1 Weapon / Survivor',
    shortTagAr: 'سلاح لكل ناجٍ',
    description: 'Unlocks equipping 1 scavenged weapon you own (not carried by you) to each survivor so they fight with stronger firepower alongside you.',
    descriptionAr: 'يفتح ميزة تسليح كل ناجٍ بسلاح واحد إضافي من أسلحتك غير المستخدمة (غير المحمولة معك) ليقاتلوا بقوة نارية أكبر بجانبك.',
    tokenCost: 1,
    icon: '🔫',
    category: 'survivor'
  },
  {
    id: 'mine_mastery',
    name: 'Tactical Mine Engineering',
    nameAr: 'تعلم صنع الألغام التكتيكية',
    shortTag: '2 Free Mines / Night',
    shortTagAr: 'لغمان كل ليلة',
    description: 'Master crafting Explosive & Glue Mines. Grants 2 free mines every night (Glue traps zombies, dogs & bosses for 6s with 0 damage; Explosive blasts an area), freely arranged on the empty supermarket map.',
    descriptionAr: 'تتعلم صنع الألغام وتحصل مجاناً كل ليلة على لغمين: لغم غراء/صمغ (يلصق الزومبي والكلاب والزعماء 6 ثوانٍ دون ضرر) أو لغم متفجر، مع إمكانية توزيعهما على خريطة السوبرماركت الفارغة.',
    tokenCost: 1,
    icon: '💣',
    category: 'defense'
  }
];
