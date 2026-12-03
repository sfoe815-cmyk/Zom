import React, { useEffect, useState } from 'react';

export interface CleanedMineSprite {
  canvas: HTMLCanvasElement;
  dataUrl: string;
  width: number;
  height: number;
  ledRelX: number;
  ledRelY: number;
}

const EXPLOSIVE_MINE_IMG_SRC = '/assets/aistudio/1795458235776_d209447a.jpg';
const GLUE_MINE_IMG_SRC = '/assets/aistudio/1795458283470_dea3ec60.jpg';

let explosiveSpriteCache: CleanedMineSprite | null = null;
let glueSpriteCache: CleanedMineSprite | null = null;
let preloadStarted = false;
const readyListeners = new Set<() => void>();

/**
 * Progressively downsamples a high-res cropped sprite by halving dimensions step-by-step
 * down to ~targetLongEdge*2 pixels so crisp pixel-art outlines, labels, and fine details
 * never become muddy or lose lines in a single 20:1 Canvas drawImage call.
 */
function buildProgressiveMipmap(source: HTMLCanvasElement, targetWidth: number): HTMLCanvasElement {
  let current = source;
  const maxGoalW = Math.max(targetWidth * 2, 96);

  while (current.width > maxGoalW * 1.65) {
    const nextW = Math.max(maxGoalW, Math.round(current.width * 0.5));
    const nextH = Math.max(1, Math.round((current.height * nextW) / current.width));
    const step = document.createElement('canvas');
    step.width = nextW;
    step.height = nextH;
    const sctx = step.getContext('2d');
    if (!sctx) break;
    sctx.imageSmoothingEnabled = true;
    sctx.imageSmoothingQuality = 'high';
    sctx.drawImage(current, 0, 0, nextW, nextH);
    current = step;
  }

  return current;
}

function processStudioMineSprite(
  img: HTMLImageElement,
  fixedLed: { x: number; y: number },
  extraBgSeedsRel: Array<{ x: number; y: number }> = [],
  targetRenderWidth: number
): CleanedMineSprite | null {
  if (typeof document === 'undefined' || !img.complete || img.naturalWidth <= 0) return null;
  const w = img.naturalWidth;
  const h = img.naturalHeight;

  const work = document.createElement('canvas');
  work.width = w;
  work.height = h;
  const wctx = work.getContext('2d');
  if (!wctx) return null;

  wctx.imageSmoothingEnabled = false;
  wctx.drawImage(img, 0, 0, w, h);

  let imgData: ImageData;
  try {
    imgData = wctx.getImageData(0, 0, w, h);
  } catch {
    return null;
  }

  const d = imgData.data;
  const visited = new Uint8Array(w * h);
  const queue = new Int32Array(w * h);
  let head = 0;
  let tail = 0;

  const isStudioWhite = (idx4: number) => {
    const r = d[idx4];
    const g = d[idx4 + 1];
    const b = d[idx4 + 2];
    const maxC = Math.max(r, g, b);
    const minC = Math.min(r, g, b);
    return r >= 224 && g >= 224 && b >= 224 && maxC - minC <= 26;
  };

  const enqueue = (px: number, py: number) => {
    if (px < 0 || py < 0 || px >= w || py >= h) return;
    const p = py * w + px;
    if (visited[p] || !isStudioWhite(p * 4)) return;
    visited[p] = 1;
    queue[tail++] = p;
  };

  for (let x = 0; x < w; x++) {
    enqueue(x, 0);
    enqueue(x, h - 1);
  }
  for (let y = 0; y < h; y++) {
    enqueue(0, y);
    enqueue(w - 1, y);
  }
  for (const s of extraBgSeedsRel) {
    enqueue(Math.round(s.x * w), Math.round(s.y * h));
  }

  while (head < tail) {
    const p = queue[head++];
    d[p * 4 + 3] = 0;
    const px = p % w;
    const py = (p - px) / w;
    if (px > 0) enqueue(px - 1, py);
    if (px < w - 1) enqueue(px + 1, py);
    if (py > 0) enqueue(px, py - 1);
    if (py < h - 1) enqueue(px, py + 1);
  }

  // Clean 1px-2px anti-aliased light halo bordering outer transparent pixels
  for (let pass = 0; pass < 2; pass++) {
    for (let y = 1; y < h - 1; y++) {
      for (let x = 1; x < w - 1; x++) {
        const p = y * w + x;
        const idx = p * 4;
        if (d[idx + 3] === 0) continue;
        const touchesBg =
          d[(p - 1) * 4 + 3] === 0 ||
          d[(p + 1) * 4 + 3] === 0 ||
          d[(p - w) * 4 + 3] === 0 ||
          d[(p + w) * 4 + 3] === 0;
        if (!touchesBg) continue;
        const r = d[idx];
        const g = d[idx + 1];
        const b = d[idx + 2];
        const maxC = Math.max(r, g, b);
        const minC = Math.min(r, g, b);
        if (minC >= 182 && maxC - minC <= 26) {
          d[idx + 3] = 0;
        }
      }
    }
  }

  wctx.putImageData(imgData, 0, 0);

  // Tight bounding box crop around non-transparent sprite pixels
  let minX = w;
  let minY = h;
  let maxX = -1;
  let maxY = -1;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (d[(y * w + x) * 4 + 3] > 24) {
        if (x < minX) minX = x;
        if (y < minY) minY = y;
        if (x > maxX) maxX = x;
        if (y > maxY) maxY = y;
      }
    }
  }

  if (maxX < minX || maxY < minY) return null;

  const cropW = maxX - minX + 1;
  const cropH = maxY - minY + 1;
  const cropped = document.createElement('canvas');
  cropped.width = cropW;
  cropped.height = cropH;
  const cctx = cropped.getContext('2d');
  if (!cctx) return null;

  cctx.imageSmoothingEnabled = false;
  cctx.drawImage(work, minX, minY, cropW, cropH, 0, 0, cropW, cropH);

  const mipCanvas = buildProgressiveMipmap(cropped, targetRenderWidth);

  let dataUrl = '';
  try {
    dataUrl = mipCanvas.toDataURL('image/png');
  } catch {
    dataUrl = '';
  }

  return {
    canvas: mipCanvas,
    dataUrl,
    width: cropW,
    height: cropH,
    ledRelX: fixedLed.x,
    ledRelY: fixedLed.y
  };
}

export function ensureMineSpritesPreloaded(): void {
  if (preloadStarted || typeof window === 'undefined') return;
  preloadStarted = true;

  const expImg = new Image();
  expImg.decoding = 'async';
  expImg.onload = () => {
    const cleaned = processStudioMineSprite(
      expImg,
      // Exact red LED bulb centroid on the duct tape in 1795458235776_d209447a.jpg
      { x: 0.491, y: 0.638 },
      // Seed enclosed pure-white gap under bent pull-tab on top of the Spicy Beans can
      [{ x: 0.479, y: 0.137 }],
      48
    );
    if (cleaned) {
      explosiveSpriteCache = cleaned;
      readyListeners.forEach(cb => cb());
    }
  };
  expImg.src = EXPLOSIVE_MINE_IMG_SRC;

  const glueImg = new Image();
  glueImg.decoding = 'async';
  glueImg.onload = () => {
    const cleaned = processStudioMineSprite(
      glueImg,
      // Exact red LED bulb centroid beside green PCB in 1795458283470_dea3ec60.jpg
      { x: 0.592, y: 0.162 },
      [],
      56
    );
    if (cleaned) {
      glueSpriteCache = cleaned;
      readyListeners.forEach(cb => cb());
    }
  };
  glueImg.src = GLUE_MINE_IMG_SRC;
}

export function subscribeMineSpritesReady(cb: () => void): () => void {
  ensureMineSpritesPreloaded();
  readyListeners.add(cb);
  return () => {
    readyListeners.delete(cb);
  };
}

export function getExplosiveMineSprite(): CleanedMineSprite | null {
  ensureMineSpritesPreloaded();
  return explosiveSpriteCache;
}

export function getGlueMineSprite(): CleanedMineSprite | null {
  ensureMineSpritesPreloaded();
  return glueSpriteCache;
}

/**
 * Draws a planted landmine sprite (explosive tin cans OR orange-glue disc)
 * at faithful proportions with its small red LED bulb blinking ON and OFF.
 */
export function drawMineSpriteWithLed(
  ctx: CanvasRenderingContext2D,
  kind: 'explosive' | 'glue',
  cx: number,
  cy: number,
  timeMs: number,
  targetWidth?: number,
  ledOffsetPhaseMs: number = 0
): void {
  const sprite = kind === 'explosive' ? getExplosiveMineSprite() : getGlueMineSprite();

  // Crisp rhythmic electronic red LED blink: clearly ON, then cleanly OFF
  const cycle = ((timeMs + ledOffsetPhaseMs) % 900) / 900;
  const isLedOn = cycle < 0.48;
  const ledStrength =
    cycle < 0.06
      ? cycle / 0.06
      : cycle < 0.44
      ? 1
      : cycle < 0.52
      ? Math.max(0, 1 - (cycle - 0.44) / 0.08)
      : 0;

  if (!sprite) {
    ctx.save();
    ctx.fillStyle = kind === 'glue' ? '#0f172a' : '#334155';
    ctx.beginPath();
    ctx.arc(cx, cy, kind === 'glue' ? 14 : 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = isLedOn ? '#ef4444' : '#5f1515';
    ctx.beginPath();
    ctx.arc(cx, cy, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  const drawW = targetWidth ?? (kind === 'explosive' ? 30 : 34);
  const drawH = Math.round((drawW * sprite.height) / Math.max(1, sprite.width));
  const left = Math.round(cx - drawW / 2);
  const top = Math.round(cy - drawH / 2);

  ctx.save();

  // Soft natural floor contact shadow beneath the mine base
  ctx.fillStyle = 'rgba(2, 6, 23, 0.45)';
  ctx.beginPath();
  ctx.ellipse(cx, cy + drawH * 0.36, drawW * 0.45, Math.max(4, drawH * 0.18), 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(sprite.canvas, left, top, drawW, drawH);

  // Exact position of the tiny red LED bulb in each sprite
  const ledX = left + sprite.ledRelX * drawW;
  const ledY = top + sprite.ledRelY * drawH;
  const bulbRadius = Math.max(1.05, Math.min(1.65, drawW * 0.036));

  if (ledStrength > 0.05) {
    // Tight realistic LED glow matched proportionally to the tiny red bulb
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    ctx.globalAlpha = 0.28 * ledStrength;
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(ledX, ledY, bulbRadius * 3.1, 0, Math.PI * 2);
    ctx.fill();

    ctx.globalAlpha = 0.58 * ledStrength;
    ctx.fillStyle = '#f87171';
    ctx.beginPath();
    ctx.arc(ledX, ledY, bulbRadius * 1.75, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Bright red bulb core + tiny specular center
    ctx.globalAlpha = 0.96 * ledStrength;
    ctx.fillStyle = '#ff2626';
    ctx.beginPath();
    ctx.arc(ledX, ledY, bulbRadius, 0, Math.PI * 2);
    ctx.fill();

    ctx.globalAlpha = 0.85 * ledStrength;
    ctx.fillStyle = '#ffe4e6';
    ctx.beginPath();
    ctx.arc(ledX - bulbRadius * 0.2, ledY - bulbRadius * 0.2, Math.max(0.55, bulbRadius * 0.4), 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Dim unlit dark crimson bulb when LED switches OFF
    ctx.globalAlpha = 0.82;
    ctx.fillStyle = '#3b0909';
    ctx.beginPath();
    ctx.arc(ledX, ledY, bulbRadius * 0.92, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

export const MineIconPreview: React.FC<{
  kind: 'explosive' | 'glue';
  className?: string;
}> = ({ kind, className = 'w-6 h-6' }) => {
  const [, setTick] = useState(0);

  useEffect(() => {
    const sprite = kind === 'explosive' ? getExplosiveMineSprite() : getGlueMineSprite();
    if (sprite) return;
    return subscribeMineSpritesReady(() => setTick(t => t + 1));
  }, [kind]);

  const sprite = kind === 'explosive' ? getExplosiveMineSprite() : getGlueMineSprite();
  if (!sprite || !sprite.dataUrl) {
    return React.createElement('span', {
      className: `inline-block rounded-full border ${
        kind === 'explosive' ? 'bg-red-500/40 border-red-400' : 'bg-amber-500/40 border-yellow-400'
      } ${className}`
    });
  }

  return React.createElement('img', {
    src: sprite.dataUrl,
    alt: kind === 'explosive' ? 'Explosive Mine' : 'Glue Mine',
    className: `object-contain shrink-0 drop-shadow ${className}`
  });
};
