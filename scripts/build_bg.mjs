import fs from "fs";
import { PNG } from "pngjs";

const rawData = fs.readFileSync("public/assets/images/reference_raw.png");
const src = PNG.sync.read(rawData);
const W = src.width; // 624
const H = src.height; // 336

const dst = new PNG({ width: W, height: H });
src.data.copy(dst.data);

function getPixel(x, y) {
  x = Math.max(0, Math.min(W - 1, Math.round(x)));
  y = Math.max(0, Math.min(H - 1, Math.round(y)));
  const idx = (y * W + x) * 4;
  return [src.data[idx], src.data[idx+1], src.data[idx+2], src.data[idx+3]];
}

function setPixel(x, y, r, g, b, a = 255) {
  if (x < 0 || x >= W || y < 0 || y >= H) return;
  const idx = (y * W + x) * 4;
  dst.data[idx] = Math.max(0, Math.min(255, Math.round(r)));
  dst.data[idx+1] = Math.max(0, Math.min(255, Math.round(g)));
  dst.data[idx+2] = Math.max(0, Math.min(255, Math.round(b)));
  dst.data[idx+3] = a;
}

// 1. Shift the Rear Shopping Carts Left to x: 115..175 (Single Column)
// Moving barricade back to the left as requested ("راجع لاعب والحصن الى وراء يسارا قليلا")
const shiftLeft = 20;

// Clean rear carts source from unlit section (y: 95..135)
for (let y = 70; y < H; y++) {
  for (let x = 115; x <= 175; x++) {
    const srcX = x + shiftLeft; // 135..195
    let srcY = y;
    if (y >= 180 && y <= 245) {
      srcY = 95 + ((y - 180) % 40);
    }
    const [r, g, b, a] = getPixel(srcX, srcY);
    setPixel(x, y, r, g, b, a);
  }
}

// Crisp steel front rim & wheels along the right edge of this single cart column (x: 173..175)
for (let y = 80; y < H; y++) {
  const isWheelY = y % 38 >= 32;
  if (isWheelY) {
    // Caster wheel rim
    setPixel(174, y, 20, 24, 30);
    setPixel(175, y, 15, 18, 22);
  } else {
    // Vertical wire rim frame
    setPixel(173, y, 90, 100, 115);
    setPixel(174, y, 140, 150, 165);
    setPixel(175, y, 40, 48, 58);
  }
}

// 2. Clean left floor behind player (x: 16 to 115, y: 92 to 248)
// Moves the standing area behind the shifted carts
for (let y = 92; y < 248; y++) {
  for (let x = 16; x < 115; x++) {
    const inButton = (x >= 16 && x <= 65 && y >= 90 && y <= 245);
    const inPlayer = (x >= 65 && x <= 115 && y >= 155 && y <= 235);
    if (!inButton && !inPlayer) continue;

    const donorX = 64 + ((x - 16) % 24);
    const donorY = 104 + ((y - 92) % 36);
    const [r, g, b, a] = getPixel(donorX, donorY);
    setPixel(x, y, r, g, b, a);
  }
}

// 3. Wall Coolers (y: 0..104, x: 260..604)
// Extend commercial coolers so they start right after the shifted carts (x >= 240)
for (let y = 0; y < 104; y++) {
  for (let x = 176; x < 335; x++) {
    const donorX = 336 + ((x - 176) % 96);
    const [r, g, b, a] = getPixel(donorX, y);
    setPixel(x, y, r, g, b, a);
  }
  for (let x = 550; x < 604; x++) {
    const donorX = 496 + ((x - 550) % 48);
    const [r, g, b, a] = getPixel(donorX, y);
    setPixel(x, y, r, g, b, a);
  }
}

// 4. Fill Floor from x: 176 to 604 with 100% Clean Supermarket Floor Tiles
// This completely DELETES the front column of carts (x: 176 to 264)
// and gives a massive, expansive aisle up to x = 604!
const y0 = 104;
const tw = 24;
const th = 18;

// Pristine clean tile donors
const cleanTileDonors = [
  { k: 4, m: 1 }, { k: 4, m: 2 }, { k: 4, m: 3 },
  { k: 5, m: 1 }, { k: 5, m: 2 }, { k: 5, m: 3 },
  { k: 6, m: 1 }, { k: 6, m: 2 }, { k: 6, m: 3 },
  { k: 7, m: 1 }, { k: 7, m: 2 }, { k: 7, m: 3 }
];

const startX = 176;
const numCols = Math.ceil((604 - startX) / tw);

for (let k = 0; k < 13; k++) {
  const rowY = y0 + k * th;
  const depthFactor = 0.94 + (k / 12) * 0.08;

  for (let col = 0; col < numCols; col++) {
    const colX = startX + col * tw;
    if (colX >= 604 || rowY >= H) continue;

    const donorK = Math.min(7, Math.max(4, k));
    const donorM = (col * 3 + k * 7) % 3 + 1;
    const donorX = 264 + donorM * tw;
    const donorY = y0 + donorK * th;

    for (let dy = 0; dy < th; dy++) {
      for (let dx = 0; dx < tw; dx++) {
        if (colX + dx >= 604 || rowY + dy >= H) continue;
        const [r, g, b, a] = getPixel(donorX + dx, donorY + dy);
        setPixel(colX + dx, rowY + dy, r * depthFactor, g * depthFactor, b * depthFactor, a);
      }
    }
  }
}

// 5. Shortened Entrance Doorway on the far right (x: 604 to 624)
const doorX = 604;
for (let y = 0; y < H; y++) {
  for (let x = doorX; x < W; x++) {
    if (x === doorX || x === doorX + 1) {
      setPixel(x, y, 42, 50, 62);
    } else if (y < 14) {
      setPixel(x, y, 22, 28, 38);
    } else if (y < 28) {
      if (y >= 17 && y <= 25 && x >= doorX + 4 && x <= W - 4) {
        setPixel(x, y, 34, 197, 94);
      } else {
        setPixel(x, y, 24, 32, 42);
      }
    } else if (y < 104) {
      const isFrame = (x === doorX + 2 || x === W - 2 || y === 102 || y === 103);
      if (isFrame) {
        setPixel(x, y, 55, 65, 80);
      } else {
        setPixel(x, y, 12, 16, 24);
      }
    } else {
      if (x < doorX + 5) {
        const stripe = Math.floor((y - 104) / 8) % 2 === 0;
        if (stripe) {
          setPixel(x, y, 234, 179, 8);
        } else {
          setPixel(x, y, 30, 30, 36);
        }
      } else {
        const isRib = y % 4 === 0;
        if (isRib) {
          setPixel(x, y, 28, 32, 40);
        } else {
          setPixel(x, y, 18, 22, 28);
        }
      }
    }
  }
}

// 6. Save updated backgrounds
const outBuffer = PNG.sync.write(dst);
fs.writeFileSync("public/assets/images/supermarket_replica_bg.png", outBuffer);
fs.writeFileSync("src/assets/images/supermarket_exact_bg.png", outBuffer);
console.log("Successfully rebuilt background: front cart column deleted, rear carts shifted left, floor extended!");
