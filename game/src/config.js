// Meadowpatch Garden tuning: every crop, season and number the game runs on.
// One clear job: constants only, no logic, so balancing is a one-file edit.

export const CANVAS_WIDTH = 1280;
export const CANVAS_HEIGHT = 720;

export const SEASONS = [
  { id: 'spring', name: 'Spring', color: '#7ec850', sky: '#aee7ff', hill: '#8fce6e' },
  { id: 'summer', name: 'Summer', color: '#f7c948', sky: '#8fd8ff', hill: '#6db85a' },
  { id: 'autumn', name: 'Autumn', color: '#e8862e', sky: '#ffd9a0', hill: '#c98a4b' },
  { id: 'winter', name: 'Winter', color: '#7fb8e8', sky: '#dfeefc', hill: '#cfe3ee' },
];
export const DAYS_PER_SEASON = 5;
export const TOTAL_DAYS = SEASONS.length * DAYS_PER_SEASON; // 20
export const GOAL_COINS = 200;
export const START_COINS = 40;

export const CROPS = [
  { id: 'sunpetal', name: 'Sunpetal', seedCost: 3, sellPrice: 8, growDays: 2, season: 'spring', color: '#f7c948', petal: '#ffd94d', blurb: 'Fast spring bloomer' },
  { id: 'tomato', name: 'Ruby Tomato', seedCost: 5, sellPrice: 12, growDays: 3, season: 'summer', color: '#e23b3b', petal: '#ff6b6b', blurb: 'Summer classic' },
  { id: 'carrot', name: 'Moon Carrot', seedCost: 2, sellPrice: 6, growDays: 2, season: null, color: '#ff8c2e', petal: '#ffb066', blurb: 'Grows any season' },
  { id: 'pumpkin', name: 'Golden Pumpkin', seedCost: 7, sellPrice: 20, growDays: 4, season: 'autumn', color: '#e8862e', petal: '#ffb347', blurb: 'Slow autumn prize' },
  { id: 'berry', name: 'Frost Berry', seedCost: 6, sellPrice: 14, growDays: 3, season: 'winter', color: '#8a5fd6', petal: '#b493ff', blurb: 'Loves the cold' },
];

export const SEASON_BONUS_GROWTH = 1; // favourite season grows this many days faster
export const SEASON_BONUS_PRICE = 0.5; // favourite season sells for +50%

export const PLOTS_COLS = 4;
export const PLOTS_ROWS = 3;
export const CAN_CAPACITY = 100;
export const CAN_PER_WATER = 20; // can water spent per watering
export const WATER_PER_WATER = 50; // moisture gained per watering
export const MOISTURE_PER_DAY = 35; // moisture lost overnight
export const RAIN_MOISTURE = 60; // moisture rain adds to every plot
export const RAIN_CHANCE = 0.25;
export const WEEDS_PER_DAY = 2; // weeds sprouting each morning (max)

export function cropById(id) {
  return CROPS.find((c) => c.id === id) || null;
}

export function seasonOfDay(day) {
  const index = Math.min(SEASONS.length - 1, Math.floor((day - 1) / DAYS_PER_SEASON));
  return SEASONS[index];
}

export function dayInSeason(day) {
  return ((day - 1) % DAYS_PER_SEASON) + 1;
}

export function growthDaysFor(crop, seasonId) {
  if (crop.season && crop.season === seasonId) {
    return Math.max(1, crop.growDays - SEASON_BONUS_GROWTH);
  }
  return crop.growDays;
}

export function sellPriceFor(crop, seasonId) {
  if (crop.season && crop.season === seasonId) {
    return Math.round(crop.sellPrice * (1 + SEASON_BONUS_PRICE));
  }
  return crop.sellPrice;
}
