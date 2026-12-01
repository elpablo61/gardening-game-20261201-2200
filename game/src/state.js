// The shape of a Meadowpatch Garden run: a fresh state, and the small
// helpers that read it. One clear job: what a game is, never how it changes.

import {
  CAN_CAPACITY, CROPS, PLOTS_COLS, PLOTS_ROWS, START_COINS, TOTAL_DAYS,
} from './config.js';

export const TOOL_SEED = 'seed';
export const TOOL_CAN = 'can';
export const TOOL_HAND = 'hand';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_END = 'end';

export function freshPlot() {
  return { crop: null, age: 0, moisture: 30, weed: false };
}

export function freshState() {
  const plots = [];
  for (let i = 0; i < PLOTS_COLS * PLOTS_ROWS; i += 1) plots.push(freshPlot());
  const seeds = {};
  const harvest = {};
  for (const crop of CROPS) {
    seeds[crop.id] = 2;
    harvest[crop.id] = 0;
  }
  return {
    day: 1,
    coins: START_COINS,
    plots,
    seeds,
    harvest,
    canWater: CAN_CAPACITY,
    tool: TOOL_CAN,
    selectedCrop: 'sunpetal',
    weather: 'sunny', // 'sunny' | 'rainy'
    screen: SCREEN_TITLE,
    won: false,
    messages: ['Welcome to Meadowpatch Garden!', 'Plant seeds, water them, harvest, earn 200 coins in 20 days.'],
    muted: false,
    score: 0,
  };
}

export function totalDaysLeft(state) {
  return TOTAL_DAYS - state.day + 1;
}

export function harvestValue(state, seasonId, sellPriceFor) {
  let total = 0;
  for (const crop of CROPS) total += state.harvest[crop.id] * sellPriceFor(crop, seasonId);
  return total;
}

export function plantedCount(state) {
  return state.plots.filter((p) => p.crop !== null).length;
}

export function readyCount(state) {
  return state.plots.filter((p) => p.crop !== null && p.age >= p.needed).length;
}
