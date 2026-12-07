// shots.js — deterministic screenshot staging for ?shot=cover|title|clearing|remedy.
// Each shot sets an exact world state, freezes time, renders once, and sets
// window.__shotReady. Re-running produces byte-identical JPEGs.
import { TEXT } from './config.js';
import { giveItem } from './world.js';

export function stageShot(world, name) {
  // Common: freeze the animation clock so every render is identical.
  world.time = 1.2;
  world.walking = false;
  world.tansyTarget = null;
  if (name === 'title') {
    world.screen = 'title';
    return;
  }
  world.screen = 'play';
  world.dialogue = null;
  if (name === 'cover') {
    world.scene = 'kitchen';
    world.tansyX = 500; // left of the cauldron, beside Ash — both readable
    world.tansyDir = 1;
    world.hearthLit = false;
    world.ashFed = false;
    world.ashFollows = false;
    world.flintTaken = true;
    world.berryTaken = true;
    world.vialTaken = false;
    world.inventory = [];
    giveItem(world, 'flint');
    giveItem(world, 'berry');
    world.selected = null;
    world.dialogue = { who: 'Tansy', text: TEXT.intro };
  } else if (name === 'clearing') {
    world.scene = 'clearing';
    world.tansyClearX = 640;
    world.tansyDir = 1;
    world.hearthLit = true;
    world.ashFed = true;
    world.ashFollows = true;
    world.flintTaken = true;
    world.vialTaken = true;
    world.inventory = [];
    giveItem(world, 'flint');
    giveItem(world, 'vial');
    world.selected = null;
    world.dialogue = { who: 'Tansy', text: TEXT.petalFound };
  } else if (name === 'remedy') {
    world.scene = 'kitchen';
    world.tansyX = 520; // between Ash and the cauldron, facing Ash
    world.tansyDir = -1;
    world.hearthLit = true;
    world.cauldronAdded = true;
    world.stirs = 3;
    world.remedyBottled = true;
    world.ashCured = true;
    world.flintTaken = true;
    world.vialTaken = true;
    world.berryTaken = true;
    world.inventory = [];
    giveItem(world, 'flint');
    giveItem(world, 'remedy');
    world.selected = null;
    world.dialogue = { who: 'Ash', text: TEXT.give };
  }
}
