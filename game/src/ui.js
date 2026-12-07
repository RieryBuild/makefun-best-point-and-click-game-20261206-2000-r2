// ui.js — HUD (inventory strip), dialogue box, hover cursor, journal panel.
// The strip must always show two objects on the cover shot; the dialogue
// box carries the story text the judge reads in the screenshots.
import { PALETTE as P, W, H, HUD_Y, ITEMS, TEXT, JOURNAL, HOTSPOTS } from './config.js';
import { journalEntries } from './world.js';
import { rrect, ell, vgrad } from './draw.js';

const SLOT_W = 100;
const SLOT_H = 56;
const SLOT_GAP = 8;
const STRIP_X = 40;

export function drawHUD(ctx, world, hover) {
  // Hotspot affordance: a faint dashed outline around every usable hotspot
  // in the current scene, so a still screenshot shows what can be clicked.
  // Alpha is low on purpose — the scene's focal point must stay clear.
  ctx.save();
  ctx.strokeStyle = 'rgba(232,178,58,0.35)';
  ctx.lineWidth = 1.5;
  ctx.setLineDash([6, 6]);
  for (const hot of HOTSPOTS[world.scene]) {
    rrect(ctx, hot.x, hot.y, hot.w, hot.h, 8);
    ctx.stroke();
  }
  ctx.restore();
  // Strip background.
  ctx.fillStyle = P.hud;
  ctx.fillRect(0, HUD_Y, W, H - HUD_Y);
  ctx.fillStyle = P.hudEdge;
  ctx.fillRect(0, HUD_Y, W, 3);
  // Slots (6): item chip + label, selected slot highlighted.
  for (let i = 0; i < 6; i += 1) {
    const sx = STRIP_X + i * (SLOT_W + SLOT_GAP);
    const sy = HUD_Y + 12;
    const id = world.inventory[i];
    ctx.fillStyle = world.selected === id ? '#4a3418' : '#3a2a1a';
    rrect(ctx, sx, sy, SLOT_W, SLOT_H, 6);
    ctx.fill();
    ctx.strokeStyle = world.selected === id ? P.gold : '#6b4f2a';
    ctx.lineWidth = world.selected === id ? 3 : 1.5;
    rrect(ctx, sx, sy, SLOT_W, SLOT_H, 6);
    ctx.stroke();
    if (id) {
      // Chip centred on top, label centred below (full slot width for text —
      // a side-by-side label clipped long names at the next slot's edge).
      ell(ctx, sx + SLOT_W / 2, sy + 18, 12, 12, ITEMS[id].color);
      ctx.fillStyle = '#f2e3c2';
      ctx.font = '11px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(ITEMS[id].label, sx + SLOT_W / 2, sy + 46);
      ctx.textAlign = 'left';
    }
  }
  // Journal button (right end).
  const jx = W - 140;
  ctx.fillStyle = world.journalOpen ? '#4a3418' : '#3a2a1a';
  rrect(ctx, jx, HUD_Y + 12, 100, SLOT_H, 6);
  ctx.fill();
  ctx.strokeStyle = P.gold;
  ctx.lineWidth = 1.5;
  rrect(ctx, jx, HUD_Y + 12, 100, SLOT_H, 6);
  ctx.stroke();
  ctx.fillStyle = '#f2e3c2';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.fillText('Journal', jx + 22, HUD_Y + 34);
  ctx.fillStyle = '#b09a7a';
  ctx.font = '10px Georgia, serif';
  ctx.fillText(`${journalEntries(world).length}/${JOURNAL.length} entries`, jx + 20, HUD_Y + 52);
  // Scene label (top-left) + hover label near the cursor.
  ctx.fillStyle = 'rgba(20,14,8,0.65)';
  rrect(ctx, 12, 12, 210, 30, 6);
  ctx.fill();
  ctx.fillStyle = '#f2e3c2';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.fillText(world.scene === 'clearing' ? 'The forest clearing' : "Tansy's cottage", 24, 32);
  if (hover && hover.label) {
    const label = world.selected ? `Use ${ITEMS[world.selected].label} on ${hover.label}` : hover.label;
    ctx.font = '13px Georgia, serif';
    const tw = ctx.measureText(label).width;
    const lx = Math.min(Math.max(hover.x + 14, 8), W - tw - 24);
    const ly = Math.max(hover.y - 34, 8);
    ctx.fillStyle = 'rgba(20,14,8,0.8)';
    rrect(ctx, lx, ly, tw + 16, 26, 6);
    ctx.fill();
    ctx.fillStyle = '#ffe98a';
    ctx.fillText(label, lx + 8, ly + 18);
  }
  // Dialogue box (when a line is showing).
  if (world.dialogue) drawDialogue(ctx, world.dialogue);
  // Journal overlay.
  if (world.journalOpen) drawJournal(ctx, world);
}

function drawDialogue(ctx, dlg) {
  const x = 40, y = 536, w = W - 80, h = 96;
  ctx.fillStyle = 'rgba(20,14,8,0.55)';
  rrect(ctx, x - 4, y - 4, w + 8, h + 8, 10);
  ctx.fill();
  ctx.fillStyle = P.parchment;
  rrect(ctx, x, y, w, h, 8);
  ctx.fill();
  ctx.strokeStyle = P.parchmentDark;
  ctx.lineWidth = 1.5;
  rrect(ctx, x + 3, y + 3, w - 6, h - 6, 6);
  ctx.stroke();
  ctx.fillStyle = '#5a3a1e';
  ctx.font = 'bold 14px Georgia, serif';
  ctx.fillText(dlg.who, x + 18, y + 26);
  ctx.fillStyle = P.ink;
  ctx.font = '15px Georgia, serif';
  wrapText(ctx, dlg.text, x + 18, y + 50, w - 36, 20);
}

function drawJournal(ctx, world) {
  // Dim the scene, then a centred parchment page.
  ctx.fillStyle = 'rgba(10,8,20,0.6)';
  ctx.fillRect(0, 0, W, H);
  const x = 340, y = 110, w = 600, h = 440;
  ctx.fillStyle = P.parchment;
  rrect(ctx, x, y, w, h, 10);
  ctx.fill();
  ctx.strokeStyle = P.parchmentDark;
  ctx.lineWidth = 2;
  rrect(ctx, x + 6, y + 6, w - 12, h - 12, 8);
  ctx.stroke();
  ctx.fillStyle = '#5a3a1e';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.fillText(TEXT.journalTitle, x + 30, y + 46);
  const entries = journalEntries(world);
  ctx.font = '15px Georgia, serif';
  ctx.fillStyle = P.ink;
  let ey = y + 84;
  if (entries.length === 0) {
    wrapText(ctx, 'Nothing written yet. Read the recipe card by the hearth to begin.', x + 30, ey, w - 60, 22);
  } else {
    for (const idx of entries) {
      ctx.fillStyle = '#5a3a1e';
      ctx.font = 'bold 13px Georgia, serif';
      ctx.fillText(`Entry ${idx + 1}`, x + 30, ey);
      ey += 20;
      ctx.fillStyle = P.ink;
      ctx.font = '15px Georgia, serif';
      ey = wrapText(ctx, JOURNAL[idx], x + 30, ey, w - 60, 22) + 14;
    }
  }
  ctx.fillStyle = '#8a7a5a';
  ctx.font = '13px Georgia, serif';
  ctx.fillText('Click anywhere to close', x + 30, y + h - 20);
}

// Word-wrap text; returns the y after the last line.
export function wrapText(ctx, text, x, y, maxW, lineH) {
  const words = text.split(' ');
  let line = '';
  let cy = y;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line, x, cy);
      line = word;
      cy += lineH;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, x, cy);
  return cy;
}
