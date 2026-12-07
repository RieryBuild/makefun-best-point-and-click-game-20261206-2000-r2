// main.js — game loop: update (walk, ending timer), render (scene,
// characters, HUD, screens). Deterministic for shots: a ?shot= scene renders
// once with frozen time and sets window.__shotReady.
import { W, H, GROUND_Y } from './config.js';
import { newWorld, snapshot } from './world.js';
import { paintScene } from './scene.js';
import { drawTansy, drawAsh } from './characters.js';
import { drawHUD } from './ui.js';
import { drawTitle, drawEnding } from './screens.js';
import { attachInput, updateWalk } from './input.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const world = newWorld();

const params = new URLSearchParams(location.search);
const shotName = params.get('shot');
const debug = params.get('debug') === '1';
if (shotName) stageShot(world, shotName);

const input = attachInput(canvas, world);
let last = performance.now();

function ashPos() {
  // Ash waits by the hearth in the kitchen; follows in the clearing.
  if (world.scene === 'clearing') return world.ashFollows ? { x: 470, dir: 1 } : null;
  return { x: 420, dir: 1 };
}

function render() {
  ctx.clearRect(0, 0, W, H);
  if (world.screen === 'title') {
    drawTitle(ctx, world);
    return;
  }
  if (world.screen === 'ending') {
    drawEnding(ctx, world);
    return;
  }
  paintScene(ctx, world);
  const ash = ashPos();
  const x = world.scene === 'clearing' ? world.tansyClearX : world.tansyX;
  const phase = world.walking ? world.time : 0;
  // Depth order: the leftmost figure draws first, so the rightmost overlaps
  // it when they cross (a side view has no other depth cue).
  const tansyLeft = !ash || x < ash.x;
  if (tansyLeft) {
    drawTansy(ctx, x, GROUND_Y, world.tansyDir, phase, world);
    if (ash) drawAsh(ctx, ash.x, GROUND_Y, ash.dir, !world.ashCured, world.ashCured, world.time);
  } else {
    drawAsh(ctx, ash.x, GROUND_Y, ash.dir, !world.ashCured, world.ashCured, world.time);
    drawTansy(ctx, x, GROUND_Y, world.tansyDir, phase, world);
  }
  drawHUD(ctx, world, input.getHover());
}

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!shotName) {
    world.time += dt;
    updateWalk(world, dt);
    if (world.endingAt && world.time >= world.endingAt) {
      world.screen = 'ending';
      world.endingAt = null;
      world.dialogue = null;
    }
  }
  render();
  if (shotName) {
    window.__shotReady = true;
    return; // single deterministic frame for the screenshot
  }
  requestAnimationFrame(frame);
}

// Debug hook for the play-test (gated behind ?debug=1, never in shipped play).
if (debug) {
  window.__tansy = { state: () => snapshot(world) };
}
requestAnimationFrame(frame);
