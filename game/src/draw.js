// draw.js — canvas helpers. Every surface is painted, never a flat fill:
// procedural wood grain, stone courses, plaster speckle, grass tufts.
// These helpers are the texture layer the visual bar (§5) requires.
import { mulberry32 } from './random.js';

// Vertical gradient fill for a rect.
export function vgrad(ctx, x, y, w, h, top, bottom) {
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, top);
  g.addColorStop(1, bottom);
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
}

// Radial glow (light pools, fire, moonpetal shine, fireflies).
export function glow(ctx, x, y, r, color, alpha = 0.55) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.globalAlpha = alpha;
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
}

// Rounded rect path (does not fill — caller sets fillStyle).
export function rrect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// Ellipse fill helper.
export function ell(ctx, x, y, rx, ry, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

// Wood planks: base fill + darker grain strokes + plank seams, seeded.
export function wood(ctx, x, y, w, h, base, dark, seed = 7, planks = 5) {
  ctx.fillStyle = base;
  ctx.fillRect(x, y, w, h);
  const rnd = mulberry32(seed);
  const ph = h / planks;
  ctx.strokeStyle = dark;
  ctx.lineWidth = 1;
  for (let i = 0; i < planks; i += 1) {
    const py = y + i * ph;
    ctx.globalAlpha = 0.5;
    ctx.beginPath();
    ctx.moveTo(x, py);
    ctx.lineTo(x + w, py);
    ctx.stroke();
    ctx.globalAlpha = 0.25;
    for (let g = 0; g < 3; g += 1) {
      const gy = py + ph * (0.2 + rnd() * 0.6);
      ctx.beginPath();
      ctx.moveTo(x + rnd() * 20, gy);
      ctx.bezierCurveTo(x + w * 0.3, gy + (rnd() - 0.5) * 6, x + w * 0.7, gy + (rnd() - 0.5) * 6, x + w - rnd() * 20, gy);
      ctx.stroke();
    }
  }
  ctx.globalAlpha = 1;
}

// Stone courses: rows of rounded stones with mortar gaps, seeded.
export function stone(ctx, x, y, w, h, base, mortar, seed = 11) {
  ctx.fillStyle = mortar;
  ctx.fillRect(x, y, w, h);
  const rnd = mulberry32(seed);
  const rh = 26;
  for (let row = 0; row * rh < h; row += 1) {
    const ry = y + row * rh;
    const off = row % 2 === 0 ? 0 : 30;
    for (let cx = -1; cx * 62 < w + 62; cx += 1) {
      const sx = x + off + cx * 62;
      const shade = 0.85 + rnd() * 0.3;
      ctx.fillStyle = shadeColor(base, shade);
      rrect(ctx, sx + 2, ry + 2, 58, rh - 4, 8);
      ctx.fill();
    }
  }
}

// Plaster wall: warm base + speckles + a soft vignette, seeded.
export function plaster(ctx, x, y, w, h, base, dark, seed = 13) {
  vgrad(ctx, x, y, w, h, base, dark);
  const rnd = mulberry32(seed);
  ctx.fillStyle = 'rgba(0,0,0,0.08)';
  for (let i = 0; i < 260; i += 1) {
    const px = x + rnd() * w;
    const py = y + rnd() * h;
    ctx.fillRect(px, py, 2, 2);
  }
}

// Grass ground: dark base + seeded tufts + a few pale flowers.
export function grass(ctx, x, y, w, h, base, blade, seed = 17) {
  ctx.fillStyle = base;
  ctx.fillRect(x, y, w, h);
  const rnd = mulberry32(seed);
  ctx.strokeStyle = blade;
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 320; i += 1) {
    const px = x + rnd() * w;
    const py = y + rnd() * h;
    const lean = (rnd() - 0.5) * 8;
    ctx.globalAlpha = 0.35 + rnd() * 0.4;
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.lineTo(px + lean, py - 6 - rnd() * 8);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

// Shade a #rrggbb colour by a multiplier.
export function shadeColor(hex, f) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.min(255, Math.max(0, Math.round(((n >> 16) & 255) * f)));
  const g = Math.min(255, Math.max(0, Math.round(((n >> 8) & 255) * f)));
  const b = Math.min(255, Math.max(0, Math.round((n & 255) * f)));
  return `rgb(${r},${g},${b})`;
}

// Soft drop shadow under a standing character or prop.
export function shadow(ctx, x, y, w, alpha = 0.3) {
  ctx.fillStyle = `rgba(0,0,0,${alpha})`;
  ctx.beginPath();
  ctx.ellipse(x, y, w, w * 0.22, 0, 0, Math.PI * 2);
  ctx.fill();
}

// Darkened corners for depth (a vignette over the finished scene).
export function vignette(ctx, w, h, alpha = 0.22) {
  const g = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.45, w / 2, h / 2, Math.max(w, h) * 0.75);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(1, `rgba(0,0,0,${alpha})`);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
}
