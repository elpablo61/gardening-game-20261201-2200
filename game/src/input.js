// Mouse and keyboard for Meadowpatch Garden: clicks land on seed packets,
// tools, buttons and beds; keys 1-5, C, H, Space and R do the same.
// One clear job: turning pointer and key events into game actions.

import { CROPS, TOTAL_DAYS } from './config.js';
import {
  buySeed, clearWeed, endDay, dayRng, harvestPlot, plantSeed, refillCan,
  sellAll, waterPlot,
} from './world.js';
import { SCREEN_END, SCREEN_PLAY, SCREEN_TITLE, TOOL_CAN, TOOL_HAND, TOOL_SEED } from './state.js';
import { playCoin, playDay, playHarvest, playPlant, playWater } from './audio.js';
import { LAYOUT, plotAtPoint } from './render.js';

function canvasPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * canvas.width,
    y: ((event.clientY - rect.top) / rect.height) * canvas.height,
  };
}

function pushMessage(state, message) {
  if (!message) return;
  state.messages = [...state.messages.slice(-2), message];
}

function useToolOnBed(state, index) {
  if (state.tool === TOOL_SEED) {
    const msg = plantSeed(state, index);
    pushMessage(state, msg);
    if (msg.startsWith('Planted')) playPlant(state.muted);
  } else if (state.tool === TOOL_CAN) {
    const msg = waterPlot(state, index);
    pushMessage(state, msg);
    if (msg && msg.startsWith('Splish')) playWater(state.muted);
  } else {
    const plot = state.plots[index];
    if (plot && plot.weed) {
      pushMessage(state, clearWeed(state, index));
    } else {
      const msg = harvestPlot(state, index);
      pushMessage(state, msg);
      if (msg && msg.startsWith('Harvested')) playHarvest(state.muted);
    }
  }
}

function endDayAction(state) {
  const before = state.coins;
  endDay(state, dayRng(state));
  playDay(state.muted);
  if (state.coins !== before) pushMessage(state, `Sold nothing overnight — coins ${state.coins}.`);
}

function hitButton(state, x, y) {
  // Seed packets (left panel).
  for (let i = 0; i < CROPS.length; i += 1) {
    const py = LAYOUT.leftPanel.y + 40 + i * 62;
    if (x >= 10 && x <= 190 && y >= py && y <= py + 54) {
      state.selectedCrop = CROPS[i].id;
      state.tool = TOOL_SEED;
      pushMessage(state, `${CROPS[i].name} selected — click an empty bed to plant.`);
      return true;
    }
  }
  const toolsY = LAYOUT.leftPanel.y + 362;
  if (x >= 10 && x <= 190 && y >= toolsY + 40 && y <= toolsY + 80) {
    state.tool = TOOL_SEED;
    return true;
  }
  if (x >= 10 && x <= 190 && y >= toolsY + 88 && y <= toolsY + 140) {
    state.tool = TOOL_CAN;
    pushMessage(state, 'Watering can in hand.');
    return true;
  }
  if (x >= 10 && x <= 190 && y >= toolsY + 148 && y <= toolsY + 188) {
    state.tool = TOOL_HAND;
    pushMessage(state, 'Hand tool — harvest ripe beds, pull weeds.');
    return true;
  }
  if (x >= 10 && x <= 190 && y >= toolsY + 198 && y <= toolsY + 234) {
    pushMessage(state, refillCan(state));
    return true;
  }
  // Buy seed: click the packet while holding Shift buys one.
  // Sell-all button (right panel).
  const sellY = LAYOUT.rightPanel.y + 308;
  if (x >= 1090 && x <= 1270 && y >= sellY && y <= sellY + 38) {
    const msg = sellAll(state);
    pushMessage(state, msg);
    if (msg.startsWith('Sold')) playCoin(state.muted);
    return true;
  }
  // End Day button (bottom bar).
  const b = LAYOUT.bottomBar;
  if (x >= b.x + b.w - 190 && x <= b.x + b.w - 16 && y >= b.y + 14 && y <= b.y + 66) {
    endDayAction(state);
    return true;
  }
  return false;
}

export function attachInput(canvas, state, hooks) {
  const mouse = { x: 640, y: 360, down: false };

  canvas.addEventListener('mousemove', (event) => {
    const p = canvasPoint(canvas, event);
    mouse.x = p.x;
    mouse.y = p.y;
  });
  canvas.addEventListener('mousedown', (event) => {
    mouse.down = true;
    const p = canvasPoint(canvas, event);
    mouse.x = p.x;
    mouse.y = p.y;
  });
  canvas.addEventListener('mouseup', () => { mouse.down = false; });

  canvas.addEventListener('click', (event) => {
    const p = canvasPoint(canvas, event);
    if (state.screen === SCREEN_TITLE) {
      if (p.x >= 330 && p.x <= 950 && p.y >= 150 && p.y <= 480) {
        state.screen = SCREEN_PLAY;
        pushMessage(state, 'Day 1 — plant something!');
      }
      return;
    }
    if (state.screen === SCREEN_END) {
      if (p.x >= 520 && p.x <= 760 && p.y >= 360 && p.y <= 412) hooks.restart();
      return;
    }
    if (event.shiftKey) {
      for (let i = 0; i < CROPS.length; i += 1) {
        const py = LAYOUT.leftPanel.y + 40 + i * 62;
        if (p.x >= 10 && p.x <= 190 && p.y >= py && p.y <= py + 54) {
          pushMessage(state, buySeed(state, CROPS[i].id));
          return;
        }
      }
    }
    if (hitButton(state, p.x, p.y)) return;
    const hit = plotAtPoint(p.x, p.y);
    if (hit) useToolOnBed(state, hit.index);
  });

  window.addEventListener('keydown', (event) => {
    if (state.screen === SCREEN_END && (event.key === 'r' || event.key === 'R')) {
      hooks.restart();
      return;
    }
    if (state.screen !== SCREEN_PLAY) return;
    const n = Number.parseInt(event.key, 10);
    if (n >= 1 && n <= CROPS.length) {
      state.selectedCrop = CROPS[n - 1].id;
      state.tool = TOOL_SEED;
      pushMessage(state, `${CROPS[n - 1].name} selected.`);
      return;
    }
    if (event.key === 'c' || event.key === 'C') state.tool = TOOL_CAN;
    if (event.key === 'h' || event.key === 'H') state.tool = TOOL_HAND;
    if (event.key === 'm' || event.key === 'M') state.muted = !state.muted;
    if (event.key === ' ') {
      event.preventDefault();
      endDayAction(state);
    }
    if (event.key === 'r' || event.key === 'R') hooks.restart();
  });

  return mouse;
}

export function isGameOver(state) {
  return state.day > TOTAL_DAYS;
}
