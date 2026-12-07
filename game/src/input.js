// input.js — clicks, walking, and the whole story chain. Every click
// retargets immediately (buffered/cancellable: a second click while walking
// replaces the destination and the pending action — no input is swallowed).
// Story order is enforced by refusals with dialogue, never by dead clicks.
import { HOTSPOTS, TEXT, HUD_Y } from './config.js';
import { giveItem, takeItem, hasItem, resetWorld } from './world.js';
import { sfx } from './audio.js';

const WALK_SPEED = 320; // px per second
const ARRIVE_EPS = 6;

export function attachInput(canvas, world) {
  let hover = null;
  canvas.addEventListener('pointermove', (e) => {
    const p = toGame(canvas, e);
    hover = hotspotAt(world, p.x, p.y);
    hover = hover ? { ...hover, x: p.x, y: p.y } : null;
    canvas.style.cursor = hover ? 'pointer' : 'default';
  });
  canvas.addEventListener('pointerdown', (e) => {
    sfx.unlock();
    const p = toGame(canvas, e);
    handleClick(world, p.x, p.y);
  });
  // Keyboard support (the bounty says keyboard and mouse): arrows / A,D walk,
  // Enter begins or advances, Escape closes the journal / dismisses dialogue.
  window.addEventListener('keydown', (e) => {
    if (world.screen === 'title' && (e.key === 'Enter' || e.key === ' ')) {
      world.screen = 'play';
      world.dialogue = { who: 'Tansy', text: TEXT.intro };
      sfx.chime();
      return;
    }
    if (world.screen === 'ending' && (e.key === 'Enter' || e.key === ' ')) {
      resetWorld(world);
      return;
    }
    if (world.screen !== 'play') return;
    if (e.key === 'Escape') {
      if (world.journalOpen) world.journalOpen = false;
      else world.dialogue = null;
      return;
    }
    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
      walkTo(world, curX(world) - 120, null);
    } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
      walkTo(world, curX(world) + 120, null);
    }
  });
  return { getHover: () => hover };
}

function toGame(canvas, e) {
  const r = canvas.getBoundingClientRect();
  return {
    x: ((e.clientX - r.left) / r.width) * 1280,
    y: ((e.clientY - r.top) / r.height) * 720,
  };
}

// Topmost hotspot at (x, y) in the current scene (later in the list wins).
export function hotspotAt(world, x, y) {
  const list = HOTSPOTS[world.scene];
  for (let i = list.length - 1; i >= 0; i -= 1) {
    const h = list[i];
    if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return h;
  }
  return null;
}

function say(world, who, text) {
  world.dialogue = { who, text };
}

function curX(world) {
  return world.scene === 'clearing' ? world.tansyClearX : world.tansyX;
}

function setX(world, x) {
  if (world.scene === 'clearing') world.tansyClearX = x;
  else world.tansyX = x;
}

// Walk to x, then run `after` on arrival. A new click replaces both.
function walkTo(world, x, after) {
  const clamped = Math.max(60, Math.min(1220, x));
  world.tansyTarget = { x: clamped, after };
  world.walking = true;
  world.tansyDir = clamped >= curX(world) ? 1 : -1;
}

export function updateWalk(world, dt) {
  if (!world.walking || !world.tansyTarget) return;
  const x = curX(world);
  const dx = world.tansyTarget.x - x;
  if (Math.abs(dx) <= ARRIVE_EPS) {
    setX(world, world.tansyTarget.x);
    world.walking = false;
    const after = world.tansyTarget.after;
    world.tansyTarget = null;
    if (after) after();
    return;
  }
  const step = Math.sign(dx) * Math.min(Math.abs(dx), WALK_SPEED * dt);
  setX(world, x + step);
  world.tansyDir = Math.sign(dx) || world.tansyDir;
  if (Math.random() < dt * 2) sfx.step();
}

function handleClick(world, x, y) {
  if (world.screen === 'title') {
    world.screen = 'play';
    say(world, 'Tansy', TEXT.intro);
    sfx.chime();
    return;
  }
  if (world.screen === 'ending') {
    resetWorld(world); // fresh game for the next play-through
    return;
  }
  if (world.journalOpen) {
    world.journalOpen = false;
    return;
  }
  // Journal button in the HUD.
  if (y >= HUD_Y + 12 && y <= HUD_Y + 68 && x >= 1140 && x <= 1240) {
    world.journalOpen = true;
    sfx.page();
    return;
  }
  // Inventory slots: click selects / deselects an item.
  if (y >= HUD_Y + 12 && y <= HUD_Y + 68 && x >= 40 && x < 40 + 6 * 108) {
    const idx = Math.floor((x - 40) / 108);
    const id = world.inventory[idx];
    if (id) {
      world.selected = world.selected === id ? null : id;
      sfx.click();
    }
    return;
  }
  // Dialogue box click dismisses the line.
  if (world.dialogue && y >= 536 && y <= 632 && x >= 40 && x <= 1240) {
    world.dialogue = null;
    return;
  }
  const hot = hotspotAt(world, x, y);
  if (!hot) {
    // Empty ground: walk there (only below the scene, above the HUD).
    if (y < HUD_Y) walkTo(world, x, null);
    return;
  }
  walkTo(world, hot.walkTo, () => runAction(world, hot));
}

// Item-on-hotspot combos first, then the hotspot's default action.
function runAction(world, hot) {
  const sel = world.selected;
  if (sel) {
    const used = useItemOn(world, sel, hot);
    if (used) return;
    say(world, 'Tansy', "That doesn't work here.");
    sfx.refuse();
    return;
  }
  defaultAction(world, hot);
}

function useItemOn(world, item, hot) {
  if (item === 'flint' && hot.id === 'hearth') { lightHearth(world); return true; }
  if (item === 'berry' && hot.id === 'ash') { feedAsh(world); return true; }
  if (item === 'ground' && hot.id === 'cauldron') { addToCauldron(world); return true; }
  if (item === 'vial' && hot.id === 'cauldron') { bottleRemedy(world); return true; }
  if (item === 'remedy' && hot.id === 'ash') { giveRemedy(world); return true; }
  return false;
}

function lightHearth(world) {
  if (world.hearthLit) { say(world, 'Tansy', 'The hearth is already burning bright.'); return; }
  if (!hasItem(world, 'flint')) { say(world, 'Tansy', TEXT.hearthNoFlint); sfx.refuse(); return; }
  world.hearthLit = true;
  world.journalSeen[1] = true;
  sfx.fire();
  say(world, 'Tansy', TEXT.hearthLit);
}

function feedAsh(world) {
  if (world.ashFed) { say(world, 'Ash', 'Ash wags his tail, ready to follow.'); return; }
  world.ashFed = true;
  world.ashFollows = true;
  world.journalSeen[2] = true;
  takeItem(world, 'berry');
  sfx.yip();
  say(world, 'Ash', TEXT.ashFed);
}

function addToCauldron(world) {
  if (!world.hearthLit) { say(world, 'Tansy', TEXT.hearthCold); sfx.refuse(); return; }
  if (!world.petalGround) { say(world, 'Tansy', 'The water is plain — it needs ground moonpetal first.'); sfx.refuse(); return; }
  if (world.cauldronAdded) { say(world, 'Tansy', 'The petal is already in. Now stir — three times.'); return; }
  world.cauldronAdded = true;
  takeItem(world, 'ground');
  sfx.bubble();
  say(world, 'Tansy', 'The silver dust melts into the water. Now stir — three times.');
}

function bottleRemedy(world) {
  if (world.remedyBottled) { say(world, 'Tansy', 'The remedy is already bottled.'); return; }
  if (world.stirs < 3) { say(world, 'Tansy', TEXT.bottleNotReady); sfx.refuse(); return; }
  if (!hasItem(world, 'vial')) { say(world, 'Tansy', TEXT.bottleNoVial); sfx.refuse(); return; }
  world.remedyBottled = true;
  world.journalSeen[6] = true;
  takeItem(world, 'vial');
  giveItem(world, 'remedy');
  sfx.success();
  say(world, 'Tansy', TEXT.bottle);
}

function giveRemedy(world) {
  if (world.ashCured) return;
  world.ashCured = true;
  takeItem(world, 'remedy');
  world.journalSeen[7] = true;
  sfx.success();
  say(world, 'Ash', TEXT.give);
  world.endingAt = world.time + 2.8;
}

function defaultAction(world, hot) {
  switch (hot.use) {
    case 'read-recipe': {
      world.recipeRead = true;
      world.journalSeen[0] = true;
      sfx.page();
      say(world, 'Recipe', TEXT.recipe);
      break;
    }
    case 'light-hearth': lightHearth(world); break;
    case 'use-cauldron': {
      if (!world.hearthLit) { say(world, 'Tansy', TEXT.hearthCold); sfx.refuse(); break; }
      if (!world.cauldronAdded) {
        if (world.petalGround) addToCauldron(world);
        else { say(world, 'Tansy', 'The water is plain — it needs ground moonpetal first.'); sfx.refuse(); }
        break;
      }
      if (world.stirs < 3) {
        world.stirs += 1;
        if (world.stirs === 3) world.journalSeen[5] = true;
        sfx.stir();
        say(world, 'Tansy', world.stirs === 1 ? TEXT.stir1 : world.stirs === 2 ? TEXT.stir2 : TEXT.stir3);
        break;
      }
      say(world, 'Tansy', 'The brew is ready — bottle it in the vial.');
      break;
    }
    case 'take-shelf': {
      if (!world.flintTaken) {
        world.flintTaken = true;
        giveItem(world, 'flint');
        sfx.take();
        say(world, 'Tansy', 'Flint — good. Now for a spark.');
      } else if (!world.vialTaken) {
        world.vialTaken = true;
        giveItem(world, 'vial');
        sfx.take();
        say(world, 'Tansy', 'A clean vial, for the remedy.');
      } else {
        say(world, 'Tansy', TEXT.shelfLine);
      }
      break;
    }
    case 'take-berry': {
      if (!world.berryTaken) {
        world.berryTaken = true;
        giveItem(world, 'berry');
        sfx.take();
        say(world, 'Tansy', TEXT.basketLine);
      } else {
        say(world, 'Tansy', 'The basket is empty now. Ash ate well.');
      }
      break;
    }
    case 'grind': {
      if (!world.petalTaken) { say(world, 'Tansy', TEXT.mortarEmpty); sfx.refuse(); break; }
      if (world.petalGround) { say(world, 'Tansy', 'Already ground to silver dust.'); break; }
      world.petalGround = true;
      world.journalSeen[4] = true;
      takeItem(world, 'petal');
      giveItem(world, 'ground');
      sfx.stir();
      say(world, 'Tansy', TEXT.grind);
      break;
    }
    case 'look-window': say(world, 'Tansy', TEXT.windowLine); break;
    case 'go-clearing': {
      world.scene = 'clearing';
      world.dialogue = null;
      sfx.chime();
      say(world, 'Tansy', TEXT.clearingArrive);
      break;
    }
    case 'go-kitchen': {
      world.scene = 'kitchen';
      world.dialogue = null;
      say(world, 'Tansy', 'Home again — the hearth smells of woodsmoke.');
      break;
    }
    case 'talk-ash': {
      if (world.ashCured) { say(world, 'Ash', 'Ash chases his own tail, healthy and quick.'); break; }
      if (world.ashFed) { say(world, 'Ash', world.scene === 'clearing' ? 'Ash trots ahead, tail high. He knows the way.' : 'Ash wags his tail, ready to follow.'); break; }
      if (hasItem(world, 'berry')) { say(world, 'Ash', TEXT.ashHungry); break; }
      say(world, 'Ash', TEXT.ashSick);
      break;
    }
    case 'read-journal': {
      world.journalOpen = true;
      sfx.page();
      break;
    }
    case 'pick-petal': {
      if (!world.ashFollows) { say(world, 'Tansy', TEXT.petalDark); sfx.refuse(); break; }
      if (world.petalTaken) { say(world, 'Tansy', 'The patch is picked clean — one petal was enough.'); break; }
      world.petalTaken = true;
      world.journalSeen[3] = true;
      giveItem(world, 'petal');
      sfx.chime();
      say(world, 'Tansy', TEXT.petalTaken);
      break;
    }
    case 'look-log': say(world, 'Tansy', TEXT.logLine); break;
    case 'look-stream': say(world, 'Tansy', TEXT.streamLine); break;
    case 'look-fireflies': say(world, 'Tansy', "The fireflies drift like slow stars. Somewhere among them, the night is listening."); break;
    default: say(world, 'Tansy', 'Nothing to do here yet.');
  }
}
