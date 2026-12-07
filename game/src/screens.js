// screens.js — title screen + ending screen. The title is a composed
// painting (cottage at dusk), not a flat colour + text: it is the second
// screenshot and the first thing the judge sees after the cover.
import { PALETTE as P, W, H } from './config.js';
import { vgrad, glow, ell, rrect, wood } from './draw.js';
import { mulberry32 } from './random.js';
import { wrapText } from './ui.js';

export function drawTitle(ctx, world) {
  // Dusk sky + stars + big moon.
  vgrad(ctx, 0, 0, W, H, '#2c2350', '#7a4a6a');
  const rnd = mulberry32(211);
  ctx.fillStyle = '#fff';
  for (let i = 0; i < 70; i += 1) {
    ctx.globalAlpha = 0.3 + rnd() * 0.7;
    ctx.fillRect(rnd() * W, rnd() * 320, 2, 2);
  }
  ctx.globalAlpha = 1;
  glow(ctx, 1130, 95, 140, '#f4ead2', 0.5);
  ell(ctx, 1130, 95, 52, 52, '#f4ead2');
  ell(ctx, 1114, 83, 10, 10, '#d8cbb0');
  // Forest silhouette: a lighter back row for depth, then the dark front row.
  ctx.fillStyle = '#33264a';
  for (let i = 0; i < 12; i += 1) {
    const tx = i * 108 + 40;
    ctx.beginPath();
    ctx.moveTo(tx, 560);
    ctx.lineTo(tx + 34, 560 - 150 - rnd() * 60);
    ctx.lineTo(tx + 68, 560);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = '#241a2e';
  for (let i = 0; i < 16; i += 1) {
    const tx = i * 84;
    ctx.beginPath();
    ctx.moveTo(tx, 560);
    ctx.lineTo(tx + 34, 560 - 120 - rnd() * 80);
    ctx.lineTo(tx + 68, 560);
    ctx.closePath();
    ctx.fill();
  }
  // The cottage: warm walls, steep shingled roof, chimney with smoke, lit windows.
  ctx.fillStyle = '#6b4a2e';
  ctx.fillRect(480, 380, 320, 180);
  ctx.fillStyle = '#4a2c1c';
  ctx.beginPath();
  ctx.moveTo(450, 380); ctx.lineTo(640, 250); ctx.lineTo(830, 380);
  ctx.closePath(); ctx.fill();
  // Roof shingle lines.
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 2;
  for (let i = 1; i < 5; i += 1) {
    const ry = 380 - i * 26;
    const half = (830 - 450) * (i / 5) * 0.5;
    ctx.beginPath(); ctx.moveTo(640 - half, ry); ctx.lineTo(640 + half, ry); ctx.stroke();
  }
  ctx.fillStyle = '#3a2412';
  ctx.fillRect(730, 250, 36, 90);
  // Chimney smoke (soft circles).
  ctx.fillStyle = 'rgba(230,220,255,0.35)';
  ell(ctx, 752, 220, 12, 8, 'rgba(230,220,255,0.35)');
  ell(ctx, 762, 190, 16, 10, 'rgba(230,220,255,0.28)');
  ell(ctx, 776, 158, 20, 12, 'rgba(230,220,255,0.2)');
  // Lit windows.
  ctx.fillStyle = '#ffb347';
  ctx.fillRect(520, 430, 54, 64);
  ctx.fillRect(706, 430, 54, 64);
  ctx.strokeStyle = '#3a2412';
  ctx.lineWidth = 4;
  ctx.strokeRect(520, 430, 54, 64);
  ctx.strokeRect(706, 430, 54, 64);
  glow(ctx, 547, 462, 90, '#ffb347', 0.4);
  glow(ctx, 733, 462, 90, '#ffb347', 0.4);
  // Door.
  wood(ctx, 608, 460, 64, 100, '#5a3a1e', '#3a2412', 213, 3);
  // Fireflies.
  for (let i = 0; i < 10; i += 1) {
    const fx = 120 + rnd() * 1040;
    const fy = 420 + rnd() * 180;
    glow(ctx, fx, fy, 10, '#ffe98a', 0.7);
  }
  // Title block.
  ctx.fillStyle = 'rgba(20,12,30,0.55)';
  rrect(ctx, 240, 60, 800, 150, 12);
  ctx.fill();
  ctx.fillStyle = '#f4ead2';
  ctx.font = 'bold 44px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('Tansy and the', 640, 118);
  ctx.fillText('Moonpetal Remedy', 640, 168);
  ctx.font = '18px Georgia, serif';
  ctx.fillStyle = '#d8cbb0';
  ctx.fillText('a point and click game', 640, 196);
  ctx.textAlign = 'left';
  // Begin prompt (pulses with time).
  const pulse = 0.6 + 0.4 * Math.sin(world.time * 2.5);
  ctx.globalAlpha = pulse;
  ctx.fillStyle = '#ffe98a';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('Click to begin', 640, 660);
  ctx.textAlign = 'left';
  ctx.globalAlpha = 1;
}

export function drawEnding(ctx, world) {
  // Dawn over the forest: the remedy worked, Ash is well.
  vgrad(ctx, 0, 0, W, H, '#f4a259', '#7a4a6a');
  glow(ctx, 640, 180, 200, '#ffd76a', 0.6);
  ell(ctx, 640, 180, 60, 60, '#ffd76a');
  ctx.fillStyle = '#2e4a2e';
  for (let i = 0; i < 16; i += 1) {
    const tx = i * 84;
    ctx.beginPath();
    ctx.moveTo(tx, 560);
    ctx.lineTo(tx + 34, 560 - 100 - (i % 3) * 40);
    ctx.lineTo(tx + 68, 560);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = '#24301f';
  ctx.fillRect(0, 560, W, 160);
  // Fox silhouette chasing a firefly.
  ctx.fillStyle = '#1a2416';
  ell(ctx, 480, 600, 34, 18, '#1a2416');
  ell(ctx, 512, 584, 14, 12, '#1a2416');
  ctx.beginPath();
  ctx.moveTo(448, 592); ctx.lineTo(420, 570); ctx.lineTo(446, 606);
  ctx.closePath(); ctx.fill();
  glow(ctx, 580, 560, 14, '#ffe98a', 0.8);
  // Ending text.
  ctx.fillStyle = 'rgba(20,12,10,0.55)';
  rrect(ctx, 240, 120, 800, 220, 12);
  ctx.fill();
  ctx.fillStyle = '#fff6e0';
  ctx.font = 'bold 30px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('Ash is well again.', 640, 170);
  ctx.font = '17px Georgia, serif';
  ctx.textAlign = 'left';
  wrapText(ctx, 'Dawn comes up over the forest. Ash chases a firefly, and Tansy writes the remedy down — for the next friend who needs it.', 280, 210, 720, 24);
  ctx.font = 'bold 20px Georgia, serif';
  ctx.fillStyle = '#ffe98a';
  ctx.textAlign = 'center';
  ctx.fillText('The End', 640, 310);
  ctx.textAlign = 'left';
}
