// characters.js — Tansy (young witch) and Ash (red fox), drawn from rounded
// primitives with walk animation. No box-stack figures: tapered limbs,
// distinct heads, readable silhouettes (§5).
import { PALETTE as P, GROUND_Y } from './config.js';
import { ell, shadow, shadeColor } from './draw.js';

// Tansy at feet position (x, groundY), facing dir (1 right, -1 left).
// walkPhase advances while walking; 0 = standing.
export function drawTansy(ctx, x, groundY, dir, walkPhase, world) {
  const bob = walkPhase ? Math.sin(walkPhase * 10) * 2 : 0;
  const y = groundY + bob;
  shadow(ctx, x, groundY + 2, 34, 0.3);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir, 1);
  // Cloak: tapered rounded body, green with a darker hem.
  ctx.fillStyle = P.tansyCloak;
  ctx.beginPath();
  ctx.moveTo(-16, -78);
  ctx.quadraticCurveTo(-26, -30, -22, 0);
  ctx.lineTo(22, 0);
  ctx.quadraticCurveTo(26, -30, 16, -78);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = shadeColor(P.tansyCloak, 0.75);
  ctx.fillRect(-22, -6, 44, 6);
  // Cloak clasp + waist sash (gold band breaks the green silhouette).
  ell(ctx, 0, -66, 4, 4, P.gold);
  ctx.fillStyle = P.gold;
  ctx.fillRect(-19, -34, 38, 5);
  // Arms: tapered sleeves reaching forward.
  ctx.strokeStyle = P.tansyCloak;
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  const swing = walkPhase ? Math.sin(walkPhase * 10) * 5 : 0;
  ctx.beginPath(); ctx.moveTo(-12, -64); ctx.lineTo(8 + swing, -44); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(12, -64); ctx.lineTo(22 - swing, -46); ctx.stroke();
  // Hands.
  ell(ctx, 8 + swing, -42, 4, 4, P.tansySkin);
  ell(ctx, 22 - swing, -44, 4, 4, P.tansySkin);
  // Boots under the hem.
  ell(ctx, -10, 0, 7, 4, '#3a2412');
  ell(ctx, 10, 0, 7, 4, '#3a2412');
  // Head + hair.
  ell(ctx, 0, -92, 14, 14, P.tansySkin);
  ctx.fillStyle = P.tansyHair;
  ctx.beginPath();
  ctx.arc(0, -94, 14, Math.PI * 0.9, Math.PI * 2.1);
  ctx.fill();
  ctx.fillRect(-14, -96, 6, 22);
  // Eyes + smile.
  ctx.fillStyle = '#241a12';
  ell(ctx, 5, -92, 1.8, 2.4, '#241a12');
  ell(ctx, 11, -92, 1.8, 2.4, '#241a12');
  ctx.strokeStyle = '#7a3b1e';
  ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.arc(8, -86, 4, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  // Pointed hat: wide brim + tall cone, slightly bent.
  ctx.fillStyle = P.tansyHat;
  ctx.beginPath();
  ctx.ellipse(0, -102, 26, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-16, -102);
  ctx.quadraticCurveTo(-8, -138, 6, -142);
  ctx.quadraticCurveTo(12, -138, 14, -102);
  ctx.closePath();
  ctx.fill();
  // Hat band.
  ctx.fillStyle = P.gold;
  ctx.fillRect(-15, -108, 29, 5);
  ctx.restore();
}

// Ash the fox at feet position (x, groundY), facing dir. sick = drooped
// ears/tail; cured = tail up, wagging. phase drives the tail wag.
export function drawAsh(ctx, x, groundY, dir, sick, cured, phase) {
  const y = groundY;
  shadow(ctx, x, y + 2, 30, 0.3);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir, 1);
  // Tail: big bushy curve behind, cream tip; wag when cured.
  const wag = cured ? Math.sin(phase * 6) * 8 : sick ? 2 : 4;
  ctx.fillStyle = P.foxOrange;
  ctx.beginPath();
  ctx.moveTo(-24, -18);
  ctx.quadraticCurveTo(-52 - wag, -34, -46 - wag, -8);
  ctx.quadraticCurveTo(-40 - wag, 4, -22, -2);
  ctx.closePath();
  ctx.fill();
  ell(ctx, -46 - wag, -10, 9, 7, P.foxCream);
  // Body: low rounded ellipse (sitting/standing fox).
  ell(ctx, 0, -22, 30, 18, P.foxOrange);
  ell(ctx, 6, -16, 20, 10, P.foxCream);
  // Legs.
  ctx.fillStyle = P.foxDark;
  ctx.fillRect(-18, -10, 7, 10);
  ctx.fillRect(-4, -10, 7, 10);
  ctx.fillRect(10, -10, 7, 10);
  // Head.
  ell(ctx, 26, -38, 15, 13, P.foxOrange);
  // Snout + nose.
  ell(ctx, 38, -34, 9, 6, P.foxCream);
  ell(ctx, 45, -36, 3, 3, '#241a12');
  // Ears: tall triangles; droop when sick.
  ctx.fillStyle = P.foxOrange;
  const droop = sick ? 6 : 0;
  ctx.beginPath();
  ctx.moveTo(16, -48); ctx.lineTo(18 + droop, -64); ctx.lineTo(26, -48);
  ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(28, -48); ctx.lineTo(32 + droop, -64); ctx.lineTo(38, -48);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = P.foxCream;
  ctx.beginPath();
  ctx.moveTo(19, -50); ctx.lineTo(20 + droop, -58); ctx.lineTo(24, -50);
  ctx.closePath(); ctx.fill();
  // Eyes (closed contentedly when cured, worried when sick).
  ctx.fillStyle = '#241a12';
  if (cured) {
    ctx.strokeStyle = '#241a12';
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(28, -40, 3, Math.PI, 0); ctx.stroke();
  } else {
    ell(ctx, 28, -40, 2, 2.6, '#241a12');
    ell(ctx, 36, -40, 2, 2.6, '#241a12');
  }
  // Grey sneeze puff when sick (small cloud by the nose).
  if (sick) {
    ctx.fillStyle = 'rgba(180,180,190,0.5)';
    ell(ctx, 52, -30, 6, 4, 'rgba(180,180,190,0.5)');
    ell(ctx, 58, -34, 4, 3, 'rgba(180,180,190,0.4)');
  }
  ctx.restore();
}
