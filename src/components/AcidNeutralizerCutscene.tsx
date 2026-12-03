import React, { useEffect, useRef, useState } from 'react';
import { Language } from '../types/game';
import { audio } from '../utils/audio';
import { CheckCircle2, Sparkles, Sun, Moon, Wrench } from 'lucide-react';

interface AcidNeutralizerCutsceneProps {
  language: Language;
  onComplete: () => void;
}

const REQUIRED_PARTS = [
  { id: 'base', ar: 'قاعدة خشبية وصفيحة معدنية', en: 'Wooden Base & Metal Plate', threshold: 0.16 },
  { id: 'tank', ar: 'عبوة ضغط / أسطوانة', en: 'Pressurized Cylinder', threshold: 0.31 },
  { id: 'hoses', ar: 'أنابيب وخراطيم', en: 'Pipes & Hoses', threshold: 0.46 },
  { id: 'valves', ar: 'صمامات وحنفيات', en: 'Valves & Taps', threshold: 0.61 },
  { id: 'nozzle', ar: 'رأس رش / فوهة ومكونات محرك أو مثقاب', en: 'Spray Nozzle & Motor / Drill Unit', threshold: 0.76 }
];

// Draws a crisp articulated navy jacket sleeve + brown work glove from shoulder through elbow to grip point
function drawJointedWorkArm(
  ctx: CanvasRenderingContext2D,
  sx: number,
  sy: number,
  ex: number,
  ey: number,
  hx: number,
  hy: number,
  isFront: boolean
) {
  const sleeveOuter = isFront ? '#0f172a' : '#090d16';
  const sleeveFill = isFront ? '#1e3a5f' : '#142640';
  const sleeveHighlight = isFront ? '#2b5282' : '#1a3252';
  const cuffFill = '#17253b';

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Dark outline
  ctx.strokeStyle = sleeveOuter;
  ctx.lineWidth = 10.5;
  ctx.beginPath();
  ctx.moveTo(sx, sy);
  ctx.lineTo(ex, ey);
  ctx.lineTo(hx, hy);
  ctx.stroke();

  // Navy jacket sleeve body
  ctx.strokeStyle = sleeveFill;
  ctx.lineWidth = 7.5;
  ctx.beginPath();
  ctx.moveTo(sx, sy);
  ctx.lineTo(ex, ey);
  ctx.lineTo(hx, hy);
  ctx.stroke();

  // Subtle fabric highlight along top edge
  ctx.strokeStyle = sleeveHighlight;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(sx, sy - 1.5);
  ctx.lineTo(ex, ey - 1.5);
  ctx.lineTo(hx, hy - 1.5);
  ctx.stroke();

  // Wrist cuff near glove
  const ux = (hx - ex) / Math.max(1, Math.hypot(hx - ex, hy - ey));
  const uy = (hy - ey) / Math.max(1, Math.hypot(hx - ex, hy - ey));
  ctx.fillStyle = cuffFill;
  ctx.beginPath();
  ctx.arc(hx - ux * 5, hy - uy * 5, 4.4, 0, Math.PI * 2);
  ctx.fill();

  // Brown leather work glove tightly clenched around handle
  ctx.fillStyle = '#1c1917';
  ctx.beginPath();
  ctx.arc(hx, hy, 5.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = isFront ? '#8a6234' : '#6e4d27';
  ctx.beginPath();
  ctx.arc(hx, hy, 4.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = isFront ? '#b08249' : '#856034';
  ctx.beginPath();
  ctx.arc(hx - 1, hy - 1, 2.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export const AcidNeutralizerCutscene: React.FC<AcidNeutralizerCutsceneProps> = ({
  language,
  onComplete
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [progress, setProgress] = useState<number>(0);
  const [isDone, setIsDone] = useState<boolean>(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const heroImg = new Image();
    heroImg.src = '/assets/sprites/hero_survivor_v2.png';

    const sprayerImg = new Image();
    sprayerImg.src = '/assets/sprites/acid_neutralizer_sprayer.png';

    // Pre-build armless torso & separate head canvas from hero_survivor_v2.png so Hero holds the hammer cleanly with real arms!
    let cachedArmlessBody: HTMLCanvasElement | null = null;
    let cachedHeadOnly: HTMLCanvasElement | null = null;
    const buildHeroMasks = () => {
      if (cachedArmlessBody || !heroImg.complete || !heroImg.naturalWidth) return;
      try {
        const W = heroImg.naturalWidth;
        const H = heroImg.naturalHeight;
        const full = document.createElement('canvas');
        full.width = W;
        full.height = H;
        const fctx = full.getContext('2d');
        if (!fctx) return;
        fctx.imageSmoothingEnabled = false;
        fctx.drawImage(heroImg, 0, 0, W, H);
        const src = fctx.getImageData(0, 0, W, H).data;

        const isHeadPx = (x: number, y: number) =>
          y < 40 ||
          (y <= 45 && x >= 41 && x <= 64) ||
          (y <= 48 && x >= 44 && x <= 61) ||
          (y === 49 && x >= 45 && x <= 57);
        const isLeftArmPx = (x: number, y: number) =>
          (y >= 52 && y <= 63 && x <= 27) ||
          (y >= 64 && y <= 73 && x <= 28) ||
          (y >= 74 && y <= 80 && x <= 24) ||
          (y >= 81 && y <= 96 && x <= 22) ||
          (y >= 97 && y <= 107 && x <= 20) ||
          (y >= 108 && y <= 128 && x <= 19);
        const isRightFullArmPx = (x: number, y: number) =>
          (y >= 52 && y <= 54 && x >= 68) ||
          (y >= 55 && y <= 105 && x >= 69) ||
          (y >= 106 && y <= 112 && x >= 72) ||
          (y >= 113 && y <= 126 && x >= 74);

        const makeMask = (pred: (x: number, y: number) => boolean) => {
          const c = document.createElement('canvas');
          c.width = W;
          c.height = H;
          const cctx = c.getContext('2d');
          if (!cctx) return null;
          cctx.imageSmoothingEnabled = false;
          const out = cctx.createImageData(W, H);
          for (let y = 0; y < H; y++) {
            for (let x = 0; x < W; x++) {
              if (!pred(x, y)) continue;
              const i = (y * W + x) * 4;
              out.data[i] = src[i];
              out.data[i + 1] = src[i + 1];
              out.data[i + 2] = src[i + 2];
              out.data[i + 3] = src[i + 3];
            }
          }
          cctx.putImageData(out, 0, 0);
          return c;
        };

        cachedHeadOnly = makeMask(isHeadPx);
        cachedArmlessBody = makeMask((x, y) => !isHeadPx(x, y) && !isLeftArmPx(x, y) && !isRightFullArmPx(x, y));
      } catch {
        // Fallback to full heroImg if canvas read blocked
      }
    };
    heroImg.onload = buildHeroMasks;
    if (heroImg.complete && heroImg.naturalWidth) buildHeroMasks();

    const TOTAL_DURATION_MS = 11400;
    const startTime = performance.now();
    let rafId = 0;

    // Hammer swings cleanly between p=0.14 and p=0.86 (~0.88s per swing -> 9 crisp hammer hits)
    const HAMMER_START_P = 0.14;
    const HAMMER_END_P = 0.86;
    const STRIKES_TOTAL = 9;
    const firedStrikeIndices = new Set<number>();
    let testSprayFired = false;
    let tableImpactShake = 0;

    const sparks: Array<{ x: number; y: number; vx: number; vy: number; life: number; color: string }> = [];
    const mistPuffs: Array<{ x: number; y: number; vx: number; vy: number; r: number; life: number }> = [];

    const spawnSparks = (cx: number, cy: number, count: number) => {
      for (let i = 0; i < count; i++) {
        const ang = -Math.PI * (0.1 + Math.random() * 0.8);
        const spd = 1.4 + Math.random() * 3.1;
        sparks.push({
          x: cx + (Math.random() - 0.5) * 10,
          y: cy + (Math.random() - 0.5) * 6,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 0.7,
          life: 20 + Math.random() * 14,
          color: i % 3 === 0 ? '#fef08a' : i % 3 === 1 ? '#fb923c' : '#fde047'
        });
      }
    };

    let lastFrameTime = startTime;
    const renderFrame = (now: number) => {
      const dt = Math.min(0.05, (now - lastFrameTime) / 1000);
      lastFrameTime = now;
      const elapsed = now - startTime;
      const p = Math.min(1, elapsed / TOTAL_DURATION_MS);

      setProgress(p);
      if (p >= 1) {
        setIsDone(true);
      }

      if (tableImpactShake > 0) {
        tableImpactShake = Math.max(0, tableImpactShake - dt * 16);
      }

      // Compute exact hammer swing phase during work period
      const isWalking = p < HAMMER_START_P;
      const isWorking = p >= HAMMER_START_P && p < HAMMER_END_P;

      // Hammer cycle kinematics (0 -> 1 per hit; strike lands sharply at cycleP = 0.68)
      let strikeArmAngle = -0.15; // forearm direction in radians (0 = straight right)
      let hammerTilt = -0.25;     // hammer handle tilt relative to vertical
      let torsoLean = 0;
      let shoulderDipY = 0;
      let headNodRad = 0;
      let currentTargetX = 326;
      let currentTargetY = 224;

      if (isWorking) {
        const workFrac = (p - HAMMER_START_P) / (HAMMER_END_P - HAMMER_START_P);
        const strikeFloat = workFrac * STRIKES_TOTAL;
        const strikeIdx = Math.min(STRIKES_TOTAL - 1, Math.floor(strikeFloat));
        const c = strikeFloat - Math.floor(strikeFloat);

        // Move strike target along the device being built on the workbench
        const targetOffsets = [
          { x: 318, y: 224 },
          { x: 344, y: 222 },
          { x: 326, y: 190 },
          { x: 332, y: 176 },
          { x: 310, y: 188 },
          { x: 350, y: 206 },
          { x: 338, y: 162 },
          { x: 368, y: 188 },
          { x: 388, y: 186 }
        ];
        const tgt = targetOffsets[strikeIdx] || { x: 338, y: 200 };
        currentTargetX = tgt.x;
        currentTargetY = tgt.y;

        if (c < 0.50) {
          // Deliberate heavy lift / wind-up upward & slightly back
          const up = c / 0.50;
          const easeUp = 1 - Math.pow(1 - up, 2);
          strikeArmAngle = -0.05 - easeUp * 1.12;
          hammerTilt = -0.10 - easeUp * 1.05;
          torsoLean = 0.04 - easeUp * 0.11;
          shoulderDipY = -easeUp * 2.5;
          headNodRad = 0.05 - easeUp * 0.08;
        } else if (c < 0.68) {
          // Rapid powerful downward swing onto workpiece!
          const down = (c - 0.50) / 0.18;
          const easeDown = down * down;
          strikeArmAngle = -1.17 + easeDown * 1.38;
          hammerTilt = -1.15 + easeDown * 1.72;
          torsoLean = -0.07 + easeDown * 0.22;
          shoulderDipY = -2.5 + easeDown * 6.0;
          headNodRad = -0.03 + easeDown * 0.18;
        } else {
          // Impact moment + sharp rebound settle
          if (!firedStrikeIndices.has(strikeIdx)) {
            firedStrikeIndices.add(strikeIdx);
            audio.playWorkshopHammerHit((strikeIdx % 3) - 1);
            spawnSparks(tgt.x, tgt.y, 14);
            tableImpactShake = 2.6;
          }
          const reb = (c - 0.68) / 0.32;
          const bounce = Math.sin(reb * Math.PI) * 0.16;
          strikeArmAngle = 0.21 - bounce - reb * 0.22;
          hammerTilt = 0.57 - bounce - reb * 0.55;
          torsoLean = 0.15 - reb * 0.11;
          shoulderDipY = 3.5 - reb * 3.0;
          headNodRad = 0.15 - reb * 0.10;
        }
      }

      if (p >= 0.89 && !testSprayFired) {
        testSprayFired = true;
        audio.playNeutralizerSpray();
        for (let i = 0; i < 20; i++) {
          mistPuffs.push({
            x: 416,
            y: 174 + (Math.random() - 0.5) * 8,
            vx: 2.2 + Math.random() * 2.8,
            vy: (Math.random() - 0.5) * 1.3,
            r: 4 + Math.random() * 6,
            life: 26 + Math.random() * 14
          });
        }
      }

      // Draw Cutscene Frame (640 x 360)
      const W = 640;
      const H = 360;
      ctx.save();
      ctx.imageSmoothingEnabled = false;

      // 1. Interior Workshop Backdrop Walls & Concrete Floor
      ctx.fillStyle = '#181c26';
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#202636';
      ctx.fillRect(0, 260, W, 100);
      ctx.fillStyle = '#121620';
      ctx.fillRect(0, 256, W, 5);

      // 2. Panoramic Sky Window Directly in Front of / Above Workbench (x=115..525, y=22..178)
      const winX = 115;
      const winY = 22;
      const winW = 410;
      const winH = 156;

      ctx.save();
      ctx.beginPath();
      ctx.rect(winX, winY, winW, winH);
      ctx.clip();

      let skyTop = '#1e3a8a';
      let skyBot = '#60a5fa';
      if (p < 0.36) {
        skyTop = '#1d4ed8';
        skyBot = '#93c5fd';
      } else if (p < 0.56) {
        skyTop = '#581c87';
        skyBot = '#f97316';
      } else {
        skyTop = '#050816';
        skyBot = '#172554';
      }
      const grad = ctx.createLinearGradient(0, winY, 0, winY + winH);
      grad.addColorStop(0, skyTop);
      grad.addColorStop(1, skyBot);
      ctx.fillStyle = grad;
      ctx.fillRect(winX, winY, winW, winH);

      if (p >= 0.50) {
        const starAlpha = Math.min(1, (p - 0.50) / 0.18);
        for (let s = 0; s < 28; s++) {
          const sx = winX + ((s * 67 + 19) % (winW - 14)) + 7;
          const sy = winY + ((s * 31 + 11) % (winH - 42)) + 8;
          const blink = 0.5 + 0.5 * Math.sin(now * 0.005 + s);
          ctx.fillStyle = `rgba(241, 245, 249, ${(starAlpha * blink).toFixed(2)})`;
          ctx.fillRect(sx, sy, 2, 2);
        }
      }

      if (p < 0.58) {
        const sunT = Math.min(1, p / 0.56);
        const sunX = winX + 46 + sunT * (winW - 92);
        const sunArcY = winY + 132 - Math.sin(sunT * Math.PI) * 84;
        ctx.fillStyle = 'rgba(253, 224, 71, 0.25)';
        ctx.beginPath();
        ctx.arc(sunX, sunArcY, 34, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = sunT > 0.72 ? '#fb923c' : '#fde047';
        ctx.beginPath();
        ctx.arc(sunX, sunArcY, 20, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fef9c3';
        ctx.beginPath();
        ctx.arc(sunX - 4, sunArcY - 4, 8, 0, Math.PI * 2);
        ctx.fill();
      }

      if (p >= 0.54) {
        const moonT = Math.min(1, (p - 0.54) / 0.34);
        const moonX = winX + 120 + moonT * 170;
        const moonY = winY + 136 - Math.sin(moonT * Math.PI * 0.65) * 82;
        ctx.fillStyle = 'rgba(226, 232, 240, 0.16)';
        ctx.beginPath();
        ctx.arc(moonX, moonY, 32, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#e2e8f0';
        ctx.beginPath();
        ctx.arc(moonX, moonY, 18, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#cbd5e1';
        ctx.fillRect(moonX - 7, moonY - 5, 5, 4);
        ctx.fillRect(moonX + 3, moonY + 2, 6, 5);
        ctx.fillRect(moonX - 3, moonY + 6, 4, 3);
      }

      ctx.fillStyle = p < 0.55 ? '#1e293b' : '#090d1a';
      ctx.fillRect(winX, winY + winH - 26, winW, 26);
      ctx.fillRect(winX + 24, winY + winH - 42, 48, 16);
      ctx.fillRect(winX + 140, winY + winH - 36, 70, 10);
      ctx.fillRect(winX + 290, winY + winH - 48, 54, 22);

      ctx.fillStyle = '#334155';
      ctx.fillRect(winX + Math.floor(winW / 3), winY, 6, winH);
      ctx.fillRect(winX + Math.floor((winW * 2) / 3), winY, 6, winH);
      ctx.restore();

      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 5;
      ctx.strokeRect(winX, winY, winW, winH);

      // Hanging Workshop Lamp
      ctx.fillStyle = '#475569';
      ctx.fillRect(354, 0, 4, 24);
      ctx.fillStyle = '#334155';
      ctx.beginPath();
      ctx.moveTo(334, 34);
      ctx.lineTo(378, 34);
      ctx.lineTo(366, 22);
      ctx.lineTo(346, 22);
      ctx.closePath();
      ctx.fill();
      if (p >= 0.48) {
        ctx.fillStyle = 'rgba(253, 224, 71, 0.11)';
        ctx.beginPath();
        ctx.moveTo(336, 34);
        ctx.lineTo(376, 34);
        ctx.lineTo(490, 265);
        ctx.lineTo(222, 265);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#fef08a';
        ctx.fillRect(350, 34, 12, 4);
      }

      // 3. Dedicated Crafting Workbench Table (ONLY exists in this cutscene!)
      const tblShakeY = tableImpactShake > 0.2 ? Math.round(Math.sin(now * 0.25) * tableImpactShake * 0.5) : 0;
      const tblX = 256;
      const tblY = 232 + tblShakeY;
      const tblW = 224;
      ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
      ctx.fillRect(tblX + 8, 304, tblW - 12, 10);
      ctx.fillStyle = '#451a03';
      ctx.fillRect(tblX + 12, tblY + 14, 16, 66 - tblShakeY);
      ctx.fillRect(tblX + tblW - 28, tblY + 14, 16, 66 - tblShakeY);
      ctx.fillStyle = '#78350f';
      ctx.fillRect(tblX + 24, tblY + 52, tblW - 48, 8);
      ctx.fillStyle = '#92400e';
      ctx.fillRect(tblX, tblY, tblW, 14);
      ctx.fillStyle = '#b45309';
      ctx.fillRect(tblX + 4, tblY + 2, tblW - 8, 5);
      ctx.strokeStyle = '#292524';
      ctx.lineWidth = 2;
      ctx.strokeRect(tblX, tblY, tblW, 14);
      ctx.fillStyle = '#64748b';
      ctx.fillRect(tblX + 10, tblY - 8, 18, 8);
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(tblX + 14, tblY - 12, 10, 4);

      // 4. Progressive Step-by-Step Assembly of the Anti-Acid Neutralizer Sprayer on Workbench
      const devX = 368;
      const devY = tblY;

      if (p >= 0.87 && sprayerImg.complete && sprayerImg.naturalWidth > 0) {
        const sw = 128;
        const sh = Math.round((sprayerImg.naturalHeight / sprayerImg.naturalWidth) * sw);
        const dropBounce = p < 0.91 ? Math.sin(((p - 0.87) / 0.04) * Math.PI) * -4 : 0;
        ctx.drawImage(sprayerImg, Math.round(devX - sw / 2), Math.round(devY - sh + 6 + dropBounce), sw, sh);

        const glowAlpha = 0.28 + Math.sin(now * 0.008) * 0.12;
        ctx.strokeStyle = `rgba(52, 211, 153, ${glowAlpha.toFixed(2)})`;
        ctx.lineWidth = 2;
        ctx.strokeRect(devX - sw / 2 - 4, devY - sh + 2, sw + 8, sh + 6);
      } else {
        if (p >= 0.16) {
          ctx.fillStyle = '#d97706';
          ctx.fillRect(devX - 48, devY - 10, 96, 10);
          ctx.fillStyle = '#f59e0b';
          ctx.fillRect(devX - 46, devY - 10, 92, 4);
          ctx.fillStyle = '#94a3b8';
          ctx.fillRect(devX - 36, devY - 14, 72, 5);
        }
        if (p >= 0.31) {
          ctx.fillStyle = '#dc2626';
          ctx.fillRect(devX - 34, devY - 34, 30, 20);
          ctx.fillStyle = '#facc15';
          ctx.fillRect(devX - 34, devY - 62, 30, 28);
          ctx.fillStyle = '#fde047';
          ctx.fillRect(devX - 28, devY - 66, 18, 6);
          ctx.fillStyle = '#fef9c3';
          ctx.fillRect(devX - 30, devY - 56, 5, 16);
        }
        if (p >= 0.46) {
          ctx.strokeStyle = '#64748b';
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.arc(devX - 34, devY - 46, 20, Math.PI * 0.5, Math.PI * 1.5);
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(devX - 30, devY - 16);
          ctx.lineTo(devX + 10, devY - 22);
          ctx.stroke();
        }
        if (p >= 0.61) {
          ctx.fillStyle = '#b45309';
          ctx.fillRect(devX - 23, devY - 76, 8, 12);
          ctx.fillRect(devX - 28, devY - 79, 18, 3);
          ctx.fillStyle = '#f8fafc';
          ctx.beginPath();
          ctx.arc(devX - 8, devY - 69, 6, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#1e293b';
          ctx.lineWidth = 1.5;
          ctx.stroke();
        }
        if (p >= 0.76) {
          ctx.fillStyle = '#64748b';
          ctx.fillRect(devX + 6, devY - 34, 16, 20);
          ctx.fillStyle = '#059669';
          ctx.fillRect(devX + 4, devY - 50, 28, 16);
          ctx.fillStyle = '#b45309';
          ctx.fillRect(devX + 32, devY - 48, 12, 12);
          ctx.fillStyle = '#cbd5e1';
          ctx.fillRect(devX + 44, devY - 52, 14, 20);
        }
      }

      // 5. Hero Walking Up To Table & Working with BOTH Hands Gripping the Hammer!
      const walkP = Math.min(1, p / HAMMER_START_P);
      const heroBaseX = 76 + (234 - 76) * (1 - Math.pow(1 - walkP, 2));
      const heroBaseY = 266;
      const walkBob = isWalking ? Math.abs(Math.sin(now * 0.015)) * 4 : 0;

      if (heroImg.complete && heroImg.naturalWidth > 0) {
        const drawH = 114;
        const drawW = Math.round((heroImg.naturalWidth / heroImg.naturalHeight) * drawH);
        const heroDrawX = Math.round(heroBaseX - drawW / 2);
        const heroDrawY = Math.round(heroBaseY - drawH - walkBob + shoulderDipY * 0.45);

        if (isWorking && cachedArmlessBody && cachedHeadOnly) {
          // Compute exact shoulder origins & two-hand grip positions on the hammer shaft
          const hipPivotX = heroBaseX + 2;
          const hipPivotY = heroBaseY - 41;

          const cosL = Math.cos(torsoLean);
          const sinL = Math.sin(torsoLean);
          const rotatePt = (px: number, py: number) => ({
            x: hipPivotX + (px - hipPivotX) * cosL - (py - hipPivotY) * sinL,
            y: hipPivotY + (px - hipPivotX) * sinL + (py - hipPivotY) * cosL
          });

          // Right (front/camera-facing) shoulder & Left (far/table-side) shoulder
          const rawFrontShoulder = { x: heroBaseX - 6, y: heroBaseY - 76 + shoulderDipY };
          const rawBackShoulder = { x: heroBaseX + 11, y: heroBaseY - 76 + shoulderDipY };
          const frontShoulder = rotatePt(rawFrontShoulder.x, rawFrontShoulder.y);
          const backShoulder = rotatePt(rawBackShoulder.x, rawBackShoulder.y);

          // Main right-hand grip arc extending forward over edge of workbench
          const reachDist = 33;
          const grip1X = frontShoulder.x + 12 + Math.cos(strikeArmAngle) * reachDist;
          const grip1Y = frontShoulder.y + 8 + Math.sin(strikeArmAngle) * reachDist;

          // Elbow mid-points for natural human arm bend
          const frontElbowX = (frontShoulder.x + grip1X) * 0.5 - 6;
          const frontElbowY = (frontShoulder.y + grip1Y) * 0.5 + 11;

          // Hammer shaft & head vector (extends continuously through both hands toward workpiece)
          const shaftAngle = strikeArmAngle - 0.18 + hammerTilt * 0.35;
          const dirX = Math.cos(shaftAngle);
          const dirY = Math.sin(shaftAngle);
          const perpX = -dirY;
          const perpY = dirX;

          // Second (left) hand grips the wooden handle slightly ahead of the right hand
          const grip2X = grip1X + dirX * 9;
          const grip2Y = grip1Y + dirY * 9;
          const backElbowX = (backShoulder.x + grip2X) * 0.5 - 2;
          const backElbowY = (backShoulder.y + grip2Y) * 0.5 + 8;

          // Blend slightly toward workpiece target during strike so hammer visually lands on device!
          const hammerHeadLen = 28;
          const headCx = grip1X + dirX * hammerHeadLen;
          const headCy = grip1Y + dirY * hammerHeadLen;
          // Nudge visual aim smoothly toward active part on workbench if close
          const aimBlend = Math.max(0, Math.min(0.22, (currentTargetX - headCx) * 0.003));
          const hCx = headCx + (currentTargetX - headCx) * aimBlend;
          const hCy = headCy + (currentTargetY - headCy) * aimBlend;
          const pommelX = grip1X - dirX * 8;
          const pommelY = grip1Y - dirY * 8;

          // Layer A: Far/Left Arm reaching behind hammer handle
          drawJointedWorkArm(
            ctx,
            backShoulder.x,
            backShoulder.y,
            backElbowX,
            backElbowY,
            grip2X,
            grip2Y,
            false
          );

          // Layer B: Hero Armless Torso + Nodding Head leaning into his craftsmanship
          ctx.save();
          ctx.translate(hipPivotX, hipPivotY);
          ctx.rotate(torsoLean);
          ctx.translate(-hipPivotX, -hipPivotY);
          ctx.drawImage(cachedArmlessBody, heroDrawX, heroDrawY, drawW, drawH);

          // Head nods subtly downward watching the workbench
          const neckX = heroBaseX + 2;
          const neckY = heroBaseY - 85 + shoulderDipY * 0.4;
          ctx.save();
          ctx.translate(neckX, neckY);
          ctx.rotate(headNodRad);
          ctx.translate(-neckX, -neckY);
          ctx.drawImage(cachedHeadOnly, heroDrawX, heroDrawY, drawW, drawH);
          ctx.restore();
          ctx.restore();

          // Layer C: Wooden Handle & Forged Blacksmith Hammer Head
          ctx.save();
          ctx.lineCap = 'round';
          // Dark handle outline
          ctx.strokeStyle = '#1c1917';
          ctx.lineWidth = 6.5;
          ctx.beginPath();
          ctx.moveTo(pommelX, pommelY);
          ctx.lineTo(hCx, hCy);
          ctx.stroke();

          // Oak wood hammer shaft
          ctx.strokeStyle = '#b45309';
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.moveTo(pommelX, pommelY);
          ctx.lineTo(hCx, hCy);
          ctx.stroke();

          // Steel hammer head perpendicular to shaft at tip (hCx, hCy)
          ctx.save();
          ctx.translate(hCx, hCy);
          ctx.rotate(Math.atan2(perpY, perpX));
          // Dark forged outline
          ctx.fillStyle = '#0f172a';
          ctx.fillRect(-10, -6, 22, 12);
          // Steel body + striking bevel
          ctx.fillStyle = '#64748b';
          ctx.fillRect(-8, -4, 18, 8);
          ctx.fillStyle = '#cbd5e1';
          ctx.fillRect(4, -5, 6, 10);
          ctx.fillStyle = '#94a3b8';
          ctx.fillRect(-9, -3, 3, 6);
          ctx.restore();
          ctx.restore();

          // Layer D: Front/Right Arm & Gloved Hand firmly wrapped OVER the hammer shaft!
          drawJointedWorkArm(
            ctx,
            frontShoulder.x,
            frontShoulder.y,
            frontElbowX,
            frontElbowY,
            grip1X,
            grip1Y,
            true
          );
        } else {
          // Walking in or admiring finished machine cleanly
          ctx.drawImage(heroImg, heroDrawX, heroDrawY, drawW, drawH);
        }
      } else {
        ctx.fillStyle = '#3b82f6';
        ctx.fillRect(heroBaseX - 16, heroBaseY - 78 - walkBob, 32, 78);
      }

      // 6. Sparks & Test Spray Mist Puffs
      for (let i = sparks.length - 1; i >= 0; i--) {
        const sp = sparks[i];
        sp.x += sp.vx * (dt * 60);
        sp.y += sp.vy * (dt * 60);
        sp.vy += 0.15 * (dt * 60);
        sp.life -= dt * 60;
        if (sp.life <= 0) {
          sparks.splice(i, 1);
          continue;
        }
        ctx.fillStyle = sp.color;
        ctx.fillRect(Math.round(sp.x), Math.round(sp.y), 3, 3);
      }

      for (let i = mistPuffs.length - 1; i >= 0; i--) {
        const mf = mistPuffs[i];
        mf.x += mf.vx * (dt * 60);
        mf.y += mf.vy * (dt * 60);
        mf.r += 0.18 * (dt * 60);
        mf.life -= dt * 60;
        if (mf.life <= 0) {
          mistPuffs.splice(i, 1);
          continue;
        }
        const a = Math.max(0, Math.min(0.85, mf.life / 30));
        ctx.fillStyle = `rgba(224, 242, 254, ${a.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(mf.x, mf.y, mf.r, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();

      if (p < 1 || sparks.length > 0 || mistPuffs.length > 0) {
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    rafId = requestAnimationFrame(renderFrame);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const currentStageIdx = REQUIRED_PARTS.filter(part => progress >= part.threshold).length;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/88 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 overflow-y-auto"
      dir={language === 'ar' ? 'rtl' : 'ltr'}
    >
      <div className="bg-slate-900 border-2 border-emerald-500/80 rounded-2xl max-w-3xl w-full p-4 sm:p-5 shadow-2xl space-y-4 my-auto">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
              <Wrench className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[11px] font-mono text-emerald-400 font-bold uppercase block">
                {language === 'ar' ? 'مشهد تصنيع جهاز الحماية (12 ساعة)' : 'DAYLIGHT-TO-NIGHT CRAFTING (12 HOURS)'}
              </span>
              <h3 className="text-base sm:text-lg font-extrabold text-white">
                {isDone
                  ? (language === 'ar' ? 'اكتمل تصنيع جهاز الرذاذ المضاد للحامض!' : 'Anti-Acid Neutralizer Sprayer Complete!')
                  : (language === 'ar' ? 'جاري البحث وتركيب أدوات البخاخ المعادِل للحامض...' : 'Scavenging & Assembling Anti-Acid Sprayer...')}
              </h3>
            </div>
          </div>

          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-xs font-bold">
            {progress < 0.54 ? (
              <>
                <Sun className="w-4 h-4 text-amber-400 animate-spin" style={{ animationDuration: '8s' }} />
                <span className="text-amber-300">{language === 'ar' ? 'ضوء النهار' : 'Daytime'}</span>
              </>
            ) : (
              <>
                <Moon className="w-4 h-4 text-sky-300" />
                <span className="text-sky-300">{language === 'ar' ? 'ظهور القمر · جاهز' : 'Moonrise · Ready'}</span>
              </>
            )}
          </div>
        </div>

        {/* Pixel-Art Workbench Canvas */}
        <div className="w-full rounded-xl overflow-hidden border-2 border-slate-800 bg-slate-950 shadow-inner">
          <canvas
            ref={canvasRef}
            width={640}
            height={360}
            style={{ imageRendering: 'pixelated' }}
            className="w-full h-auto block"
          />
        </div>

        {/* 5-Parts Assembly Checklist Progress */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
          {REQUIRED_PARTS.map((part, idx) => {
            const installed = progress >= part.threshold;
            const active = !installed && idx === currentStageIdx;
            return (
              <div
                key={part.id}
                className={`px-3 py-2 rounded-lg border text-xs flex items-center gap-2 transition-all ${
                  installed
                    ? 'bg-emerald-950/50 border-emerald-500/60 text-emerald-200 font-bold'
                    : active
                    ? 'bg-amber-950/40 border-amber-500/60 text-amber-200 animate-pulse'
                    : 'bg-slate-950/60 border-slate-800 text-slate-500'
                }`}
              >
                <CheckCircle2 className={`w-4 h-4 shrink-0 ${installed ? 'text-emerald-400' : 'text-slate-600'}`} />
                <span className="truncate">{language === 'ar' ? part.ar : part.en}</span>
              </div>
            );
          })}
        </div>

        {/* Footer Button */}
        <div className="flex items-center justify-between pt-2 border-t border-slate-800 gap-3">
          <span className="text-xs text-slate-400">
            {isDone
              ? (language === 'ar'
                ? 'سيوضع الجهاز تلقائياً فوق الحصن ويعترض مقذوفات الحامض (إعادة شحن 4 ثوانٍ).'
                : 'Mounted automatically on your fort to neutralize acid projectiles (4s cooldown).')
              : (language === 'ar'
                ? `نسبة التركيب: ${Math.round(progress * 100)}%`
                : `Assembly Progress: ${Math.round(progress * 100)}%`)}
          </span>

          <button
            type="button"
            disabled={!isDone}
            onClick={() => {
              audio.playCraftSound();
              onComplete();
            }}
            className={`px-6 py-2.5 rounded-xl font-extrabold text-sm flex items-center gap-2 transition-all ${
              isDone
                ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-lg shadow-emerald-900/50 cursor-pointer active:scale-95'
                : 'bg-slate-800 text-slate-500 border border-slate-700 cursor-not-allowed'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            <span>
              {isDone
                ? (language === 'ar' ? 'وضع الجهاز فوق الحصن والمتابعة ✓' : 'Mount on Fort & Continue ✓')
                : (language === 'ar' ? 'جاري التركيب...' : 'Assembling...')}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};
