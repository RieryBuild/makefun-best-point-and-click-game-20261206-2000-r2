// scene.js — paints the two scenes. Kitchen: warm amber cottage interior
// (plaster wall, wood floor, stone hearth, hanging herbs). Clearing: violet
// moonlit forest (stars, moon, fireflies, glowing moonpetals, stream).
// Every scatter is seeded, so a ?shot= render is deterministic.
import { PALETTE as P, W, H, GROUND_Y } from './config.js';
import { vgrad, glow, rrect, ell, wood, stone, plaster, grass, shadeColor, shadow, vignette } from './draw.js';
import { mulberry32 } from './random.js';

export function paintScene(ctx, world) {
  if (world.scene === 'clearing') paintClearing(ctx, world);
  else paintKitchen(ctx, world);
}

// ---- KITCHEN -------------------------------------------------------------
function paintKitchen(ctx, world) {
  // Wall + floor.
  plaster(ctx, 0, 0, W, GROUND_Y, P.kitchenWall, P.kitchenWallDark, 13);
  wood(ctx, 0, GROUND_Y, W, 80, P.kitchenFloor, P.kitchenFloorDark, 21, 4);
  // Ceiling beam with hanging herbs.
  ctx.fillStyle = P.wood;
  ctx.fillRect(0, 0, W, 26);
  wood(ctx, 0, 0, W, 26, P.wood, '#4a2c14', 23, 1);
  paintHerbs(ctx, 300, 26);
  paintHerbs(ctx, 700, 26);
  paintHerbs(ctx, 1020, 26);

  paintWindow(ctx, world);
  paintHearth(ctx, world);
  paintRecipeCard(ctx);
  paintShelf(ctx, world);
  paintBasket(ctx, world);
  paintBench(ctx, world);
  paintDoor(ctx, world, 'kitchen');
  paintRug(ctx);
  // Warm light pool from the hearth (lit or banked).
  if (world.hearthLit) glow(ctx, 640, 420, 320, '#ffb347', 0.35);
  else glow(ctx, 640, 420, 200, '#ff9a2e', 0.10);
  vignette(ctx, W, GROUND_Y + 80, 0.2);
}

function paintHerbs(ctx, x, y) {
  // Dried herb strings: green-brown bundles tied with twine.
  for (let i = 0; i < 3; i += 1) {
    const hx = x + i * 14;
    ctx.strokeStyle = '#c9a86a';
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(hx, y); ctx.lineTo(hx, y + 26); ctx.stroke();
    ell(ctx, hx, y + 38, 6, 14, i % 2 ? '#5a6b3a' : '#6b7a45');
    ell(ctx, hx, y + 52, 5, 10, i % 2 ? '#6b7a45' : '#4a5a30');
  }
}

function paintWindow(ctx, world) {
  const x = 90, y = 110, w = 180, h = 190;
  // Night sky outside + moon + fireflies.
  vgrad(ctx, x, y, w, h, '#141736', '#2c2f5e');
  const rnd = mulberry32(31);
  ctx.fillStyle = '#fff';
  for (let i = 0; i < 24; i += 1) {
    ctx.globalAlpha = 0.4 + rnd() * 0.6;
    ctx.fillRect(x + 8 + rnd() * (w - 16), y + 8 + rnd() * (h - 16), 2, 2);
  }
  ctx.globalAlpha = 1;
  ell(ctx, x + 130, y + 42, 20, 20, P.moon);
  ell(ctx, x + 122, y + 36, 18, 18, '#141736');
  for (let i = 0; i < 4; i += 1) {
    const fx = x + 20 + rnd() * 120;
    const fy = y + 90 + rnd() * 80;
    glow(ctx, fx, fy, 10, P.firefly, 0.8);
  }
  // Wooden frame + crossbars + sill.
  ctx.strokeStyle = P.wood;
  ctx.lineWidth = 10;
  ctx.strokeRect(x, y, w, h);
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y); ctx.lineTo(x + w / 2, y + h);
  ctx.moveTo(x, y + h / 2); ctx.lineTo(x + w, y + h / 2);
  ctx.stroke();
  ctx.fillStyle = P.woodLight;
  ctx.fillRect(x - 8, y + h, w + 16, 12);
}

function paintHearth(ctx, world) {
  const x = 480, y = 300, w = 320, h = 260;
  // Stone arch surround.
  stone(ctx, x, y, w, h, P.hearthStone, '#4a4642', 41);
  // Firebox opening.
  ctx.fillStyle = '#17120e';
  rrect(ctx, x + 50, y + 70, w - 100, h - 70, 12);
  ctx.fill();
  // Mantel shelf + jars (jars sit ON the mantel, bottoms touching its top).
  wood(ctx, x - 10, y - 14, w + 20, 22, P.woodLight, P.wood, 43, 1);
  ell(ctx, x + 60, y - 28, 12, 16, '#7a6a8a');
  ell(ctx, x + 100, y - 24, 9, 13, '#8a7a5a');
  ell(ctx, x + 250, y - 26, 11, 15, '#5a7a6a');
  // Fire (lit) or cold ash (unlit).
  const fx = x + w / 2;
  const fy = y + h - 30;
  if (world.hearthLit) {
    glow(ctx, fx, fy - 30, 130, P.hearthFire, 0.5);
    // Flame tongues (three layered, flicker by world.time).
    const t = world.time;
    for (let i = 0; i < 3; i += 1) {
      const wob = Math.sin(t * 3 + i * 2) * 6;
      ctx.fillStyle = i === 0 ? P.hearthEmber : i === 1 ? P.hearthFire : '#ffd76a';
      ctx.beginPath();
      ctx.moveTo(fx - 34 + i * 18 + wob, fy);
      ctx.quadraticCurveTo(fx - 20 + i * 10 + wob, fy - 70 - i * 8, fx + wob, fy - 96 - i * 10);
      ctx.quadraticCurveTo(fx + 26 - i * 10 + wob, fy - 60, fx + 30 - i * 16 + wob, fy);
      ctx.closePath();
      ctx.fill();
    }
    // Logs.
    ctx.strokeStyle = '#3a2412';
    ctx.lineWidth = 10;
    ctx.beginPath(); ctx.moveTo(fx - 40, fy - 6); ctx.lineTo(fx + 40, fy - 14); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(fx - 40, fy - 14); ctx.lineTo(fx + 40, fy - 6); ctx.stroke();
    // Embers.
    const rnd = mulberry32(47);
    for (let i = 0; i < 8; i += 1) {
      ell(ctx, fx - 40 + rnd() * 80, fy - 4 - rnd() * 10, 3, 2, i % 2 ? '#ff6a2e' : '#ffd76a');
    }
  } else {
    ell(ctx, fx, fy - 8, 46, 10, '#2a2320');
    ell(ctx, fx - 20, fy - 12, 14, 5, '#3a3230');
    ell(ctx, fx + 22, fy - 10, 12, 5, '#3a3230');
  }
  // Cauldron on the firebox lip.
  const cx = x + 80, cy = y + h - 78;
  ctx.fillStyle = P.cauldron;
  ctx.beginPath();
  ctx.ellipse(cx, cy + 34, 80, 44, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(cx - 80, cy - 6, 160, 40);
  ell(ctx, cx, cy - 6, 80, 16, '#3a3540');
  // Brew surface: dark water, silver when petal added, green-gold when brewed.
  let brew = '#1e1a24';
  if (world.cauldronAdded && world.stirs < 3) brew = '#8fa8d8';
  if (world.stirs >= 3) brew = P.cauldronBrew;
  ell(ctx, cx, cy - 6, 70, 11, brew);
  if (world.stirs >= 3) glow(ctx, cx, cy - 10, 70, P.cauldronBrew, 0.5);
  // Cauldron legs + handle.
  ctx.strokeStyle = P.cauldron;
  ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(cx - 60, cy + 70); ctx.lineTo(cx - 66, cy + 92); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx + 60, cy + 70); ctx.lineTo(cx + 66, cy + 92); ctx.stroke();
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(cx, cy - 10, 84, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
  // Steam wisps when the brew is hot.
  if (world.hearthLit && world.cauldronAdded) {
    ctx.strokeStyle = 'rgba(240,240,255,0.35)';
    ctx.lineWidth = 3;
    for (let i = 0; i < 3; i += 1) {
      const sx = cx - 30 + i * 30;
      const sway = Math.sin(world.time * 1.5 + i * 2) * 6;
      ctx.beginPath();
      ctx.moveTo(sx, cy - 14);
      ctx.quadraticCurveTo(sx + sway, cy - 40, sx - sway, cy - 62);
      ctx.stroke();
    }
  }
}

function paintRecipeCard(ctx) {
  const x = 800, y = 185, w = 78, h = 104;
  ctx.fillStyle = P.parchment;
  rrect(ctx, x, y, w, h, 4);
  ctx.fill();
  ctx.strokeStyle = P.parchmentDark;
  ctx.lineWidth = 1;
  ctx.strokeRect(x + 3, y + 3, w - 6, h - 6);
  ctx.fillStyle = P.ink;
  ctx.font = 'bold 11px Georgia, serif';
  ctx.fillText('RECIPE', x + 12, y + 20);
  ctx.fillStyle = '#5a4a32';
  for (let i = 0; i < 5; i += 1) ctx.fillRect(x + 10, y + 30 + i * 12, w - 20 - (i % 2) * 10, 2);
  // Pin.
  ell(ctx, x + w / 2, y + 4, 4, 4, '#c0392b');
}

function paintShelf(ctx, world) {
  const x = 880, y = 130, w = 220, h = 130;
  wood(ctx, x, y + 90, w, 14, P.woodLight, P.wood, 53, 1);
  wood(ctx, x, y + 170, w, 14, P.woodLight, P.wood, 59, 1);
  // Jars on the top shelf.
  ell(ctx, x + 40, y + 66, 14, 20, '#7a6a8a');
  ell(ctx, x + 80, y + 70, 11, 16, '#8a7a5a');
  // Flint (grey stone) + vial (glass) on the lower shelf — takeable.
  if (!world.flintTaken) {
    ctx.fillStyle = '#8d8d94';
    ctx.beginPath();
    ctx.moveTo(x + 130, y + 150); ctx.lineTo(x + 158, y + 146); ctx.lineTo(x + 166, y + 166); ctx.lineTo(x + 136, y + 172);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#6a6a72';
    ctx.fillRect(x + 140, y + 156, 16, 3);
  }
  if (!world.vialTaken) {
    ctx.fillStyle = 'rgba(159,195,216,0.85)';
    rrect(ctx, x + 185, y + 138, 16, 32, 5);
    ctx.fill();
    ctx.fillStyle = '#5a7a8a';
    ctx.fillRect(x + 188, y + 132, 10, 8);
  }
}

function paintBasket(ctx, world) {
  const x = 96, y = 470, w = 150, h = 90;
  // Wicker basket: brown body + weave lines.
  ctx.fillStyle = '#8a6a3a';
  ctx.beginPath();
  ctx.moveTo(x, y + 10); ctx.lineTo(x + w, y + 10); ctx.lineTo(x + w - 12, y + h); ctx.lineTo(x + 12, y + h);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#6b4f2a';
  ctx.lineWidth = 2;
  for (let i = 1; i < 4; i += 1) {
    ctx.beginPath(); ctx.moveTo(x + 6, y + 10 + i * 20); ctx.lineTo(x + w - 6, y + 10 + i * 20); ctx.stroke();
  }
  // Rowan berries (red dots) — gone once taken.
  if (!world.berryTaken) {
    const rnd = mulberry32(61);
    for (let i = 0; i < 9; i += 1) {
      ell(ctx, x + 18 + rnd() * (w - 36), y + 2 + rnd() * 14, 6, 6, i % 3 ? '#c0392b' : '#e74c3c');
    }
  }
}

function paintBench(ctx, world) {
  // Workbench under the shelf: mortar + pestle, journal book.
  const x = 900, y = 420, w = 200, h = 100;
  wood(ctx, x, y, w, 16, P.woodLight, P.wood, 67, 1);
  ctx.fillStyle = P.wood;
  ctx.fillRect(x + 10, y + 16, 12, 60);
  ctx.fillRect(x + w - 22, y + 16, 12, 60);
  // Stone mortar + pestle.
  ell(ctx, x + 60, y - 6, 30, 18, '#8d8d94');
  ell(ctx, x + 60, y - 10, 26, 8, '#6a6a72');
  if (world.petalGround) ell(ctx, x + 60, y - 10, 20, 5, '#b9c8e8');
  ctx.strokeStyle = '#6a6a72';
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(x + 82, y - 26); ctx.lineTo(x + 96, y - 6); ctx.stroke();
  // Field journal (book, bottom right of bench).
  ctx.fillStyle = '#5a3a6a';
  rrect(ctx, x + 130, y - 22, 56, 40, 3);
  ctx.fill();
  ctx.fillStyle = P.parchment;
  rrect(ctx, x + 134, y - 18, 48, 32, 2);
  ctx.fill();
  ctx.fillStyle = P.ink;
  ctx.font = '9px Georgia, serif';
  ctx.fillText('journal', x + 140, y - 2);
}

function paintDoor(ctx, world, scene) {
  if (scene === 'kitchen') {
    const x = 1120, y = 280, w = 120, h = 280;
    wood(ctx, x, y, w, h, P.wood, '#4a2c14', 71, 4);
    ctx.strokeStyle = '#3a2210';
    ctx.lineWidth = 4;
    ctx.strokeRect(x, y, w, h);
    // Round window: violet night + moon.
    ell(ctx, x + w / 2, y + 70, 26, 26, '#2c2f5e');
    ell(ctx, x + w / 2 + 6, y + 62, 12, 12, P.moon);
    ctx.strokeStyle = P.gold;
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(x + w / 2, y + 70, 26, 0, Math.PI * 2); ctx.stroke();
    // Handle + hinges.
    ell(ctx, x + w - 22, y + 160, 7, 7, P.gold);
    ctx.fillStyle = '#3a2210';
    ctx.fillRect(x + 4, y + 40, 14, 6);
    ctx.fillRect(x + 4, y + 200, 14, 6);
  } else {
    // Clearing door home: same door, warm light spilling out.
    const x = 60, y = 300, w = 120, h = 260;
    wood(ctx, x, y, w, h, P.wood, '#4a2c14', 73, 4);
    ctx.strokeStyle = '#3a2210';
    ctx.lineWidth = 4;
    ctx.strokeRect(x, y, w, h);
    ell(ctx, x + w / 2, y + 70, 26, 26, '#ffb347');
    ctx.strokeStyle = P.gold;
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(x + w / 2, y + 70, 26, 0, Math.PI * 2); ctx.stroke();
    ell(ctx, x + w - 22, y + 160, 7, 7, P.gold);
    glow(ctx, x + w + 40, y + 200, 120, '#ffb347', 0.25);
  }
}

function paintRug(ctx) {
  // Oval rag rug in front of the hearth.
  ctx.fillStyle = '#7a3b4f';
  ctx.beginPath(); ctx.ellipse(640, 600, 150, 26, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#8a4a5f';
  ctx.beginPath(); ctx.ellipse(640, 600, 120, 20, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#9a5a6f';
  ctx.beginPath(); ctx.ellipse(640, 600, 88, 14, 0, 0, Math.PI * 2); ctx.fill();
}

// ---- CLEARING ------------------------------------------------------------
function paintClearing(ctx, world) {
  // Violet night sky + stars + moon.
  vgrad(ctx, 0, 0, W, 500, P.clearingSkyTop, P.clearingSky);
  const rnd = mulberry32(83);
  ctx.fillStyle = '#fff';
  for (let i = 0; i < 90; i += 1) {
    ctx.globalAlpha = 0.3 + rnd() * 0.7;
    ctx.fillRect(rnd() * W, rnd() * 300, 2, 2);
  }
  ctx.globalAlpha = 1;
  glow(ctx, 1050, 90, 120, P.moon, 0.5);
  ell(ctx, 1050, 90, 44, 44, P.moon);
  ell(ctx, 1036, 80, 8, 8, '#d8cbb0');
  ell(ctx, 1062, 100, 6, 6, '#d8cbb0');
  ell(ctx, 1052, 66, 5, 5, '#d8cbb0');
  // Distant tree line (layered dark silhouettes).
  ctx.fillStyle = '#141a12';
  for (let i = 0; i < 14; i += 1) {
    const tx = i * 96 + (rnd() - 0.5) * 40;
    const th = 120 + rnd() * 90;
    ctx.beginPath();
    ctx.moveTo(tx, 500);
    ctx.lineTo(tx + 30, 500 - th);
    ctx.lineTo(tx + 60, 500);
    ctx.closePath();
    ctx.fill();
  }
  // Ground.
  grass(ctx, 0, 480, W, 160, P.clearingGround, '#3a4a32', 89);
  // Foreground trees (left + right framing).
  paintTree(ctx, 60, 480, 1.2);
  paintTree(ctx, 1220, 480, 1.4);
  // Stream (right, sparkling).
  ctx.fillStyle = '#2c4a6a';
  ctx.beginPath();
  ctx.moveTo(850, 560);
  ctx.quadraticCurveTo(1000, 520, 1280, 580);
  ctx.lineTo(1280, 720);
  ctx.lineTo(850, 720);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(180,210,255,0.5)';
  const srnd = mulberry32(97);
  for (let i = 0; i < 16; i += 1) {
    const sx = 880 + srnd() * 360;
    const sy = 580 + srnd() * 120;
    ctx.fillRect(sx, sy, 14 + srnd() * 20, 2);
  }
  // Moonpetal patch (centre, glowing pale flowers).
  paintPetals(ctx, world);
  // Hollow log (left).
  paintLog(ctx);
  // Fireflies (drifting glow dots).
  paintFireflies(ctx, world);
  paintDoor(ctx, world, 'clearing');
  vignette(ctx, W, H, 0.25);
}

function paintTree(ctx, x, baseY, s) {
  ctx.fillStyle = '#1a2416';
  ctx.fillRect(x - 14 * s, baseY - 260 * s, 28 * s, 260 * s);
  ell(ctx, x, baseY - 280 * s, 90 * s, 70 * s, '#1e2b1a');
  ell(ctx, x - 50 * s, baseY - 230 * s, 60 * s, 50 * s, '#22331e');
  ell(ctx, x + 50 * s, baseY - 230 * s, 60 * s, 50 * s, '#18220f');
  ell(ctx, x, baseY - 330 * s, 60 * s, 48 * s, '#243820');
}

function paintPetals(ctx, world) {
  const cx = 640, cy = 520;
  // Soft glow bed.
  glow(ctx, cx, cy, 150, P.petalGlow, world.petalTaken ? 0.15 : 0.45);
  const rnd = mulberry32(101);
  for (let i = 0; i < 9; i += 1) {
    const px = cx - 100 + rnd() * 200;
    const py = cy - 24 + rnd() * 44;
    if (world.petalTaken && i < 3) continue; // picked flowers are gone
    // Five-petal flower: pale petals + bright centre.
    ctx.fillStyle = P.petal;
    for (let p = 0; p < 5; p += 1) {
      const a = (p / 5) * Math.PI * 2;
      ell(ctx, px + Math.cos(a) * 7, py + Math.sin(a) * 7, 6, 4, P.petal);
    }
    ell(ctx, px, py, 4, 4, '#ffe98a');
    ctx.strokeStyle = '#3a4a32';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(px, py + 4); ctx.lineTo(px, py + 14); ctx.stroke();
  }
}

function paintLog(ctx) {
  const x = 150, y = 470, w = 230, h = 110;
  wood(ctx, x, y, w, h, '#5a3a1e', '#3a2412', 103, 2);
  // Hollow opening.
  ell(ctx, x + 40, y + h / 2, 26, 30, '#171008');
  ell(ctx, x + 40, y + h / 2, 18, 22, '#000');
  // Moss on top.
  ell(ctx, x + 120, y + 6, 60, 10, '#4a6b3a');
  ell(ctx, x + 180, y + 8, 40, 8, '#3a5a30');
  // Mushrooms at the base.
  ell(ctx, x + 190, y + h - 8, 8, 8, '#c0392b');
  ell(ctx, x + 206, y + h - 6, 6, 6, '#e74c3c');
}

function paintFireflies(ctx, world) {
  const rnd = mulberry32(107);
  const t = world.time;
  for (let i = 0; i < 14; i += 1) {
    const bx = 200 + rnd() * 900;
    const by = 120 + rnd() * 300;
    const fx = bx + Math.sin(t * 0.7 + i * 1.7) * 24;
    const fy = by + Math.cos(t * 0.9 + i * 2.3) * 16;
    const pulse = 0.5 + 0.5 * Math.sin(t * 2 + i * 3);
    glow(ctx, fx, fy, 12, P.firefly, 0.35 + pulse * 0.45);
    ell(ctx, fx, fy, 2.5, 2.5, '#fff6c8');
  }
}
