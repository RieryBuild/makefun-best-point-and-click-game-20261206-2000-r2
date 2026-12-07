// world.js — game state. One plain object; every flag the story chain
// needs lives here so the play-test and the shots can read it verbatim.
import { ITEMS } from './config.js';

export function newWorld() {
  return {
    screen: 'title', // title | play | ending
    scene: 'kitchen', // kitchen | clearing
    tansyX: 640, // Tansy's feet x (kitchen); clearing uses its own x
    tansyClearX: 300,
    tansyTarget: null, // {x, after} — walk destination + action on arrival
    tansyDir: 1, // 1 faces right, -1 faces left
    walking: false,
    inventory: [], // item ids in strip order
    selected: null, // selected inventory item id
    dialogue: null, // {who, text} or null
    journalOpen: false,
    journalSeen: [false, false, false, false, false, false, false, false],
    // Story flags, in chain order:
    recipeRead: false,
    hearthLit: false,
    ashFed: false,
    ashFollows: false,
    petalTaken: false,
    petalGround: false,
    cauldronAdded: false,
    stirs: 0, // 0..3
    remedyBottled: false,
    ashCured: false,
    // One-shot takes:
    flintTaken: false,
    vialTaken: false,
    berryTaken: false,
    time: 0, // accumulated seconds (animation clock; frozen for shots)
    endingAt: null, // world.time at which the ending screen appears (null = not set)
  };
}

// Reset the world to a fresh game (used when the ending screen is clicked:
// the next play-through must start clean, not with the finished state).
export function resetWorld(world) {
  Object.assign(world, newWorld());
}

// Inventory helpers — the strip shows items in this order.
export function hasItem(world, id) {
  return world.inventory.includes(id);
}

export function giveItem(world, id) {
  if (!world.inventory.includes(id)) world.inventory.push(id);
}

export function takeItem(world, id) {
  world.inventory = world.inventory.filter((x) => x !== id);
  if (world.selected === id) world.selected = null;
}

// Journal entries unlock as the chain progresses; entry i shows when seen.
// One entry per chain step (recipe, hearth, feed, petal, grind, stir,
// bottle, give) so the journal really does gain an entry at every step.
export function journalEntries(world) {
  const out = [];
  for (let i = 0; i < world.journalSeen.length; i += 1) {
    if (world.journalSeen[i]) out.push(i);
  }
  return out;
}

// Snapshot for the debug hook + play-test (plain JSON, no functions).
export function snapshot(world) {
  return {
    screen: world.screen,
    scene: world.scene,
    tansyX: Math.round(world.tansyX),
    tansyClearX: Math.round(world.tansyClearX),
    walking: world.walking,
    inventory: [...world.inventory],
    selected: world.selected,
    dialogue: world.dialogue ? { ...world.dialogue } : null,
    journalOpen: world.journalOpen,
    journalSeen: [...world.journalSeen],
    recipeRead: world.recipeRead,
    hearthLit: world.hearthLit,
    ashFed: world.ashFed,
    ashFollows: world.ashFollows,
    petalTaken: world.petalTaken,
    petalGround: world.petalGround,
    cauldronAdded: world.cauldronAdded,
    stirs: world.stirs,
    remedyBottled: world.remedyBottled,
    ashCured: world.ashCured,
    flintTaken: world.flintTaken,
    vialTaken: world.vialTaken,
    berryTaken: world.berryTaken,
  };
}

// Item labels for the strip (used by ui.js).
export function itemLabel(id) {
  return ITEMS[id] ? ITEMS[id].label : id;
}
