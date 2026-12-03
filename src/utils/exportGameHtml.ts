import { ZOMBIE_SUIT_BASE64, ZOMBIE_TRACKSUIT_BASE64, ZOMBIE_HOODIE_BASE64 } from './zombieSpritesBase64';

// Generates a 100% complete, fully self-contained standalone single-file index.html
// containing complete HTML, CSS, JavaScript, Canvas 2D engine, and Web Audio synthesizer.
export function generateStandaloneHtml(): string {
  return `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Aisle of the Dead - Supermarket Stand | ذا لاست ستاند: سوبرماركت الموتى</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; user-select: none; }
    body {
      background: #020617;
      color: #f8fafc;
      font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      min-height: 100vh;
      overflow: hidden;
    }
    #gameWrapper {
      position: relative;
      width: 960px;
      height: 540px;
      background: #090d16;
      border: 2px solid #334155;
      border-radius: 12px;
      overflow: hidden;
      box-shadow: 0 25px 60px rgba(0,0,0,0.9);
    }
    canvas { display: block; width: 100%; height: 100%; cursor: crosshair; }
    
    /* Top Combat HUD */
    #topHud {
      position: absolute; top: 0; left: 0; right: 0;
      background: rgba(15, 23, 42, 0.94);
      border-bottom: 1px solid #334155;
      padding: 8px 16px;
      display: flex; justify-content: space-between; align-items: center;
      font-size: 13px; font-weight: bold; z-index: 10;
    }
    
    /* Bottom Combat Toolbar */
    #bottomToolbar {
      position: absolute; bottom: 0; left: 0; right: 0;
      background: rgba(15, 23, 42, 0.94);
      border-top: 1px solid #334155;
      padding: 8px 16px;
      display: flex; justify-content: space-between; align-items: center;
      font-size: 13px; z-index: 10;
    }

    .badge {
      background: #1e293b; border: 1px solid #475569;
      padding: 4px 10px; border-radius: 6px; font-weight: bold;
      display: inline-flex; align-items: center; gap: 6px;
    }
    .btn {
      background: #f59e0b; color: #020617; border: none;
      padding: 6px 14px; border-radius: 6px; font-weight: 800;
      cursor: pointer; transition: 0.15s; font-size: 12px;
    }
    .btn:hover { background: #fbbf24; }
    .btn:disabled { opacity: 0.4; cursor: not-allowed; }

    /* Modals & Screens */
    .screen-overlay {
      position: absolute; inset: 0;
      background: rgba(2, 6, 23, 0.92);
      backdrop-filter: blur(4px);
      display: none; flex-direction: column;
      align-items: center; justify-content: center;
      z-index: 50; padding: 20px;
    }
    .modal-card {
      background: #0f172a; border: 2px solid #f59e0b;
      border-radius: 14px; padding: 24px;
      max-width: 580px; width: 100%; text-align: center;
      box-shadow: 0 15px 40px rgba(0,0,0,0.8);
    }

    /* Daytime Hub Layout */
    #dayHubScreen {
      position: absolute; inset: 0; background: #090d16;
      display: none; flex-direction: column; z-index: 40;
      overflow-y: auto; padding: 16px;
    }
    .hub-header {
      display: flex; justify-content: space-between; align-items: center;
      border-bottom: 1px solid #334155; padding-bottom: 12px; margin-bottom: 14px;
    }
    .hub-grid {
      display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin-bottom: 14px;
    }
    .hub-card {
      background: #0f172a; border: 1px solid #334155; border-radius: 10px;
      padding: 12px; display: flex; flex-direction: column; justify-content: space-between;
    }
    .stepper {
      display: flex; justify-content: space-between; align-items: center;
      background: #020617; border-radius: 6px; padding: 4px; margin-top: 8px;
    }
    .step-btn {
      width: 26px; height: 26px; background: #334155; color: white; border: none;
      border-radius: 4px; font-weight: bold; cursor: pointer;
    }
    .step-btn:disabled { opacity: 0.3; cursor: not-allowed; }
  </style>
</head>
<body>

  <div id="gameWrapper">
    <!-- Top Combat HUD -->
    <div id="topHud">
      <div id="hudNight" style="color: #fbbf24; font-size: 14px;">الليلة 1</div>
      <div class="badge" id="hudZombies" style="color: #f87171;">الزومبي المتبقي: 45</div>
      <div class="badge" id="hudBarricade" style="color: #38bdf8;">🛡️ المتراس: 400/400 HP</div>
      <div id="bossBadge" class="badge" style="color: #ef4444; border-color: #ef4444; display: none;">☠ الزعيم الأكول (7000 HP)</div>
    </div>

    <!-- Canvas -->
    <canvas id="cv" width="960" height="540"></canvas>

    <!-- Bottom Combat Toolbar -->
    <div id="bottomToolbar">
      <div style="display: flex; gap: 8px; align-items: center;">
        <span class="badge" id="tbWeapon">مسدس البسامير (مسماران متتاليان)</span>
        <span class="badge" id="tbAmmo" style="color: #34d399;">20 / 120</span>
        <span class="badge" id="tbPlasmaDmg" style="color: #fde047; display: none;">⚡ الضرر: 2/6</span>
      </div>
      <div style="display: flex; gap: 6px;">
        <button class="btn" id="btnAbility" style="background: #0284c7; color: white;">⚡ قدرة براق [E]</button>
        <button class="btn" id="btnSwitch">تبديل [Q]</button>
        <button class="btn" id="btnReload">تلقيم [R]</button>
        <button class="btn" id="btnMine" style="background: #78350f; color: #fde68a;">لغم [F] (2)</button>
        <button class="btn" id="btnMolo" style="background: #c2410c; color: #ffedd5;">مولوتوف [G] (2)</button>
      </div>
    </div>

    <!-- 3-Second Night Summary Modal -->
    <div id="summaryModal" class="screen-overlay">
      <div class="modal-card">
        <h2 style="color: #fbbf24; margin-bottom: 12px; font-size: 22px;">بزوغ الفجر على السوبرماركت! ☀️</h2>
        <div style="display: flex; flex-direction: column; gap: 10px; margin-bottom: 16px;">
          <div style="background:#020617; padding:12px; border-radius:8px; border:1px solid #10b981; color:#34d399; font-weight:bold; font-size:15px;" id="sumKills">☠ عدد قتلى الزومبي: 45</div>
          <div style="background:#020617; padding:12px; border-radius:8px; border:1px solid #f59e0b; color:#fbbf24; font-weight:bold; font-size:15px;" id="sumHeadshots">🎯 إصابات الرأس القاتلة (هيدشوت): 12</div>
          <div style="background:#020617; padding:12px; border-radius:8px; border:1px solid #ef4444; color:#f87171; font-weight:bold; font-size:15px;" id="sumDamage">🛡️ ضرر الزومبي للمتاريس: -0 HP</div>
        </div>
        <div id="sumCountdown" style="color: #94a3b8; font-size: 13px;">الانتقال التلقائي إلى ورشة النهار وتوزيع الساعات خلال 3 ثوانٍ...</div>
      </div>
    </div>

    <!-- Daytime Hub Screen (12 Hours Single-Use) -->
    <div id="dayHubScreen">
      <div class="hub-header">
        <div>
          <h2 style="color: #fbbf24; font-size: 18px;">🏪 ورشة النهار وتوزيع الساعات (12 ساعة)</h2>
          <p style="color: #94a3b8; font-size: 12px;" id="hubHoursNotice">المتبقي: 12 ساعات غير موزعة (استخدام الساعات متاح مرة واحدة فقط)</p>
        </div>
        <button class="btn" id="btnStartNextNight" style="padding: 10px 20px; font-size: 14px;">بدء الليلة القادمة ⚔️</button>
      </div>

      <!-- 4 Activity Cards -->
      <div class="hub-grid">
        <!-- 1. Scavenging -->
        <div class="hub-card" style="border-color: #a855f7;">
          <h4 style="color: #c084fc; font-size: 13px;">📦 المؤن وقطع الغيار</h4>
          <p style="color: #94a3b8; font-size: 11px; margin: 4px 0;">ساعة = 3 قطع غيار. ساعتان = بطارية بلازما (مع شهد = بطاريتان!).</p>
          <div style="color: #c084fc; font-weight: bold; font-size: 12px;" id="scavYield">+15 قطعة / 2 بطارية</div>
          <div class="stepper">
            <button class="step-btn" id="btnScavMinus">-</button>
            <span id="scavHoursText" style="font-weight: bold;">5س</span>
            <button class="step-btn" id="btnScavPlus">+</button>
          </div>
        </div>

        <!-- 2. Weapons Warehouse -->
        <div class="hub-card" style="border-color: #f59e0b;">
          <h4 style="color: #fbbf24; font-size: 13px;">🔫 مخزن الأسلحة (شرط 5س)</h4>
          <p style="color: #94a3b8; font-size: 11px; margin: 4px 0;">5 ساعات بالضبط للسلاح. المرة الأولى: شوزن، المرة الثانية: عوزي!</p>
          <div style="color: #34d399; font-weight: bold; font-size: 12px;" id="weapYield">🎉 سلاح مضمون: شوزن</div>
          <div class="stepper">
            <button class="step-btn" id="btnWeap0">0س</button>
            <button class="step-btn" id="btnWeap5" style="width: 50px;">5س</button>
            <button class="step-btn" id="btnWeap10" style="width: 50px;">10س</button>
          </div>
        </div>

        <!-- 3. Search Survivors -->
        <div class="hub-card" style="border-color: #10b981;">
          <h4 style="color: #34d399; font-size: 13px;">👥 إنقاذ ناجين (شرط 10س)</h4>
          <p style="color: #94a3b8; font-size: 11px; margin: 4px 0;">شرط: 10 ساعات في نفس اليوم. تنقذ براق رجل الأمن أو شهد الصيدلانية عشوائياً.</p>
          <div style="color: #34d399; font-weight: bold; font-size: 12px;" id="survYield">0س (خصص 10س)</div>
          <div class="stepper">
            <button class="step-btn" id="btnSurv0" style="width: 50px;">0س</button>
            <button class="step-btn" id="btnSurv10" style="width: 70px;">10س مؤكد</button>
          </div>
        </div>

        <!-- 4. Barricade Repair -->
        <div class="hub-card" style="border-color: #0284c7;">
          <h4 style="color: #38bdf8; font-size: 13px;">🛠️ إصلاح المتراس</h4>
          <p style="color: #94a3b8; font-size: 11px; margin: 4px 0;">تدعيم عربات التسوق (+25 HP لكل ساعة إصلاح).</p>
          <div style="color: #38bdf8; font-weight: bold; font-size: 12px;" id="repYield">+50 HP تصليح</div>
          <div class="stepper">
            <button class="step-btn" id="btnRepMinus">-</button>
            <span id="repHoursText" style="font-weight: bold;">2س</span>
            <button class="step-btn" id="btnRepPlus">+</button>
          </div>
        </div>
      </div>

      <!-- Execution Action Bar -->
      <div style="background: #0f172a; border: 1px solid #f59e0b; border-radius: 10px; padding: 14px; display: flex; justify-content: space-between; align-items: center;">
        <div>
          <h4 style="color: white; font-size: 14px;" id="execTitle">تنفيذ خطة ساعات النهار الآن (12 ساعة)</h4>
          <p style="color: #94a3b8; font-size: 12px;" id="execDesc">انقر للحصول على الأسلحة والمؤن فوراً ومشاهدة تقرير الغنائم قبل بدء الليل (استخدام الساعات لمرة واحدة فقط).</p>
        </div>
        <button class="btn" id="btnExecuteDay" style="padding: 10px 24px; font-size: 13px;">تنفيذ الساعات وجمع الغنائم 📦</button>
      </div>

      <!-- Survivor Ability Switcher -->
      <div style="margin-top: 14px; background: #0f172a; border: 1px solid #334155; border-radius: 10px; padding: 12px;">
        <h4 style="color: #fbbf24; font-size: 13px; margin-bottom: 6px;">⚡ تجهيز قدرة الناجي للمعركة (تتفعل كل 20 ثانية [E])</h4>
        <div style="display: flex; gap: 10px;">
          <button class="btn" id="btnEquipBaraq" style="flex: 1; background: #1e293b; color: #38bdf8; border: 1px solid #0284c7;">براق رجل الأمن: قنص 5 رؤوس هيدشوت ✓</button>
          <button class="btn" id="btnEquipShahd" style="flex: 1; background: #1e293b; color: #f97316; border: 1px solid #ea580c;">شهد الصيدلانية: سهم ناري يحرق الشاشة 5 ثوانٍ</button>
        </div>
      </div>
    </div>

    <!-- Game Over Screen -->
    <div id="gameOverModal" class="screen-overlay">
      <div class="modal-card" style="border-color: #ef4444;">
        <h2 style="color: #ef4444; font-size: 26px; margin-bottom: 8px;">سقط المتراس واجتاح الزومبي السوبرماركت! ☠</h2>
        <p style="color: #94a3b8; font-size: 13px; margin-bottom: 16px;">لم تنجح في الصمود حتى الصباح. حاول مجدداً مع توزيع أفضل للساعات والأسلحة.</p>
        <button class="btn" id="btnRestart" style="padding: 10px 24px; font-size: 14px; background: #ef4444; color: white;">إعادة المحاولة من الليلة الأولى 🔄</button>
      </div>
    </div>
  </div>

  <div style="margin-top: 12px; color: #94a3b8; font-size: 12px; display: flex; gap: 14px; flex-wrap: wrap;">
    <span>[W/S أو الفأرة] تحريك للأعلى والأسفل</span>
    <span>[الفأرة يسار] إطلاق النار</span>
    <span>[Q] تبديل السلاح</span>
    <span>[R] تلقيم</span>
    <span>[E] تفعيل قدرة الناجي (كل 20 ثانية)</span>
    <span>[F] لغم أرضي</span>
    <span>[G] زجاجة مولوتوف</span>
  </div>

  <script>
    // Preloaded Real Pixel-Art Zombie Sprites from reference image
    const spriteSuitImg = new Image(); spriteSuitImg.src = "${ZOMBIE_SUIT_BASE64}";
    const spriteTrackImg = new Image(); spriteTrackImg.src = "${ZOMBIE_TRACKSUIT_BASE64}";
    const spriteHoodieImg = new Image(); spriteHoodieImg.src = "${ZOMBIE_HOODIE_BASE64}";
    const normalZombieSprites = [spriteSuitImg, spriteTrackImg, spriteHoodieImg];
    const zombieSpriteMetas = [
      { w: 220, h: 403, waistY: 208, splitX: 115, neckY: 100 }, // Suit Zombie
      { w: 184, h: 379, waistY: 192, splitX: 95, neckY: 92 },   // Tracksuit Zombie
      { w: 179, h: 376, waistY: 196, splitX: 90, neckY: 94 }    // Hoodie Zombie
    ];

    // Audio Synthesizer (Realistic Web Audio API)
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    let actx = null;
    function getAudio() {
      if (!actx) actx = new AudioCtx();
      if (actx.state === 'suspended') actx.resume();
      return actx;
    }
    function playSfx(type) {
      const a = getAudio(); if (!a) return;
      const t = a.currentTime;
      const o = a.createOscillator(), g = a.createGain();
      o.connect(g); g.connect(a.destination);

      if (type === 'shotgun') {
        o.type = 'sawtooth'; o.frequency.setValueAtTime(160, t);
        o.frequency.exponentialRampToValueAtTime(30, t + 0.22);
        g.gain.setValueAtTime(0.5, t); g.gain.exponentialRampToValueAtTime(0.01, t + 0.25);
        o.start(); o.stop(t + 0.25);

      } else if (type === 'acid') {
        o.type = 'sawtooth'; o.frequency.setValueAtTime(800, t);
        o.frequency.linearRampToValueAtTime(200, t + 0.15);
        g.gain.setValueAtTime(0.35, t); g.gain.linearRampToValueAtTime(0.01, t + 0.15);
        o.start(); o.stop(t + 0.15);
      } else if (type === 'headshot') {
        o.type = 'sawtooth'; o.frequency.setValueAtTime(420, t);
        o.frequency.exponentialRampToValueAtTime(36, t + 0.18);
        g.gain.setValueAtTime(0.7, t); g.gain.exponentialRampToValueAtTime(0.01, t + 0.18);
        o.start(); o.stop(t + 0.19);
      } else if (type === 'click') {
        o.type = 'triangle'; o.frequency.setValueAtTime(600, t);
        g.gain.setValueAtTime(0.15, t); g.gain.exponentialRampToValueAtTime(0.01, t + 0.04);
        o.start(); o.stop(t + 0.04);
      } else {
        o.type = 'square'; o.frequency.setValueAtTime(240, t);
        o.frequency.exponentialRampToValueAtTime(45, t + 0.1);
        g.gain.setValueAtTime(0.3, t); g.gain.exponentialRampToValueAtTime(0.01, t + 0.1);
        o.start(); o.stop(t + 0.1);
      }
    }

    // Core State
    const cv = document.getElementById('cv');
    const ctx = cv.getContext('2d');
    let day = 1;
    const GAME_LANES = [200, 320, 440];
    function snapToGameLane(y) {
      if (y <= 260) return GAME_LANES[0];
      if (y <= 380) return GAME_LANES[1];
      return GAME_LANES[2];
    }
    function getLaneIndex(y) {
      if (y <= 260) return 0;
      if (y <= 380) return 1;
      return 2;
    }
    let barricadeHp = 400, maxBarricadeHp = 400;
    let playerY = 320, targetPlayerY = 320, playerLane = 1;
    let mouseX = 500, mouseY = 270, isMouseDown = false;
    let activeWeapon = 'nail_gun';
    let secondaryWeapon = 'knife';
    let currentClip = 20, maxClip = 20, totalShells = 0, totalNails = 120, totalSmg = 0;

    let bullets = [], particles = [], zombies = [], acidSpits = [], landmines = [], fireZones = [];
    let zombiesKilled = 0, headshots = 0, barricadeDamageTaken = 0;
    let totalNightZombies = 45, zombiesSpawned = 0;
    let waveStep = 1, isEnded = false, isCombat = true;
    let equippedAbility = 'baraq';
    let abilityCooldown = 0;
    let mineCount = 2, molotovCount = 2;

    // Daytime Hub Hours (12 Hours Single-Use Rule)
    let availableHours = 12;
    let hasUsedDayHours = false;
    let scavHours = 0, weapHours = 0, survHours = 0, repHours = 0;
    let unlockedShotgun = false, unlockedMp40 = false;
    let recruitedBaraq = false, recruitedShahd = false;

    // Controls
    window.addEventListener('mousemove', e => {
      const r = cv.getBoundingClientRect();
      mouseX = (e.clientX - r.left) * (cv.width / r.width);
      mouseY = (e.clientY - r.top) * (cv.height / r.height);
      if (mouseX < 230) {
        targetPlayerY = snapToGameLane(mouseY);
        playerLane = getLaneIndex(targetPlayerY);
      }
    });
    window.addEventListener('mousedown', e => {
      if (e.button === 0 && isCombat && !isEnded) {
        isMouseDown = true;
        shoot();
      }
    });
    window.addEventListener('mouseup', () => {
      isMouseDown = false;

    });
    window.addEventListener('keydown', e => {
      if (!isCombat) return;
      if (e.code === 'KeyW' || e.code === 'ArrowUp') {
        const curLane = getLaneIndex(targetPlayerY);
        playerLane = Math.max(0, curLane - 1);
        targetPlayerY = GAME_LANES[playerLane];
      }
      if (e.code === 'KeyS' || e.code === 'ArrowDown') {
        const curLane = getLaneIndex(targetPlayerY);
        playerLane = Math.min(2, curLane + 1);
        targetPlayerY = GAME_LANES[playerLane];
      }
      if (e.code === 'KeyR') reload();
      if (e.code === 'KeyQ') switchWeapon();
      if (e.code === 'KeyE') triggerAbility();
      if (e.code === 'KeyF') plantMine();
      if (e.code === 'KeyG') throwMolotov();
    });

    document.getElementById('btnSwitch').onclick = switchWeapon;
    document.getElementById('btnReload').onclick = reload;
    document.getElementById('btnAbility').onclick = triggerAbility;
    document.getElementById('btnMine').onclick = plantMine;
    document.getElementById('btnMolo').onclick = throwMolotov;

    function switchWeapon() {
      playSfx('click');
      const temp = activeWeapon; activeWeapon = secondaryWeapon; secondaryWeapon = temp;
      if (activeWeapon === 'shotgun') { maxClip = 7; currentClip = 7; }
      else if (activeWeapon === 'mp40') { maxClip = 30; currentClip = 30; }
      else if (activeWeapon === 'pkc') { maxClip = 80; currentClip = 80; }
      else if (activeWeapon === 'awm') { maxClip = 5; currentClip = 5; }
      else if (activeWeapon === 'magnum') { maxClip = 6; currentClip = 6; }
      else if (activeWeapon === 'flamethrower') { maxClip = 100; currentClip = 100; }
      else if (activeWeapon === 'nail_gun') { maxClip = 20; currentClip = 20; }
      else if (activeWeapon === 'knife') { maxClip = 1; currentClip = 1; }
      else { maxClip = 120; currentClip = 120; }
      updateUI();
    }

    function reload() {
      playSfx('click'); currentClip = maxClip; updateUI();
    }

    function plantMine() {
      if (mineCount <= 0 || !isCombat || isEnded) return;
      mineCount--; playSfx('click');
      landmines.push({ x: Math.max(260, mouseX), y: Math.max(140, Math.min(460, mouseY)), r: 35, dmg: 180 });
      updateUI();
    }

    function throwMolotov() {
      if (molotovCount <= 0 || !isCombat || isEnded) return;
      molotovCount--; playSfx('acid');
      fireZones.push({ x: Math.max(280, mouseX), y: mouseY, r: 65, life: 300 });
      updateUI();
    }

    function triggerAbility() {
      if (abilityCooldown > 0 || !isCombat || isEnded) return;
      abilityCooldown = 20;
      playSfx('shotgun');
      if (equippedAbility === 'baraq') {
        let count = 0;
        for (let z of zombies) {
          if (!z.isDead && count < 5) {
            z.hp -= 280; if (z.hp <= 0) { z.isDead = true; zombiesKilled++; headshots++; }
            count++;
          }
        }
      } else {
        for (let z of zombies) {
          if (!z.isDead) { z.isBurning = true; z.hp -= 120; if (z.hp <= 0) { z.isDead = true; zombiesKilled++; } }
        }
      }
    }

    function shoot() {
      if (isEnded || !isCombat) return;
      const shoulderX = 182, shoulderY = playerY - 8;
      const angle = Math.atan2(mouseY - shoulderY, mouseX - shoulderX);
      const bLen = activeWeapon === 'mp40' ? 50 : activeWeapon === 'shotgun' ? 44 : activeWeapon === 'nail_gun' ? 41 : 38;
      const startX = shoulderX + Math.cos(angle) * bLen, startY = shoulderY + Math.sin(angle) * bLen;

      if (activeWeapon === 'shotgun') {
        if (currentClip <= 0) { reload(); return; }
        currentClip--; playSfx('shotgun');
        // Exactly 5 pellets exit shotgun barrel
        for (let p = 0; p < 5; p++) {
          const spread = (Math.random() - 0.5) * 0.16;
          bullets.push({ x: startX, y: startY, vx: Math.cos(angle + spread) * 26, vy: Math.sin(angle + spread) * 26, dmg: 22, life: 42 });
        }
      } else if (activeWeapon === 'nail_gun') {
        if (currentClip <= 0) { reload(); return; }
        currentClip--; playSfx('pistol');
        // Two nails in tandem: one directly behind the other along the exact same trajectory
        for (let p = 0; p < 2; p++) {
          const distBehind = p * 24;
          bullets.push({
            x: startX - Math.cos(angle) * distBehind,
            y: startY - Math.sin(angle) * distBehind,
            vx: Math.cos(angle) * 28,
            vy: Math.sin(angle) * 28,
            dmg: 22,
            life: 45
          });
        }
      } else {
        if (currentClip <= 0) { reload(); return; }
        currentClip--; playSfx('pistol');
        bullets.push({ x: startX, y: startY, vx: Math.cos(angle) * 25, vy: Math.sin(angle) * 25, dmg: 25, life: 45 });
      }
      updateUI();
    }

    // Spawn single zombie
    function spawnZombie(type, customY, customX, spitterDelayTicks) {
      if (zombiesSpawned >= totalNightZombies) return;
      zombiesSpawned++;
      let hp = type === 'boss' ? 7000 : type === 'fat' ? 140 : type === 'spitter' ? 70 : type === 'dog' ? 48 : 60;
      let spd = type === 'boss' ? 0.42 : type === 'fat' ? 0.6 : type === 'dog' ? 2.25 : 0.9;
      zombies.push({
        id: Math.random(), type,
        x: customX !== undefined ? customX : (980 + Math.random() * 40),
        y: customY !== undefined ? customY : GAME_LANES[Math.floor(Math.random() * 3)],
        hp, maxHp: hp, speed: spd, isDead: false,
        steps: 0, spitterDelayTicks: spitterDelayTicks || 0, hasSpit: false, isBurning: false
      });
    }

    // Normal Nights: 20 per formation group; varied mixes of Fat/Normal and some Night 4+ formations with 3 rear Spitters
    function checkWaves() {
      const living = zombies.filter(z => !z.isDead).length;
      if (day === 3) {
        // Boss Night 3
        if (waveStep === 1) {
          spawnZombie('boss');
          for (let i = 0; i < 15; i++) spawnZombie('normal');
          waveStep = 2;
        }
        return;
      }

      if (waveStep === 1 || (living <= 1 && zombiesSpawned < totalNightZombies)) {
        const count = Math.min(20, totalNightZombies - zombiesSpawned);
        const batchNumber = Math.floor(zombiesSpawned / 20);
        const includeSpitters = day >= 4 && count >= 3 && (batchNumber % 2 === 1);
        if (includeSpitters) {
          const spitterCount = Math.min(3, count);
          const frontCount = count - spitterCount;
          for (let i = 0; i < frontCount; i++) {
            spawnZombie(Math.random() < 0.28 ? 'fat' : 'normal');
          }
          for (let s = 0; s < spitterCount; s++) {
            spawnZombie('spitter', GAME_LANES[s % 3], 1030 + s * 16, s * 60);
          }
        } else {
          const fatChance = day === 1 ? 0.12 : batchNumber % 3 === 0 ? 0.45 : 0.22;
          for (let i = 0; i < count; i++) {
            spawnZombie(Math.random() < fatChance ? 'fat' : 'normal');
          }
        }
        waveStep = 2;
      }
    }

    function updateUI() {
      document.getElementById('hudNight').innerText = 'الليلة ' + day;
      document.getElementById('hudZombies').innerText = 'الزومبي المتبقي: ' + Math.max(0, totalNightZombies - zombiesKilled);
      document.getElementById('hudBarricade').innerText = '🛡️ المتراس: ' + Math.max(0, Math.round(barricadeHp)) + '/' + maxBarricadeHp + ' HP';
      document.getElementById('tbWeapon').innerText = activeWeapon === 'shotgun' ? 'بندقية صيد بامب شوزن (5 مقذوفات)' : activeWeapon === 'mp40' ? 'رشاش MP40' : activeWeapon === 'knife' ? 'سكين البقاء التكتيكي' : 'مسدس المسامير (مسدس البسامير)';
      document.getElementById('tbAmmo').innerText = currentClip + ' / ' + maxClip;
      const pd = document.getElementById('tbPlasmaDmg');
      
      else { pd.style.display = 'none'; }
      document.getElementById('btnAbility').innerText = abilityCooldown > 0 ? '⚡ قدرة ' + (equippedAbility === 'baraq' ? 'براق' : 'شهد') + ' (' + Math.ceil(abilityCooldown) + 's)' : '⚡ قدرة ' + (equippedAbility === 'baraq' ? 'براق' : 'شهد') + ' [E]';
      document.getElementById('btnMine').innerText = 'لغم [F] (' + mineCount + ')';
      document.getElementById('btnMolo').innerText = 'مولوتوف [G] (' + molotovCount + ')';
      document.getElementById('bossBadge').style.display = day === 3 ? 'inline-flex' : 'none';
    }

    // 3-Second Summary Modal
    function show3SecSummary() {
      isEnded = true;
      document.getElementById('sumKills').innerText = '☠ عدد قتلى الزومبي: ' + zombiesKilled;
      document.getElementById('sumHeadshots').innerText = '🎯 إصابات الرأس القاتلة (هيدشوت): ' + headshots;
      document.getElementById('sumDamage').innerText = '🛡️ ضرر الزومبي للمتاريس: -' + Math.round(barricadeDamageTaken) + ' HP';
      document.getElementById('summaryModal').style.display = 'flex';

      let sec = 3;
      const timer = setInterval(() => {
        sec--;
        document.getElementById('sumCountdown').innerText = 'الانتقال التلقائي إلى ورشة النهار وتوزيع الساعات خلال ' + sec + ' ثوانٍ...';
        if (sec <= 0) {
          clearInterval(timer);
          document.getElementById('summaryModal').style.display = 'none';
          openDaytimeHub();
        }
      }, 1000);
    }

    function openDaytimeHub() {
      isCombat = false;
      availableHours = 12; // Player receives 12 hours upon winning
      hasUsedDayHours = false;
      scavHours = 0; weapHours = 0; survHours = 0; repHours = 0;
      document.getElementById('dayHubScreen').style.display = 'flex';
      updateHubDisplay();
    }

    function updateHubDisplay() {
      const total = scavHours + weapHours + survHours + repHours;
      const rem = Math.max(0, 12 - total);
      document.getElementById('hubHoursNotice').innerText = hasUsedDayHours ? '✓ تم استنفاد ساعات هذا اليوم بنجاح (استعد لليلة الدفاع)' : 'المتبقي: ' + rem + ' ساعات غير موزعة (استخدام الساعات لمرة واحدة فقط)';
      document.getElementById('scavHoursText').innerText = scavHours + 'س';
      document.getElementById('repHoursText').innerText = repHours + 'س';
      document.getElementById('scavYield').innerText = '+' + (scavHours * 3) + ' قطع غيار / ' + Math.floor(scavHours / 2) + ' بطارية';
      document.getElementById('repYield').innerText = '+' + (repHours * 25) + ' HP تصليح';
      document.getElementById('weapYield').innerText = weapHours >= 10 ? '🎉 سلاحان: شوزن + MP40' : weapHours >= 5 ? '🎉 سلاح مضمون: ' + (!unlockedShotgun ? 'شوزن بامب' : 'رشاش MP40') : '⚠️ يتطلب 5 ساعات على الأقل';
      document.getElementById('survYield').innerText = survHours >= 10 ? '🎉 إنقاذ ناجٍ مضمون!' : '⚠️ يتطلب 10 ساعات بنفس اليوم';

      const btnExec = document.getElementById('btnExecuteDay');
      btnExec.disabled = hasUsedDayHours;
      btnExec.innerText = hasUsedDayHours ? '✓ تم تنفيذ ساعات اليوم بالكامل' : 'تنفيذ الساعات وجمع الغنائم 📦';
    }

    // Hub button events
    document.getElementById('btnScavMinus').onclick = () => { if (!hasUsedDayHours && scavHours > 0) { scavHours--; updateHubDisplay(); } };
    document.getElementById('btnScavPlus').onclick = () => { if (!hasUsedDayHours && (scavHours + weapHours + survHours + repHours < 12)) { scavHours++; updateHubDisplay(); } };
    document.getElementById('btnRepMinus').onclick = () => { if (!hasUsedDayHours && repHours > 0) { repHours--; updateHubDisplay(); } };
    document.getElementById('btnRepPlus').onclick = () => { if (!hasUsedDayHours && (scavHours + weapHours + survHours + repHours < 12)) { repHours++; updateHubDisplay(); } };
    document.getElementById('btnWeap0').onclick = () => { if (!hasUsedDayHours) { weapHours = 0; updateHubDisplay(); } };
    document.getElementById('btnWeap5').onclick = () => { if (!hasUsedDayHours) { weapHours = 5; updateHubDisplay(); } };
    document.getElementById('btnWeap10').onclick = () => { if (!hasUsedDayHours) { weapHours = 10; updateHubDisplay(); } };
    document.getElementById('btnSurv0').onclick = () => { if (!hasUsedDayHours) { survHours = 0; updateHubDisplay(); } };
    document.getElementById('btnSurv10').onclick = () => { if (!hasUsedDayHours) { survHours = 10; updateHubDisplay(); } };

    document.getElementById('btnEquipBaraq').onclick = () => {
      equippedAbility = 'baraq'; playSfx('click');
      document.getElementById('btnEquipBaraq').style.borderColor = '#0284c7';
      document.getElementById('btnEquipShahd').style.borderColor = '#334155';
    };
    document.getElementById('btnEquipShahd').onclick = () => {
      equippedAbility = 'shahd'; playSfx('click');
      document.getElementById('btnEquipShahd').style.borderColor = '#ea580c';
      document.getElementById('btnEquipBaraq').style.borderColor = '#334155';
    };

    // Execute Daytime Hours (Single use per won night!)
    document.getElementById('btnExecuteDay').onclick = () => {
      if (hasUsedDayHours) return;
      hasUsedDayHours = true;
      playSfx('shotgun');
      barricadeHp = Math.min(maxBarricadeHp, barricadeHp + repHours * 25);

      mineCount += 1; molotovCount += 1;
      
      let weaponMsg = '';
      if (weapHours >= 5) {
        if (!unlockedShotgun) {
          unlockedShotgun = true;
          secondaryWeapon = 'shotgun';
          totalShells += 60;
          weaponMsg = '\n🎉 تم العثور على بندقية صيد بامب شوزن + 60 خرطوش!';
        } else if (!unlockedMp40) {
          unlockedMp40 = true;
          secondaryWeapon = 'mp40';
          totalSmg += 90;
          weaponMsg = '\n🎉 تم العثور على رشاش MP40 + 90 طلقة!';
        }
      }
      
      let survMsg = '';
      if (survHours >= 10) {
        if (!recruitedBaraq) {
          recruitedBaraq = true;
          equippedAbility = 'baraq';
          survMsg = '\n🎉 تم إنقاذ براق رجل الأمن بنجاح!';
        } else if (!recruitedShahd) {
          recruitedShahd = true;
          equippedAbility = 'shahd';
          survMsg = '\n🎉 تم إنقاذ شهد الصيدلانية بنجاح!';
        }
      }

      updateHubDisplay();
      alert('تم تنفيذ خطة الساعات بنجاح! تم الحصول على الغنائم وإصلاح المتراس.' + weaponMsg + survMsg);
    };

    // Start Next Night
    document.getElementById('btnStartNextNight').onclick = () => {
      document.getElementById('dayHubScreen').style.display = 'none';
      isCombat = true; isEnded = false;
      day++;
      totalNightZombies = day === 1 ? 45 : day === 2 ? 45 : day === 3 ? 58 : day === 4 ? 78 : day === 5 ? 86 : day === 6 ? 60 : day === 7 ? 115 : day === 8 ? 127 : day === 9 ? 139 : 139 + (day - 9) * 12;
      zombiesSpawned = 0; waveStep = 1; zombiesKilled = 0; headshots = 0; barricadeDamageTaken = 0;
      zombies = []; bullets = []; acidSpits = [];
      updateUI();
    };

    document.getElementById('btnRestart').onclick = () => {
      location.reload();
    };

    // Main 60 FPS Game Loop
    function gameLoop() {
      requestAnimationFrame(gameLoop);
      if (!isCombat) return;

      playerY += (targetPlayerY - playerY) * 0.15;
      checkWaves();
      if (abilityCooldown > 0) abilityCooldown = Math.max(0, abilityCooldown - 0.016);

      // Bullets & raycast collisions
      for (let i = bullets.length - 1; i >= 0; i--) {
        const b = bullets[i];
        b.x += b.vx; b.y += b.vy; b.life--;
        // Check flying acid
        for (let ap = acidSpits.length - 1; ap >= 0; ap--) {
          const a = acidSpits[ap];
          if (Math.hypot(b.x - a.x, b.y - a.y) < 18) {
            playSfx('acid'); acidSpits.splice(ap, 1); b.life = 0; break;
          }
        }
        // Check zombies
        for (let z of zombies) {
          if (!z.isDead && Math.hypot(b.x - z.x, b.y - z.y) < (z.type === 'boss' ? 44 : 22)) {
            z.hp -= b.dmg;
            if (z.hp <= 0) {
              z.isDead = true; zombiesKilled++;
              if (Math.random() < 0.35) { headshots++; playSfx('headshot'); }
            }
            b.life = 0; break;
          }
        }
        if (b.life <= 0) bullets.splice(i, 1);
      }

      // Spitter acid projectiles
      for (let ap = acidSpits.length - 1; ap >= 0; ap--) {
        const a = acidSpits[ap];
        a.x -= 4.2;
        if (a.x <= 246) {
          barricadeHp = Math.max(0, barricadeHp - 15);
          barricadeDamageTaken += 15;
          acidSpits.splice(ap, 1);
        }
      }

      // Landmines
      for (let m = landmines.length - 1; m >= 0; m--) {
        const mine = landmines[m];
        for (let z of zombies) {
          if (!z.isDead && Math.hypot(z.x - mine.x, z.y - mine.y) < mine.r) {
            playSfx('shotgun');
            z.hp -= mine.dmg; if (z.hp <= 0) { z.isDead = true; zombiesKilled++; }
            landmines.splice(m, 1); break;
          }
        }
      }

      // Zombies update
      for (let z of zombies) {
        if (z.isDead) continue;
        if (z.type === 'spitter') {
          z.steps++;
          if (z.steps >= 120 + (z.spitterDelayTicks || 0) && (z.steps - (120 + (z.spitterDelayTicks || 0))) % 240 === 0) {
            z.hasSpit = true; playSfx('acid');
            acidSpits.push({ x: z.x - 10, y: z.y });
          }
        }

        // Boss grab nearby zombie to heal +75 HP
        if (z.type === 'boss') {
          for (let oz of zombies) {
            if (oz !== z && !oz.isDead && Math.hypot(oz.x - z.x, oz.y - z.y) < 35) {
              oz.isDead = true; z.hp = Math.min(z.maxHp, z.hp + 75);
              playSfx('headshot'); break;
            }
          }
        }

        if (z.x > 246) {
          const stepCycle = ((Date.now() * 0.0032 * (z.speed || 0.6) + (z.id * 1.7)) % 1 + 1) % 1;
          const walkFrame = Math.floor(stepCycle * 4);
          const stridePulse = (walkFrame === 0 || walkFrame === 2) ? 0.75 : 1.25;
          z.x -= z.speed * stridePulse;
        } else {
          barricadeHp = Math.max(0, barricadeHp - 0.25);
          barricadeDamageTaken += 0.25;
        }
      }

      // Check Barricade Death
      if (barricadeHp <= 0 && isCombat) {
        isEnded = true; isCombat = false;
        document.getElementById('gameOverModal').style.display = 'flex';
      }

      // Check Night Victory
      const living = zombies.filter(z => !z.isDead).length;
      if (zombiesSpawned >= totalNightZombies && living === 0 && !isEnded && isCombat) {
        show3SecSummary();
      }

      // Canvas Rendering
      ctx.fillStyle = '#090d16'; ctx.fillRect(0, 0, cv.width, cv.height);
      // Floor lines
      ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 1;
      for (let y = 140; y < 500; y += 40) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(960, y); ctx.stroke(); }
      // Barricade
      ctx.fillStyle = '#334155'; ctx.fillRect(234, 80, 14, 420);
      ctx.fillStyle = '#64748b'; ctx.fillRect(230, 100, 22, 10); ctx.fillRect(230, 260, 22, 10); ctx.fillRect(230, 420, 22, 10);
      // Player
      ctx.fillStyle = '#f59e0b'; ctx.beginPath(); ctx.arc(180, playerY, 13, 0, Math.PI * 2); ctx.fill();
      // Bullets
      ctx.fillStyle = '#fde047';
      for (let b of bullets) { ctx.beginPath(); ctx.arc(b.x, b.y, 3, 0, Math.PI * 2); ctx.fill(); }
      // Acid Spits
      ctx.fillStyle = '#22c55e';
      for (let a of acidSpits) { ctx.beginPath(); ctx.arc(a.x, a.y, 6, 0, Math.PI * 2); ctx.fill(); }
      // Landmines
      ctx.fillStyle = '#ef4444';
      for (let m of landmines) { ctx.beginPath(); ctx.arc(m.x, m.y, 6, 0, Math.PI * 2); ctx.fill(); }
      // Zombies (Real pixel-art sprites with natural human proportions, NO circles or ellipses)
      for (let z of zombies) {
        if (z.isDead) continue;

        // Ground shadow
        ctx.fillStyle = 'rgba(0,0,0,0.35)';
        ctx.beginPath();
        ctx.ellipse(z.x, z.y + 32, 16, 4, 0, 0, Math.PI * 2);
        ctx.fill();

        if (z.type === 'normal') {
          const v = Math.abs(Math.floor(z.id * 1000)) % 3;
          const sImg = normalZombieSprites[v];
          const t = Date.now();
          const isAtk = z.x <= 260;
          const stepCycle = ((t * 0.0032 * (z.speed || 0.6) + (z.id * 1.7)) % 1 + 1) % 1;
          const walkPhase = stepCycle * Math.PI * 2;
          const walkFrame = Math.floor(stepCycle * 4);

          let walkBob = 0;
          let torsoLean = -0.055; // Upright stance with slight natural forward lean
          let shoulderSway = 0;
          let swayX = 0;

          if (isAtk) {
            const attackPhase = (t * 0.006 + (z.id % 5)) % (Math.PI * 2);
            torsoLean = -0.07 + Math.sin(attackPhase) * 0.025;
            walkBob = Math.abs(Math.sin(attackPhase)) * 1.0;
            swayX = Math.sin(attackPhase) * 0.5;
          } else {
            walkBob = Math.abs(Math.sin(walkPhase)) * 0.5;
            shoulderSway = 0;
            swayX = Math.sin(walkPhase) * 0.25;
          }

          // Organic, heavy, slow undead head movement (ultra-subtle micro-motion)
          let headTilt = 0, headDroop = 0;
          if (isAtk) {
            const attackPhase = (t * 0.005 + (z.id % 5)) % (Math.PI * 2);
            headTilt = Math.sin(attackPhase) * 0.010;
            headDroop = -0.010;
          } else {
            headTilt = Math.sin(walkPhase) * 0.006;
            headDroop = -0.008 + Math.cos(walkPhase) * 0.002;
          }

          if (sImg && sImg.complete && sImg.naturalWidth > 0) {
            ctx.save();
            ctx.translate(z.x + swayX, z.y + walkBob);
            ctx.rotate(torsoLean + shoulderSway);
            ctx.scale(-1, 1);
            ctx.imageSmoothingEnabled = false;

            const meta = zombieSpriteMetas[v] || { w: sImg.naturalWidth, h: sImg.naturalHeight, waistY: Math.floor(sImg.naturalHeight * 0.5), splitX: Math.floor(sImg.naturalWidth * 0.5), neckY: Math.floor(sImg.naturalHeight * 0.25) };
            const targetH = 68;
            const s = targetH / meta.h;
            const targetW = meta.w * s;
            const waistYDest = -targetH / 2 + meta.waistY * s;

            // 4-frame alternating footwork animation & Synchronized Arm Sway
            let backLegAngle = 0, frontLegAngle = 0, backLegLift = 0, frontLegLift = 0;
            let armAngle = 0, armLift = 0;

            if (isAtk) {
              const attackPhase = (t * 0.008 + (z.id % 5)) % (Math.PI * 2);
              armAngle = -0.12 + Math.sin(attackPhase) * 0.12;
              armLift = Math.cos(attackPhase) * 2.2;
            } else {
              if (walkFrame === 0) {
                frontLegAngle = -0.11; backLegAngle = 0.11;
                armAngle = -0.07; armLift = -1.5;
              } else if (walkFrame === 1) {
                frontLegAngle = -0.02; backLegAngle = 0.04; backLegLift = -2;
                armAngle = 0.03; armLift = 0.5;
              } else if (walkFrame === 2) {
                frontLegAngle = 0.11; backLegAngle = -0.11;
                armAngle = -0.06; armLift = -1.2;
              } else {
                frontLegAngle = 0.04; backLegAngle = -0.02; frontLegLift = -2;
                armAngle = 0.04; armLift = 0.8;
              }
            }

            // 1. Back Leg
            ctx.save();
            const backHipX = -targetW / 2 + (meta.splitX * 0.5) * s;
            ctx.translate(backHipX, waistYDest);
            ctx.rotate(backLegAngle);
            const backSw = meta.splitX + 3;
            const backSh = meta.h - meta.waistY;
            ctx.drawImage(sImg, 0, meta.waistY, backSw, backSh, -(meta.splitX * 0.5) * s, backLegLift, backSw * s, backSh * s);
            ctx.restore();

            // 2. Front Leg
            ctx.save();
            const frontHipX = -targetW / 2 + (meta.splitX + (meta.w - meta.splitX) * 0.5) * s;
            ctx.translate(frontHipX, waistYDest);
            ctx.rotate(frontLegAngle);
            const frontSx = meta.splitX - 3;
            const frontSw = meta.w - frontSx;
            const frontSh = meta.h - meta.waistY;
            ctx.drawImage(sImg, frontSx, meta.waistY, frontSw, frontSh, -(frontSw * 0.5) * s, frontLegLift, frontSw * s, frontSh * s);
            ctx.restore();

            // 3. Torso & Chest (below neck)
            const upperSh = meta.waistY + 4;
            const torsoSw = meta.splitX + 6;
            const neckY = meta.neckY;
            const chestSy = neckY;
            const chestSh = upperSh - chestSy;
            const chestDy = -targetH / 2 + chestSy * s;
            const chestDh = chestSh * s;
            ctx.drawImage(sImg, 0, chestSy, torsoSw, chestSh, -targetW / 2, chestDy, torsoSw * s, chestDh);

            // 4. Head (heavy, slow undead tilt and droop)
            ctx.save();
            const neckPivotX = -targetW / 2 + (meta.splitX * 0.48) * s;
            const neckPivotY = -targetH / 2 + neckY * s;
            ctx.translate(neckPivotX, neckPivotY);
            ctx.rotate(headTilt + headDroop);
            const headSh = neckY + 4;
            const headDx = -(meta.splitX * 0.48) * s;
            const headDy = -neckY * s;
            ctx.drawImage(sImg, 0, 0, torsoSw, headSh, headDx, headDy, torsoSw * s, headSh * s);
            ctx.restore();

            // 5. Outstretched Arms & Hands
            ctx.save();
            const shoulderX = -targetW / 2 + meta.splitX * s;
            const shoulderY = -targetH / 2 + (meta.waistY * 0.62) * s;
            ctx.translate(shoulderX, shoulderY);
            ctx.rotate(armAngle);
            const armSx = meta.splitX - 6;
            const armSw = meta.w - armSx;
            const armSh = upperSh;
            const armDx = -6 * s;
            const armDy = -(meta.waistY * 0.62) * s + armLift;
            ctx.drawImage(sImg, armSx, 0, armSw, armSh, armDx, armDy, armSw * s, armSh * s);
            ctx.restore();

            ctx.imageSmoothingEnabled = true;
            ctx.restore();
          } else {
            // Natural human silhouette fallback (NEVER circles/ellipses)
            const col = v === 0 ? '#2d3340' : v === 1 ? '#785f43' : '#dc2626';
            ctx.fillStyle = '#5c8352'; // olive head
            ctx.fillRect(z.x - 7, z.y - 32 + walkBob, 14, 12);
            ctx.fillStyle = col; // clothes torso
            ctx.fillRect(z.x - 9, z.y - 20 + walkBob, 18, 24);
            ctx.fillStyle = '#1e293b'; // legs
            ctx.fillRect(z.x - 8, z.y + 4 + walkBob, 7, 26);
            ctx.fillRect(z.x + 1, z.y + 4 + walkBob, 7, 26);
          }
        } else if (z.type === 'boss') {
          // Boss figure (gargantuan pixel brute)
          ctx.fillStyle = '#7f1d1d';
          ctx.fillRect(z.x - 22, z.y - 38, 44, 56);
          ctx.fillStyle = '#991b1b';
          ctx.fillRect(z.x - 16, z.y - 52, 32, 18);
          ctx.fillStyle = '#450a0a';
          ctx.fillRect(z.x - 18, z.y + 18, 14, 20);
          ctx.fillRect(z.x + 4, z.y + 18, 14, 20);
        } else if (z.type === 'fat') {
          // Fat zombie: bulky humanoid shopper
          ctx.fillStyle = '#166534';
          ctx.fillRect(z.x - 18, z.y - 24, 36, 40);
          ctx.fillStyle = '#15803d';
          ctx.fillRect(z.x - 11, z.y - 38, 22, 16);
          ctx.fillStyle = '#14532d';
          ctx.fillRect(z.x - 16, z.y + 16, 13, 20);
          ctx.fillRect(z.x + 3, z.y + 16, 13, 20);
        } else if (z.type === 'dog') {
          // Zombie Dog: 2 distinct horror pixel art variants with running animation
          const isBulldog = Math.floor(z.id * 10) % 2 === 1;
          const runPhase = (Date.now() * 0.009 * (z.speed || 2.2)) % (Math.PI * 2);
          const legSwing = Math.sin(runPhase) * 6;
          
          if (!isBulldog) {
            // Undead Doberman Hound: black/rust coat, exposed skull bone, crimson eye, bloody ribs
            ctx.fillStyle = '#18181b';
            ctx.fillRect(z.x - 16, z.y - 6, 32, 14); // Sleek body
            ctx.fillStyle = '#09090b';
            ctx.fillRect(z.x - 8, z.y - 4, 16, 12);
            // Exposed white skull & teeth
            ctx.fillStyle = '#f8fafc';
            ctx.fillRect(z.x - 24, z.y - 12, 10, 8);
            ctx.fillRect(z.x - 28, z.y - 8, 6, 5);
            ctx.fillStyle = '#ef4444'; // Glowing crimson eye
            ctx.fillRect(z.x - 22, z.y - 10, 2, 2);
            // Bloody ribs
            ctx.fillStyle = '#991b1b';
            ctx.fillRect(z.x - 6, z.y - 2, 10, 6);
            ctx.fillStyle = '#f8fafc';
            ctx.fillRect(z.x - 4, z.y - 2, 1.5, 6);
            ctx.fillRect(z.x, z.y - 2, 1.5, 6);
            // Running slender legs
            ctx.fillStyle = '#27272a';
            ctx.fillRect(z.x - 14 - legSwing, z.y + 8, 3, 10);
            ctx.fillRect(z.x + 8 + legSwing, z.y + 8, 3, 10);
          } else {
            // Rotting Mutant Bulldog Beast: heavy muscular shoulders, protruding lower tusks, toxic pustules
            ctx.fillStyle = '#3f4f43';
            ctx.fillRect(z.x - 18, z.y - 10, 36, 18); // Broad heavy torso
            ctx.fillStyle = '#243127';
            ctx.fillRect(z.x - 26, z.y - 12, 14, 16); // Massive heavy skull & jowls
            ctx.fillStyle = '#f8fafc'; // Protruding tusks
            ctx.fillRect(z.x - 28, z.y - 4, 3, 4);
            ctx.fillRect(z.x - 24, z.y - 2, 2, 3);
            ctx.fillStyle = '#a3e635'; // Toxic green eye
            ctx.fillRect(z.x - 23, z.y - 10, 2, 2);
            // Toxic glowing pustules/boils
            ctx.fillStyle = '#84cc16';
            ctx.fillRect(z.x - 10, z.y - 9, 3, 3);
            ctx.fillRect(z.x + 2, z.y - 8, 4, 3);
            ctx.fillStyle = '#fef08a';
            ctx.fillRect(z.x - 9, z.y - 8, 1.5, 1.5);
            ctx.fillRect(z.x + 3, z.y - 7, 2, 1.5);
            // Heavy squat running legs
            ctx.fillStyle = '#243127';
            ctx.fillRect(z.x - 16 - legSwing, z.y + 8, 5, 9);
            ctx.fillRect(z.x + 6 + legSwing, z.y + 8, 5, 9);
          }
        } else {
          // Spitter: toxic green
          ctx.fillStyle = '#047857';
          ctx.fillRect(z.x - 7, z.y - 22, 14, 28);
          ctx.fillStyle = '#10b981';
          ctx.fillRect(z.x - 6, z.y - 34, 12, 14);
          ctx.fillStyle = '#1e293b';
          ctx.fillRect(z.x - 6, z.y + 6, 6, 26);
          ctx.fillRect(z.x + 1, z.y + 6, 6, 26);
        }

        // Health bar above zombie head
        const barW = z.type === 'boss' ? 60 : 30;
        ctx.fillStyle = 'rgba(0,0,0,0.65)'; ctx.fillRect(z.x - barW/2, z.y - 42, barW, 4);
        ctx.fillStyle = z.type === 'boss' ? '#ef4444' : '#22c55e';
        ctx.fillRect(z.x - barW/2, z.y - 42, barW * Math.max(0, z.hp / z.maxHp), 4);
      }

      updateUI();
    }

    gameLoop();
  </script>
</body>
</html>`;
}
