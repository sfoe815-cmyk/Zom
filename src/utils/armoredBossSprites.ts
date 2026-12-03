import { Language, ZombieEntity } from '../types/game';

const HUMAN_ARMORED_SRC = '/assets/aistudio/1795459513424_2a0ee424.jpg';
const HALF_ZOMBIE_ARMORED_SRC = '/assets/aistudio/1795459825384_f690c055.jpg';
const SWAT_ZOMBIE_SRC = '/assets/aistudio/1795970449442_2f9044fa.jpg';
const FINAL_BOSS_ZERO_SRC = '/assets/sprites/final_boss_zero.png';
const FINAL_BOSS_GRAB_ARM_SRC = '/assets/sprites/final_boss_grab_arm.png';
const FINAL_BOSS_RIP_ARM_SRC = '/assets/sprites/final_boss_rip_arm.png';

const ARMORED_RAW_W = 1376;
const ARMORED_RAW_H = 768;
// Character core center in raw 1376x768 canvas (helmet y=31.. boots y=722 -> center y ~ 388, center x ~ 668)
const ARMORED_CENTER_X = 668;
const ARMORED_CENTER_Y = 388;
export const ARMORED_DRAW_SCALE = 144 / 690;

// Regular Night 13–14 Armored SWAT Zombie (segmented at 1024x1024, cleanly supersampled 4x4 to 256x256)
const SWAT_RAW_W = 1024;
const SWAT_RAW_H = 1024;
const SWAT_MIP_SCALE = 0.25; // 1024 -> 256
const SWAT_MIP_W = 256;
const SWAT_MIP_H = 256;
const SWAT_CENTER_X = 508 * SWAT_MIP_SCALE;
const SWAT_CENTER_Y = 552 * SWAT_MIP_SCALE;
export const ARMORED_SWAT_SCALE = 88 / (797 * SWAT_MIP_SCALE);

const SWAT_PIVOT_FAR_SH_X = 632;
const SWAT_PIVOT_FAR_SH_Y = 335;
const SWAT_PIVOT_NEAR_SH_X = 415;
const SWAT_PIVOT_NEAR_SH_Y = 325;
const SWAT_PIVOT_BACK_HIP_X = 456;
const SWAT_PIVOT_BACK_HIP_Y = 626;
const SWAT_PIVOT_FRONT_HIP_X = 568;
const SWAT_PIVOT_FRONT_HIP_Y = 622;
const SWAT_PIVOT_BACK_KNEE_X = 432;
const SWAT_PIVOT_BACK_KNEE_Y = 762;
const SWAT_PIVOT_FRONT_KNEE_X = 612;
const SWAT_PIVOT_FRONT_KNEE_Y = 742;

const SWAT_MIP_FAR_SH_X = SWAT_PIVOT_FAR_SH_X * SWAT_MIP_SCALE;
const SWAT_MIP_FAR_SH_Y = SWAT_PIVOT_FAR_SH_Y * SWAT_MIP_SCALE;
const SWAT_MIP_NEAR_SH_X = SWAT_PIVOT_NEAR_SH_X * SWAT_MIP_SCALE;
const SWAT_MIP_NEAR_SH_Y = SWAT_PIVOT_NEAR_SH_Y * SWAT_MIP_SCALE;
const SWAT_MIP_BACK_HIP_X = SWAT_PIVOT_BACK_HIP_X * SWAT_MIP_SCALE;
const SWAT_MIP_BACK_HIP_Y = SWAT_PIVOT_BACK_HIP_Y * SWAT_MIP_SCALE;
const SWAT_MIP_FRONT_HIP_X = SWAT_PIVOT_FRONT_HIP_X * SWAT_MIP_SCALE;
const SWAT_MIP_FRONT_HIP_Y = SWAT_PIVOT_FRONT_HIP_Y * SWAT_MIP_SCALE;
const SWAT_MIP_BACK_KNEE_X = SWAT_PIVOT_BACK_KNEE_X * SWAT_MIP_SCALE;
const SWAT_MIP_BACK_KNEE_Y = SWAT_PIVOT_BACK_KNEE_Y * SWAT_MIP_SCALE;
const SWAT_MIP_FRONT_KNEE_X = SWAT_PIVOT_FRONT_KNEE_X * SWAT_MIP_SCALE;
const SWAT_MIP_FRONT_KNEE_Y = SWAT_PIVOT_FRONT_KNEE_Y * SWAT_MIP_SCALE;

// Anatomical joint pivots in raw 1376x768 coordinates
const PIVOT_REAR_SH_X = 560;
const PIVOT_REAR_SH_Y = 224;
const PIVOT_FRONT_SH_X = 774;
const PIVOT_FRONT_SH_Y = 224;
const PIVOT_BACK_HIP_X = 594;
const PIVOT_BACK_HIP_Y = 460;
const PIVOT_FRONT_HIP_X = 720;
const PIVOT_FRONT_HIP_Y = 460;
const PIVOT_BACK_KNEE_X = 562;
const PIVOT_BACK_KNEE_Y = 556;
const PIVOT_FRONT_KNEE_X = 774;
const PIVOT_FRONT_KNEE_Y = 546;

export interface ArticulatedArmoredForm {
  coreBody: HTMLCanvasElement;
  backThigh: HTMLCanvasElement;
  backShin: HTMLCanvasElement;
  frontThigh: HTMLCanvasElement;
  frontShin: HTMLCanvasElement;
  rearArm: HTMLCanvasElement;
  frontShieldArm: HTMLCanvasElement;
  frontNoShieldArm: HTMLCanvasElement;
}

export interface ArmoredBossSpritePack {
  human: ArticulatedArmoredForm;
  humanHelmetless: ArticulatedArmoredForm;
  halfZombie: ArticulatedArmoredForm;
  fullZombie: ArticulatedArmoredForm;
  swatZombie: ArticulatedArmoredForm;
  riotShieldOnly: HTMLCanvasElement;
  swatHelmetOnly: HTMLCanvasElement;
}

let cachedPack: Partial<ArmoredBossSpritePack> = {};
let cachedRawHumanClean: HTMLCanvasElement | null = null;
let cachedRawHalfClean: HTMLCanvasElement | null = null;
let humanImgLoaded = false;
let halfImgLoaded = false;
let swatImgLoaded = false;
let preloadStarted = false;
let finalBossZeroTorsoNoArmsCanvas: HTMLCanvasElement | null = null;
let finalBossZeroHeadCanvas: HTMLCanvasElement | null = null;
let finalBossZeroBackLegCanvas: HTMLCanvasElement | null = null;
let finalBossZeroFrontLegCanvas: HTMLCanvasElement | null = null;
let finalBossZeroFarArmCanvas: HTMLCanvasElement | null = null;
let finalBossZeroNearArmCanvas: HTMLCanvasElement | null = null;
let finalBossGrabArmCanvas: HTMLCanvasElement | null = null;
let finalBossGrabFingersOverlayCanvas: HTMLCanvasElement | null = null;
let finalBossRipUpperCanvas: HTMLCanvasElement | null = null;
let finalBossRipForearmCanvas: HTMLCanvasElement | null = null;

function isNeutralGrayBg(r: number, g: number, b: number): boolean {
  const maxC = Math.max(r, g, b);
  const minC = Math.min(r, g, b);
  return maxC - minC <= 18 && r >= 166 && r <= 214;
}

/**
 * Strips baked off-white / light-gray studio cutout halo pixels (1–3px) around a sprite's exterior
 * and interior negative-space pockets WITHOUT eroding dark outlines or enclosed interior white coat/hair.
 */
function stripSpriteOuterWhiteHalo(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  protectFn?: (x: number, y: number) => boolean,
  stripWhitePockets = false
): void {
  let imgData: ImageData;
  try {
    imgData = ctx.getImageData(0, 0, w, h);
  } catch {
    return;
  }
  const d = imgData.data;

  // Strip enclosed #FFFFFF studio pockets trapped inside hair spikes, armpits, and forearm gaps
  // (all genuine hair/coat highlights stay <= 183 or tinted; background pockets are neutral >= 205).
  if (stripWhitePockets) {
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (protectFn && protectFn(x, y)) continue;
        const i = (y * w + x) * 4;
        if (d[i + 3] < 40) continue;
        const r = d[i];
        const g = d[i + 1];
        const b = d[i + 2];
        const minC = Math.min(r, g, b);
        const maxC = Math.max(r, g, b);
        if (minC >= 205 && maxC - minC <= 12) {
          d[i + 3] = 0;
        }
      }
    }
  }

  const isTrans = (x: number, y: number) =>
    x < 0 || y < 0 || x >= w || y >= h || d[(y * w + x) * 4 + 3] < 40;

  for (let pass = 0; pass < 12; pass++) {
    const toStrip: number[] = [];
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (protectFn && protectFn(x, y)) continue;
        const i = (y * w + x) * 4;
        if (d[i + 3] < 40) continue;

        let adj4 = false;
        let adj8 = false;
        let opaque4 = 0;
        let dark4 = 0;
        let veryDark4 = 0;
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            if (dx === 0 && dy === 0) continue;
            const tr = isTrans(x + dx, y + dy);
            if (tr) adj8 = true;
            if (Math.abs(dx) + Math.abs(dy) === 1) {
              if (tr) {
                adj4 = true;
              } else {
                opaque4++;
                const ni = ((y + dy) * w + (x + dx)) * 4;
                const nLum = (d[ni] + d[ni + 1] + d[ni + 2]) / 3;
                if (nLum < 115) dark4++;
                if (nLum < 50) veryDark4++;
              }
            }
          }
        }
        if (!adj4 && !adj8) continue;

        const r = d[i];
        const g = d[i + 1];
        const b = d[i + 2];
        const minC = Math.min(r, g, b);
        const maxC = Math.max(r, g, b);
        const lum = (r + g + b) / 3;

        const isBrightHalo =
          minC >= 115 &&
          maxC - minC <= 28 &&
          (adj4 ? lum >= 135 || opaque4 <= 2 || dark4 >= 1 : lum >= 155 && opaque4 <= 3);

        const isSoftDarkOutlineFringe =
          adj4 &&
          minC >= 92 &&
          maxC - minC <= 11 &&
          (veryDark4 >= 1 || (maxC - minC <= 6 && dark4 >= 1 && opaque4 <= 2));

        if (isBrightHalo || isSoftDarkOutlineFringe) {
          toStrip.push(i);
        }
      }
    }
    if (toStrip.length === 0) break;
    for (let k = 0; k < toStrip.length; k++) {
      d[toStrip[k] + 3] = 0;
    }
  }

  ctx.putImageData(imgData, 0, 0);
}

/**
 * Cleans the #BCBCBC studio background (outer border + all measured interior negative-space pockets)
 * and strips the baked olive/slate floor oval shadow cleanly WITHOUT clipping either boot!
 */
function cleanGrayStudioCanvas(img: HTMLImageElement): HTMLCanvasElement | null {
  if (typeof document === 'undefined' || !img.complete || img.naturalWidth <= 0) return null;
  const W = img.naturalWidth || ARMORED_RAW_W;
  const H = img.naturalHeight || ARMORED_RAW_H;

  const off = document.createElement('canvas');
  off.width = W;
  off.height = H;
  const octx = off.getContext('2d');
  if (!octx) return null;

  octx.imageSmoothingEnabled = false;
  octx.drawImage(img, 0, 0, W, H);

  let imgData: ImageData;
  try {
    imgData = octx.getImageData(0, 0, W, H);
  } catch {
    return null;
  }

  const d = imgData.data;
  const visited = new Uint8Array(W * H);
  const queue = new Int32Array(W * H);
  let head = 0;
  let tail = 0;

  const enqueue = (x: number, y: number) => {
    if (x < 0 || y < 0 || x >= W || y >= H) return;
    const p = y * W + x;
    if (visited[p]) return;
    const idx = p * 4;
    if (!isNeutralGrayBg(d[idx], d[idx + 1], d[idx + 2])) return;
    visited[p] = 1;
    queue[tail++] = p;
  };

  for (let x = 0; x < W; x++) {
    enqueue(x, 0);
    enqueue(x, H - 1);
  }
  for (let y = 0; y < H; y++) {
    enqueue(0, y);
    enqueue(W - 1, y);
  }

  // Explicitly seed ALL measured interior studio-gray pockets (keeps riot-shield glass window untouched!)
  // 1) Rear arm vs waist pockets
  for (let y = 276; y <= 344; y += 3) {
    for (let x = 538; x <= 560; x += 3) enqueue(x, y);
  }
  // 2) Upper torso/arm vs riot shield pocket
  for (let y = 184; y <= 274; y += 4) {
    for (let x = 824; x <= 840; x += 4) enqueue(x, y);
  }
  // 3) Mid-torso/thigh vs riot shield pocket
  for (let y = 345; y <= 412; y += 4) {
    for (let x = 750; x <= 804; x += 4) enqueue(x, y);
  }
  // 4) Between-legs gap down to floor shadow
  for (let y = 454; y <= 642; y += 5) {
    for (let x = 564; x <= 740; x += 6) enqueue(x, y);
  }

  while (head < tail) {
    const p = queue[head++];
    d[p * 4 + 3] = 0;
    const px = p % W;
    const py = (p - px) / W;
    if (px > 0) enqueue(px - 1, py);
    if (px < W - 1) enqueue(px + 1, py);
    if (py > 0) enqueue(px, py - 1);
    if (py < H - 1) enqueue(px, py + 1);
  }

  // Strip baked oval floor shadow cleanly (left boot ends at y=724 inside x=492..565, right boot ends at y=695 inside x=730..850)
  for (let y = 640; y < H; y++) {
    for (let x = 350; x < 1060; x++) {
      const idx = (y * W + x) * 4;
      if (d[idx + 3] === 0) continue;

      const inLeftBootBox = x >= 492 && x <= 566 && y <= 725;
      const inRightBootBox = x >= 730 && x <= 850 && y <= 695;
      if (!inLeftBootBox && !inRightBootBox) {
        d[idx + 3] = 0;
        continue;
      }

      // Inside boot boxes below ankle line (y >= 646), remove any olive/tan ground tile pixels touching boot edges
      const r = d[idx];
      const g = d[idx + 1];
      const b = d[idx + 2];
      const maxC = Math.max(r, g, b);
      const isFloorOlive = g >= r + 3 && maxC >= 48 && y >= 646;
      const isFloorMidGray = maxC >= 64 && Math.abs(r - g) <= 10 && y >= 650 && ((inLeftBootBox && (x < 500 || x > 558)) || (inRightBootBox && y >= 688));
      if (isFloorOlive || isFloorMidGray) {
        d[idx + 3] = 0;
      }
    }
  }

  // Clean 1px semi-neutral anti-aliased gray fringe touching transparent pixels
  for (let y = 1; y < H - 1; y++) {
    for (let x = 1; x < W - 1; x++) {
      const p = y * W + x;
      const idx = p * 4;
      if (d[idx + 3] === 0) continue;
      const touchesBg =
        d[(p - 1) * 4 + 3] === 0 ||
        d[(p + 1) * 4 + 3] === 0 ||
        d[(p - W) * 4 + 3] === 0 ||
        d[(p + W) * 4 + 3] === 0;
      if (touchesBg) {
        const r = d[idx];
        const g = d[idx + 1];
        const b = d[idx + 2];
        const maxC = Math.max(r, g, b);
        const minC = Math.min(r, g, b);
        if (maxC - minC <= 20 && r >= 148 && r <= 220) {
          d[idx + 3] = 0;
        }
      }
    }
  }

  octx.putImageData(imgData, 0, 0);
  return off;
}

/** Exact pixel predicate for the Riot Shield plate */
function isRiotShieldPixel(rx: number, ry: number): boolean {
  if (ry < 150 || ry > 602 || rx < 775 || rx > 1035) return false;
  if (ry < 210) return rx >= 850;
  if (ry < 306) return rx >= 826;
  if (ry <= 355) return rx >= 842;
  if (ry <= 415) return rx >= 780;
  if (ry <= 445) return rx >= 782 + (ry - 415) * 0.56;
  if (ry <= 525) return rx >= 799 + (ry - 445) * 0.30;
  return rx >= 825;
}

/**
 * Removes ONLY the ballistic helmet shell and raised visor from IMG2 (half-zombie),
 * preserving 100% of his human ear/jawline/collar and painting native pixel-art snapped
 * hair + exposed decaying skull cranium so it matches the exact sprite aesthetic.
 */
function stripHelmetFromRawHalfZombie(raw: HTMLCanvasElement): HTMLCanvasElement {
  const W = raw.width;
  const H = raw.height;
  const out = document.createElement('canvas');
  out.width = W;
  out.height = H;
  const ctx = out.getContext('2d');
  if (!ctx) return out;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(raw, 0, 0);

  const imgData = ctx.getImageData(0, 0, W, H);
  const d = imgData.data;

  for (let y = 26; y <= 156; y++) {
    for (let x = 626; x <= 808; x++) {
      // Top helmet dome + raised visor ends cleanly right above hairline (y ~ 96)
      const inTopDome = y < 96;
      // Right-side visor rim overhang next to zombie temple
      const inVisorOverhang = x >= 768 && y < 110;
      // Left ear-guard & back helmet brim (diagonal taper down to back of neck at x=664, y=138, leaving collar at y>=140 intact!)
      const inLeftHelmetShell = x < 684 && y < 138 && (x < 674 || y < 126);
      if (inTopDome || inVisorOverhang || inLeftHelmetShell) {
        d[(y * W + x) * 4 + 3] = 0;
      }
    }
  }
  ctx.putImageData(imgData, 0, 0);

  // Paint native 3px pixel-art snapped hair (left) and exposed zombie cranium (right)
  const P = 3;
  const pxRect = (gx: number, gy: number, gw: number, gh: number, color: string) => {
    ctx.fillStyle = color;
    ctx.fillRect(gx, gy, gw * P, gh * P);
  };

  // Black outline top crown (matching #0d1012 sprite pixel outlines)
  pxRect(692, 65, 22, 1, '#0d1012');
  pxRect(686, 68, 3, 1, '#0d1012');
  pxRect(683, 71, 2, 3, '#0d1012');
  pxRect(680, 80, 2, 4, '#0d1012');
  pxRect(758, 68, 3, 1, '#0d1012');
  pxRect(764, 71, 2, 3, '#0d1012');
  pxRect(767, 80, 2, 3, '#0d1012');
  pxRect(770, 89, 1, 3, '#0d1012');

  // Left half: tousled tactical brown SWAT hair with crisp pixel shading
  pxRect(689, 68, 16, 10, '#2e1d13');
  pxRect(683, 74, 18, 8, '#3f281a');
  pxRect(689, 71, 13, 5, '#593926');
  pxRect(695, 74, 8, 2, '#704932');
  // Hair side-swept locks down toward forehead/ear
  pxRect(680, 86, 4, 4, '#2e1d13');
  pxRect(677, 94, 3, 6, '#2e1d13');
  pxRect(686, 92, 16, 3, '#3f281a');
  pxRect(698, 95, 9, 2, '#593926');
  // Dark shadow along hair rim meeting brow
  pxRect(695, 98, 13, 1, '#18100c');

  // Right half: mottled undead olive-green cranium matching exact IMG2 skull palette
  pxRect(737, 68, 9, 10, '#495a50');
  pxRect(743, 71, 7, 8, '#5f7367');
  pxRect(746, 74, 5, 5, '#788e81');
  pxRect(737, 89, 11, 3, '#495a50');
  pxRect(743, 86, 8, 4, '#5f7367');
  // Exposed pale bone ridge + mutation scar split down center forehead
  pxRect(752, 77, 3, 2, '#8fa396');
  pxRect(734, 71, 1, 9, '#5e1a1a');
  pxRect(737, 80, 1, 4, '#7c2424');

  return out;
}

/** Strips ballistic SWAT helmet from intact human sprite, restores crisp pixel-art eyes/brows/face, and paints tactical brown SWAT hair */
function stripHelmetFromRawHuman(
  raw: HTMLCanvasElement,
  halfRaw?: HTMLCanvasElement | null
): HTMLCanvasElement {
  const W = raw.width;
  const H = raw.height;
  const out = document.createElement('canvas');
  out.width = W;
  out.height = H;
  const ctx = out.getContext('2d');
  if (!ctx) return out;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(raw, 0, 0);

  const imgData = ctx.getImageData(0, 0, W, H);
  const d = imgData.data;

  for (let y = 26; y <= 156; y++) {
    for (let x = 626; x <= 808; x++) {
      const inTopDome = y < 96;
      const inVisorOverhang = x >= 768 && y < 110;
      const inLeftHelmetShell = x < 684 && y < 138 && (x < 674 || y < 126);
      if (inTopDome || inVisorOverhang || inLeftHelmetShell) {
        d[(y * W + x) * 4 + 3] = 0;
      }
    }
  }

  // If the half-zombie sprite is loaded, transplant its authentic artist-painted human left face
  // (forehead, brow, eye, cheekbone, nose bridge) and mirror it cleanly across midline x=736.5
  // to completely replace the dark ballistic goggles slab on the human sprite!
  const halfCtx = halfRaw?.getContext('2d');
  const hData = halfCtx ? halfCtx.getImageData(0, 0, W, H).data : null;
  if (hData) {
    for (let y = 96; y <= 165; y++) {
      for (let x = 688; x <= 767; x++) {
        const srcX = x <= 736 ? x : Math.round(736 - (x - 737));
        if (srcX < 688 || srcX > 736) continue;
        // Keep original human nose bottom / lower lip / chin edge intact below y=144 except clearing dark right-side visor/strap shadow
        if (y >= 144) {
          const curIdx = (y * W + x) * 4;
          const r = d[curIdx], g = d[curIdx + 1], b = d[curIdx + 2];
          const maxC = Math.max(r, g, b);
          const isDarkVisorStrap = x >= 740 && maxC < 96;
          if (!isDarkVisorStrap) continue;
        }
        const sIdx = (y * W + srcX) * 4;
        if (hData[sIdx + 3] === 0) continue;
        // Trim right face contour cleanly near jawline so head stays natural width
        const rightLimit = y < 114 ? 765 : y < 140 ? 764 : 761 - Math.floor((y - 140) * 0.45);
        if (x > rightLimit) continue;
        const dIdx = (y * W + x) * 4;
        d[dIdx] = hData[sIdx];
        d[dIdx + 1] = hData[sIdx + 1];
        d[dIdx + 2] = hData[sIdx + 2];
        d[dIdx + 3] = 255;
      }
    }
    // Crisp dark jawline border along right cheek edge
    for (let y = 104; y <= 162; y++) {
      const rightEdge = y < 114 ? 765 : y < 140 ? 764 : 761 - Math.floor((y - 140) * 0.45);
      for (let ox = 0; ox < 3; ox++) {
        const idx = (y * W + rightEdge + ox) * 4;
        if (ox < 2) {
          d[idx] = 13;
          d[idx + 1] = 16;
          d[idx + 2] = 18;
          d[idx + 3] = 255;
        }
      }
    }
  }
  ctx.putImageData(imgData, 0, 0);

  const P = 3;
  const pxRect = (gx: number, gy: number, gw: number, gh: number, color: string) => {
    ctx.fillStyle = color;
    ctx.fillRect(gx, gy, gw * P, gh * P);
  };

  // Fallback crisp pixel-art skin, eyes, brows & nose bridge if halfRaw hasn't finished loading yet
  if (!hData) {
    pxRect(692, 97, 24, 13, '#cf946d');
    pxRect(702, 100, 19, 10, '#e3ae88');
    pxRect(706, 113, 17, 7, '#f0bf9a');
    pxRect(705, 102, 6, 1, '#2a1811');
    pxRect(746, 102, 6, 1, '#2a1811');
    pxRect(707, 107, 5, 2, '#111318');
    pxRect(710, 108, 2, 1, '#e2e8f0');
    pxRect(749, 107, 5, 2, '#111318');
    pxRect(752, 108, 2, 1, '#e2e8f0');
    pxRect(732, 108, 3, 9, '#b87b56');
    pxRect(733, 116, 2, 5, '#f0bf9a');
  } else {
    // Crisp dark pupil/sclera touch-up on both eyes so expression reads cleanly at gameplay scale
    pxRect(710, 108, 3, 1, '#0f172a');
    pxRect(716, 108, 2, 1, '#f1f5f9');
    pxRect(752, 108, 3, 1, '#0f172a');
    pxRect(747, 108, 2, 1, '#f1f5f9');
  }

  // Full dark outline & tousled tactical brown SWAT hair across entire crown
  pxRect(692, 65, 23, 1, '#0d1012');
  pxRect(686, 68, 3, 1, '#0d1012');
  pxRect(683, 71, 2, 3, '#0d1012');
  pxRect(680, 80, 2, 4, '#0d1012');
  pxRect(758, 68, 3, 1, '#0d1012');
  pxRect(764, 71, 2, 3, '#0d1012');
  pxRect(767, 80, 2, 3, '#0d1012');
  pxRect(770, 89, 1, 3, '#0d1012');

  pxRect(689, 68, 24, 10, '#2e1d13');
  pxRect(683, 74, 27, 8, '#3f281a');
  pxRect(689, 71, 21, 5, '#593926');
  pxRect(698, 74, 14, 2, '#704932');
  pxRect(680, 86, 4, 4, '#2e1d13');
  pxRect(677, 94, 3, 6, '#2e1d13');
  pxRect(686, 92, 26, 3, '#3f281a');
  pxRect(698, 95, 16, 2, '#593926');
  pxRect(695, 98, 19, 1, '#18100c');

  return out;
}

/**
 * Converts the remaining human half (left half of face + exposed bare right forearm/hand)
 * in the helmetless half-zombie raw canvas into Full Zombie using IMG2's exact zombie palette,
 * preserving every single pixel outline & shading contour.
 */
function buildFullZombieRawFromHalf(halfRaw: HTMLCanvasElement): HTMLCanvasElement {
  const W = halfRaw.width;
  const H = halfRaw.height;
  const out = document.createElement('canvas');
  out.width = W;
  out.height = H;
  const ctx = out.getContext('2d');
  if (!ctx) return out;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(halfRaw, 0, 0);

  const imgData = ctx.getImageData(0, 0, W, H);
  const d = imgData.data;

  // Map ONLY warm human flesh inside face (x=670..742, y=88..172) and bare right arm/hand (x=462..590, y=288..426)
  for (let y = 88; y <= 426; y++) {
    const inFaceBox = y <= 174;
    const inArmBox = y >= 288;
    if (!inFaceBox && !inArmBox) continue;

    for (let x = 462; x <= 742; x++) {
      if (inFaceBox && (x < 670 || x > 742)) continue;
      if (inArmBox && (x < 462 || x > 590)) continue;

      const idx = (y * W + x) * 4;
      if (d[idx + 3] < 40) continue;
      const r = d[idx];
      const g = d[idx + 1];
      const b = d[idx + 2];

      // Convert brown SWAT hair on left crown into decayed greenish-ash hair as well
      if (y >= 65 && y <= 100 && x >= 674 && x <= 738 && r > g + 6 && r < 125 && r >= 42) {
        d[idx] = Math.round(r * 0.72);
        d[idx + 1] = Math.round(g * 0.98 + 14);
        d[idx + 2] = Math.round(b * 0.88 + 10);
        continue;
      }

      // Warm human skin tone predicate -> exact IMG2 zombie olive-gray flesh tone
      const isWarmSkin = r > g + 10 && g >= b + 2 && r >= 85;
      if (isWarmSkin) {
        const lum = 0.3 * r + 0.59 * g + 0.11 * b;
        // Sampled IMG2 ratios: R ~ 0.86*lum, G ~ 1.03*lum, B ~ 0.91*lum (muted rotting sage-green)
        d[idx] = Math.max(18, Math.min(185, Math.round(lum * 0.80)));
        d[idx + 1] = Math.max(26, Math.min(205, Math.round(lum * 1.02 + 8)));
        d[idx + 2] = Math.max(20, Math.min(185, Math.round(lum * 0.86 + 2)));
      }
    }
  }
  ctx.putImageData(imgData, 0, 0);

  // Subtle matching glowing undead left eye & small pixel split at lip corner (same tiny 3px scale as IMG2 right eye!)
  const P = 3;
  ctx.fillStyle = '#0d1012';
  ctx.fillRect(699, 117, 4 * P, 2 * P);
  ctx.fillStyle = '#ecfccb';
  ctx.fillRect(703, 119, 2 * P, 1 * P);
  ctx.fillStyle = '#5e1a1a';
  ctx.fillRect(716, 152, 2 * P, 1 * P);
  ctx.fillRect(722, 155, 2 * P, 1 * P);

  return out;
}

function makeMaskCanvas(
  src: HTMLCanvasElement,
  pred: (x: number, y: number) => boolean
): HTMLCanvasElement {
  const W = src.width;
  const H = src.height;
  const sctx = src.getContext('2d');
  const outC = document.createElement('canvas');
  outC.width = W;
  outC.height = H;
  const octx = outC.getContext('2d');
  if (!sctx || !octx) return outC;

  octx.imageSmoothingEnabled = false;
  const sData = sctx.getImageData(0, 0, W, H).data;
  const oImg = octx.createImageData(W, H);
  const oData = oImg.data;

  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const i = (y * W + x) * 4;
      if (sData[i + 3] === 0 || !pred(x, y)) continue;
      oData[i] = sData[i];
      oData[i + 1] = sData[i + 1];
      oData[i + 2] = sData[i + 2];
      oData[i + 3] = sData[i + 3];
    }
  }
  octx.putImageData(oImg, 0, 0);
  return outC;
}

/**
 * Splits a clean 1376x768 sprite cleanly into 5 articulated parts (plus no-shield front arm)
 * with overlapping dark hip/shoulder joint caps so walking & self-punching never create ugly gaps.
 */
function buildArticulatedForm(
  raw: HTMLCanvasElement,
  isZombieFrontHand = false
): ArticulatedArmoredForm {
  // 1) Rear arm (his right arm on left side of raw canvas)
  const isRearArm = (x: number, y: number) =>
    (y >= 164 && y <= 278 && x <= 574) ||
    (y > 278 && y <= 344 && x <= 552) ||
    (y > 344 && y <= 432 && x <= 592);

  // Exact left border polyline where Riot Shield overlaps/meets thigh & shin
  const shieldLeftX = (y: number): number => {
    if (y < 205) return 848;
    if (y <= 355) return 764;
    if (y <= 415) return 780;
    if (y <= 445) return 782 + (y - 415) * 0.56;
    if (y <= 525) return 799 + (y - 445) * 0.30;
    return 825;
  };

  // 2) Front shoulder + arm + full intact Riot Shield (zero left-edge shield slivers left on coreBody/frontLeg!)
  const isFrontArmWithShield = (x: number, y: number) =>
    y >= 150 && y <= 605 && x >= shieldLeftX(y);

  // 3) Front arm ONLY when shield is broken/dropped — preserve his REAL shoulder, elbow, forearm, cuff & fist cleanly
  const isFrontArmNoShield = (x: number, y: number) => {
    if (y < 205 || y > 408 || x < 764 || x > 912) return false;
    if (y <= 305) return x <= 828;
    let maxX: number;
    if (y <= 330) maxX = 828 + (y - 305) * 1.04;
    else if (y <= 356) maxX = 854 + (y - 330) * 1.15;
    else if (y <= 372) maxX = 884 + (y - 356) * 1.10;
    else if (y <= 398) maxX = 910;
    else maxX = 910 - (y - 398) * 2.0;

    let minX = 764;
    if (y >= 332 && y <= 368) minX = 764 + (y - 332) * (100 / 36);
    else if (y > 368) minX = 864 + Math.min(8, (y - 368) * 0.25);
    return x >= minX && x <= maxX;
  };

  // 4) Anatomical 2-segment legs (Thigh + Knee Pivot + Kneepad/Shin/Boot) & intact pelvic groin armor
  const isCoreCandidate = (x: number, y: number) => !isRearArm(x, y) && !isFrontArmWithShield(x, y);
  const isPelvicGroin = (x: number, y: number) => x >= 624 && x <= 716 && y >= 434 && y <= 496;
  // Waist/belt and back hip overlap strictly at actual vest width (560..758) below y=408 to ensure zero gap above thighs
  const isUpperCore = (x: number, y: number) =>
    isCoreCandidate(x, y) &&
    (y < 408 || (y < 450 && x >= 560 && x <= 758) || isPelvicGroin(x, y));

  const isBackThigh = (x: number, y: number) => {
    if (!isCoreCandidate(x, y) || y < 412 || y > 556) return false;
    if (y < 448) {
      const t = (y - 412) / 36;
      return x >= 540 - t * 24 && x <= 636;
    }
    if (y <= 532) return x >= 478 && x <= 632;
    const t = (y - 532) / 24;
    return x >= 526 + t * 14 && x <= 604 - t * 20;
  };
  const isBackShin = (x: number, y: number) =>
    isCoreCandidate(x, y) && x >= 478 && x <= 665 && y >= 528;

  // Smooth straight outer contour for front thigh (tucked under belt at y=424, clean taper behind knee pad below y=522)
  const frontThighOuterMaxX = (y: number): number => {
    if (y <= 522) return 758 + ((y - 424) / 98) * 50;
    return 808 - ((y - 522) / 28) * 22;
  };
  const isFrontThigh = (x: number, y: number) => {
    if (!isCoreCandidate(x, y) || y < 424 || y > 550) return false;
    const minX = y > 522 ? 732 + ((y - 522) / 28) * 14 : 676;
    return x >= minX && x <= frontThighOuterMaxX(y);
  };
  const isFrontShin = (x: number, y: number) =>
    isCoreCandidate(x, y) && x >= 674 && x <= 868 && y >= 514;

  const coreBody = makeMaskCanvas(raw, isUpperCore);
  const backThigh = makeMaskCanvas(raw, isBackThigh);
  const backShin = makeMaskCanvas(raw, isBackShin);
  const frontThigh = makeMaskCanvas(raw, isFrontThigh);
  const frontShin = makeMaskCanvas(raw, isFrontShin);
  const rearArm = makeMaskCanvas(raw, isRearArm);
  const frontShieldArm = makeMaskCanvas(raw, isFrontArmWithShield);
  const frontNoShieldArm = makeMaskCanvas(raw, isFrontArmNoShield);

  // Polish backThigh: completely erase tactical cargo pocket, straps and fill hip joint cap for seamless connection (y=416..535, x=525..600)
  const btCtx = backThigh.getContext('2d');
  if (btCtx) {
    btCtx.save();
    btCtx.globalCompositeOperation = 'source-over';
    btCtx.fillStyle = '#3b4036';
    btCtx.fillRect(525, 465, 74, 72);
    btCtx.fillStyle = '#323830';
    btCtx.fillRect(530, 472, 32, 60);
    btCtx.fillStyle = '#444a3e';
    btCtx.fillRect(562, 472, 32, 60);
    // Seamless top hip connection fill
    btCtx.fillStyle = '#2d3228';
    btCtx.beginPath();
    btCtx.ellipse(594, 460, 28, 22, 0, 0, Math.PI * 2);
    btCtx.fill();
    btCtx.restore();
  }

  // Polish frontNoShieldArm: remove the thin dark shield handle strap crossing his fist & seal crisp 3px #0d1012 pixel outline
  const fctx = frontNoShieldArm.getContext('2d');
  if (fctx) {
    try {
      const fW = frontNoShieldArm.width;
      const fH = frontNoShieldArm.height;
      const fImg = fctx.getImageData(0, 0, fW, fH);
      const fd = fImg.data;
      // 1) Replace thin vertical handle strap inside palm/knuckles (x=874..882, y=366..396) with matching glove/flesh tone
      for (let y = 366; y <= 396; y++) {
        for (let x = 874; x <= 882; x++) {
          const i = (y * fW + x) * 4;
          if (fd[i + 3] === 0) continue;
          const lum = (fd[i] + fd[i + 1] + fd[i + 2]) / 3;
          if (lum < 38) {
            if (isZombieFrontHand) {
              fd[i] = 92;
              fd[i + 1] = 112;
              fd[i + 2] = 99;
            } else {
              fd[i] = 32;
              fd[i + 1] = 34;
              fd[i + 2] = 40;
            }
          }
        }
      }
      // 2) Add crisp 2-3px #0d1012 outline along newly carved forearm & fist edges (x>=785, y>=304)
      const isOpaque = (px: number, py: number) =>
        px >= 0 && py >= 0 && px < fW && py < fH && fd[(py * fW + px) * 4 + 3] >= 120;
      const outlineSpots: number[] = [];
      for (let y = 304; y <= 408; y++) {
        for (let x = 785; x <= 913; x++) {
          const idx = (y * fW + x) * 4;
          if (fd[idx + 3] < 120) continue;
          let touchesTrans = false;
          for (let dy = -2; dy <= 2 && !touchesTrans; dy++) {
            for (let dx = -2; dx <= 2; dx++) {
              if (!isOpaque(x + dx, y + dy)) {
                touchesTrans = true;
                break;
              }
            }
          }
          if (touchesTrans) outlineSpots.push(idx);
        }
      }
      for (let k = 0; k < outlineSpots.length; k++) {
        const idx = outlineSpots[k];
        fd[idx] = 13;
        fd[idx + 1] = 16;
        fd[idx + 2] = 18;
        fd[idx + 3] = 255;
      }
      fctx.putImageData(fImg, 0, 0);
    } catch {
      // Ignore pixel errors
    }
  }

  // Smoothly sculpt ONLY the natural outer contour of the front thigh (y=424..522) with crisp 3px #0d1012 outline
  const ftCtx = frontThigh.getContext('2d');
  if (ftCtx) {
    ftCtx.save();
    ftCtx.globalCompositeOperation = 'destination-over';
    for (let y = 424; y <= 522; y += 2) {
      const outerRightX = Math.round(frontThighOuterMaxX(y));
      const startX = Math.max(748, outerRightX - 24);
      ftCtx.fillStyle = '#3b4036';
      ftCtx.fillRect(startX, y, outerRightX - startX - 3, 3);
      ftCtx.fillStyle = '#0d1012';
      ftCtx.fillRect(outerRightX - 3, y, 3, 3);
    }
    ftCtx.restore();

    // Erase tactical pouch / holster / red strap above knee (y=474..530, x=735..790) and replace with clean smooth olive trouser fill
    ftCtx.save();
    ftCtx.globalCompositeOperation = 'source-over';
    ftCtx.fillStyle = '#3b4036';
    ftCtx.fillRect(736, 474, 54, 58);
    ftCtx.fillStyle = '#323830';
    ftCtx.fillRect(740, 480, 24, 46);
    ftCtx.fillStyle = '#444a3e';
    ftCtx.fillRect(764, 480, 22, 46);
    ftCtx.restore();
  }

  // Tight, hidden joint caps inside hip pelvis & inside kneepads (zero protruding edges or knee V-gaps!)
  const patchJointCap = (
    c: HTMLCanvasElement,
    cx: number,
    cy: number,
    rx: number,
    ry: number,
    color: string
  ) => {
    const lctx = c.getContext('2d');
    if (!lctx) return;
    lctx.save();
    lctx.globalCompositeOperation = 'destination-over';
    lctx.fillStyle = color;
    lctx.beginPath();
    lctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    lctx.fill();
    lctx.restore();
  };
  patchJointCap(backThigh, PIVOT_BACK_HIP_X, PIVOT_BACK_HIP_Y + 4, 22, 16, '#2d3228');
  patchJointCap(backThigh, 568, 536, 28, 17, '#242822');
  patchJointCap(frontThigh, PIVOT_FRONT_HIP_X, PIVOT_FRONT_HIP_Y + 4, 22, 16, '#2d3228');
  patchJointCap(frontThigh, 764, 528, 30, 18, '#242822');

  const patchCoreHinges = (coreCanvas: HTMLCanvasElement) => {
    const cctx = coreCanvas.getContext('2d');
    if (!cctx) return;
    cctx.save();
    cctx.globalCompositeOperation = 'destination-over';
    cctx.fillStyle = '#1d2228';
    cctx.beginPath();
    cctx.ellipse(PIVOT_REAR_SH_X + 12, PIVOT_REAR_SH_Y + 6, 32, 36, 0, 0, Math.PI * 2);
    cctx.fill();
    cctx.fillRect(554, 224, 34, 86);
    cctx.beginPath();
    cctx.ellipse(PIVOT_FRONT_SH_X - 8, PIVOT_FRONT_SH_Y + 6, 32, 36, 0, 0, Math.PI * 2);
    cctx.fill();
    // Seal full front chest/armpit vertical seam (y=210..354) behind frontShieldArm / frontNoShieldArm
    for (let y = 210; y <= 354; y += 2) {
      cctx.fillStyle = y < 292 ? '#1d2228' : '#2a3029';
      cctx.fillRect(748, y, 40, 3);
    }
    // Lower waist vest/belt right edge down to y=432 strictly inside x<=758 (zero thigh tab overhang)
    for (let y = 355; y <= 432; y += 2) {
      cctx.fillStyle = y < 400 ? '#2a3029' : '#201e1b';
      cctx.fillRect(744, y, 12, 3);
      cctx.fillStyle = '#0d1012';
      cctx.fillRect(756, y, 3, 3);
    }
    cctx.restore();
  };
  patchCoreHinges(coreBody);

  return {
    coreBody,
    backThigh,
    backShin,
    frontThigh,
    frontShin,
    rearArm,
    frontShieldArm,
    frontNoShieldArm
  };
}

/**
 * Cleans the #FFFFFF studio background and baked brown dirt oval floor shadow
 * from the 1024x1024 Night 13–14 Armored SWAT Zombie sprite cleanly while preserving
 * both boots down to their crisp dark soles and protecting glowing eyes/visor glint.
 */
function cleanWhiteStudioSwatCanvas(img: HTMLImageElement): HTMLCanvasElement | null {
  if (typeof document === 'undefined' || !img.complete || img.naturalWidth <= 0) return null;
  const W = SWAT_RAW_W;
  const H = SWAT_RAW_H;

  const off = document.createElement('canvas');
  off.width = W;
  off.height = H;
  const octx = off.getContext('2d');
  if (!octx) return null;

  octx.imageSmoothingEnabled = false;
  octx.drawImage(img, 0, 0, W, H);

  let imgData: ImageData;
  try {
    imgData = octx.getImageData(0, 0, W, H);
  } catch {
    return null;
  }

  const d = imgData.data;
  const isWhiteBg = (r: number, g: number, b: number) =>
    Math.min(r, g, b) >= 216 && Math.max(r, g, b) - Math.min(r, g, b) <= 24;

  const visited = new Uint8Array(W * H);
  const queue = new Int32Array(W * H);
  let head = 0;
  let tail = 0;

  const enqueue = (x: number, y: number) => {
    if (x < 0 || y < 0 || x >= W || y >= H) return;
    const p = y * W + x;
    if (visited[p]) return;
    const idx = p * 4;
    if (!isWhiteBg(d[idx], d[idx + 1], d[idx + 2])) return;
    visited[p] = 1;
    queue[tail++] = p;
  };

  for (let x = 0; x < W; x++) {
    enqueue(x, 0);
    enqueue(x, H - 1);
  }
  for (let y = 0; y < H; y++) {
    enqueue(0, y);
    enqueue(W - 1, y);
  }
  // Seed interior enclosed pockets (back strap triangle, waist gaps, between-legs gap)
  for (let y = 318; y <= 332; y += 2) {
    for (let x = 356; x <= 366; x += 2) enqueue(x, y);
  }
  for (let y = 490; y <= 635; y += 3) {
    for (let x = 355; x <= 385; x += 2) enqueue(x, y);
    for (let x = 610; x <= 675; x += 2) enqueue(x, y);
  }
  for (let y = 635; y <= 885; y += 3) {
    for (let x = 440; x <= 575; x += 3) enqueue(x, y);
  }

  while (head < tail) {
    const p = queue[head++];
    d[p * 4 + 3] = 0;
    const x = p % W;
    const y = (p / W) | 0;
    enqueue(x + 1, y);
    enqueue(x - 1, y);
    enqueue(x, y + 1);
    enqueue(x, y - 1);
  }

  // Strip baked brown floor shadow oval around/below both boots cleanly
  for (let y = 875; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const idx = (y * W + x) * 4;
      if (d[idx + 3] === 0) continue;

      const inRearBoot =
        y <= 922 &&
        x >= (y < 890 ? 294 : y < 906 ? 308 : y < 916 ? 316 : 322) &&
        x <= (y < 912 ? 378 : 385);
      const inFrontBoot =
        y <= 924 &&
        x >= 573 &&
        x <= (y < 906 ? 672 : 686);

      if (!inRearBoot && !inFrontBoot) {
        d[idx + 3] = 0;
      } else {
        const r = d[idx];
        const g = d[idx + 1];
        const b = d[idx + 2];
        const isWarmDirt = r >= 68 && r - b >= 14;
        const isFlatFloor =
          y >= 922 && Math.abs(r - 41) <= 10 && Math.abs(g - 39) <= 10 && Math.abs(b - 35) <= 10;
        if ((y >= 886 && isWarmDirt && (x < 322 || (x > 376 && x < 574) || x > 678)) || isFlatFloor) {
          d[idx + 3] = 0;
        }
      }
    }
  }

  octx.putImageData(imgData, 0, 0);
  // Protect glowing pale-green eyes and visor highlight from halo erosion
  stripSpriteOuterWhiteHalo(
    octx,
    W,
    H,
    (x, y) => x >= 548 && x <= 645 && y >= 150 && y <= 265,
    false
  );
  return off;
}

/**
 * Segments the 1024x1024 Armored SWAT Zombie sprite into anatomical parts:
 * - coreBody: helmet + face + collar + torso vest/pouches + belt/groin + backpack + vest straps
 * - rearArm: far left arm (viewer right, tucked behind chest edge)
 * - frontNoShieldArm: near right arm (viewer left, overlaps torso/pelvis cleanly)
 * - backThigh / backShin: rear leg articulated at SWAT_PIVOT_BACK_HIP / SWAT_PIVOT_BACK_KNEE
 * - frontThigh / frontShin: front leg articulated at SWAT_PIVOT_FRONT_HIP / SWAT_PIVOT_FRONT_KNEE
 */
function buildSwatZombieArticulatedForm(raw: HTMLCanvasElement): ArticulatedArmoredForm {
  const W = SWAT_RAW_W;
  const H = SWAT_RAW_H;

  const mkLayer = () => {
    const c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    return c;
  };

  const coreBody = mkLayer();
  const nearArm = mkLayer();
  const farArm = mkLayer();
  const backThigh = mkLayer();
  const backShin = mkLayer();
  const frontThigh = mkLayer();
  const frontShin = mkLayer();
  const frontShieldArm = mkLayer();

  const rawCtx = raw.getContext('2d');
  const rawImg = rawCtx?.getImageData(0, 0, W, H);
  if (!rawImg) {
    return {
      coreBody,
      backThigh,
      backShin,
      frontThigh,
      frontShin,
      rearArm: farArm,
      frontShieldArm,
      frontNoShieldArm: nearArm
    };
  }
  const sd = rawImg.data;

  const coreCtx = coreBody.getContext('2d')!;
  const nearCtx = nearArm.getContext('2d')!;
  const farCtx = farArm.getContext('2d')!;
  const btCtx = backThigh.getContext('2d')!;
  const bsCtx = backShin.getContext('2d')!;
  const ftCtx = frontThigh.getContext('2d')!;
  const fsCtx = frontShin.getContext('2d')!;

  const coreData = coreCtx.createImageData(W, H);
  const nearData = nearCtx.createImageData(W, H);
  const farData = farCtx.createImageData(W, H);
  const btData = btCtx.createImageData(W, H);
  const bsData = bsCtx.createImageData(W, H);
  const ftData = ftCtx.createImageData(W, H);
  const fsData = fsCtx.createImageData(W, H);

  const copyPx = (dst: ImageData, idx: number) => {
    dst.data[idx] = sd[idx];
    dst.data[idx + 1] = sd[idx + 1];
    dst.data[idx + 2] = sd[idx + 2];
    dst.data[idx + 3] = sd[idx + 3];
  };

  const isNearArm = (x: number, y: number) => {
    if (y < 258 || y > 616) return false;
    if (y < 375) return x >= 332 && x <= 460; // shoulder pad
    if (y < 478) return x >= 332 && x <= 452; // upper arm & elbow
    if (y < 515) return x >= 364 && x <= 456; // upper forearm
    if (y < 550) return x >= 398 && x <= 466; // green wrist (keeps belly pouches x>=467 intact!)
    return x >= 412 && x <= 484;               // green clawed hand/fingers only
  };

  const isFarArm = (x: number, y: number) => {
    if (y < 292 || y > 650) return false;
    if (y < 445) return x >= 612 && x <= 725;
    if (y < 508) return x >= 624 && x <= 725;
    return x >= 646 && x <= 725;
  };

  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const idx = (y * W + x) * 4;
      if (sd[idx + 3] < 40) continue;

      if (isNearArm(x, y)) {
        copyPx(nearData, idx);
        continue;
      }
      if (isFarArm(x, y)) {
        copyPx(farData, idx);
        continue;
      }

      // Keep full core torso & pelvis apron down to y=622 + tapered groin to y=652 (zero waist gap!)
      const inCorePelvis =
        y < 618 ||
        (y <= 652 &&
          x >= 440 + ((y - 618) / 34) * 74 &&
          x <= 592 - ((y - 618) / 34) * 72);
      if (inCorePelvis) {
        copyPx(coreData, idx);
      }

      // Thighs start high at y=560 so hip sockets stay 100% locked inside belt/pelvis
      if (y >= 560) {
        const splitX = y < 655 ? 516 : 522;
        if (x <= splitX) {
          if (y <= 772) copyPx(btData, idx);
          if (y >= 738) copyPx(bsData, idx);
        } else {
          if (y <= 752) copyPx(ftData, idx);
          if (y >= 718) copyPx(fsData, idx);
        }
      }
    }
  }

  // Fill occluded belly/vest/hip pixels in coreBody behind nearArm using natural neighboring vest/belt texture
  const cd = coreData.data;
  for (let y = 298; y <= 622; y++) {
    for (let x = 388; x <= 496; x++) {
      const i = (y * W + x) * 4;
      if (cd[i + 3] >= 40) continue;
      if (y <= 558 && x >= 390 && x <= 468) {
        const sx = Math.min(540, x + 64);
        const si = (y * W + sx) * 4;
        if (cd[si + 3] >= 40) {
          cd[i] = Math.round(cd[si] * 0.86);
          cd[i + 1] = Math.round(cd[si + 1] * 0.86);
          cd[i + 2] = Math.round(cd[si + 2] * 0.86);
          cd[i + 3] = 255;
        } else {
          cd[i] = 25;
          cd[i + 1] = 30;
          cd[i + 2] = 37;
          cd[i + 3] = 255;
        }
      } else if (y > 558 && y <= 620 && x >= 398 && x <= 496) {
        const band = y < 582 ? 22 : 30;
        cd[i] = band;
        cd[i + 1] = band + 5;
        cd[i + 2] = band + 12;
        cd[i + 3] = 255;
      }
    }
  }

  // Seal tall trouser hip caps on both thighs so leg swing never exposes any waist/belly opening
  const btd = btData.data;
  for (let y = 558; y <= 626; y++) {
    for (let x = 396; x <= 512; x++) {
      const i = (y * W + x) * 4;
      if (btd[i + 3] < 40) {
        btd[i] = 27;
        btd[i + 1] = 32;
        btd[i + 2] = 42;
        btd[i + 3] = 255;
      }
    }
  }
  const ftd = ftData.data;
  for (let y = 558; y <= 616; y++) {
    for (let x = 523; x <= 624; x++) {
      const i = (y * W + x) * 4;
      if (ftd[i + 3] < 40) {
        ftd[i] = 27;
        ftd[i + 1] = 32;
        ftd[i + 2] = 42;
        ftd[i + 3] = 255;
      }
    }
  }

  coreCtx.putImageData(coreData, 0, 0);
  nearCtx.putImageData(nearData, 0, 0);
  farCtx.putImageData(farData, 0, 0);
  btCtx.putImageData(btData, 0, 0);
  bsCtx.putImageData(bsData, 0, 0);
  ftCtx.putImageData(ftData, 0, 0);
  fsCtx.putImageData(fsData, 0, 0);

  const patchDestOverEllipse = (
    cctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    rx: number,
    ry: number,
    color: string
  ) => {
    cctx.save();
    cctx.globalCompositeOperation = 'destination-over';
    cctx.fillStyle = color;
    cctx.beginPath();
    cctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    cctx.fill();
    cctx.restore();
  };

  patchDestOverEllipse(btCtx, SWAT_PIVOT_BACK_KNEE_X, SWAT_PIVOT_BACK_KNEE_Y, 34, 22, '#181c22');
  patchDestOverEllipse(ftCtx, SWAT_PIVOT_FRONT_KNEE_X, SWAT_PIVOT_FRONT_KNEE_Y, 34, 22, '#181c22');
  patchDestOverEllipse(farCtx, 628, 338, 28, 32, '#181c22');

  // 4x4 box-average supersampling from 1024x1024 -> 256x256 preserves 100% of fine details & crisp outlines at combat scale
  const downsampleTo256 = (srcCanvas: HTMLCanvasElement): HTMLCanvasElement => {
    const out = document.createElement('canvas');
    out.width = SWAT_MIP_W;
    out.height = SWAT_MIP_H;
    const octx = out.getContext('2d');
    const sctx = srcCanvas.getContext('2d');
    if (!octx || !sctx) return out;
    const sImg = sctx.getImageData(0, 0, W, H).data;
    const oImg = octx.createImageData(SWAT_MIP_W, SWAT_MIP_H);
    const od = oImg.data;
    for (let dy = 0; dy < SWAT_MIP_H; dy++) {
      for (let dx = 0; dx < SWAT_MIP_W; dx++) {
        let r = 0;
        let g = 0;
        let b = 0;
        let a = 0;
        let wSum = 0;
        const baseY = dy * 4;
        const baseX = dx * 4;
        for (let oy = 0; oy < 4; oy++) {
          const rowOff = (baseY + oy) * W;
          for (let ox = 0; ox < 4; ox++) {
            const si = (rowOff + baseX + ox) * 4;
            const pa = sImg[si + 3];
            a += pa;
            if (pa > 0) {
              r += sImg[si] * pa;
              g += sImg[si + 1] * pa;
              b += sImg[si + 2] * pa;
              wSum += pa;
            }
          }
        }
        const oi = (dy * SWAT_MIP_W + dx) * 4;
        const avgA = Math.round(a / 16);
        if (wSum > 0 && avgA >= 28) {
          const nr = Math.round(r / wSum);
          const ng = Math.round(g / wSum);
          const nb = Math.round(b / wSum);
          od[oi] = nr;
          od[oi + 1] = ng;
          od[oi + 2] = nb;
          // Keep interior solid & outlines crisp
          od[oi + 3] = avgA >= 200 ? 255 : avgA;
        }
      }
    }
    octx.putImageData(oImg, 0, 0);
    return out;
  };

  return {
    coreBody: downsampleTo256(coreBody),
    backThigh: downsampleTo256(backThigh),
    backShin: downsampleTo256(backShin),
    frontThigh: downsampleTo256(frontThigh),
    frontShin: downsampleTo256(frontShin),
    rearArm: downsampleTo256(farArm),
    frontShieldArm: downsampleTo256(frontShieldArm),
    frontNoShieldArm: downsampleTo256(nearArm)
  };
}

export function ensureArmoredBossSpritesPreloaded(): void {
  if (preloadStarted || typeof window === 'undefined') return;
  preloadStarted = true;

  const rebuildHumanHelmetless = () => {
    if (!cachedRawHumanClean) return;
    const rawHumanHelmetless = stripHelmetFromRawHuman(cachedRawHumanClean, cachedRawHalfClean);
    cachedPack.humanHelmetless = buildArticulatedForm(rawHumanHelmetless, false);
  };

  const sImg = new Image();
  sImg.decoding = 'async';
  sImg.onload = () => {
    const rawSwat = cleanWhiteStudioSwatCanvas(sImg);
    if (rawSwat) {
      cachedPack.swatZombie = buildSwatZombieArticulatedForm(rawSwat);
      swatImgLoaded = true;
    }
  };
  sImg.src = SWAT_ZOMBIE_SRC;

  const hImg = new Image();
  hImg.decoding = 'async';
  hImg.onload = () => {
    const rawHuman = cleanGrayStudioCanvas(hImg);
    if (rawHuman) {
      cachedRawHumanClean = rawHuman;
      cachedPack.human = buildArticulatedForm(rawHuman, false);
      rebuildHumanHelmetless();

      // Extract ONLY the ballistic SWAT Helmet shell & raised visor (x: 615..805, y: 26..138) cleanly without jaw/face
      const helm = document.createElement('canvas');
      helm.width = 190;
      helm.height = 112;
      const hctx = helm.getContext('2d');
      if (hctx) {
        hctx.imageSmoothingEnabled = false;
        hctx.drawImage(rawHuman, 615, 26, 190, 112, 0, 0, 190, 112);
        try {
          const hid = hctx.getImageData(0, 0, 190, 112);
          const hd = hid.data;
          for (let cy = 0; cy < 112; cy++) {
            const ry = cy + 26;
            for (let cx = 0; cx < 190; cx++) {
              const rx = cx + 615;
              const inTopDome = ry < 96;
              const inVisorOverhang = rx >= 768 && ry < 110;
              const inLeftHelmetShell = rx < 684 && ry < 138 && (rx < 674 || ry < 126);
              if (!inTopDome && !inVisorOverhang && !inLeftHelmetShell) {
                hd[(cy * 190 + cx) * 4 + 3] = 0;
              }
            }
          }
          hctx.putImageData(hid, 0, 0);
        } catch {
          // Ignore canvas pixel errors
        }
      }
      cachedPack.swatHelmetOnly = helm;
      humanImgLoaded = true;
    }
  };
  hImg.src = HUMAN_ARMORED_SRC;

  const hzImg = new Image();
  hzImg.decoding = 'async';
  hzImg.onload = () => {
    const rawHalfWithHelm = cleanGrayStudioCanvas(hzImg);
    if (rawHalfWithHelm) {
      cachedRawHalfClean = rawHalfWithHelm;
      const rawHalfHelmetless = stripHelmetFromRawHalfZombie(rawHalfWithHelm);
      const rawFullZombie = buildFullZombieRawFromHalf(rawHalfHelmetless);

      cachedPack.halfZombie = buildArticulatedForm(rawHalfHelmetless, true);
      cachedPack.fullZombie = buildArticulatedForm(rawFullZombie, true);
      rebuildHumanHelmetless();

      // Extract isolated Riot Shield at native resolution
      const shW = 250;
      const shH = 452;
      const shieldC = document.createElement('canvas');
      shieldC.width = shW;
      shieldC.height = shH;
      const sctx = shieldC.getContext('2d');
      if (sctx) {
        sctx.imageSmoothingEnabled = false;
        sctx.drawImage(rawHalfWithHelm, 780, 150, shW, shH, 0, 0, shW, shH);
        const sData = sctx.getImageData(0, 0, shW, shH);
        const sd = sData.data;
        for (let cy = 0; cy < shH; cy++) {
          const ry = cy + 150;
          for (let cx = 0; cx < shW; cx++) {
            const rx = cx + 780;
            const i = (cy * shW + cx) * 4;
            if (!isRiotShieldPixel(rx, ry)) {
              sd[i + 3] = 0;
              continue;
            }
            // Repaint the overlapping cuff/hand gripping the shield handle into clean dark riot-shield steel + handle bar
            if (ry >= 325 && ry <= 410 && rx >= 838 && rx <= 916) {
              const r = sd[i], g = sd[i + 1], b = sd[i + 2];
              const isHandFleshOrBrown = (r > g + 7 && r > b + 12) || (g > r + 4 && g >= b + 2 && r + g + b > 180);
              if (isHandFleshOrBrown) {
                sd[i] = 34;
                sd[i + 1] = 38;
                sd[i + 2] = 43;
              }
            }
          }
        }
        sctx.putImageData(sData, 0, 0);
      }
      cachedPack.riotShieldOnly = shieldC;
      halfImgLoaded = true;
    }
  };
  hzImg.src = HALF_ZOMBIE_ARMORED_SRC;

  const fzImg = new Image();
  fzImg.decoding = 'async';
  fzImg.onload = () => {
    if (typeof document === 'undefined' || !fzImg.complete || fzImg.naturalWidth <= 0) return;
    const W = fzImg.naturalWidth;
    const H = fzImg.naturalHeight;

    // Flip horizontally once so Dr. Zero faces & stares LEFT directly toward Armored and the Player!
    const flippedRaw = document.createElement('canvas');
    flippedRaw.width = W;
    flippedRaw.height = H;
    const fctx = flippedRaw.getContext('2d');
    if (!fctx) return;
    fctx.imageSmoothingEnabled = false;
    fctx.translate(W, 0);
    fctx.scale(-1, 1);
    fctx.drawImage(fzImg, 0, 0, W, H);
    fctx.setTransform(1, 0, 0, 1, 0, 0);
    stripSpriteOuterWhiteHalo(fctx, W, H, undefined, true);

    // Exact flipped arm boundaries on 150x240 flipped canvas (facing LEFT):
    // Keep head hair (y < 42) and coat collar strictly OUT of arm canvases so zero hair/coat pixels stick or vanish!
    const rawData = fctx.getImageData(0, 0, W, H).data;
    const isFlippedWhiteCloth = (x: number, y: number) => {
      const idx = (y * W + x) * 4;
      const r = rawData[idx], g = rawData[idx + 1], b = rawData[idx + 2], a = rawData[idx + 3];
      return a >= 40 && r >= 82 && Math.abs(r - g) <= 18 && Math.abs(g - b) <= 18;
    };

    const isHeadMask = (x: number, y: number) =>
      (y < 42 && x >= 32 && x <= 122) ||
      (y >= 42 && y <= 55 && x >= 54 && x <= 96) ||
      (y > 55 && y <= 61 && x >= 62 && x <= 86);

    const isFarLeftArm = (x: number, y: number) =>
      y >= 42 &&
      y <= 138 &&
      !(y <= 53 && x >= 33 && isFlippedWhiteCloth(x, y)) &&
      ((y <= 66 && x <= 40) || (y > 66 && y <= 76 && x <= 38) || (y > 76 && y <= 84 && x <= 35) || (y > 84 && x <= 31));

    const isNearRightArm = (x: number, y: number) =>
      y >= 42 &&
      y <= 138 &&
      !(y <= 53 && x <= 116 && isFlippedWhiteCloth(x, y)) &&
      ((y <= 66 && x >= 110) || (y > 66 && y <= 76 && x >= 111) || (y > 76 && y <= 84 && x >= 114) || (y > 84 && x >= 118));

    const isBackLegMask = (x: number, y: number) => y >= 142 && x < 74 && !isFarLeftArm(x, y);
    const isFrontLegMask = (x: number, y: number) => y >= 142 && x >= 74 && !isNearRightArm(x, y);
    const isTorsoMask = (x: number, y: number) =>
      y >= 40 && y <= 156 && !isHeadMask(x, y) && !isFarLeftArm(x, y) && !isNearRightArm(x, y);

    finalBossZeroHeadCanvas = makeMaskCanvas(flippedRaw, isHeadMask);
    finalBossZeroBackLegCanvas = makeMaskCanvas(flippedRaw, isBackLegMask);
    finalBossZeroFrontLegCanvas = makeMaskCanvas(flippedRaw, isFrontLegMask);
    finalBossZeroTorsoNoArmsCanvas = makeMaskCanvas(flippedRaw, isTorsoMask);
    finalBossZeroFarArmCanvas = makeMaskCanvas(flippedRaw, isFarLeftArm);
    finalBossZeroNearArmCanvas = makeMaskCanvas(flippedRaw, isNearRightArm);

    // Paint subtle deltoid shoulder & neck backing behind coat edges so rotating arms/head never reveal seam gaps
    const tctx = finalBossZeroTorsoNoArmsCanvas.getContext('2d');
    if (tctx) {
      tctx.save();
      tctx.globalCompositeOperation = 'destination-over';
      tctx.fillStyle = '#3b2421';
      tctx.beginPath();
      tctx.ellipse(41, 62, 10, 18, 0, 0, Math.PI * 2);
      tctx.ellipse(109, 62, 10, 18, 0, 0, Math.PI * 2);
      tctx.fill();
      tctx.fillStyle = '#2a1917';
      tctx.beginPath();
      tctx.ellipse(74, 52, 14, 10, 0, 0, Math.PI * 2);
      tctx.fill();
      tctx.restore();
    }

    // Paint subtle trouser hip caps behind thighs so walking strides stay seamless
    const patchLegHip = (c: HTMLCanvasElement, hx: number, hy: number) => {
      const lctx = c.getContext('2d');
      if (!lctx) return;
      lctx.save();
      lctx.globalCompositeOperation = 'destination-over';
      lctx.fillStyle = '#1b201d';
      lctx.beginPath();
      lctx.ellipse(hx, hy, 18, 12, 0, 0, Math.PI * 2);
      lctx.fill();
      lctx.restore();
    };
    patchLegHip(finalBossZeroBackLegCanvas, 52, 152);
    patchLegHip(finalBossZeroFrontLegCanvas, 98, 152);
  };
  fzImg.src = FINAL_BOSS_ZERO_SRC;

  const gaImg = new Image();
  gaImg.decoding = 'async';
  gaImg.onload = () => {
    if (typeof document === 'undefined' || !gaImg.complete || gaImg.naturalWidth <= 0) return;
    const W = gaImg.naturalWidth;
    const H = gaImg.naturalHeight;
    const base = document.createElement('canvas');
    base.width = W;
    base.height = H;
    const bctx = base.getContext('2d');
    if (!bctx) return;
    bctx.imageSmoothingEnabled = false;
    bctx.drawImage(gaImg, 0, 0, W, H);
    stripSpriteOuterWhiteHalo(bctx, W, H);

    // Strip right-side torso coat seam (x >= 151) and scale ONCE proportionally (98x60)
    // preserving exact aspect ratio & matching COLOSSUS_SCALE = 1.08 cleanly.
    const reachClean = makeMaskCanvas(base, (x) => x <= 150);
    const grabOut = document.createElement('canvas');
    grabOut.width = 98;
    grabOut.height = 60;
    const rctx = grabOut.getContext('2d');
    if (rctx) {
      rctx.imageSmoothingEnabled = false;
      rctx.drawImage(reachClean, 0, 0, 150, H, 0, 0, 98, 60);
      // Harmonize skin & cloth tones smoothly to match final_boss_zero.png exact palette ([82.2, 72.8, 72.5] skin, [123.5, 124.5, 118.2] cloth)
      try {
        const gid = rctx.getImageData(0, 0, 98, 60);
        const gd = gid.data;
        for (let i = 0; i < gd.length; i += 4) {
          if (gd[i + 3] < 40) continue;
          const r = gd[i], g = gd[i + 1], b = gd[i + 2];
          const maxC = Math.max(r, g, b);
          if (maxC < 34) continue;
          const isCloth =
            r >= 78 && g >= 82 && b >= 80 && Math.abs(r - g) <= 18 && Math.abs(g - b) <= 18;
          if (isCloth) {
            gd[i] = Math.min(255, Math.round(r * 0.973));
            gd[i + 1] = Math.min(255, Math.round(g * 0.914));
            gd[i + 2] = Math.min(255, Math.round(b * 0.905));
          } else {
            const t = Math.min(1, (maxC - 32) / 30);
            gd[i] = Math.min(255, Math.round(r * (1 + 0.093 * t)));
            gd[i + 1] = Math.min(255, Math.round(g * (1 + 0.088 * t)));
            gd[i + 2] = Math.min(255, Math.round(b * (1 + 0.110 * t)));
          }
        }
        rctx.putImageData(gid, 0, 0);
      } catch {
        // Ignore pixel errors
      }
    }
    finalBossGrabArmCanvas = grabOut;

    // Carve ONLY the 4 curled clawed fingers along their natural knuckle contour (zero flat palm cut, zero sliced thumb!)
    finalBossGrabFingersOverlayCanvas = makeMaskCanvas(grabOut, (x, y) => {
      const rawX = x / (98 / 150);
      const rawY = y / (60 / H);
      return (
        (rawY >= 23 && rawY <= 36 && rawX <= 24) ||
        (rawY > 36 && rawY <= 47 && rawX <= 21) ||
        (rawY > 47 && rawY <= 54 && rawX <= 21) ||
        (rawY > 54 && rawY <= 66 && rawX <= 20)
      );
    });
  };
  gaImg.src = FINAL_BOSS_GRAB_ARM_SRC;

  const raImg = new Image();
  raImg.decoding = 'async';
  raImg.onload = () => {
    if (typeof document === 'undefined' || !raImg.complete || raImg.naturalWidth <= 0) return;
    const W = raImg.naturalWidth;
    const H = raImg.naturalHeight;
    const rawClean = document.createElement('canvas');
    rawClean.width = W;
    rawClean.height = H;
    const rcctx = rawClean.getContext('2d');
    if (!rcctx) return;
    rcctx.imageSmoothingEnabled = false;
    rcctx.drawImage(raImg, 0, 0, W, H);
    try {
      const rcid = rcctx.getImageData(0, 0, W, H);
      const rcd = rcid.data;
      for (let i = 0; i < rcd.length; i += 4) {
        if (rcd[i + 3] < 40) continue;
        const rx = (i / 4) % W;
        const ry = Math.floor(i / 4 / W);
        const r = rcd[i], g = rcd[i + 1], b = rcd[i + 2];
        const maxC = Math.max(r, g, b);
        const isCloth =
          r >= 78 && g >= 82 && b >= 80 && Math.abs(r - g) <= 18 && Math.abs(g - b) <= 18;
        if (
          rx >= 97 ||
          (ry <= 14 && rx >= 84) ||
          (rx >= 89 && ry <= 38 && (isCloth || maxC < 45))
        ) {
          rcd[i + 3] = 0;
        }
      }
      rcctx.putImageData(rcid, 0, 0);
      stripSpriteOuterWhiteHalo(rcctx, W, H, (x, y) => x >= 87 && y <= 38);
    } catch {
      // Ignore pixel errors
    }

    // Scale 0.85x (100x109) and MIRROR HORIZONTALLY so it becomes a TRUE anatomical LEFT ARM/HAND
    // (matching his near-left shoulder, with thumb on inner/top side & 4 fingers curling cleanly toward helmet/mouth!)
    const ripScale = 0.85;
    const scaledW = Math.round(W * ripScale); // 100
    const scaledH = Math.round(H * ripScale); // 109
    const base = document.createElement('canvas');
    base.width = scaledW;
    base.height = scaledH;
    const bctx = base.getContext('2d');
    if (!bctx) return;
    bctx.imageSmoothingEnabled = false;
    bctx.save();
    bctx.translate(scaledW, 0);
    bctx.scale(-1, 1);
    bctx.drawImage(rawClean, 0, 0, W, H, 0, 0, scaledW, scaledH);
    bctx.restore();

    // Exact palette harmonization to final_boss_zero.png ([82.2, 72.8, 72.5] skin, [123.5, 124.5, 118.2] cloth)
    try {
      const rid = bctx.getImageData(0, 0, scaledW, scaledH);
      const rd = rid.data;
      for (let i = 0; i < rd.length; i += 4) {
        if (rd[i + 3] < 40) continue;
        const r = rd[i], g = rd[i + 1], b = rd[i + 2];
        const maxC = Math.max(r, g, b);
        const isCloth =
          r >= 78 && g >= 82 && b >= 80 && Math.abs(r - g) <= 18 && Math.abs(g - b) <= 18;
        if (maxC < 34) continue;
        if (isCloth) {
          rd[i] = Math.min(255, Math.round(r * 0.786));
          rd[i + 1] = Math.min(255, Math.round(g * 0.748));
          rd[i + 2] = Math.min(255, Math.round(b * 0.728));
        } else {
          const t = Math.min(1, (maxC - 32) / 30);
          rd[i] = Math.min(255, Math.round(r * (1 - 0.085 * t)));
          rd[i + 1] = Math.min(255, Math.round(g * (1 - 0.117 * t)));
          rd[i + 2] = Math.min(255, Math.round(b * (1 + 0.031 * t)));
        }
      }
      bctx.putImageData(rid, 0, 0);
    } catch {
      // Ignore pixel errors
    }

    // Mirrored pivots in 100x109:
    // Shoulder pivot = (16, 20), Elbow pivot = (46, 44), Fingertip = (88, 102).
    // Seamless overlapping diagonal + circular split centered on elbow pivot (46, 44):
    finalBossRipUpperCanvas = makeMaskCanvas(base, (x, y) => {
      const d = (46 - x) * 0.8 + (44 - y) * 0.6;
      const dist = Math.hypot(x - 46, y - 44);
      return d >= -7 || dist <= 12;
    });
    // Rounded deltoid cap behind upper-arm shoulder joint so raising arm reveals clean muscle under coat collar
    const uctx = finalBossRipUpperCanvas.getContext('2d');
    if (uctx) {
      uctx.save();
      uctx.globalCompositeOperation = 'destination-over';
      uctx.fillStyle = '#3b2421';
      uctx.beginPath();
      uctx.ellipse(17, 21, 9, 10, 0, 0, Math.PI * 2);
      uctx.fill();
      uctx.restore();
    }
    finalBossRipForearmCanvas = makeMaskCanvas(base, (x, y) => {
      const d = (46 - x) * 0.8 + (44 - y) * 0.6;
      const dist = Math.hypot(x - 46, y - 44);
      return d <= 7 || dist <= 12;
    });
  };
  raImg.src = FINAL_BOSS_RIP_ARM_SRC;
}

export function getArmoredSpritePack(): Partial<ArmoredBossSpritePack> | null {
  ensureArmoredBossSpritesPreloaded();
  if (!humanImgLoaded && !halfImgLoaded && !swatImgLoaded) return null;
  return cachedPack;
}

/**
 * Draws the Night 15 Armored Boss ("المدرع") using crisp multi-part articulated pixel art
 * (back leg, front leg, core torso+head, rear arm with self-punch, front shield arm / broken arm).
 */
export function drawArmoredBoss(
  ctx: CanvasRenderingContext2D,
  z: ZombieEntity,
  currentTime: number,
  language: Language,
  opts?: {
    overrideForm?:
      | 'human_shield'
      | 'human_no_shield'
      | 'human_helmetless_no_shield'
      | 'half_no_shield'
      | 'half_shield'
      | 'full_shield'
      | 'full_no_shield';
    faceRight?: boolean;
    drawScale?: number;
    suppressBars?: boolean;
    isWalking?: boolean;
    isHeldInAir?: boolean;
    isStrugglingViolently?: boolean;
    squeezeAmount?: number;
    agonyMouthOpen?: number;
    bloodInMouthAlpha?: number;
  }
): void {
  const pack = getArmoredSpritePack();
  const s = ARMORED_DRAW_SCALE * (opts?.drawScale ?? 1);
  const stage = z.armoredStage || 'half_zombie';

  let formKey: 'human' | 'humanHelmetless' | 'halfZombie' | 'fullZombie' =
    stage === 'human' ? 'human' : stage === 'full_zombie' ? 'fullZombie' : 'halfZombie';
  let shieldBroken = Boolean(z.armoredShieldBroken || (z.armoredShieldHp ?? 0) <= 0);

  if (opts?.overrideForm === 'human_shield') {
    formKey = 'human';
    shieldBroken = false;
  } else if (opts?.overrideForm === 'human_no_shield') {
    formKey = 'human';
    shieldBroken = true;
  } else if (opts?.overrideForm === 'human_helmetless_no_shield') {
    formKey = 'humanHelmetless';
    shieldBroken = true;
  } else if (opts?.overrideForm === 'half_shield') {
    formKey = 'halfZombie';
    shieldBroken = false;
  } else if (opts?.overrideForm === 'half_no_shield') {
    formKey = 'halfZombie';
    shieldBroken = true;
  } else if (opts?.overrideForm === 'full_shield') {
    formKey = 'fullZombie';
    shieldBroken = false;
  } else if (opts?.overrideForm === 'full_no_shield') {
    formKey = 'fullZombie';
    shieldBroken = true;
  }

  const art = pack?.[formKey] ?? (formKey === 'humanHelmetless' ? pack?.human : undefined);
  const isUnconscious = (z.armoredUnconsciousMs || 0) > 0;
  const punchAnimMs = z.armoredPunchAnimMs || 0;
  const isPunching = punchAnimMs > 0 && !isUnconscious;
  const isHeldInAir = Boolean(opts?.isHeldInAir);
  const isWalking =
    opts?.isWalking !== undefined
      ? opts.isWalking
      : !isUnconscious &&
        !isHeldInAir &&
        !z.isAttackingFort &&
        !z.isDying &&
        (z.armoredRapidPunchesLeft || 0) <= 0 &&
        (z.glueRemainingMs || 0) <= 0;

  // Ground-locked stride phase & symmetrical 2-bone thigh+knee kinematics
  const stride = isWalking ? ((-z.x) / 28) * Math.PI * 2 : 0;
  const strideSin = isWalking ? Math.sin(stride) : 0;
  const strideCos = isWalking ? Math.cos(stride) : 0;
  const idleBreathe = !isWalking && !isUnconscious && !isHeldInAir ? Math.sin(currentTime * 0.004) : 0;

  const isStruggling = Boolean(opts?.isStrugglingViolently);
  const backSwingLift = isWalking ? Math.max(0, strideCos) : 0;
  const frontSwingLift = isWalking ? Math.max(0, -strideCos) : 0;

  const backHipRot = isStruggling
    ? Math.sin(currentTime * 0.038) * 0.30 + 0.05
    : isHeldInAir
    ? Math.sin(currentTime * 0.015) * 0.14 + 0.06
    : isUnconscious
    ? -0.30
    : isWalking
    ? -0.10 - strideSin * 0.14
    : 0;
  const frontHipRot = isStruggling
    ? -Math.sin(currentTime * 0.038) * 0.30 + 0.12
    : isHeldInAir
    ? -Math.sin(currentTime * 0.015) * 0.14 + 0.10
    : isUnconscious
    ? 0.24
    : isWalking
    ? 0.16 + strideSin * 0.14
    : 0;

  // Counter-rotate knee so planted boot sole stays flat on ground, and flex knee smoothly during forward foot swing!
  const backKneeRot = isStruggling
    ? 0.24 + Math.cos(currentTime * 0.038) * 0.18
    : isHeldInAir
    ? 0.16
    : isUnconscious
    ? 0.18
    : isWalking
    ? -backHipRot * 0.85 + backSwingLift * 0.30
    : 0;
  const frontKneeRot = isStruggling
    ? 0.22 - Math.cos(currentTime * 0.038) * 0.18
    : isHeldInAir
    ? 0.18
    : isUnconscious
    ? 0.14
    : isWalking
    ? -frontHipRot * 0.85 + frontSwingLift * 0.30
    : 0;

  const backLiftRaw = isWalking ? -backSwingLift * 8 : 0;
  const frontLiftRaw = isWalking ? -frontSwingLift * 8 : 0;

  // Rear arm swings smoothly opposite legs when marching, OR drives up into his face when self-punching!
  let rearArmRot = 0;
  if (isPunching) {
    // punchAnimMs counts down from ~340ms to 0ms
    const p = 1 - Math.min(1, Math.max(0, punchAnimMs / 340));
    if (p < 0.35) {
      // Quick windup back
      rearArmRot = (p / 0.35) * 0.45;
    } else if (p < 0.72) {
      // Snappy uppercut forward & upward into his zombie temple!
      const swing = (p - 0.35) / 0.37;
      rearArmRot = 0.45 - swing * 2.15;
    } else {
      // Smooth recovery back to side
      const rec = (p - 0.72) / 0.28;
      rearArmRot = -1.7 + rec * 1.7;
    }
  } else if (isStruggling) {
    rearArmRot = -0.45 + Math.sin(currentTime * 0.044) * 0.38;
  } else if (isHeldInAir) {
    rearArmRot = -0.35 + Math.sin(currentTime * 0.018) * 0.14;
  } else if (isUnconscious) {
    rearArmRot = 0.32;
  } else if (isWalking) {
    rearArmRot = -strideSin * 0.18;
  } else {
    rearArmRot = idleBreathe * 0.03;
  }

  const shieldArmRot = isUnconscious
    ? 0.35
    : isStruggling
    ? -0.32 + Math.cos(currentTime * 0.04) * 0.28
    : isHeldInAir
    ? -0.22 + Math.cos(currentTime * 0.014) * 0.08
    : isWalking
    ? strideSin * 0.06
    : (z.armoredShieldFlashMs || 0) > 0
    ? -0.07
    : idleBreathe * 0.025;

  const walkBob = isWalking ? -Math.abs(strideSin) * 2.2 : idleBreathe * 1.1;
  const squeeze = Math.max(0, Math.min(1, opts?.squeezeAmount ?? 0));
  const squeezeJitterX = squeeze > 0.25 ? Math.sin(currentTime * 0.065) * 1.4 * squeeze : 0;
  const bodyRot = isUnconscious
    ? 0.56
    : isStruggling
    ? Math.sin(currentTime * 0.05) * 0.12
    : isHeldInAir
    ? Math.sin(currentTime * 0.032) * (0.015 + 0.025 * squeeze)
    : isPunching
    ? Math.sin((1 - Math.min(1, punchAnimMs / 340)) * Math.PI) * -0.08
    : isWalking
    ? 0.035 + Math.sin(stride * 2) * 0.018
    : 0;
  const drawX = Math.round(
    z.x +
      squeezeJitterX +
      (isPunching && punchAnimMs > 120 && punchAnimMs < 210 ? Math.sin(currentTime * 0.08) * 2.5 : 0)
  );
  const drawY = Math.round(z.y + walkBob + (isUnconscious ? 24 : 0));

  ctx.save();
  ctx.imageSmoothingEnabled = false;

  // Ground shadow anchored cleanly beneath his boots
  if (!isHeldInAir) {
    ctx.fillStyle = 'rgba(2, 6, 23, 0.54)';
    ctx.beginPath();
    ctx.ellipse(
      Math.round(z.x),
      Math.round(z.y + (isUnconscious ? 62 : 66)),
      Math.round((isUnconscious ? 56 : 46) * (opts?.drawScale ?? 1)),
      Math.round(11 * (opts?.drawScale ?? 1)),
      0,
      0,
      Math.PI * 2
    );
    ctx.fill();
  }

  const drawPivot = (part: HTMLCanvasElement, px: number, py: number, ang: number) => {
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(ang);
    ctx.drawImage(part, -px, -py);
    ctx.restore();
  };

  const drawTwoSegmentLeg = (
    thigh: HTMLCanvasElement,
    shin: HTMLCanvasElement,
    hx: number,
    hy: number,
    kx: number,
    ky: number,
    hipAng: number,
    kneeAng: number,
    liftRawY = 0
  ) => {
    const cosH = Math.cos(hipAng);
    const sinH = Math.sin(hipAng);
    const kdx = kx - hx;
    const kdy = ky - hy;
    const worldKx = hx + kdx * cosH - kdy * sinH;
    const worldKy = hy + liftRawY + kdx * sinH + kdy * cosH;

    // 1. Thigh rotated from hip
    ctx.save();
    ctx.translate(hx, hy + liftRawY);
    ctx.rotate(hipAng);
    ctx.drawImage(thigh, -hx, -hy);
    ctx.restore();

    // 2. Kneepad + Shin + Boot articulated from knee
    ctx.save();
    ctx.translate(worldKx, worldKy);
    ctx.rotate(hipAng + kneeAng);
    ctx.drawImage(shin, -kx, -ky);
    ctx.restore();
  };

  if (art) {
    const squeezeScaleX = 1 - 0.085 * squeeze;
    const squeezeScaleY = 1 + 0.03 * squeeze;
    ctx.save();
    ctx.translate(drawX, drawY);
    ctx.rotate(opts?.faceRight ? bodyRot : -bodyRot);
    // Flip horizontally when facing left toward the barricade so riot shield is in front!
    ctx.scale((opts?.faceRight ? s : -s) * squeezeScaleX, s * squeezeScaleY);
    ctx.translate(-ARMORED_CENTER_X, -ARMORED_CENTER_Y);

    // 1. Back thigh + knee + shin/boot
    drawTwoSegmentLeg(
      art.backThigh,
      art.backShin,
      PIVOT_BACK_HIP_X,
      PIVOT_BACK_HIP_Y,
      PIVOT_BACK_KNEE_X,
      PIVOT_BACK_KNEE_Y,
      backHipRot,
      backKneeRot,
      backLiftRaw
    );
    // 2. Front thigh + knee + shin/boot
    drawTwoSegmentLeg(
      art.frontThigh,
      art.frontShin,
      PIVOT_FRONT_HIP_X,
      PIVOT_FRONT_HIP_Y,
      PIVOT_FRONT_KNEE_X,
      PIVOT_FRONT_KNEE_Y,
      frontHipRot,
      frontKneeRot,
      frontLiftRaw
    );
    // 3. Torso + Vest + Pelvic Groin + Head (laps cleanly over hip & shoulder joints)
    ctx.drawImage(art.coreBody, 0, 0);

    // 3b. Dynamic pixel-art agonized face & open screaming mouth when squeezed / helmet removed / fed blood
    const agony = Math.max(0, Math.min(1, opts?.agonyMouthOpen ?? 0));
    const bloodAlpha = Math.max(0, Math.min(1, opts?.bloodInMouthAlpha ?? 0));
    if (agony > 0.08 || bloodAlpha > 0.02) {
      const fPx = (fx: number, fy: number, fw: number, fh: number, col: string) => {
        ctx.fillStyle = col;
        ctx.fillRect(fx, fy, fw, fh);
      };
      const isHumanFace = formKey === 'humanHelmetless';
      const isHalfFace = formKey === 'halfZombie';
      if (isHumanFace || isHalfFace) {
        // Upper-face agony expressions (furrowed pain brows, tightly winced squinted eyes, forehead crease)
        if (agony > 0.25) {
          // Left (human) furrowed brow angled inward-down + wincing squinted eye
          fPx(704, 100, 9, 4, '#2a1610');
          fPx(713, 102, 8, 4, '#2a1610');
          fPx(721, 104, 7, 4, '#1f100b');
          // Clear eye socket behind wince cleanly in warm skin then draw crisp > pain-squint
          fPx(704, 106, 22, 9, '#dfa983');
          fPx(706, 108, 12, 3, '#0d1012');
          fPx(714, 110, 10, 3, '#0d1012');
          fPx(707, 112, 11, 3, '#7a452d');
          fPx(708, 114, 13, 3, '#f1c29b');
          // Forehead pain frown crease between eyebrows
          fPx(731, 102, 3, 8, '#9a5d3f');
          fPx(738, 103, 3, 7, '#9a5d3f');

          if (isHumanFace) {
            // Mirrored right (human) furrowed brow & tightly winced < pain-squint
            fPx(759, 100, 9, 4, '#2a1610');
            fPx(751, 102, 8, 4, '#2a1610');
            fPx(744, 104, 7, 4, '#1f100b');
            fPx(746, 106, 20, 9, '#dfa983');
            fPx(754, 108, 11, 3, '#0d1012');
            fPx(748, 110, 10, 3, '#0d1012');
            fPx(754, 112, 10, 3, '#7a452d');
            fPx(750, 114, 12, 3, '#f1c29b');
            // Cheek pain creases flanking nose/mouth
            fPx(713, 136, 3, 10, '#9c6042');
            fPx(756, 136, 3, 10, '#9c6042');
          } else {
            // Half-zombie mutated right eye pinched/glaring in transformation pain
            fPx(744, 102, 14, 4, '#243028');
            fPx(746, 108, 13, 5, '#0d1012');
            fPx(749, 109, 7, 3, '#ecfccb');
            fPx(713, 136, 3, 10, '#9c6042');
          }
        }

        // Wide-open screaming mouth (raw x=717..754, y=141..164)
        if (agony > 0.12) {
          const screamTremor = agony > 0.65 ? Math.round(Math.sin(currentTime * 0.08) * 1.5) : 0;
          const mouthH = Math.max(8, Math.round(6 + 15 * agony));
          const mouthTop = 142;
          const mouthW = Math.round(24 + 12 * agony);
          const mouthLeft = Math.round(736 - mouthW / 2) + screamTremor;

          // Dark rim & deep open screaming oral cavity
          fPx(mouthLeft - 3, mouthTop - 2, mouthW + 6, mouthH + 6, '#0d1012');
          fPx(mouthLeft, mouthTop, mouthW, mouthH + 2, '#2a0608');
          // Inner throat & tongue shading
          fPx(mouthLeft + 3, mouthTop + 5, mouthW - 6, Math.max(4, mouthH - 7), '#6b1216');
          if (mouthH >= 14) {
            fPx(mouthLeft + 6, mouthTop + Math.round(mouthH * 0.55), mouthW - 12, 5, '#b91c1c');
          }
          // Upper teeth row
          fPx(mouthLeft + 3, mouthTop + 1, mouthW - 6, 4, '#f8fafc');
          // Lower teeth row + dropped chin/lower lip
          if (mouthH >= 13) {
            fPx(mouthLeft + 4, mouthTop + mouthH - 3, mouthW - 8, 3, '#e2e8f0');
          }
          fPx(
            mouthLeft + 1,
            mouthTop + mouthH + 4,
            mouthW - 2,
            4,
            isHalfFace ? '#9a7e6b' : '#dfaa83'
          );
        }
      } else if (agony > 0.25) {
        // Helmeted human: visible wide-open screaming mouth below the visor edge
        const mouthH = Math.max(7, Math.round(6 + 12 * agony));
        fPx(720, 141, 32, mouthH + 5, '#0d1012');
        fPx(723, 143, 26, mouthH + 1, '#2a0608');
        fPx(726, 144, 20, 3, '#f8fafc');
        if (mouthH >= 12) {
          fPx(727, 143 + mouthH - 3, 18, 3, '#e2e8f0');
        }
      }

      // Crimson viral blood pooling inside Armored's lower teeth, lip & chin corner
      if (bloodAlpha > 0.02) {
        ctx.save();
        ctx.globalAlpha = bloodAlpha;
        fPx(723, 150, 26, 7, '#991b1b');
        fPx(725, 152, 22, 5, '#dc2626');
        fPx(728, 154, 15, 4, '#ef4444');
        // Blood dribble down chin corner
        fPx(724, 158, 5, 9, '#991b1b');
        fPx(725, 160, 3, 9, '#dc2626');
        fPx(743, 157, 4, 6, '#b91c1c');
        ctx.restore();
      }
    }

    // 4. Rear arm (drawn over vest waist so self-punch sweeps cleanly across chest up to head!)
    drawPivot(art.rearArm, PIVOT_REAR_SH_X, PIVOT_REAR_SH_Y, rearArmRot);
    // 5. Front shield arm (with or without Riot Shield)
    drawPivot(
      shieldBroken ? art.frontNoShieldArm : art.frontShieldArm,
      PIVOT_FRONT_SH_X,
      PIVOT_FRONT_SH_Y,
      shieldArmRot
    );

    ctx.restore();
  } else {
    // Fallback silhouette only during initial frame decode
    ctx.save();
    ctx.translate(drawX, drawY);
    ctx.fillStyle = '#334155';
    ctx.fillRect(-26, -48, 52, 96);
    ctx.restore();
  }

  // Self-punch impact burst right on his zombie temple when fist lands
  if (isPunching && punchAnimMs >= 95 && punchAnimMs <= 215) {
    const ix = drawX + (opts?.faceRight ? 8 : -8);
    const iy = drawY - 46;
    ctx.fillStyle = 'rgba(248, 113, 113, 0.72)';
    ctx.beginPath();
    ctx.arc(ix, iy, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(ix - 3, iy - 3, 6, 6);
  }

  // Metallic bullet-impact sparks on the front Riot Shield
  if ((z.armoredShieldFlashMs || 0) > 0 && !shieldBroken) {
    const sx = drawX + (opts?.faceRight ? 38 : -38);
    const sy = drawY - 2;
    ctx.fillStyle = 'rgba(253, 224, 71, 0.45)';
    ctx.beginPath();
    ctx.ellipse(sx, sy, 10, 26, opts?.faceRight ? 0.14 : -0.14, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(sx - 3, sy - 6, 5, 5);
  }

  // Dizzy spinning golden stars during 4-second mid-map KO
  if (isUnconscious) {
    for (let st = 0; st < 3; st++) {
      const ang = currentTime * 0.006 + (st * Math.PI * 2) / 3;
      const sx = drawX + Math.cos(ang) * 20;
      const sy = drawY - 36 + Math.sin(ang) * 6;
      ctx.fillStyle = '#fde047';
      ctx.font = 'bold 13px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('★', sx, sy);
    }
  }

  ctx.restore();

  // Boss Health / Shield Bars above Armored Boss
  if (!opts?.suppressBars && !z.isDead && !z.isDying) {
    const barW = 116;
    const barH = 8;
    const barX = Math.round(z.x - barW / 2);
    const barY = Math.round(z.y - 86);

    ctx.save();
    ctx.font = 'bold 11px "Tajawal", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#020617';
    const title = isUnconscious
      ? language === 'ar'
        ? `💫 المدرع (فاقد الوعي ${(z.armoredUnconsciousMs! / 1000).toFixed(1)}ث)`
        : `💫 ARMORED (KO ${(z.armoredUnconsciousMs! / 1000).toFixed(1)}s)`
      : shieldBroken
      ? language === 'ar'
        ? '💀 المدرع (الدرع محطّم!)'
        : '💀 ARMORED (SHIELD BROKEN!)'
      : stage === 'full_zombie'
      ? language === 'ar'
        ? '🛡️ المدرع (زومبي بالكامل)'
        : '🛡️ ARMORED (FULL ZOMBIE)'
      : language === 'ar'
      ? '🛡️ المدرع (نصف زومبي)'
      : '🛡️ ARMORED (HALF ZOMBIE)';
    ctx.fillText(title, z.x + 1, barY - 6);
    ctx.fillStyle = shieldBroken ? '#fca5a5' : stage === 'full_zombie' ? '#86efac' : '#fde047';
    ctx.fillText(title, z.x, barY - 7);

    if (!shieldBroken) {
      const maxS = z.armoredShieldMaxHp || 8000;
      const curS = Math.max(0, z.armoredShieldHp || 0);
      ctx.fillStyle = 'rgba(2, 6, 23, 0.85)';
      ctx.fillRect(barX - 2, barY - 2, barW + 4, barH + 4);
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(barX, barY, barW, barH);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(barX, barY, Math.round((curS / maxS) * barW), barH);

      ctx.font = 'bold 9px monospace';
      ctx.fillStyle = '#f8fafc';
      ctx.fillText(`🛡️ ${Math.ceil(curS)} / ${maxS}`, z.x, barY + barH - 0.5);
    } else {
      const maxH = z.armoredHeadMaxHp || 1500;
      const curH = Math.max(0, z.armoredHeadHp ?? z.hp);
      ctx.fillStyle = 'rgba(2, 6, 23, 0.85)';
      ctx.fillRect(barX - 2, barY - 2, barW + 4, barH + 4);
      ctx.fillStyle = '#450a0a';
      ctx.fillRect(barX, barY, barW, barH);
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(barX, barY, Math.round((curH / maxH) * barW), barH);

      ctx.font = 'bold 9px monospace';
      ctx.fillStyle = '#f8fafc';
      ctx.fillText(`💀 ${Math.ceil(curH)} / ${maxH}`, z.x, barY + barH - 0.5);
    }
    ctx.restore();
  }
}

/**
 * Draws the Night 13–14 Armored SWAT Zombie ("زومبي مدرع"):
 * - Crisp nearest-neighbor pixel art (zero smooth/blur filters)
 * - Raised visor exposing full undead face & bloody neck, intact SWAT uniform & vest with light blood
 * - Strictly empty-handed (no shield, no weapon)
 * - Very slow, synchronized heavy weighted footsteps & zombie arm counter-swing
 */
export function drawArmoredSwatZombie(
  ctx: CanvasRenderingContext2D,
  z: ZombieEntity,
  currentTime: number
): void {
  const pack = getArmoredSpritePack();
  const art = pack?.swatZombie;
  const s = ARMORED_SWAT_SCALE;

  const isGlued = (z.glueRemainingMs || 0) > 0;
  const isAttacking = Boolean(z.isAttackingFort) && !z.isDead && !z.isDying;
  const isWalking = !isAttacking && !isGlued && !z.isDead && !z.isDying;

  // Ground-locked stride tied 1:1 to floor displacement (-z.x) so boots step solidly without skating
  const phase = ((-z.x) / 24 + ((z.id % 7) * 0.22)) * Math.PI * 2;
  const swingSin = isWalking ? Math.sin(phase) : 0;
  const swingCos = isWalking ? Math.cos(phase) : 1;

  // 2-segment anatomical leg articulation (Thigh hip swing + Knee flex keeping boots upright & grounded)
  let backHipRot = 0;
  let frontHipRot = 0;
  let backKneeRot = 0;
  let frontKneeRot = 0;
  let backLiftRaw = 0;
  let frontLiftRaw = 0;
  let farArmRot = -0.18;
  let nearArmRot = -0.22;
  let bodyRot = 0.05;
  let walkBob = 0;
  let impactSparkPhase = 0;

  if (isAttacking) {
    // Firm wide tactical brace while delivering heavy two-claw armored strikes
    backHipRot = -0.04;
    frontHipRot = 0.05;
    backKneeRot = 0.04;
    frontKneeRot = -0.04;
    const elapsedHit = Math.max(0, currentTime - (z.lastAttackTime || 0));
    const untilNextHit = Math.max(0, (z.lastAttackTime || 0) + (z.attackCooldown || 4200) - currentTime);
    const idlePulse = Math.sin(currentTime * 0.0045 + (z.id % 5));

    if (elapsedHit < 360) {
      const strikeEnv = Math.sin(Math.min(1, (elapsedHit / 360) * 1.25) * Math.PI);
      bodyRot = 0.14 * strikeEnv;
      farArmRot = -0.20 - 0.78 * strikeEnv;
      nearArmRot = -0.24 - 0.82 * strikeEnv;
      walkBob = 1.5 * strikeEnv;
      if (elapsedHit < 150) {
        impactSparkPhase = 1 - elapsedHit / 150;
      }
    } else if (untilNextHit < 450) {
      const w = 1 - untilNextHit / 450;
      const easeW = w * w;
      bodyRot = -0.05 * easeW;
      farArmRot = -0.18 + 0.42 * easeW;
      nearArmRot = -0.20 + 0.40 * easeW;
      walkBob = -1.0 * easeW;
    } else {
      bodyRot = 0.05 + idlePulse * 0.02;
      farArmRot = -0.22 + idlePulse * 0.07;
      nearArmRot = -0.26 - idlePulse * 0.07;
      walkBob = Math.abs(idlePulse) * 0.8;
    }
  } else if (isGlued) {
    const tug = Math.sin(currentTime * 0.009 + (z.id % 5));
    backHipRot = -0.05;
    frontHipRot = 0.06;
    backKneeRot = 0.06;
    frontKneeRot = -0.04;
    bodyRot = 0.05 + tug * 0.04;
    farArmRot = -0.24 + tug * 0.14;
    nearArmRot = -0.28 - tug * 0.14;
  } else if (isWalking) {
    // Natural heavy lumbering walk keeping thigh tops tightly locked inside belt/pelvis (zero vertical hip detachment!)
    const backSwingLift = Math.max(0, swingCos);
    const frontSwingLift = Math.max(0, -swingCos);
    backHipRot = -0.05 - swingSin * 0.13;
    frontHipRot = 0.06 + swingSin * 0.13;
    backKneeRot = -backHipRot * 0.85 + backSwingLift * 0.24;
    frontKneeRot = -frontHipRot * 0.85 + frontSwingLift * 0.24;
    backLiftRaw = 0;
    frontLiftRaw = 0;
    farArmRot = -0.20 + swingSin * 0.20;
    nearArmRot = -0.24 - swingSin * 0.20;
    bodyRot = 0.05 + Math.sin(phase * 2) * 0.018;
    walkBob = -Math.abs(swingSin) * 1.4;
  }

  const liftY = z.throwArcY || 0;
  const throwTilt = z.throwAngle || 0;
  const drawX = Math.round(z.x);
  const drawY = Math.round(z.y - liftY + walkBob);

  ctx.save();
  // High-quality resampling from 256x256 supersampled layers eliminates jagged nearest-neighbor shimmer & gaps
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  // Crisp ground shadow beneath boots
  const shadowScale = liftY > 0 ? Math.max(0.55, 1 - liftY / 240) : 1;
  ctx.fillStyle = 'rgba(2, 6, 23, 0.56)';
  ctx.beginPath();
  ctx.ellipse(
    drawX,
    Math.round(z.y + z.height / 2 + 1),
    Math.round(24 * shadowScale),
    Math.round(6 * shadowScale),
    0,
    0,
    Math.PI * 2
  );
  ctx.fill();

  // Crisp dust puff right on heavy boot plant
  if (isWalking && Math.abs(swingSin) < 0.18) {
    const dustY = Math.round(z.y + z.height / 2);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(drawX - 14, dustY - 2, 3, 2);
    ctx.fillRect(drawX + 9, dustY - 2, 3, 2);
    ctx.fillStyle = '#64748b';
    ctx.fillRect(drawX - 18, dustY - 4, 2, 2);
    ctx.fillRect(drawX + 13, dustY - 4, 2, 2);
  }

  const drawPivot = (
    part: HTMLCanvasElement,
    px: number,
    py: number,
    ang: number
  ) => {
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(ang);
    ctx.drawImage(part, -px, -py);
    ctx.restore();
  };

  const drawTwoSegmentLeg = (
    thigh: HTMLCanvasElement,
    shin: HTMLCanvasElement,
    hx: number,
    hy: number,
    kx: number,
    ky: number,
    hipAng: number,
    kneeAng: number,
    liftRawY = 0
  ) => {
    const cosH = Math.cos(hipAng);
    const sinH = Math.sin(hipAng);
    const kdx = kx - hx;
    const kdy = ky - hy;
    const worldKx = hx + kdx * cosH - kdy * sinH;
    const worldKy = hy + liftRawY + kdx * sinH + kdy * cosH;

    // 1. Thigh rotated cleanly from hip inside pelvic armor
    ctx.save();
    ctx.translate(hx, hy + liftRawY);
    ctx.rotate(hipAng);
    ctx.drawImage(thigh, -hx, -hy);
    ctx.restore();

    // 2. Armored Kneepad + Shin + Boot articulated from knee
    ctx.save();
    ctx.translate(worldKx, worldKy);
    ctx.rotate(hipAng + kneeAng);
    ctx.drawImage(shin, -kx, -ky);
    ctx.restore();
  };

  if (art) {
    ctx.save();
    ctx.translate(drawX, drawY);
    ctx.rotate(-bodyRot + throwTilt);
    // Flip horizontally to face LEFT toward the player barricade
    ctx.scale(-s, s);
    ctx.translate(-SWAT_CENTER_X, -SWAT_CENTER_Y);

    // 1. Far chest-side arm behind torso
    drawPivot(art.rearArm, SWAT_MIP_FAR_SH_X, SWAT_MIP_FAR_SH_Y, farArmRot);

    // 2. Back leg (thigh + knee/shin/boot)
    drawTwoSegmentLeg(
      art.backThigh,
      art.backShin,
      SWAT_MIP_BACK_HIP_X,
      SWAT_MIP_BACK_HIP_Y,
      SWAT_MIP_BACK_KNEE_X,
      SWAT_MIP_BACK_KNEE_Y,
      backHipRot,
      backKneeRot,
      backLiftRaw
    );
    // 3. Front leg (thigh + knee/shin/boot)
    drawTwoSegmentLeg(
      art.frontThigh,
      art.frontShin,
      SWAT_MIP_FRONT_HIP_X,
      SWAT_MIP_FRONT_HIP_Y,
      SWAT_MIP_FRONT_KNEE_X,
      SWAT_MIP_FRONT_KNEE_Y,
      frontHipRot,
      frontKneeRot,
      frontLiftRaw
    );

    // 4. Core Torso + Armor + Head (or cleanly clipped bloody neck stump on fatal headshot)
    if (!z.headless) {
      ctx.drawImage(art.coreBody, 0, 0);
    } else {
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 272 * SWAT_MIP_SCALE, 474 * SWAT_MIP_SCALE, SWAT_MIP_H - 272 * SWAT_MIP_SCALE);
      ctx.rect(474 * SWAT_MIP_SCALE, 304 * SWAT_MIP_SCALE, SWAT_MIP_W - 474 * SWAT_MIP_SCALE, SWAT_MIP_H - 304 * SWAT_MIP_SCALE);
      ctx.clip();
      ctx.drawImage(art.coreBody, 0, 0);
      ctx.restore();

      ctx.fillStyle = '#7f1d1d';
      ctx.fillRect(528 * SWAT_MIP_SCALE, 294 * SWAT_MIP_SCALE, 86 * SWAT_MIP_SCALE, 20 * SWAT_MIP_SCALE);
      ctx.fillStyle = '#991b1b';
      ctx.fillRect(538 * SWAT_MIP_SCALE, 286 * SWAT_MIP_SCALE, 66 * SWAT_MIP_SCALE, 14 * SWAT_MIP_SCALE);
    }

    // 5. Near shoulder-side clawed zombie arm overlapping vest waist
    drawPivot(art.frontNoShieldArm, SWAT_MIP_NEAR_SH_X, SWAT_MIP_NEAR_SH_Y, nearArmRot);

    ctx.restore();
  } else {
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(drawX - 18, drawY - 38, 36, 76);
  }

  // Crisp pixel impact sparks when bashing barricade
  if (impactSparkPhase > 0) {
    const spX = drawX - 24;
    const spY = drawY - 6;
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(spX - 2, spY - 2, 4, 4);
    ctx.fillStyle = '#f97316';
    ctx.fillRect(spX - 6, spY - 5, 3, 3);
    ctx.fillRect(spX - 6, spY + 3, 3, 2);
  }

  // Crisp burning pixel embers when ignited
  if (z.isBurning && !z.isDead) {
    const flameStep = Math.floor(currentTime * 0.016 + (z.id % 5)) % 3;
    ctx.fillStyle = flameStep === 0 ? '#f97316' : flameStep === 1 ? '#ea580c' : '#fbbf24';
    ctx.fillRect(drawX - 4 + (flameStep === 1 ? 2 : -2), drawY - 12 - flameStep * 2, 7, 9);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(drawX - 1, drawY - 16 - flameStep * 2, 3, 4);
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(drawX - 3, drawY + 2, 6, 5);
  }

  // Crisp pixel HP bar matching regular units
  if (!z.isDead) {
    const hpBarWidth = z.width + 12;
    const hpRatio = Math.max(0, z.hp / z.maxHp);
    const barY = Math.round(drawY - z.height / 2 - 12);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.68)';
    ctx.fillRect(Math.round(drawX - hpBarWidth / 2), barY, hpBarWidth, 4);
    ctx.fillStyle = hpRatio > 0.4 ? '#22c55e' : '#ef4444';
    ctx.fillRect(Math.round(drawX - hpBarWidth / 2), barY, Math.round(hpBarWidth * hpRatio), 4);
  }

  ctx.restore();
}

/**
 * Draws the towering Final Boss ("الزعيم الأخير") reaching from the right zombie entrance
 * during the Night 15 intro cinematic: giant menacing arms, glowing crimson eyes, grabbing &
 * squeezing Armored, tearing off his helmet, and biting his finger to drip blood into Armored's mouth.
 */
const COLOSSUS_SCALE = 1.08;
// Sprite origin offset in local (bossX, bossY) coords: -81 horizontally (center x=75), feet bottom ry=235 -> y=+80
const FZ_OFF_X = -81;
const FZ_OFF_Y = -174;
const FZ_PT = (rx: number, ry: number) => ({
  x: FZ_OFF_X + rx * COLOSSUS_SCALE,
  y: FZ_OFF_Y + ry * COLOSSUS_SCALE
});
const FAR_SHOULDER = FZ_PT(39, 54);
const NEAR_SHOULDER = FZ_PT(111, 54);

/** Shared hip-pivot 2D transform so shoulders & torso stay 100% locked together during lean, crouch, and breathing */
function transformAroundHip(
  px: number,
  py: number,
  hipX: number,
  hipY: number,
  torsoLean: number,
  crouchDropY: number,
  upperOffsetY: number,
  shoulderPushX: number
): { x: number; y: number } {
  const dx = px - hipX;
  const dy = py - hipY;
  const cos = Math.cos(torsoLean);
  const sin = Math.sin(torsoLean);
  return {
    x: hipX + dx * cos - dy * sin + shoulderPushX,
    y: hipY + dx * sin + dy * cos + crouchDropY + upperOffsetY
  };
}

export interface FinalBossJointOptions {
  laughing: boolean;
  isWalking?: boolean;
  isSpeaking?: boolean;
  torsoLeanOverride?: number;
  crouchAmount?: number;
  shoulderPushX?: number;
  shoulderLiftY?: number;
}

export function getFinalBossJointAnchors(
  bossX: number,
  bossY: number,
  currentTime: number,
  options: FinalBossJointOptions
): {
  walkBob: number;
  torsoLean: number;
  crouchDropY: number;
  upperOffsetY: number;
  shoulderPushX: number;
  farShoulderWorld: { x: number; y: number };
  nearShoulderWorld: { x: number; y: number };
  mouthWorld: { x: number; y: number };
} {
  const isWalking = Boolean(options.isWalking);
  const stride = isWalking ? (bossX / 76) * Math.PI * 2 : 0;
  const walkBob = isWalking ? Math.abs(Math.sin(stride)) * 1.6 : 0;
  const breathCycle = Math.sin(currentTime * 0.0026);
  const crouchDropY = Math.max(0, Math.min(1, options.crouchAmount ?? 0)) * 26;
  const laughShake = options.laughing ? Math.sin(currentTime * 0.032) * 1.8 : 0;
  const breathLiftY = isWalking ? 0 : -breathCycle * 1.1;
  const upperOffsetY = breathLiftY + laughShake + (options.shoulderLiftY ?? 0);
  const torsoLean =
    options.torsoLeanOverride ??
    (options.laughing ? 0.045 + Math.sin(currentTime * 0.025) * 0.02 : -0.02);
  const shoulderPushX = options.shoulderPushX ?? 0;

  const hipCenter = FZ_PT(75, 140);
  const farLocal = transformAroundHip(
    FAR_SHOULDER.x + 2,
    FAR_SHOULDER.y + 2,
    hipCenter.x,
    hipCenter.y,
    torsoLean,
    crouchDropY,
    upperOffsetY,
    shoulderPushX * 0.45
  );
  const nearLocal = transformAroundHip(
    NEAR_SHOULDER.x - 4,
    NEAR_SHOULDER.y + 4,
    hipCenter.x,
    hipCenter.y,
    torsoLean,
    crouchDropY,
    upperOffsetY,
    shoulderPushX * 0.65
  );
  const mouthPt = FZ_PT(64, 42);
  const mouthLocal = transformAroundHip(
    mouthPt.x,
    mouthPt.y,
    hipCenter.x,
    hipCenter.y,
    torsoLean,
    crouchDropY,
    upperOffsetY,
    shoulderPushX * 0.45
  );

  const rootX = Math.round(bossX);
  const rootY = Math.round(bossY + walkBob);

  return {
    walkBob,
    torsoLean,
    crouchDropY,
    upperOffsetY,
    shoulderPushX,
    farShoulderWorld: { x: rootX + farLocal.x, y: rootY + farLocal.y },
    nearShoulderWorld: { x: rootX + nearLocal.x, y: rootY + nearLocal.y },
    mouthWorld: { x: rootX + mouthLocal.x, y: rootY + mouthLocal.y }
  };
}

function getGrabArmRotation(
  grabArmExtend: number,
  holdingArmored: boolean,
  grabArmLift: number,
  currentTime: number,
  grabPullIn = 0
): number {
  if (holdingArmored) {
    const liftT = Math.max(0, Math.min(1, grabArmLift));
    const pullT = Math.max(0, Math.min(1, grabPullIn));
    const breatheAng = Math.sin(currentTime * 0.0038) * 0.015;
    // -0.74 rad reaches Armored on floor; -0.68 rad lifts upright; -1.04 rad pulls Armored slightly closer for natural 2nd-hand reach
    const liftedAng = -0.68 + (-1.04 - -0.68) * pullT;
    return -0.74 + (liftedAng - -0.74) * liftT + breatheAng;
  }
  const reachT = Math.max(0, Math.min(1, grabArmExtend));
  return -0.42 + (-0.74 - -0.42) * reachT;
}

/**
 * Exact world coordinate of Dr. Zero's grabbing palm center so Armored stays locked 1:1
 * inside the hand during floor-clamp and lifting (never floats ahead of the hand!).
 */
export function getFinalBossGrabPalmWorld(
  bossX: number,
  bossY: number,
  currentTime: number,
  options: {
    grabArmExtend: number;
    holdingArmored: boolean;
    grabArmLift: number;
    grabPullIn?: number;
    laughing: boolean;
    isWalking?: boolean;
    isSpeaking?: boolean;
    torsoLeanOverride?: number;
    crouchAmount?: number;
    shoulderPushX?: number;
  }
): { x: number; y: number } {
  const joints = getFinalBossJointAnchors(bossX, bossY, currentTime, {
    laughing: options.laughing,
    isWalking: options.isWalking,
    isSpeaking: options.isSpeaking,
    torsoLeanOverride: options.torsoLeanOverride ?? -0.04,
    crouchAmount: options.crouchAmount,
    shoulderPushX: options.shoulderPushX
  });
  const rot = getGrabArmRotation(
    options.grabArmExtend,
    options.holdingArmored,
    options.grabArmLift,
    currentTime,
    options.grabPullIn ?? 0
  );
  // In 98x60 finalBossGrabArmCanvas: shoulder=(90,20), palm=(24,29) -> local (-66, +9)
  const cos = Math.cos(rot);
  const sin = Math.sin(rot);
  return {
    x: joints.farShoulderWorld.x + (-66 * cos - 9 * sin),
    y: joints.farShoulderWorld.y + (-66 * sin + 9 * cos)
  };
}

/**
 * Draws the Final Boss's far-left reaching/holding arm BEHIND Armored using the single intact
 * final_boss_grab_arm.png sprite (scale = 1, ZERO distortion or swapping!).
 */
export function drawFinalBossGrabArmBack(
  ctx: CanvasRenderingContext2D,
  bossX: number,
  bossY: number,
  currentTime: number,
  options: {
    grabArmExtend: number;
    holdingArmored: boolean;
    grabArmLift?: number;
    grabPullIn?: number;
    armoredGrabX: number;
    armoredGrabY: number;
    laughing: boolean;
    isWalking?: boolean;
    isSpeaking?: boolean;
    torsoLeanOverride?: number;
    crouchAmount?: number;
    shoulderPushX?: number;
  }
): void {
  ensureArmoredBossSpritesPreloaded();
  const usingLeftGrabArm = options.grabArmExtend > 0.05 || options.holdingArmored;
  if (!usingLeftGrabArm || !finalBossGrabArmCanvas) return;

  const isBodyOffscreen = bossX >= 995;
  const joints = getFinalBossJointAnchors(bossX, bossY, currentTime, {
    laughing: options.laughing,
    isWalking: options.isWalking,
    isSpeaking: options.isSpeaking,
    torsoLeanOverride:
      options.torsoLeanOverride ??
      (options.holdingArmored ? -0.04 : -0.56 * options.grabArmExtend),
    crouchAmount: options.crouchAmount,
    shoulderPushX: options.shoulderPushX
  });

  ctx.save();
  ctx.imageSmoothingEnabled = false;
  if (isBodyOffscreen) {
    ctx.beginPath();
    ctx.rect(0, 0, 992, 540);
    ctx.clip();
  }

  if (isBodyOffscreen) {
    const reachT = options.holdingArmored ? 1 : Math.max(0, Math.min(1, options.grabArmExtend));
    const doorEdgeX = 995;
    const targetPalmX = options.armoredGrabX + 10;
    const palmX = doorEdgeX + 20 + (targetPalmX - (doorEdgeX + 20)) * reachT;
    const palmY = options.armoredGrabY - 22;
    ctx.save();
    ctx.translate(Math.round(palmX + 66), Math.round(palmY - 9));
    ctx.rotate(-0.14);
    ctx.drawImage(finalBossGrabArmCanvas, -90, -20);
    ctx.restore();
  } else {
    const rot = getGrabArmRotation(
      options.grabArmExtend,
      options.holdingArmored,
      options.grabArmLift ?? 1,
      currentTime,
      options.grabPullIn ?? 0
    );
    ctx.save();
    ctx.translate(Math.round(joints.farShoulderWorld.x), Math.round(joints.farShoulderWorld.y));
    ctx.rotate(rot);
    ctx.drawImage(finalBossGrabArmCanvas, -90, -20);
    ctx.restore();
  }

  ctx.restore();
}

/**
 * Independent Front Claw Fingers layer carved cleanly from the EXACT SAME final_boss_grab_arm.png sprite
 * and drawn at the exact same shoulder pivot & rotation so fingers wrap Armored's vest seamlessly.
 */
export function drawFinalBossGrabFingersFront(
  ctx: CanvasRenderingContext2D,
  bossX: number,
  bossY: number,
  currentTime: number,
  options: {
    holdingArmored: boolean;
    grabArmLift?: number;
    grabPullIn?: number;
    laughing: boolean;
    isWalking?: boolean;
    isSpeaking?: boolean;
    torsoLeanOverride?: number;
    crouchAmount?: number;
    shoulderPushX?: number;
    squeezeAmount: number;
  }
): void {
  ensureArmoredBossSpritesPreloaded();
  if (!options.holdingArmored || !finalBossGrabFingersOverlayCanvas || bossX >= 995) return;

  const joints = getFinalBossJointAnchors(bossX, bossY, currentTime, {
    laughing: options.laughing,
    isWalking: options.isWalking,
    isSpeaking: options.isSpeaking,
    torsoLeanOverride: options.torsoLeanOverride ?? -0.04,
    crouchAmount: options.crouchAmount,
    shoulderPushX: options.shoulderPushX
  });

  const sq = Math.max(0, Math.min(1, options.squeezeAmount));
  const rot = getGrabArmRotation(
    1,
    true,
    options.grabArmLift ?? 1,
    currentTime,
    options.grabPullIn ?? 0
  );
  const tightenPx = sq > 0.4 ? Math.round(sq * 2) : 0;
  const gripJitter = sq >= 0.55 ? Math.sin(currentTime * 0.05) * 0.7 : 0;

  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.translate(
    Math.round(joints.farShoulderWorld.x + tightenPx + gripJitter),
    Math.round(joints.farShoulderWorld.y)
  );
  ctx.rotate(rot);
  ctx.drawImage(finalBossGrabFingersOverlayCanvas, -90, -20);
  ctx.restore();
}

/**
 * Independent Second Hand Layer rendered directly in CombatCanvas.tsx:
 * Uses ONLY the single consistent final_boss_rip_arm.png sprite (split into Upper Arm + Forearm
 * at 1.15x fixed scale) through ALL phases (Helmet Rip -> Finger Bite -> Blood Drip -> Return)
 * via articulated Shoulder + Elbow pivots so color and shape NEVER change!
 */
export function drawFinalBossSecondArmLayer(
  ctx: CanvasRenderingContext2D,
  bossX: number,
  bossY: number,
  currentTime: number,
  options: {
    armoredX: number;
    armoredY: number;
    armRaiseProgress: number;
    ripHelmetProgress: number;
    biteFingerBloodProgress: number;
    armReturnProgress: number;
    laughing: boolean;
    isWalking?: boolean;
    isSpeaking?: boolean;
    torsoLeanOverride?: number;
    crouchAmount?: number;
    shoulderPushX?: number;
    shoulderLiftY?: number;
  }
): void {
  ensureArmoredBossSpritesPreloaded();
  if (bossX >= 995 || !finalBossRipUpperCanvas || !finalBossRipForearmCanvas) return;

  const raiseP = Math.max(0, Math.min(1, options.armRaiseProgress));
  const ripP = Math.max(0, Math.min(1, options.ripHelmetProgress));
  const bloodP = Math.max(0, Math.min(1, options.biteFingerBloodProgress));
  const returnP = Math.max(0, Math.min(1, options.armReturnProgress));
  const isActive = raiseP > 0 || ripP > 0 || bloodP > 0 || returnP > 0;
  if (!isActive) return;

  const joints = getFinalBossJointAnchors(bossX, bossY, currentTime, {
    laughing: options.laughing,
    isWalking: options.isWalking,
    isSpeaking: options.isSpeaking,
    torsoLeanOverride: options.torsoLeanOverride ?? -0.065,
    crouchAmount: options.crouchAmount,
    shoulderPushX: options.shoulderPushX,
    shoulderLiftY: options.shoulderLiftY
  });
  const sh = joints.nearShoulderWorld;
  const mouth = joints.mouthWorld;

  const easeInOut = (v: number) => {
    const c = Math.max(0, Math.min(1, v));
    return c < 0.5 ? 2 * c * c : 1 - Math.pow(-2 * c + 2, 2) / 2;
  };
  const easeOut = (v: number) => 1 - Math.pow(1 - Math.max(0, Math.min(1, v)), 2);

  // Fixed mirrored TRUE-LEFT-ARM geometry in 100x109 pre-baked canvases:
  // Shoulder (16, 20) -> Elbow (46, 44): L1 = 38.419px
  // Elbow (46, 44) -> Fingertip (88, 102): L2 = 71.610px
  const L1 = 38.419;
  const L2 = 71.610;
  const restUpAng = Math.atan2(44 - 20, 46 - 16);
  const restFoAng = Math.atan2(102 - 44, 88 - 46);

  const restSidePt = { x: sh.x + 22, y: sh.y + 90 };
  const helmetGrabPt = { x: options.armoredX, y: options.armoredY - 62 };
  const helmetWrenchPt = { x: options.armoredX - 4, y: options.armoredY - 92 };
  // Target slightly past mouth so his elbow stays naturally in front of his chest and index/thumb sit right in his fangs
  const biteMouthPt = { x: mouth.x - 14, y: mouth.y - 10 };
  // Armored's open mouth raw (735, 151) maps at squeeze=0.96 to exact world (armoredX - 12.8, armoredY - 50.9);
  // keep claw tip directly vertically above his open mouth at armoredY - 67 so blood pours squarely inside!
  const dripMouthPt = { x: options.armoredX - 12.8, y: options.armoredY - 67 };

  let targetX = restSidePt.x;
  let targetY = restSidePt.y;
  let extraElbowBob = 0;
  // +1 = supinated/side Left Hand (palm & claws curl toward body/mouth); -1 = pronated Left Hand (palm & claws curl DOWN onto helmet & Armored's mouth)
  let rawPronateScaleY = 1;

  if (returnP > 0) {
    // Phase 5: Lower smoothly via Shoulder & Elbow back to resting hip while un-pronating hand cleanly
    const r = easeInOut(returnP);
    const arcLift = Math.sin(r * Math.PI) * 10;
    targetX = dripMouthPt.x + (restSidePt.x - dripMouthPt.x) * r + arcLift;
    targetY = dripMouthPt.y + (restSidePt.y - dripMouthPt.y) * r;
    const flipP = Math.max(0, Math.min(1, (r - 0.18) / 0.38));
    rawPronateScaleY = -Math.cos(flipP * Math.PI);
  } else if (bloodP === 0) {
    if (raiseP < 1) {
      // Phase 1a: Raise smoothly from resting side while pronating wrist palm-down to clamp over Armored's helmet
      const t = easeInOut(raiseP);
      const arcOut = Math.sin(t * Math.PI) * -12;
      const arcUp = Math.sin(t * Math.PI) * -18;
      targetX = restSidePt.x + (helmetGrabPt.x - restSidePt.x) * t + arcOut;
      targetY = restSidePt.y + (helmetGrabPt.y - restSidePt.y) * t + arcUp;
      const flipP = Math.max(0, Math.min(1, (t - 0.30) / 0.36));
      rawPronateScaleY = Math.cos(flipP * Math.PI);
    } else if (ripP < 0.32) {
      // Phase 1b: Clamp firmly onto helmet dome (palm DOWN, 4 fingers over top/front, thumb clamping near side)
      const c = easeOut(ripP / 0.32);
      targetX = helmetGrabPt.x;
      targetY = helmetGrabPt.y + Math.sin(c * Math.PI) * 2;
      rawPronateScaleY = -1;
    } else {
      // Phase 1c: Wrench helmet cleanly upward off Armored's head
      const w = easeOut((ripP - 0.32) / 0.68);
      targetX = helmetGrabPt.x + (helmetWrenchPt.x - helmetGrabPt.x) * w;
      targetY = helmetGrabPt.y + (helmetWrenchPt.y - helmetGrabPt.y) * w;
      rawPronateScaleY = -1;
    }
  } else if (bloodP < 0.24) {
    // Phase 2a: Smooth elbow flex & supination (-1 -> +1) bringing bloody claw directly into Dr. Zero's open fangs
    const t = easeInOut(bloodP / 0.24);
    targetX = helmetWrenchPt.x + (biteMouthPt.x - helmetWrenchPt.x) * t;
    targetY = helmetWrenchPt.y + (biteMouthPt.y - helmetWrenchPt.y) * t + Math.sin(t * Math.PI) * 8;
    const flipP = Math.max(0, Math.min(1, (t - 0.20) / 0.45));
    rawPronateScaleY = -Math.cos(flipP * Math.PI);
  } else if (bloodP < 0.48) {
    // Phase 2b: Bite down gently onto bloody finger
    const biteT = (bloodP - 0.24) / 0.24;
    const chew = Math.sin(biteT * Math.PI * 2) * 2.0;
    targetX = biteMouthPt.x;
    targetY = biteMouthPt.y + chew;
    rawPronateScaleY = 1;
  } else {
    // Phase 3: Articulated Shoulder + Elbow extension outward & pronate (+1 -> -1) so bloody claws drip DOWN straight into Armored's mouth!
    const t = easeInOut(Math.min(1, (bloodP - 0.48) / 0.22));
    const arcX = Math.sin(t * Math.PI) * -10;
    const arcY = Math.sin(t * Math.PI) * -12;
    targetX = biteMouthPt.x + (dripMouthPt.x - biteMouthPt.x) * t + arcX;
    targetY = biteMouthPt.y + (dripMouthPt.y - biteMouthPt.y) * t + arcY;
    const flipP = Math.max(0, Math.min(1, (t - 0.22) / 0.45));
    rawPronateScaleY = Math.cos(flipP * Math.PI);
    if (bloodP >= 0.68) {
      extraElbowBob = Math.sin(currentTime * 0.012) * 0.014;
    }
  }

  const pronateScaleY =
    Math.abs(rawPronateScaleY) < 0.34 ? (rawPronateScaleY >= 0 ? 0.34 : -0.34) : rawPronateScaleY;

  // Exact analytical 2-bone elbow-down IK with strict fixed L1 & L2 (zero length distortion!)
  const rawDx = targetX - sh.x;
  const rawDy = targetY - sh.y;
  const rawDist = Math.hypot(rawDx, rawDy) || 1;
  const maxReach = bloodP >= 0.48 && returnP === 0 ? L1 + L2 - 0.1 : L1 + L2 - 1.5;
  const clampedDist = Math.max(Math.abs(L2 - L1) + 2, Math.min(maxReach, rawDist));
  const dirAng = Math.atan2(rawDy, rawDx);

  const cosAlpha = Math.max(
    -1,
    Math.min(1, (L1 * L1 + clampedDist * clampedDist - L2 * L2) / (2 * L1 * clampedDist))
  );
  const alpha = Math.acos(cosAlpha);
  const shoulderAbsAng = dirAng - alpha;
  const elbowX = sh.x + Math.cos(shoulderAbsAng) * L1;
  const elbowY = sh.y + Math.sin(shoulderAbsAng) * L1;

  const clampedTipX = sh.x + (rawDx / rawDist) * clampedDist;
  const clampedTipY = sh.y + (rawDy / rawDist) * clampedDist;
  const forearmAbsAng = Math.atan2(clampedTipY - elbowY, clampedTipX - elbowX) + extraElbowBob;

  ctx.save();
  ctx.imageSmoothingEnabled = false;

  // 1) Upper Arm rotated cleanly around Shoulder pivot (16, 20) at exact 1:1 scale
  ctx.save();
  ctx.translate(Math.round(sh.x), Math.round(sh.y));
  ctx.rotate(shoulderAbsAng - restUpAng);
  ctx.drawImage(finalBossRipUpperCanvas, -16, -20);
  ctx.restore();

  // 2) Forearm + Left Claw rotated around Elbow pivot (46, 44) with forearm-aligned pronation
  ctx.save();
  ctx.translate(Math.round(elbowX), Math.round(elbowY));
  ctx.rotate(forearmAbsAng);
  ctx.scale(1, pronateScaleY);
  ctx.rotate(-restFoAng);
  ctx.drawImage(finalBossRipForearmCanvas, -46, -44);
  ctx.restore();

  const tipX = Math.round(elbowX + Math.cos(forearmAbsAng) * L2);
  const tipY = Math.round(elbowY + Math.sin(forearmAbsAng) * L2);

  // Crimson blood bead once bitten (bloodP >= 0.34)
  if (bloodP >= 0.34 && returnP === 0) {
    ctx.fillStyle = '#991b1b';
    ctx.beginPath();
    ctx.arc(tipX, tipY + 1, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fca5a5';
    ctx.fillRect(tipX - 1.5, tipY - 0.5, 3, 3);
  }

  // Steady crimson blood droplets falling straight from fingertip cleanly into Armored's wide-open mouth!
  if (bloodP >= 0.58 && returnP === 0) {
    const dropPhase = (currentTime * 0.011) % 1;
    for (let d = 0; d < 4; d++) {
      const dp = (dropPhase + d * 0.25) % 1;
      const dx = tipX + (d % 2 === 0 ? -1.0 : 1.0);
      const dy = tipY + 2 + dp * 15;
      ctx.fillStyle = d % 2 === 0 ? '#dc2626' : '#ef4444';
      ctx.beginPath();
      ctx.ellipse(dx, dy, 2.4, 3.8, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.restore();
}

export function drawFinalBossColossus(
  ctx: CanvasRenderingContext2D,
  bossX: number,
  bossY: number,
  currentTime: number,
  options: {
    grabArmExtend: number;
    holdingArmored: boolean;
    armoredGrabX: number;
    armoredGrabY: number;
    ripHelmetProgress: number;
    biteFingerBloodProgress: number;
    laughing: boolean;
    isWalking?: boolean;
    isSpeaking?: boolean;
    armRaiseProgress?: number;
    armReturnProgress?: number;
    turnScaleX?: number;
    squeezeAmount?: number;
    torsoLeanOverride?: number;
    crouchAmount?: number;
    shoulderPushX?: number;
    shoulderLiftY?: number;
    headTiltOverride?: number;
    stompDustAlpha?: number;
    walkLegSwing?: number;
    walkBobOverride?: number;
    walkSwingLift?: number;
    backLegRotOverride?: number;
    frontLegRotOverride?: number;
  }
): void {
  ensureArmoredBossSpritesPreloaded();

  const armRaiseP = options.armRaiseProgress ?? (options.ripHelmetProgress > 0 ? 1 : 0);
  const armReturnP = options.armReturnProgress ?? 0;
  const usingLeftGrabArm = options.grabArmExtend > 0.05 || options.holdingArmored;
  const usingRightRipArm =
    armRaiseP > 0 || options.ripHelmetProgress > 0 || options.biteFingerBloodProgress > 0 || armReturnP > 0;
  // Smooth turn-around multiplier: +1 = facing LEFT toward player/Armored, -1 = facing RIGHT toward supermarket door
  const rawTurn = options.turnScaleX ?? 1;
  const turnScaleX = Math.abs(rawTurn) < 0.28 ? (rawTurn >= 0 ? 0.28 : -0.28) : rawTurn;
  // When walking out rightward through the open doorway, allow body to walk cleanly past x=995 (clipped at door edge) instead of vanishing abruptly!
  const isExitingRight = turnScaleX < 0;
  const bodyVisible = isExitingRight ? bossX < 1090 : bossX < 995;

  const isWalking =
    options.isWalking !== undefined
      ? options.isWalking
      : bodyVisible && (bossX > 916 || (options.laughing && bossX > 918));
  const stride = isWalking ? (bossX / 76) * Math.PI * 2 : 0;
  const walkBob =
    options.walkBobOverride !== undefined
      ? options.walkBobOverride
      : isWalking
      ? Math.abs(Math.sin(stride)) * 1.6
      : 0;

  // Calm, commanding breathing for upper body — unified across torso/head/arms so ZERO seams split!
  const breathCycle = Math.sin(currentTime * 0.0026);
  const crouchAmt = Math.max(0, Math.min(1, options.crouchAmount ?? 0));
  const crouchDropY = crouchAmt * 26;
  const laughShake = options.laughing ? Math.sin(currentTime * 0.032) * 1.8 : 0;
  const breathLiftY = isWalking ? 0 : -breathCycle * 1.1;
  const upperOffsetY = breathLiftY + laughShake + (options.shoulderLiftY ?? 0);

  // Coupled full-body torso lean (driven by lunge, wrench recoil, crouch grab, or steady commanding posture)
  const torsoLean =
    options.torsoLeanOverride ??
    (options.laughing
      ? 0.045 + Math.sin(currentTime * 0.025) * 0.02
      : usingRightRipArm
      ? -0.065
      : options.holdingArmored
      ? -0.02
      : 0);
  const shoulderPushX = options.shoulderPushX ?? 0;

  // Calm, menacing head tilt (no jerky wobble when standing still or speaking)
  let headTilt = -0.02 + breathCycle * 0.014;
  if (options.headTiltOverride !== undefined) {
    headTilt = options.headTiltOverride;
  } else if (options.isSpeaking) {
    headTilt = -0.025 + breathCycle * 0.014 + Math.sin(currentTime * 0.006) * 0.018;
  } else if (options.laughing) {
    headTilt = 0.1 + Math.sin(currentTime * 0.028) * 0.04;
  } else if (options.biteFingerBloodProgress > 0.18 && options.biteFingerBloodProgress < 0.56) {
    const biteSnap =
      options.biteFingerBloodProgress > 0.34 && options.biteFingerBloodProgress < 0.50
        ? Math.sin(((options.biteFingerBloodProgress - 0.34) / 0.16) * Math.PI) * -0.08
        : 0;
    headTilt = -0.14 + biteSnap;
  } else if (usingRightRipArm) {
    headTilt = -0.085;
  }

  ctx.save();
  ctx.imageSmoothingEnabled = false;
  if (isExitingRight) {
    // Clip smoothly at supermarket door interior edge as he walks into the open exit
    ctx.beginPath();
    ctx.rect(0, 0, 994, 540);
    ctx.clip();
  }
  // Root stays planted on the floor (only walkBob shifts vertically)
  ctx.translate(Math.round(bossX), Math.round(bossY + walkBob));

  if (bodyVisible) {
    // Massive ground shadow anchored firmly beneath planted feet
    ctx.fillStyle = 'rgba(0, 0, 0, 0.72)';
    ctx.beginPath();
    ctx.ellipse(0, 78 - walkBob * 0.5, 68, 18, 0, 0, Math.PI * 2);
    ctx.fill();

    // Heavy footstep stomp dust puff when planting front boot during step-in or walk steps
    const walkStepImpact = isWalking && Math.abs(Math.cos(stride)) < 0.24 ? 0.45 : 0;
    const dustAlpha = Math.max(options.stompDustAlpha ?? 0, walkStepImpact);
    if (dustAlpha > 0.05) {
      ctx.save();
      ctx.globalAlpha = Math.min(0.85, dustAlpha);
      ctx.fillStyle = '#cbd5e1';
      for (let d = -2; d <= 2; d++) {
        const dx = d * 18 + (turnScaleX > 0 ? -18 : 18);
        const dy = 78 - Math.abs(d) * 2.5 - walkBob * 0.5;
        ctx.beginPath();
        ctx.ellipse(dx, dy, 10 - Math.abs(d) * 1.4, 5, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // Grounded leg stances: feet stay 100% locked solid on floor during dialogue/idle (ZERO foot tremble or floor slide!)
    const backLegRot =
      options.backLegRotOverride !== undefined
        ? options.backLegRotOverride
        : options.walkLegSwing !== undefined
        ? options.walkLegSwing
        : isWalking
        ? -0.14 + Math.sin(stride) * 0.16
        : -0.18 * crouchAmt;
    const frontLegRot =
      options.frontLegRotOverride !== undefined
        ? options.frontLegRotOverride
        : options.walkLegSwing !== undefined
        ? -options.walkLegSwing
        : isWalking
        ? 0.18 - Math.sin(stride) * 0.16
        : 0.18 * crouchAmt;
    const legLead =
      options.backLegRotOverride !== undefined && options.frontLegRotOverride !== undefined
        ? (options.backLegRotOverride + 0.14) - (options.frontLegRotOverride - 0.18)
        : options.walkLegSwing ?? (isWalking ? Math.sin(stride) * 0.16 : 0);
    const farArmIdleRot =
      options.backLegRotOverride !== undefined || options.walkLegSwing !== undefined || isWalking
        ? -legLead * 0.55
        : breathCycle * 0.015;
    const nearArmIdleRot =
      options.backLegRotOverride !== undefined || options.walkLegSwing !== undefined || isWalking
        ? legLead * 0.55
        : options.laughing
        ? -0.08 + breathCycle * 0.02
        : breathCycle * 0.02;

    const drawPart = (
      part: HTMLCanvasElement | null,
      rx: number,
      ry: number,
      ang: number,
      liftY = 0,
      pushX = 0
    ) => {
      if (!part) return;
      const p = FZ_PT(rx, ry);
      ctx.save();
      ctx.translate(p.x + pushX, p.y + liftY);
      ctx.rotate(ang);
      ctx.scale(COLOSSUS_SCALE, COLOSSUS_SCALE);
      ctx.drawImage(part, -rx, -ry);
      ctx.restore();
    };

    const hipCenter = FZ_PT(75, 140);

    ctx.save();
    ctx.scale(turnScaleX, 1);

    // 1. Back & Front legs (keep planted support sole anchored on floor while ONLY the stepping leg clears ground)
    const swingLift = options.walkSwingLift ?? 0;
    const backStepLiftY = swingLift > 0 ? -Math.abs(swingLift) * 5.5 : 0;
    const frontStepLiftY = swingLift < 0 ? -Math.abs(swingLift) * 5.5 : 0;
    const isFootDrivenWalk = options.backLegRotOverride !== undefined || options.walkLegSwing !== undefined;
    const legHipDropY = isFootDrivenWalk ? crouchDropY * 0.15 : crouchDropY * 0.82;
    drawPart(finalBossZeroBackLegCanvas, 52, 152, backLegRot, legHipDropY + backStepLiftY);
    drawPart(finalBossZeroFrontLegCanvas, 98, 152, frontLegRot, legHipDropY + frontStepLiftY);

    // 2. Unified Upper Body transform (Far Arm + Torso + Head + Near Arm pivot TOGETHER from hips — ZERO chest/arm splits!)
    ctx.save();
    ctx.translate(hipCenter.x + shoulderPushX * 0.45, hipCenter.y + crouchDropY + upperOffsetY);
    ctx.rotate(torsoLean);
    ctx.translate(-hipCenter.x, -hipCenter.y);

    // 2a. Far-left idle arm (drawn behind torso inside the exact same hip-pivot so shoulder stays 100% locked!)
    if (!usingLeftGrabArm) {
      drawPart(finalBossZeroFarArmCanvas, 39, 54, farArmIdleRot);
    }

    // 2b. Solid Torso (no non-uniform chest squash/stretch so chest & coat edges stay razor-tight with zero gaps!)
    if (finalBossZeroTorsoNoArmsCanvas) {
      ctx.save();
      ctx.translate(0, FZ_OFF_Y);
      ctx.scale(COLOSSUS_SCALE, COLOSSUS_SCALE);
      ctx.drawImage(finalBossZeroTorsoNoArmsCanvas, -75, 0);
      ctx.restore();
    }

    // 2c. Articulated Head (facing LEFT toward Player & Armored when turnScaleX > 0, RIGHT toward door when < 0!)
    if (finalBossZeroHeadCanvas) {
      const neck = FZ_PT(74, 48);
      ctx.save();
      ctx.translate(neck.x, neck.y);
      ctx.rotate(headTilt);
      ctx.scale(COLOSSUS_SCALE, COLOSSUS_SCALE);
      ctx.drawImage(finalBossZeroHeadCanvas, -74, -48);

      // Sinister glowing crimson eye pulse on his left-turned eyes (59,37 and 69,37 in flipped 150x240)
      const eyePulse = (options.isSpeaking ? 0.72 : 0.55) + 0.45 * Math.sin(currentTime * 0.01);
      ctx.fillStyle = `rgba(239, 68, 68, ${0.48 * eyePulse})`;
      ctx.beginPath();
      ctx.arc(59 - 74, 37 - 48, 3.3, 0, Math.PI * 2);
      ctx.arc(69 - 74, 37 - 48, 3.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fecaca';
      ctx.fillRect(59 - 74 - 0.8, 37 - 48 - 0.8, 1.5, 1.5);
      ctx.fillRect(69 - 74 - 0.8, 37 - 48 - 0.8, 1.5, 1.5);
      ctx.restore();
    }

    // 2d. Near-right idle arm (drawn at his side ONLY when the independent Second Hand layer is inactive)
    if (!usingRightRipArm) {
      drawPart(finalBossZeroNearArmCanvas, 111, 54, nearArmIdleRot);
    }

    ctx.restore(); // undo torsoLean
    ctx.restore(); // undo turnScaleX
  }

  ctx.restore();
}

/** Placeholder fallen infected squad corpses on supermarket floor for Night 15 intro (awaiting Night 13/14 sprites) */
export function drawFallenSquadCorpse(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  variant: number
): void {
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));

  ctx.fillStyle = 'rgba(127, 29, 29, 0.72)';
  ctx.beginPath();
  ctx.ellipse(0, 4, 24, 9, 0.08 * (variant % 2 === 0 ? 1 : -1), 0, Math.PI * 2);
  ctx.fill();

  ctx.rotate(variant % 2 === 0 ? -0.18 : 0.16);
  ctx.fillStyle = variant % 2 === 0 ? '#3f4e41' : '#374151';
  ctx.fillRect(-18, -6, 28, 12);
  ctx.fillStyle = '#1f2937';
  ctx.fillRect(8, -5, 13, 10);
  ctx.fillStyle = '#4d7c4f';
  ctx.beginPath();
  ctx.arc(-20, -1, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#991b1b';
  ctx.fillRect(-16, -3, 5, 4);

  ctx.restore();
}
