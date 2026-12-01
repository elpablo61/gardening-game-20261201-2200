// The garden simulation: planting, watering, harvesting, weeds, rain and
// the day turning over. One clear job: the rules, and only the rules.

import {
  CAN_PER_WATER, CROPS, GOAL_COINS, MOISTURE_PER_DAY, RAIN_CHANCE,
  RAIN_MOISTURE, TOTAL_DAYS, WATER_PER_WATER, WEEDS_PER_DAY,
  cropById, growthDaysFor, seasonOfDay, sellPriceFor,
} from './config.js';
import { SCREEN_END } from './state.js';
import { mulberry32, shuffleCopy } from './random.js';

export function plantSeed(state, plotIndex) {
  const plot = state.plots[plotIndex];
  if (!plot || plot.crop !== null) return 'That bed is already planted.';
  const crop = cropById(state.selectedCrop);
  if (!crop) return 'Pick a seed first.';
  if (state.seeds[crop.id] <= 0) return `No ${crop.name} seeds left — buy more below.`;
  plot.crop = crop.id;
  plot.age = 0;
  plot.needed = growthDaysFor(crop, seasonOfDay(state.day).id);
  plot.weed = false;
  state.seeds[crop.id] -= 1;
  return `Planted ${crop.name}. Keep it watered!`;
}

export function waterPlot(state, plotIndex) {
  const plot = state.plots[plotIndex];
  if (!plot) return null;
  if (state.canWater < CAN_PER_WATER) return 'The can is empty — click Refill.';
  if (plot.moisture >= 100) return 'This soil is already soaked.';
  state.canWater -= CAN_PER_WATER;
  plot.moisture = Math.min(100, plot.moisture + WATER_PER_WATER);
  return 'Splish! Soil watered.';
}

export function harvestPlot(state, plotIndex) {
  const plot = state.plots[plotIndex];
  if (!plot || plot.crop === null) return 'Nothing to pick here.';
  if (plot.age < plot.needed) return 'Not ripe yet — give it another day or two.';
  const crop = cropById(plot.crop);
  state.harvest[crop.id] += 1;
  plot.crop = null;
  plot.age = 0;
  plot.moisture = 20;
  return `Harvested a ${crop.name}! Sell it from the basket.`;
}

export function clearWeed(state, plotIndex) {
  const plot = state.plots[plotIndex];
  if (!plot || !plot.weed) return null;
  plot.weed = false;
  return 'Weed pulled. The bed can breathe again.';
}

export function buySeed(state, cropId) {
  const crop = cropById(cropId);
  if (!crop) return null;
  if (state.coins < crop.seedCost) return 'Not enough coins for that seed.';
  state.coins -= crop.seedCost;
  state.seeds[crop.id] += 1;
  return `Bought a ${crop.name} seed.`;
}

export function refillCan(state) {
  if (state.canWater >= 100) return 'The can is already full.';
  state.canWater = 100;
  return 'Can refilled at the pond. Free as rain!';
}

export function sellAll(state) {
  const season = seasonOfDay(state.day);
  let earned = 0;
  let count = 0;
  for (const crop of CROPS) {
    const n = state.harvest[crop.id];
    if (n > 0) {
      earned += n * sellPriceFor(crop, season.id);
      count += n;
      state.harvest[crop.id] = 0;
    }
  }
  if (count === 0) return 'Basket is empty — harvest something first.';
  state.coins += earned;
  return `Sold ${count} crops for ${earned} coins!`;
}

function rollWeather(rng) {
  return rng() < RAIN_CHANCE ? 'rainy' : 'sunny';
}

function sproutWeeds(state, rng) {
  const candidates = shuffleCopy(rng, state.plots.map((p, i) => i))
    .filter((i) => !state.plots[i].weed);
  const count = Math.min(WEEDS_PER_DAY, candidates.length);
  for (let i = 0; i < count; i += 1) state.plots[candidates[i]].weed = true;
  return count;
}

/** Advance one day: crops drink and grow, soil dries, rain may fall, weeds sprout. */
export function endDay(state, rng) {
  const season = seasonOfDay(state.day);
  if (state.weather === 'rainy') {
    for (const plot of state.plots) plot.moisture = Math.min(100, plot.moisture + RAIN_MOISTURE);
  }
  for (const plot of state.plots) {
    if (plot.crop !== null && !plot.weed && plot.moisture > 0 && plot.age < plot.needed) {
      plot.age += 1;
    }
    plot.moisture = Math.max(0, plot.moisture - MOISTURE_PER_DAY);
  }
  const weeds = sproutWeeds(state, rng);
  const messages = [];
  if (state.weather === 'rainy') messages.push('Rain fell overnight — every bed drank deep.');
  if (weeds > 0) messages.push(`${weeds} weed${weeds > 1 ? 's' : ''} sprouted. Pull them with the hand tool.`);
  state.day += 1;
  if (state.day > TOTAL_DAYS) {
    state.screen = SCREEN_END;
    state.won = state.coins >= GOAL_COINS;
    state.score = state.coins;
    messages.push(state.won
      ? `Season complete — ${state.coins} coins! Meadowpatch blooms!`
      : `Season complete — ${state.coins} coins, short of ${GOAL_COINS}. Try again!`);
    state.messages = messages.slice(-3);
    return messages;
  }
  state.weather = rollWeather(rng);
  const nextSeason = seasonOfDay(state.day);
  messages.push(`Day ${state.day} — ${nextSeason.name}. ${state.weather === 'rainy' ? 'Rain is coming.' : 'Clear skies.'}`);
  state.messages = messages.slice(-3);
  return messages;
}

/** A deterministic rng for a run, seeded from the day so replays match. */
export function dayRng(state) {
  return mulberry32(0x9e3779b9 ^ (state.day * 2654435761));
}
