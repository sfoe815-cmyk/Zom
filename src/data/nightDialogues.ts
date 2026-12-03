import hospitalTrapBaitImg from '../assets/images/hospital_armored_horde_v4_1796044231328.jpg';
import ratsBurstArmorImg from '../assets/images/hospital_fat_bait_rats_v4_1796044231935.jpg';
import friendlyFireNeckImg from '../assets/images/hospital_rats_friendly_fire_v2_1796044248789.jpg';
import armoredTurnedZombiesImg from '../assets/images/hospital_armored_turned_v3_1796044229870.jpg';

export interface NightDialogueEntry {
  id: string;
  kind: 'narrator' | 'hero' | 'boss' | 'final_boss' | 'doctor' | 'note' | 'choice';
  speakerAr: string;
  speakerEn: string;
  stepLabel?: string;
  imageSrc?: string;
  textAr: string;
  textEn: string;
}

export interface NightDialogueGroup {
  key: string;
  day: number; // 0 = special event / secret note
  titleAr: string;
  titleEn: string;
  subtitleAr: string;
  subtitleEn: string;
  hasDialogue: boolean;
  entries: NightDialogueEntry[];
}

export const NIGHT_DIALOGUES_CATALOG: NightDialogueGroup[] = [
  {
    key: 'night_1',
    day: 1,
    titleAr: 'الليلة 1',
    titleEn: 'Night 1',
    subtitleAr: 'بداية الدفاع داخل السوبرماركت',
    subtitleEn: 'First Night Inside the Supermarket',
    hasDialogue: false,
    entries: []
  },
  {
    key: 'night_2',
    day: 2,
    titleAr: 'الليلة 2',
    titleEn: 'Night 2',
    subtitleAr: 'تصاعد موجات الزومبي (حدث الهيجان)',
    subtitleEn: 'Escalating Zombie Waves (Frenzy)',
    hasDialogue: false,
    entries: []
  },
  {
    key: 'night_3',
    day: 3,
    titleAr: 'الليلة 3 — الزعيم الأكول',
    titleEn: 'Night 3 — Glutton Boss',
    subtitleAr: 'رسالة من تحت الباب بعد هزيمة الزعيم الأكول',
    subtitleEn: 'Note Slipped Under the Door After Defeating Glutton Boss',
    hasDialogue: true,
    entries: [
      {
        id: 'n3_note',
        kind: 'note',
        speakerAr: '📜 ورقة من تحت الباب (نهاية الليلة الثالثة)',
        speakerEn: '📜 Note From Under the Door (End of Night 3)',
        textAr:
          '«تهانينا، لقد أرحت الزعيم السمين من معاناته الآن يستطيع أن يرتاح لكن ما ينتظرك في الليالي القادمة ليس سهلاً... هل ستصمد؟»',
        textEn:
          '“Congratulations, you relieved the fat boss of his suffering—now he can finally rest. Yet what awaits you in the coming nights is not easy... will you survive?”'
      }
    ]
  },
  {
    key: 'night_4',
    day: 4,
    titleAr: 'الليلة 4 — رسالة بخاخ معادِل الحامض',
    titleEn: 'Night 4 — Acid Neutralizer Note',
    subtitleAr: 'رسالة ذات وجهين من تحت الباب لصناعة بخاخ صدّ الحامض',
    subtitleEn: 'Two-Sided Note With Neutralizer Blueprint',
    hasDialogue: true,
    entries: [
      {
        id: 'n4_front',
        kind: 'note',
        speakerAr: '📜 ورقة من تحت الباب — الوجه الأمامي',
        speakerEn: '📜 Note Under the Door — Front Side',
        stepLabel: 'الوجه 1',
        textAr:
          '«يبدو أنك استطعت النجاة هذه الليلة ولم يُذِب وجهك الزومبي الباصق... اجمع هذه الأدوات من السوبر ماركت واربطها معاً لتصنع بخاخ رذاذ معادِل يصدّ الحامض قبل أن يصل إليك. سيساعدك هذا قليلاً في الليالي القادمة.»',
        textEn:
          '“It looks like you survived tonight without the Spitter melting your face... Gather these supermarket parts and assemble a Neutralizer Sprayer to counter the acid mid-air. It will help you in the coming nights.”'
      },
      {
        id: 'n4_back',
        kind: 'note',
        speakerAr: '🔧 ظهر الورقة — مخطط الأدوات المطلوبة',
        speakerEn: '🔧 Back Side — Required Components Blueprint',
        stepLabel: 'الوجه 2',
        textAr:
          'الأدوات المطلوبة: (1) عبوة ضغط / أسطوانة، (2) أنابيب وخراطيم، (3) صمامات وحنفيات، (4) رأس رش / فوهة ومكونات محرك أو مثقاب، (5) قاعدة خشبية وصفيحة معدنية. (يحتاج البحث والتركيب 12 ساعة في نهار الغد).',
        textEn:
          'Required parts: (1) Pressurized Cylinder, (2) Pipes & Hoses, (3) Valves & Taps, (4) Spray Nozzle & Motor/Drill Unit, (5) Wooden Base & Metal Plate. (Requires 12 daytime hours to scavenge and craft).'
      }
    ]
  },
  {
    key: 'night_5',
    day: 5,
    titleAr: 'الليلة 5',
    titleEn: 'Night 5',
    subtitleAr: 'تصنيع واستخدام بخاخ معادِل الحامض',
    subtitleEn: 'Defending With Acid Neutralizer',
    hasDialogue: false,
    entries: []
  },
  {
    key: 'night_6',
    day: 6,
    titleAr: 'الليلة 6 — زعيم الكلاب (كلب الأعمى)',
    titleEn: 'Night 6 — Three-Headed Dog Boss',
    subtitleAr: 'المشهد الأخير واختيار قتل الكلب الأعمى أو تركه حياً',
    subtitleEn: 'Final Choice to Execute or Spare Blind Dog',
    hasDialogue: true,
    entries: [
      {
        id: 'n6_choice',
        kind: 'choice',
        speakerAr: '⚖️ مشهد الاختيار — كلب الأعمى',
        speakerEn: '⚖️ Cinematic Choice — Blind Dog',
        textAr:
          '«بعد مقتل رأسي الكيمياوي والزمجرة، سقط كلب الأعمى عاجزاً على الأرض. هل تقضي عليه بمسدس المسامير أم تتركه يعيش؟»',
        textEn:
          '“Chemist and Growl heads are gone. Blind Dog collapsed in pain. Execute it with the Nail Gun or spare its life?”'
      },
      {
        id: 'n6_spare',
        kind: 'narrator',
        speakerAr: '🤝 عند العفو عنه (ملخص الليلة)',
        speakerEn: '🤝 If Spared (Night Summary)',
        textAr:
          '«لم تحصل على توكن لأنك عفوت عن زعيم الكلاب، لكنه انضم لحماية الركن العلوي!»',
        textEn:
          '“No token awarded because Blind Dog was spared, though it now guards the upper corner!”'
      }
    ]
  },
  {
    key: 'night_7',
    day: 7,
    titleAr: 'الليلة 7',
    titleEn: 'Night 7',
    subtitleAr: 'موجات الزومبي (مع الكلب الحليف إن عُفي عنه)',
    subtitleEn: 'Zombie Waves (With Blind Dog Ally if Spared)',
    hasDialogue: false,
    entries: []
  },
  {
    key: 'night_8',
    day: 8,
    titleAr: 'الليلة 8',
    titleEn: 'Night 8',
    subtitleAr: 'ليلة ما قبل زعيمة المرأة',
    subtitleEn: 'Eve Before Crawler Woman Boss',
    hasDialogue: false,
    entries: []
  },
  {
    key: 'night_9',
    day: 9,
    titleAr: 'الليلة 9 — زعيمة المرأة الزاحفة',
    titleEn: 'Night 9 — Crawler Woman Boss',
    subtitleAr: 'مشهد السقوط، الاختيار، والحوار الكامل مع زعيمة المرأة',
    subtitleEn: 'Defeat Confrontation, Choice & Full Dialogue',
    hasDialogue: true,
    entries: [
      {
        id: 'n9_fallen',
        kind: 'boss',
        speakerAr: '🕷️ زعيمة المرأة (تزحف وتنزف بشدة):',
        speakerEn: '🕷️ Crawler Boss (Bleeding on the floor):',
        textAr: '«لا أريد أن أكون معوقة من جديد... أرجوك اقتلني!»',
        textEn: '“I don’t want to be crippled again... Please kill me!”'
      },
      {
        id: 'n9_hero_angry',
        kind: 'hero',
        speakerAr: '🔫 أنت (غاضب جداً ومذهول):',
        speakerEn: '🔫 You (Furious & Stunned):',
        textAr: '«يا غبية! ماذا فعلتُ لكم حتى تهاجموني؟ ما خطبكم؟!»',
        textEn: '“You fool! What did I ever do to you all for you to attack me?! What is wrong with you?!”'
      },
      {
        id: 'n9_choice',
        kind: 'choice',
        speakerAr: '⚖️ مواجهة زعيمة المرأة (اختيار اللاعب)',
        speakerEn: '⚖️ Crawler Boss Confrontation (Player Choice)',
        textAr:
          'زعيمة المرأة ممددة على ظهرها، قدماها مشلولتان وتنزفان بشدة وتتوسل إليك. الخيارات: [قتلها بـ MP40] أو [الكلام معها]. (عند قتلها فوراً تقول: «شكراً لك...»).',
        textEn:
          'She lies on her back, her legs paralyzed and bleeding badly, begging for death. Choices: [Kill Her (MP40)] or [Talk To Her]. (If killed immediately she whispers: “Thank you...”).'
      },
      {
        id: 'n9_talk_1',
        kind: 'hero',
        speakerAr: '🔫 أنت (بغضب):',
        speakerEn: '🔫 You (Angry):',
        stepLabel: '1 / 4',
        textAr:
          '«من أنتم؟ ولماذا تحوّل الجميع لزومبي؟ ولماذا تهاجموني؟ ومن هذا الذي يرسل الرسائل من تحت الباب؟»',
        textEn:
          '“Who are you all? Why did everyone turn into zombies? Why are you attacking me, and who keeps sliding notes under the door?!”'
      },
      {
        id: 'n9_talk_2',
        kind: 'boss',
        speakerAr: '🕷️ زعيمة المرأة (تبكي بمرارة):',
        speakerEn: '🕷️ Crawler Boss (Crying bitterly):',
        stepLabel: '2 / 4',
        textAr:
          '«لا أستطيع أن أجيب على كل أسئلتك... ولكننا فعلنا أشياءً سيئة في حياتنا عندما كنا بشراً، وعانينا جداً للحصول على فرصة ثانية، لكن لم نستغلها جميعاً نحو الأفضل...»',
        textEn:
          '“I can’t answer all your questions... We did terrible things in our lives when we were human, and we suffered deeply for a second chance — yet not all of us used it for the better...”'
      },
      {
        id: 'n9_talk_3',
        kind: 'boss',
        speakerAr: '🕷️ زعيمة المرأة (تبكي وتتوسل):',
        speakerEn: '🕷️ Crawler Boss (Sobbing & Pleading):',
        stepLabel: '3 / 4',
        textAr:
          '«الإبر والألم والوحدة... لا أريدها! أرجوك دعني لا أعيشها مرة أخرى، حتى لو ذهبتُ للجحيم...»',
        textEn:
          '“The needles, the pain, the loneliness... I don’t want it! Please don’t make me live through that again, even if I go to hell...”'
      },
      {
        id: 'n9_talk_4',
        kind: 'hero',
        speakerAr: '🔫 أنت (تصرخ غاضباً ثم تتبدل ملامحك إلى الشفقة):',
        speakerEn: '🔫 You (Shouting furiously -> Anger softens into Pity):',
        stepLabel: '4 / 4',
        textAr:
          '«هيي! لم ننتهِ بعد! جاوبيني على أسئلتي: من أنتم؟ ومن أرسلكم؟ ولماذا تهاجموني؟ ومن هذا الذي يرسل لي الرسائل من تحت الباب؟ ومن فعل هذا؟!» (بعدها تطلق النار عليها رحمةً بها).',
        textEn:
          '“Hey! We’re not done yet! Answer my questions: Who are you? Who sent you? Why attack me? Who sends me those notes under the door?! Who did this?!” (Followed by mercy shot).'
      }
    ]
  },
  {
    key: 'night_10',
    day: 10,
    titleAr: 'الليلة 10',
    titleEn: 'Night 10',
    subtitleAr: 'تصاعد الهجوم — استمرار الحملة',
    subtitleEn: 'Escalating Siege — Campaign Continues',
    hasDialogue: false,
    entries: []
  },
  {
    key: 'night_11',
    day: 11,
    titleAr: 'الليلة 11',
    titleEn: 'Night 11',
    subtitleAr: 'ما بعد الحملة — الاقتراب من المواجهة الكبرى',
    subtitleEn: 'Post-Campaign — Approaching the Titan Showdown',
    hasDialogue: false,
    entries: []
  },
  {
    key: 'night_12',
    day: 12,
    titleAr: 'الليلة 12 — زعيم المعضل + قصة دكتور إسحاق',
    titleEn: 'Night 12 — Muscular Boss & Dr. Isaac Confession',
    subtitleAr: 'معركة الـ RBG، حوار الزعيم المنهار، واعتراف دكتور إسحاق الكامل (14 شريحة)',
    subtitleEn: 'RPG Showdown, Muscular Boss Dialogue & Full 14-Slide Confession',
    hasDialogue: true,
    entries: [
      {
        id: 'n12_knock',
        kind: 'narrator',
        speakerAr: '🚪 مشهد دخول الدكتور وتسليم سلاح RBG',
        speakerEn: '🚪 Doorway Knock & RPG-7 Delivery Sequence',
        textAr:
          '• *طَق ... طَق ... طَق* ... أحدهم يطرق باب السوبر ماركت!\n• تتوجه ببطء نحو الباب لمعرفة من الطارق... أثناء ذلك يندفع الزعيم ويرفع ذراعيه لتحطيم الحصن!\n• الدكتور الغامض واقف أمام الباب! سلّمك سلاح RBG وبقي عند الباب.\n• تسرع نحو الباب وتفتحه، ثم تتراجع لأقصى اليسار وتصوّب بقاذف RBG نحو ذراع الزعيم فتتفجر أشلاءً!\n• الدكتور الغامض يضع صاروخاً إضافياً على الصندوق ويدفعه برجله نحوك، ثم يمسك الزعيم الصاروخ الثاني بيده المتبقية قبل أن تُفجّره داخل يده!',
        textEn:
          '• *KNOCK ... KNOCK ...* Someone knocks on the supermarket door!\n• As you walk toward the door, the Muscular Boss charges and shatters the barricade.\n• The Mysterious Doctor hands you an RPG-7! You blow off his first shielding arm, the Doctor kicks over a spare rocket, and you detonate the second rocket right in his remaining fist!'
      },
      {
        id: 'n12_dlg_1',
        kind: 'boss',
        speakerAr: '💪 زعيم المعضل (يصرخ متألماً على الأرض):',
        speakerEn: '💪 Muscular Boss (Screaming in agony):',
        stepLabel: '1 / 3',
        textAr: '«تباً ليديّ الجميلتين... ماذا فعلتَ بهما؟! فقط استسلم أيها الأحمق ومُت!»',
        textEn: '“Damn my beautiful hands... What have you done to them?! Just give up, you fool, and die!”'
      },
      {
        id: 'n12_dlg_2',
        kind: 'hero',
        speakerAr: '🔫 أنت (بغضب شديد):',
        speakerEn: '🔫 You (Furious):',
        stepLabel: '2 / 3',
        textAr:
          '«ما خطبكم؟! أنتم تهاجمونني كل ليلة كأنني فعلتُ لكم شيئاً! وعندما تحين نهايتكم أصبحُ أنا الشرير وأنتم الأبرياء المساكين؟ لماذا تلعبون دور الضحية دائماً؟!»',
        textEn:
          '“What is wrong with you?! You attack me every night as if I did something to you! And when your end comes, suddenly I am the villain and you are the poor innocent victims? Why do you always play the victim?!”'
      },
      {
        id: 'n12_dlg_3',
        kind: 'boss',
        speakerAr: '💪 زعيم المعضل (ينزف بشدة ويحدّق نحو الباب):',
        speakerEn: '💪 Muscular Boss (Bleeding out, glaring at doorway):',
        stepLabel: '3 / 3',
        textAr:
          '«أيها الأحمق... هل تعتقد أن المسألة كلها بين الخير والشر؟ وهل تعتقد أنك بجانب الخير؟ انظر إلى هذا الواقف بجانب الباب! هل تعتقد أنه طيب وبجانب الخير فقط لأنه ساعدك قليلاً؟ انظر كيف يرتدي شخصٌ نظاراتٍ شمسية في الليل، ولماذا يرتدي معطفاً؟ هل تعرف ماذا فعل هذا الشخص من أهوال؟ هيا أخبره! لماذا أنت ساكت؟ هل تلعب الآن دور الإنسان الصالح؟ سيزوركم الزعيم عما قريب... سيجعلكم تذوقون الألم والمعاناة! هاهاهاها... فلتذهبوا إلى الجحيم!»',
        textEn:
          '“You fool... Do you think this is all Good versus Evil, and that you are on the side of Good?! Look at that man standing by the door! Do you think he is good just because he helped you a little? Look at him wearing sunglasses at night — why do you think he wears that coat?! Do you know what horrors that man has committed?! Tell him! Why are you silent?! Playing the good guy now?! The Boss will visit you very soon... he will make you taste true pain and suffering! Hahaha... Go to hell!”'
      },
      {
        id: 'n12_doc_1',
        kind: 'doctor',
        speakerAr: '🩺 اعتراف دكتور إسحاق — 1. المواجهة وكشف القناع',
        speakerEn: '🩺 Dr. Isaac Confession — 1. Unmasking',
        stepLabel: 'شريحة 1 / 14',
        textAr:
          'تتقدم نحو الدكتور الغامض عند الباب وتواجهه بأسئلة حادة: لماذا كنت تراقبنا؟ ولماذا تساعدنا؟ ولماذا تتنكر بهذه الهيئة، وما علاقتك بكل هذا الهراء؟ ينكسر الدكتور باكياً ويرفع يده لينزع نظارته الشمسية ويبدأ بالحديث...',
        textEn:
          'You confront the Mysterious Doctor by the doorway: Why were you watching us? Why help us? Why the disguise? Breaking into tears, he pulls off his dark sunglasses and begins speaking...'
      },
      {
        id: 'n12_doc_2',
        kind: 'doctor',
        speakerAr: '🩺 2. الندم وكشف الهوية: دكتور إسحاق',
        speakerEn: '🩺 2. Remorse & Identity: Dr. Isaac',
        stepLabel: 'شريحة 2 / 14',
        textAr:
          '«أنزع معطفي وقبعتي أمامك... اسمي الحقيقي هو دكتور إسحاق. أعلم أن لا أحد سيسامحني وأن ما ارتكبته لا يُغتفر؛ فقد كنتُ مجرد أداة وبيدق بيد الحكومة بلا مشاعر، لكن الأهوال التي رأيتها حطمتني وأدركتُ أنني تحوّلتُ إلى وحشٍ وقاتل.»',
        textEn:
          '“I take off my trenchcoat and hat before you... My real name is Dr. Isaac. I know no one will ever forgive me and what I did is unforgivable; I was merely a heartless government pawn until the horrors shattered me and forced me to see I had become a monster and a killer.”'
      },
      {
        id: 'n12_doc_3',
        kind: 'doctor',
        speakerAr: '🧪 3. جذور الكارثة داخل المختبر السري',
        speakerEn: '🧪 3. Roots of the Catastrophe Inside the Lab',
        stepLabel: 'شريحة 3 / 14',
        textAr:
          '«تعود بي الذاكرة إلى ذلك المختبر السري تحت الأرض، حيث كنتُ أعمل مع بقية الأطباء على تجارب طبية قاسية ولاإنسانية ضد السجناء الأسرى خلف الزجاج والأقفاص.»',
        textEn:
          '“My memory pulls me back to that underground secret lab, where I worked alongside the other doctors running cruel, inhuman medical experiments on captive prisoners.”'
      },
      {
        id: 'n12_doc_4',
        kind: 'doctor',
        speakerAr: '⚠️ 4. تحذير دكتور زيرو وخيوط الجاسوسية',
        speakerEn: '⚠️ 4. Dr. Zero’s Warning & Espionage',
        stepLabel: 'شريحة 4 / 14',
        textAr:
          '«وفي أحد الأيام جاء إلينا دكتور زيرو ليحذّرنا من أن ما نفعله كارثة، وأننا نصنع وحوشاً ستستخدمها الحكومة ضد دول منافسة مثل روسيا والصين، مما سيؤدي إلى هلاك الناس بأبشع الصور وأننا سنكون السبب. لم يصدّق أحدٌ كلامه، أما أنا فعرفتُ فوراً أنه على حق لأنني في الأساس كنتُ جاسوساً لصالح روسيا والصين؛ فأخفيتُ تصديقي تماماً بينما بقيتُ أراقب الموقف بصمت.»',
        textEn:
          '“One day, Dr. Zero stormed in to warn us that our work was a catastrophe—creating monsters the government planned to unleash against rivals like Russia and China, bringing horrific slaughter. Nobody believed him, except I knew he was right because I was secretly spying for Russia and China.”'
      },
      {
        id: 'n12_doc_5',
        kind: 'doctor',
        speakerAr: '⛓️ 5. الوشاية، واقتياد دكتور زيرو إلى الأقفاص',
        speakerEn: '⛓️ 5. Betrayal & Imprisonment of Dr. Zero',
        stepLabel: 'شريحة 5 / 14',
        textAr:
          '«وصلت أقوال دكتور زيرو إلى الإدارة العليا، فأرسلت حراس المختبر فوراً لاقتياده بالقوة عبر ممر المختبر وإلقائه مكبّلاً بالسلاسل وبملابسه كما هو داخل أحد الأقفاص المعزولة، ثم خضع للاستجواب والتعذيب ليعترف بمصدر معلوماته.»',
        textEn:
          '“Dr. Zero’s warnings reached leadership, who sent lab guards to drag him down the lab corridor and throw him shackled inside an isolated iron cell still in his doctor clothes, where he was interrogated and tortured.”'
      },
      {
        id: 'n12_doc_6',
        kind: 'doctor',
        speakerAr: '☣️ 6. الوحوش والتجارب المرعبة داخل الأقفاص',
        speakerEn: '☣️ 6. Horrific Lab Experiments Inside the Cages',
        stepLabel: 'شريحة 6 / 14',
        textAr:
          '«وفي جناح الأقفاص المخصص للتجارب كنا نحتجز مخلوقاتٍ مرعبة: رجل ضخم يشبه الزومبي السمين لكنه في الحقيقة لم يكن زومبي، وثلاثة كلاب شرسة داخل قفص واحد، وكائن هزيل بأجنحة طيور، وكائن آخر برأس وجسد إنسان وجسم حصان.»',
        textEn:
          '“Inside the containment wing we locked away terrifying experiments: a huge figure like a fat zombie who was not truly a zombie, three vicious dogs in one cage, a gaunt winged creature, and a hybrid with a human upper body atop a horse’s body.”'
      },
      {
        id: 'n12_doc_7',
        kind: 'doctor',
        speakerAr: '🔌 7. الشريحة الدماغية، لغة التشفير، وجهاز التعطيل (EMP)',
        speakerEn: '🔌 7. Brain Chip, Secret Cipher & EMP Device',
        stepLabel: 'شريحة 7 / 14',
        textAr:
          '«كانت الحكومة تزرع شرائح إلكترونية في أدمغتنا جميعاً؛ ومن يُشتبه بخيانته تُمسح ذاكرته ويُلقى في الأقفاص كفأر تجارب. وكنتُ أتواصل مع روسيا والصين بلغة مشفرة خاصة، فصنعتُ داخل غرفتي جهاز تعطيل (EMP) يحوّل الأجهزة القريبة إلى خردة، وبدأتُ بتعطيل شريحتي الدماغية أولاً.»',
        textEn:
          '“The government implanted microchips inside all our brains—anyone suspected of treason had their memory wiped and was thrown into the cages. Communicating in a secret cipher, I built an improvised EMP device in my room and disabled my own brain chip first.”'
      },
      {
        id: 'n12_doc_8',
        kind: 'doctor',
        speakerAr: '🔫 8. اقتحام غرفة القيادة، فتح الأقفاص، وكتاب «حياة المساجين»',
        speakerEn: '🔫 8. Command Room Breach, Opening Cages & "Prisoners’ Lives"',
        stepLabel: 'شريحة 8 / 14',
        textAr:
          '«زرعتُ الفوضى وتصاعد الدخان في عدة أماكن من المختبر، وفي غرفة القيادة لم يكن هناك مسلحون بل موظفون يراقبون الشاشات أمام حواسيبهم وأزرار التحكم. أطلقتُ النار بالمسدس على مثبتات الباب حتى سقط أرضاً، واقتحمتُ الغرفة وقتلتُ كل من فيها إلا شخصاً واحداً، ورفعتُ السلاح نحوه لأمره بفتح أبواب الأقفاص جميعها؛ فقال لي: "هذا جنون وقد نهلك جميعاً!" فصوّبتُ السلاح نحوه وقلتُ: "لا تجعلني أُعيد الكلام مرةً أخرى!" فخاف وفتح الأقفاص جميعها، فتركتُه يذهب لينجو بحياته. وعندها وجدتُ كتاباً بعنوان «حياة المساجين»، فأخذتُه معي وتوجهتُ لإتلاف الشرائح المزروعة في أدمغة زملائي.»',
        textEn:
          '“I set off fires sending smoke across several wings of the lab. In the command room there were no armed guards—only unarmed operators watching monitors with computers and buttons. I shot the door hinges until the door fell, stormed inside, and killed everyone except one man, raising my gun at him to open all the cages. When he protested this was madness, I kept my pistol raised and told him not to repeat myself. Terrified, he opened every cage, so I let him flee, found a book titled ‘Prisoners’ Lives’, took it with me, and left to destroy my colleagues’ brain chips.”'
      },
      {
        id: 'n12_doc_9',
        kind: 'doctor',
        speakerAr: '⚡ 9. تعطيل شرائح الأطباء وغدر الزملاء',
        speakerEn: '⚡ 9. Disabling the Doctors’ Chips & Betrayal',
        stepLabel: 'شريحة 9 / 14',
        textAr:
          '«أخرجتُ جهاز الـ EMP لأُتلف الشرائح المزروعة في عقول زملائي وأُثبت لهم أن دكتور زيرو كان محقاً، لكنهم غضبوا بشدة واتهموني بتدميرهم؛ فاندفع أحد الأطباء وأمسك بعنقي محاولاً خنقي، غير أن الطبيب الآخر أوقفه وأمره أن يتركني لأن الأمر لم يعد مهماً وأن علينا الهرب والنجاة من الكارثة.»',
        textEn:
          '“I pulled out my EMP disruptor to destroy the brain chips inside my colleagues and prove Dr. Zero right—yet they blamed me in fury until one of the doctors grabbed my throat and the other pulled him back so we could escape.”'
      },
      {
        id: 'n12_doc_10',
        kind: 'doctor',
        speakerAr: '🩸 10. دكتور زيرو والتجارب البشرية المتحررة في الممر',
        speakerEn: '🩸 10. Dr. Zero & The Freed Experiments in the Corridor',
        stepLabel: 'شريحة 10 / 14',
        textAr:
          '«هرعتُ وسط المجزرة لإنقاذ دكتور زيرو، فصُدمتُ به ممدداً ينزف من عنقه فظننتُ أنه مات! ومن حسن الحظ أن التجارب البشرية قد خرجت من الأقفاص وذهبت لتعذيب وقتل معذّبيها، فكانت منشغلةً بقتال حراس المختبر عنّي.»',
        textEn:
          '“Rushing through the carnage to save Dr. Zero, I found him collapsed and bleeding from his neck, mistaking him for dead! Fortunately, the human experiments had broken out of their cages to torture and slaughter their tormentors, keeping them busy fighting the lab guards.”'
      },
      {
        id: 'n12_doc_11',
        kind: 'doctor',
        speakerAr: '🚙 11. الخروج من قبو المزرعة المهجورة',
        speakerEn: '🚙 11. Escaping the Abandoned Farmhouse Cellar',
        stepLabel: 'شريحة 11 / 14',
        textAr:
          '«لم يبقَ لي خيارٌ سوى ترك دكتور زيرو خلفي والاندفاع هارباً عبر الباب الحديدي للمختبر الذي يقع تحت قبوٍ في مزرعة مهجورة! وعندما خرجتُ بجانب كراج سياراتٍ قديم متروك، رأيتُ بقية الأطباء قد ركبوا سياراتهم وهربوا مسرعين، فأخذتُ سيارة جيب سوداء مصفّحة تشبه سيارات الحماية الأمنية للساسة وهربتُ بها فوراً.»',
        textEn:
          '“With no choice left, I left Dr. Zero behind and fled through the heavy steel door of the lab hidden beneath an abandoned farmhouse cellar. Stepping outside beside a run-down garage as the other doctors sped away, I jumped into a black armored VIP-escort Jeep left in the garage and escaped.”'
      },
      {
        id: 'n12_doc_12',
        kind: 'doctor',
        speakerAr: '🚧 12. الهروب تحت المطر نحو الحدود المغلقة',
        speakerEn: '🚧 12. Fleeing to the Sealed Militarized Border',
        stepLabel: 'شريحة 12 / 14',
        textAr:
          '«هربتُ بسيارتي السوداء في الظلام وتحت المطر نحو الحدود أملاً باللجوء إلى روسيا أو الصين، فتوقفتُ من بعيد ووقفتُ بجانب سيارتي لأرى سيارات المدنيين متوقفة وقد سقط أصحابها قتلى على الأسفلت، بينما تقف قوات الجيش من بعيد متأهبةً تترقّب كل من يتقدم نحو الحواجز لترديه فوراً.»',
        textEn:
          '“I drove my black SUV through the rain toward the border hoping for asylum—only to stop far back beside my SUV and see halted civilian cars with slain civilians on the road while armed soldiers stood watch in the distance ready to shoot anyone approaching.”'
      },
      {
        id: 'n12_doc_13',
        kind: 'doctor',
        speakerAr: '🔥 13. الشوارع المحترقة ووحوش التجارب الثلاثة',
        speakerEn: '🔥 13. Burning Streets & Escaped Bosses',
        stepLabel: 'شريحة 13 / 14',
        textAr:
          '«علقتُ في المدينة ورأيتُ المدنيين يُقتلون في الشوارع على يد الزومبي ووحوش المختبر الهاربة: ذلك العملاق السمين يلتف بلسان بطنه على أحد الهاربين، وزعيم المعضل يقبض على إنسان بيده الضخمة، والكلب ذو الرؤوس الثلاثة يطأ ضحيةً ميتة تحت أقدامه؛ فأدركتُ أنني جلبتُ دماراً يعادل قنبلة نووية وحرمتني الكوابيس النوم.»',
        textEn:
          '“Trapped inside the burning city, I watched civilians slaughtered in the streets by zombies and the escaped lab horrors: the giant glutton, the muscular boss, and the three-headed hound—realizing I had unleashed destruction like a nuclear bomb.”'
      },
      {
        id: 'n12_doc_14',
        kind: 'doctor',
        speakerAr: '✉️ 14. صوت السوبرماركت ورسائل تحت الباب',
        speakerEn: '✉️ 14. Supermarket Gunfire & Notes Under the Door',
        stepLabel: 'شريحة 14 / 14',
        textAr:
          '«وحين كنتُ داخل سيارتي في تلك الليلة، سمعتُ فجأةً صوت إطلاق نارٍ وضجيجاً قادماً من هذا السوبرماركت... اقتربتُ ورأيتك تقاتل الزومبي وحدك ببسالة؛ لقد جعلتني أُغيّر أفكاري تماماً، فبقيتُ أراقبك من الخارج وأنا مَن كان يرسل لك الرسائل والإمدادات من تحت الباب... حتى جئتُ اليوم لأمدّك بسلاح الـ RBG.»',
        textEn:
          '“While sitting inside my car that night, I heard gunfire coming from this supermarket... Seeing you fight back alone made me change my dark thoughts completely. I am the one who kept sliding those letters under your door—until I brought you the RPG today.”'
      }
    ]
  },
  {
    key: 'night_13',
    day: 13,
    titleAr: 'الليلة 13',
    titleEn: 'Night 13',
    subtitleAr: 'تصاعد الهجوم قبل وصول المدرّع',
    subtitleEn: 'Escalation Before Armored Arrives',
    hasDialogue: false,
    entries: []
  },
  {
    key: 'night_14',
    day: 14,
    titleAr: 'الليلة 14',
    titleEn: 'Night 14',
    subtitleAr: 'الليلة الأخيرة قبل ظهور المدرّع والزعيم الأخير',
    subtitleEn: 'Eve Before Armored & The Final Boss',
    hasDialogue: false,
    entries: []
  },
  {
    key: 'night_15',
    day: 15,
    titleAr: 'الليلة 15 — المدرّع وظهور الزعيم الأخير',
    titleEn: 'Night 15 — Armored & Arrival of the Final Boss',
    subtitleAr: 'مواجهة المدرّع، اقتحام الزعيم الأخير، والتحوّل القسري',
    subtitleEn: 'Armored Entrance, Final Boss Grab & Forced Transformation',
    hasDialogue: true,
    entries: [
      {
        id: 'n15_intro',
        kind: 'narrator',
        speakerAr: '🛡️ مدخل السوبرماركت',
        speakerEn: '🛡️ Supermarket Entrance',
        textAr: 'يدخل المدرّع بعتاده الكامل من مدخل السوبرماركت باحثاً عن أصدقائه...',
        textEn: 'The Armored SWAT Officer steps through the supermarket entrance searching for his squad...'
      },
      {
        id: 'n15_shock',
        kind: 'narrator',
        speakerAr: '😰 صدمة المدرّع',
        speakerEn: '😰 Shocked Discovery',
        textAr: 'يتوقف المدرّع فجأة... ويرى أصدقاءه وقد تحولوا إلى زومبي وماتوا ممددين على الأرض!',
        textEn: 'Armored stops in his tracks... seeing his squad mates turned into zombies and slain on the floor!'
      },
      {
        id: 'n15_dlg_1',
        kind: 'boss',
        speakerAr: '🛡️ المدرّع (مصعوقاً):',
        speakerEn: '🛡️ Armored (Heartbroken):',
        stepLabel: '1 / 6',
        textAr:
          '«ماذا حلّ بأصدقائي؟! لقد أرسلتهم إلى هذا السوبر ماركت ليجلبوا الطعام للناجين المدنيين الذين فرّوا من الزومبي... لكن الأكل أصبح قليلاً عندهم، لذلك أرسلتهم إلى هنا وانتظرتهم، لكن لم يأتِ أحدٌ منهم!»',
        textEn:
          '“What happened to my friends?! I sent them into this supermarket to bring food for the civilian survivors who fled the zombies... food was running low for them, so I waited, and not one of them came back!”'
      },
      {
        id: 'n15_dlg_2',
        kind: 'hero',
        speakerAr: '🔫 أنت (بأسف):',
        speakerEn: '🔫 You (Regretful):',
        stepLabel: '2 / 6',
        textAr:
          '«أنا آسف... لو وصلوا أحياءً لأعطيتهم الطعام وكل شيء يحتاجونه، لكنهم كانوا متحولين وبدأوا يهاجمونني بشكل مجموعات!»',
        textEn:
          '“I am sorry... If they had arrived alive, I would have given them food and everything they needed, but they were already infected and attacked me in groups!”'
      },
      {
        id: 'n15_dlg_3',
        kind: 'boss',
        speakerAr: '🛡️ المدرّع:',
        speakerEn: '🛡️ Armored:',
        stepLabel: '3 / 6',
        textAr:
          '«لقد ارسلتهم منذ اربعة ايام للبحث عن طعام الى هنا وايضا مجموعة تبحث عن علاجات في مستشفى القريبة من هنا لكن لم ترجع اي مجموعة لذالك قررت خروج وترك حماية الناجيين ومعرفة مصير اصدقاىي والان عرفت ماذا حصل لهم ... لكن كيف حدث هذا لقد كانوا يلبسون دروع تحميهم من العض والعدوا ان الامر صعب ان تخترق دروعهم الا اذا نزعوا خوذتهم او تعرضوا لكثير من اطلاق النار»',
        textEn:
          '“I sent them four days ago to search for food here, and another group to search for medical treatments at the nearby hospital, but neither group returned. So I decided to leave the survivors and find out what happened to my squad... But how did this happen? They wore heavy armor protecting them from bites and enemies; it is extremely hard to pierce their armor unless their helmets are removed or they take heavy gunfire!”'
      },
      {
        id: 'n15_dlg_4',
        kind: 'hero',
        speakerAr: '🔫 أنت:',
        speakerEn: '🔫 You:',
        stepLabel: '4 / 6',
        textAr:
          '«لم تكن دروعهم مصابة لقد عانينا في كسرها واختراقاها»',
        textEn:
          '“Their armor wasn’t damaged at first; we struggled greatly to break through and pierce it.”'
      },
      {
        id: 'n15_dlg_5',
        kind: 'boss',
        speakerAr: '🛡️ المدرّع:',
        speakerEn: '🛡️ Armored:',
        stepLabel: '5 / 6',
        textAr:
          '«نعم من صعب اختراق الدروع لقد حاول واحد له راس نصفين يبصق حامضا يذيب كل شيى لقد اذاب وجه المدنيين لكن لم يستطع اذابة الدروع وايضا هنالك امراة مجنونة ارادت ان تخترق دروع اقدام اصدقاىي لكن لم يحالفها الامر لقد تعبت ورحلت لقد كانت تقفز كثيرا وتحتمي بالزومبي لم نستطيع قتلها»',
        textEn:
          '“Yes, armor is tough to breach. A two-headed spitter tried melting everything with acid—it melted civilians faces but couldn’t dissolve their armor! And there was a crazy woman who tried clawing at their leg armor but gave up; she kept leaping and hiding behind zombies, and we couldn’t kill her.”'
      },
      {
        id: 'n15_dlg_6',
        kind: 'hero',
        speakerAr: '🔫 أنت:',
        speakerEn: '🔫 You:',
        stepLabel: '6 / 6',
        textAr:
          '«نعم لقد هاجموني ايضا لكن هنالك شخص لا اعرف هل هو صديق ام عدو ساعدني بصنع جهاز يقوم بصد الحامض وايضا لقد هجمت عليا هذه المراة وايضا تستطيع ان تتكلم كانت تعرف الكثير من الامور لكنها رفضت ان تتكلم وارادت ان اقتلها حتى لا تعيش العذاب من جديد»',
        textEn:
          '“Yes, they attacked me too! But someone—friend or foe, I don’t know—helped me craft a device to block the acid. That woman attacked me as well; she could speak, knew so many things, but refused to talk and wanted me to kill her so she wouldn’t have to live through the torture again.”'
      },
      {
        id: 'n15_quake',
        kind: 'narrator',
        speakerAr: '🌋 هزّة عنيفة',
        speakerEn: '🌋 Violent Earthquake',
        textAr:
          'تهتز الأرض فجأة بقوة تدريجية ترتفع حدتها... شيءٌ ضخم يقترب! تخرج يدٌ عملاقة من مدخل الزومبي وتُمسك بالمدرّع!',
        textEn:
          'The ground shakes with gradually increasing violent tremors... something colossal approaches! A giant hand erupts from the zombie entrance and grabs Armored!'
      },
      {
        id: 'n15_dlg_7',
        kind: 'final_boss',
        speakerAr: '👁️ الزعيم الأخير (دكتور زيرو):',
        speakerEn: '👁️ The Final Boss (Dr. Zero):',
        stepLabel: 'حوار الزعيم الأخير — 1 / 5',
        textAr:
          '«مرحباً... وأخيراً التقينا وجهاً لوجه! لقد كنت أراقبك من بعيد ورأيت كم أنت مزعج، وأن هؤلاء الذين أرسلتهم لك لا فائدة منهم. لو نجوت هذه الليلة ستُفتح عليك أبواب الجحيم بعد خمسة أيام، وسأريك من أكون... لكن الليلة سأجعلك تلعب بهذه الدمية جيداً!»',
        textEn:
          '“Hello... at last we meet face to face! I have been watching you from afar and saw what a nuisance you are, and how useless those I sent against you were. If you survive tonight, the gates of hell will open upon you in five days and I will show you who I am... but tonight, I will let you play well with this doll!”'
      },
      {
        id: 'n15_dlg_7_bait',
        kind: 'final_boss',
        speakerAr: '👁️ الزعيم الأخير (دكتور زيرو):',
        speakerEn: '👁️ The Final Boss (Dr. Zero):',
        stepLabel: 'حوار الزعيم الأخير — 2 / 5',
        imageSrc: hospitalTrapBaitImg,
        textAr:
          '«أنتم المدرّعون من تظنون أنفسكم؟! هل تعتقدون أن قطعة حديد ستحميكم مني ومن جيشي؟ أصدقاؤك كانوا يظنون أنهم محميون داخل المستشفى... نعم، قتلوا الكثير من جنودي، لكنني نصبت لهم كميناً. وضعت الجرذان داخل بطون مجموعة من الزومبي السمين وجعلتهم طُعماً؛ وحين رأى أصدقاؤك تلك المجموعة أخذهم الغرور واندفعوا بحماس لقتلهم، دون أن يدركوا أنهم صنعوا قبورهم بأيديهم!»',
        textEn:
          '“Who do you Armored think you are?! Do you believe a slab of iron can shield you from me and my army? Your friends thought they were untouchable inside that hospital... Yes, they slaughtered many of my soldiers, so I set a trap. I stuffed infected rats inside a pack of bloated fat zombies as bait; when your squad spotted them, arrogance took over and they charged in eagerly, never realizing they were digging their own graves!”'
      },
      {
        id: 'n15_dlg_7_rats',
        kind: 'final_boss',
        speakerAr: '👁️ الزعيم الأخير (دكتور زيرو):',
        speakerEn: '👁️ The Final Boss (Dr. Zero):',
        stepLabel: 'حوار الزعيم الأخير — 3 / 5',
        imageSrc: ratsBurstArmorImg,
        textAr:
          '«لم يعرفوا أن بطونهم ستنفجر وتخرج الجرذان لتتسلّق أجسادهم وتعضّهم لتحويلهم. ليتك رأيت منظرهم وهم يطلقون النار على بعضهم محاولين إبعاد الجرذان عن الأماكن التي لا تطولها أيديهم...»',
        textEn:
          '“They never knew those bellies would rupture open, unleashing rats to swarm up their bodies and bite into their gaps to turn them. If only you could have seen them firing frantically at one another trying to blast the rats off places their hands couldn’t reach...”'
      },
      {
        id: 'n15_dlg_7_neck',
        kind: 'final_boss',
        speakerAr: '👁️ الزعيم الأخير (دكتور زيرو):',
        speakerEn: '👁️ The Final Boss (Dr. Zero):',
        stepLabel: 'حوار الزعيم الأخير — 4 / 5',
        imageSrc: friendlyFireNeckImg,
        textAr:
          '«...وبعضهم مات برصاص رفاقه الذي اخترق رقابهم لضعف حمايتها! أستطيع سحقك وأنت داخل الدرع وأجعلك كرة دائرية من اللحم والحديد... لكن لا، سأجعلك دمية تقاتل وتحمي جنودي وتضحي من أجلي.»',
        textEn:
          '“...And some died from their own squadmates’ bullets tearing through their weakly armored necks! I could crush you right inside that armor into a round ball of flesh and steel... but no—I will turn you into a puppet that fights, shields my soldiers, and sacrifices itself for me.”'
      },
      {
        id: 'n15_dlg_7_resist',
        kind: 'boss',
        speakerAr: '🛡️ المدرّع (يقاوم بعنف):',
        speakerEn: '🛡️ Armored (Struggling Fiercely):',
        stepLabel: 'مقاومة المدرّع',
        textAr:
          '«لن أكون بيدقاً بيدك!» — (يبدأ بالتحرك بكثرة ويحاول التحرر من قبضة الزعيم دون أن يستطيع)',
        textEn:
          '“I will never be a pawn in your hand!” — (Struggles violently in Dr. Zero’s iron grip, unable to break free)'
      },
      {
        id: 'n15_dlg_7_meet',
        kind: 'final_boss',
        speakerAr: '👁️ الزعيم الأخير (دكتور زيرو):',
        speakerEn: '👁️ The Final Boss (Dr. Zero):',
        stepLabel: 'حوار الزعيم الأخير — 5 / 5',
        imageSrc: armoredTurnedZombiesImg,
        textAr: '«لا تقلق... سأجعلك الآن تلتقي بأصدقائك.»',
        textEn: '“Don’t worry... I will let you meet your friends right now.”'
      },
      {
        id: 'n15_transform',
        kind: 'narrator',
        speakerAr: '🩸 تحوّل قسري وتحطيم الرئتين',
        speakerEn: '🩸 Lung Crush & Forced Transformation',
        textAr:
          'يعصر الزعيم الأخير المدرّع بقوة فيُحطّم جزءاً من رئتيه فيواجه صعوبةً في التنفس، ثم ينزع خوذته بيده الثانية ويعضّ إصبعه ليُقطّر دماءه داخل فمه ويتحول إلى نصف زومبي!',
        textEn:
          "The Final Boss crushes Armored powerfully, shattering part of his lungs so he struggles to breathe, then rips off his helmet and pours viral blood into his mouth to turn him into a Half-Zombie!"
      },
      {
        id: 'n15_dlg_8',
        kind: 'boss',
        speakerAr: '☣️ المدرّع (يصرخ من شدة الألم):',
        speakerEn: '☣️ Armored (Screaming in Agony):',
        stepLabel: 'تحول قسري',
        textAr: '«آآآه!! صدري... بالكاد أتنفس... لا أستطيع التحكم بجسدي... إنه مؤلم جداً!!»',
        textEn: '“AAAH!! My chest... I can barely breathe... I cannot control my body... it hurts so badly!!”'
      },
      {
        id: 'n15_exit',
        kind: 'narrator',
        speakerAr: '👁️ الزعيم الأخير',
        speakerEn: '👁️ The Final Boss',
        textAr: 'يضحك الزعيم الأخير بسخرية، يُلقي المدرّع على الأرض وينسحب وسط هزّات الأرض...',
        textEn: 'The Final Boss laughs coldly, drops Armored onto the floor, and withdraws as tremors shake the ground...'
      },
      {
        id: 'n15_dlg_9',
        kind: 'boss',
        speakerAr: '🛡️ المدرّع (يحمل الدرع رغماً عنه):',
        speakerEn: '🛡️ Armored (Forced to Raise Shield):',
        stepLabel: 'بدء القتال',
        textAr: '«آسف... جسدي يتجه نحوك رغماً عني!»',
        textEn: '“I\'m sorry... my body is moving towards you against my will!”'
      }
    ]
  },
  {
    key: 'night_20',
    day: 20,
    titleAr: 'الليلة 20 — نهاية الحملة (إخلاء السطح)',
    titleEn: 'Night 20 — Campaign Evacuation Ending',
    subtitleAr: 'وصول مروحية الحرس الوطني في نهاية طور القصة',
    subtitleEn: 'National Guard Helicopter Extraction in Story Campaign',
    hasDialogue: true,
    entries: [
      {
        id: 'n20_victory',
        kind: 'narrator',
        speakerAr: '🚁 اليوم العشرون: إخلاء السطح',
        speakerEn: '🚁 Day 20: Rooftop Extraction Success',
        textAr:
          '«هبطت مروحية الإنقاذ على سطح السوبرماركت وتم إجلاؤك أنت وفريقك سالمين وسط ألسنة اللهب. لقد نجوت من أشرس كارثة موتى أحياء!»',
        textEn:
          '“The National Guard Black Hawk landed on the supermarket rooftop. You and your defenders boarded safely amid the burning aisles. You survived the supermarket outbreak!”'
      }
    ]
  },
  {
    key: 'secret_rage',
    day: 0,
    titleAr: 'حدث خاص — ورقة الغضب السرية',
    titleEn: 'Special Event — Secret Rage Note',
    subtitleAr: 'تظهر في بداية أي ليلة بعد فتح ترقية الترسانة (المطر والعاصفة)',
    subtitleEn: 'Triggers at Night Start After Arsenal Upgrade (Triggers Heavy Storm)',
    hasDialogue: true,
    entries: [
      {
        id: 'rage_note',
        kind: 'note',
        speakerAr: '📜 ورقة من تحت الباب (بداية الليلة)',
        speakerEn: '📜 Note From Under the Door (Night Start)',
        textAr:
          '«يبدو أنك فعلت شيئاً جعل الزومبي يصبحون غاضبين، وربما يبدو أنني لست أنا الوحيد الذي يراقبك....»',
        textEn:
          '“It seems you did something that made the zombies furious, and perhaps I am not the only one watching you....”'
      }
    ]
  }
];
