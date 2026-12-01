// Deterministic screenshot scenes behind ?shot=start|play|harvest|end.
// Each scene builds its garden directly — the same code the player plays —
// so every screenshot is a real render of the game, same seed, same frame.

import { CAN_CAPACITY, CROPS, growthDaysFor, seasonOfDay } from './config.js';
import { SCREEN_END, SCREEN_PLAY, SCREEN_TITLE, TOOL_CAN, TOOL_HAND, TOOL_SEED, freshState } from './state.js';

function setPlot(state, index, cropId, age, moisture, weed = false) {
  const crop = CROPS.find((c) => c.id === cropId);
  const plot = state.plots[index];
  plot.crop = cropId;
  plot.needed = growthDaysFor(crop, seasonOfDay(state.day).id);
  plot.age = age;
  plot.moisture = moisture;
  plot.weed = weed;
}

function stockInventory(state, seeds, harvest) {
  for (const crop of CROPS) {
    state.seeds[crop.id] = seeds[crop.id] ?? 0;
    state.harvest[crop.id] = harvest[crop.id] ?? 0;
  }
}

/**
 * Set `state` to the named scene (start, play, harvest or end) and return
 * the screen to draw. Any other name is start.
 */
export function stageShot(name, state) {
  const fresh = freshState();
  Object.assign(state, fresh);
  if (name === 'play') {
    state.day = 8; // Summer, day 3
    state.weather = 'sunny';
    state.coins = 86;
    state.canWater = 70;
    state.tool = TOOL_CAN;
    state.selectedCrop = 'tomato';
    setPlot(state, 0, 'tomato', 3, 80); // mature
    setPlot(state, 1, 'tomato', 2, 65);
    setPlot(state, 2, 'sunpetal', 2, 70); // mature
    setPlot(state, 3, 'carrot', 1, 40);
    setPlot(state, 4, 'pumpkin', 2, 85);
    setPlot(state, 5, 'berry', 1, 55);
    setPlot(state, 6, 'tomato', 0, 25); // sprout, dry
    setPlot(state, 7, 'sunpetal', 1, 60);
    setPlot(state, 8, 'carrot', 2, 75); // mature
    setPlot(state, 9, 'pumpkin', 3, 50);
    setPlot(state, 10, 'berry', 0, 30);
    setPlot(state, 11, 'tomato', 1, 45, true); // weedy
    stockInventory(state, { sunpetal: 3, tomato: 2, carrot: 4, pumpkin: 1, berry: 2 },
      { sunpetal: 2, tomato: 1, carrot: 3, pumpkin: 0, berry: 1 });
    state.messages = ['Summer day 3 — tomatoes love this heat.', 'Water the dry bed before it stalls.', '2 beds ready to pick!'];
    state.screen = SCREEN_PLAY;
    return state.screen;
  }
  if (name === 'harvest') {
    state.day = 14; // Autumn, day 4
    state.weather = 'sunny';
    state.coins = 142;
    state.canWater = 45;
    state.tool = TOOL_HAND;
    state.selectedCrop = 'pumpkin';
    setPlot(state, 0, 'pumpkin', 4, 70); // mature
    setPlot(state, 1, 'pumpkin', 4, 65); // mature
    setPlot(state, 2, 'tomato', 3, 55); // mature
    setPlot(state, 3, 'berry', 3, 60); // mature
    setPlot(state, 4, 'sunpetal', 2, 50); // mature
    setPlot(state, 5, 'carrot', 2, 45); // mature
    setPlot(state, 6, 'pumpkin', 1, 80);
    setPlot(state, 7, 'tomato', 2, 70);
    setPlot(state, 8, 'carrot', 1, 35);
    setPlot(state, 9, 'berry', 2, 55);
    setPlot(state, 10, 'sunpetal', 0, 25);
    setPlot(state, 11, 'tomato', 0, 30);
    stockInventory(state, { sunpetal: 2, tomato: 1, carrot: 2, pumpkin: 3, berry: 1 },
      { sunpetal: 4, tomato: 5, carrot: 6, pumpkin: 2, berry: 3 });
    state.messages = ['Autumn harvest — the baskets are full!', 'Pumpkins sell +50% this season.', '6 beds ready to pick!'];
    state.screen = SCREEN_PLAY;
    return state.screen;
  }
  if (name === 'end') {
    state.day = 20;
    state.weather = 'sunny';
    state.coins = 234;
    state.score = 234;
    state.won = true;
    state.canWater = 60;
    state.tool = TOOL_HAND;
    setPlot(state, 0, 'berry', 3, 60);
    setPlot(state, 1, 'pumpkin', 4, 55);
    setPlot(state, 2, 'tomato', 3, 50);
    setPlot(state, 3, 'sunpetal', 2, 45);
    stockInventory(state, { sunpetal: 1, tomato: 1, carrot: 1, pumpkin: 0, berry: 2 },
      { sunpetal: 1, tomato: 2, carrot: 1, pumpkin: 1, berry: 2 });
    state.messages = ['Season complete — 234 coins! Meadowpatch blooms!'];
    state.screen = SCREEN_END;
    return state.screen;
  }
  // start: spring morning, a few sprouts, can in hand, title over the garden.
  state.day = 1;
  state.weather = 'sunny';
  state.tool = TOOL_CAN;
  state.selectedCrop = 'sunpetal';
  setPlot(state, 0, 'sunpetal', 0, 70);
  setPlot(state, 1, 'sunpetal', 1, 65);
  setPlot(state, 4, 'carrot', 0, 60);
  setPlot(state, 5, 'tomato', 1, 55);
  state.messages = ['Welcome to Meadowpatch Garden!', 'Plant seeds, water them, harvest, earn 200 coins in 20 days.'];
  state.screen = SCREEN_TITLE;
  return state.screen;
}
