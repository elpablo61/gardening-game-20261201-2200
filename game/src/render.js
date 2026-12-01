// Every pixel of Meadowpatch Garden: sky, beds, plants at each growth
// stage, the seed and harvest inventory, the season calendar, the watering
// can in hand, and the title and season-end screens. One clear job: drawing.

import {
  CANVAS_HEIGHT, CANVAS_WIDTH, CROPS, DAYS_PER_SEASON, GOAL_COINS,
  PLOTS_COLS, PLOTS_ROWS, SEASONS, TOTAL_DAYS,
  cropById, dayInSeason, seasonOfDay, sellPriceFor,
} from './config.js';
import { SCREEN_END, SCREEN_TITLE, TOOL_CAN, TOOL_HAND, TOOL_SEED, readyCount } from './state.js';

export const LAYOUT = {
  topBar: { x: 0, y: 0, w: 1280, h: 64 },
  leftPanel: { x: 0, y: 64, w: 200, h: 656 },
  rightPanel: { x: 1080, y: 64, w: 200, h: 656 },
  garden: { x: 200, y: 64, w: 880, h: 576 },
  bottomBar: { x: 200, y: 640, w: 880, h: 80 },
};

const PLOT_AREA = { x: 216, y: 168, w: 848, h: 456 };
const PLOT_GAP = 12;
const PLOT_W = (PLOT_AREA.w - PLOT_GAP * (PLOTS_COLS - 1)) / PLOTS_COLS;
const PLOT_H = (PLOT_AREA.h - PLOT_GAP * (PLOTS_ROWS - 1)) / PLOTS_ROWS;

export function plotRect(col, row) {
  return {
    x: PLOT_AREA.x + col * (PLOT_W + PLOT_GAP),
    y: PLOT_AREA.y + row * (PLOT_H + PLOT_GAP),
    w: PLOT_W,
    h: PLOT_H,
  };
}

export function plotAtPoint(px, py) {
  for (let row = 0; row < PLOTS_ROWS; row += 1) {
    for (let col = 0; col < PLOTS_COLS; col += 1) {
      const r = plotRect(col, row);
      if (px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h) {
        return { index: row * PLOTS_COLS + col, rect: r };
      }
    }
  }
  return null;
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, str, x, y, size, color, weight = 'bold', align = 'left') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px Trebuchet MS, Verdana, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

function coinIcon(ctx, x, y, r) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = '#f7c948';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#b8860b';
  ctx.stroke();
  text(ctx, '¢', x, y + 1, r + 4, '#8a5a00', 'bold', 'center');
}

function dropletIcon(ctx, x, y, s, color = '#4db2ff') {
  ctx.beginPath();
  ctx.moveTo(x, y - s);
  ctx.quadraticCurveTo(x + s * 0.9, y + s * 0.2, x, y + s * 0.9);
  ctx.quadraticCurveTo(x - s * 0.9, y + s * 0.2, x, y - s);
  ctx.fillStyle = color;
  ctx.fill();
}

/** A small watering can, drawn at (x, y) with the spout pointing right. */
export function drawWateringCan(ctx, x, y, s, body = '#3f8f5f') {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = body;
  ctx.strokeStyle = '#2c6b45';
  ctx.lineWidth = 2;
  roundRect(ctx, -14, -8, 26, 18, 5);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath(); // spout
  ctx.moveTo(10, -2);
  ctx.lineTo(26, -12);
  ctx.lineTo(28, -6);
  ctx.lineTo(12, 4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.beginPath(); // rose head
  ctx.arc(28, -10, 4, 0, Math.PI * 2);
  ctx.fillStyle = '#7fb8e8';
  ctx.fill();
  ctx.beginPath(); // handle
  ctx.arc(-14, 1, 9, Math.PI * 0.5, Math.PI * 1.5);
  ctx.strokeStyle = '#2c6b45';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.restore();
}

function drawLeaf(ctx, x, y, len, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.beginPath();
  ctx.ellipse(len / 2, 0, len / 2, len / 5, 0, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.restore();
}

/** One plant of `crop` at growth stage 0..3, rooted at (cx, baseY). */
export function drawPlant(ctx, crop, stage, cx, baseY, scale, t) {
  const sway = Math.sin(t / 600 + cx) * 2 * scale;
  const leaf = '#3e9e4d';
  const darkLeaf = '#2f7d3c';
  if (stage === 0) {
    ctx.strokeStyle = leaf;
    ctx.lineWidth = 2.5 * scale;
    ctx.beginPath();
    ctx.moveTo(cx, baseY);
    ctx.quadraticCurveTo(cx + sway, baseY - 14 * scale, cx + sway, baseY - 18 * scale);
    ctx.stroke();
    drawLeaf(ctx, cx + sway, baseY - 16 * scale, 12 * scale, -0.7, leaf);
    drawLeaf(ctx, cx + sway, baseY - 16 * scale, 12 * scale, -2.4, darkLeaf);
    return;
  }
  if (stage === 1) {
    ctx.strokeStyle = darkLeaf;
    ctx.lineWidth = 3 * scale;
    ctx.beginPath();
    ctx.moveTo(cx, baseY);
    ctx.quadraticCurveTo(cx + sway, baseY - 22 * scale, cx + sway * 1.4, baseY - 30 * scale);
    ctx.stroke();
    drawLeaf(ctx, cx + sway, baseY - 18 * scale, 18 * scale, -0.6, leaf);
    drawLeaf(ctx, cx + sway, baseY - 18 * scale, 18 * scale, -2.5, darkLeaf);
    drawLeaf(ctx, cx + sway, baseY - 28 * scale, 16 * scale, -1.2, leaf);
    return;
  }
  // Stage 2: bushy plant with a bud. Stage 3: mature, fruit showing.
  const bush = stage === 3 ? 1.15 : 1;
  ctx.strokeStyle = darkLeaf;
  ctx.lineWidth = 3.5 * scale;
  ctx.beginPath();
  ctx.moveTo(cx, baseY);
  ctx.quadraticCurveTo(cx + sway, baseY - 26 * scale, cx + sway * 1.4, baseY - 38 * scale * bush);
  ctx.stroke();
  drawLeaf(ctx, cx + sway * 0.6, baseY - 16 * scale, 22 * scale, -0.5, leaf);
  drawLeaf(ctx, cx + sway * 0.6, baseY - 16 * scale, 22 * scale, -2.6, darkLeaf);
  drawLeaf(ctx, cx + sway, baseY - 30 * scale, 22 * scale, -1.0, leaf);
  drawLeaf(ctx, cx + sway, baseY - 30 * scale, 20 * scale, -2.0, darkLeaf);
  if (crop.id === 'carrot') {
    drawCarrotTops(ctx, cx, baseY, scale, stage);
    return;
  }
  if (crop.id === 'pumpkin') {
    ctx.beginPath();
    ctx.ellipse(cx + sway, baseY - 6 * scale, (stage === 3 ? 26 : 14) * scale, (stage === 3 ? 18 : 10) * scale, 0, 0, Math.PI * 2);
    ctx.fillStyle = crop.color;
    ctx.fill();
    ctx.strokeStyle = '#b85c14';
    ctx.lineWidth = 2;
    ctx.stroke();
    return;
  }
  if (stage === 2) {
    ctx.beginPath();
    ctx.arc(cx + sway * 1.4, baseY - 42 * scale, 6 * scale, 0, Math.PI * 2);
    ctx.fillStyle = crop.petal;
    ctx.fill();
    return;
  }
  // Mature fruit per crop.
  if (crop.id === 'sunpetal') {
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.ellipse(cx + sway * 1.4 + Math.cos(a) * 12 * scale, baseY - 44 * scale + Math.sin(a) * 12 * scale, 7 * scale, 4 * scale, a, 0, Math.PI * 2);
      ctx.fillStyle = crop.petal;
      ctx.fill();
    }
    ctx.beginPath();
    ctx.arc(cx + sway * 1.4, baseY - 44 * scale, 9 * scale, 0, Math.PI * 2);
    ctx.fillStyle = '#6b4423';
    ctx.fill();
    return;
  }
  const fruits = crop.id === 'berry' ? 5 : 3;
  for (let i = 0; i < fruits; i += 1) {
    const fx = cx + sway + (i - (fruits - 1) / 2) * 16 * scale;
    const fy = baseY - (34 + (i % 2) * 10) * scale;
    ctx.beginPath();
    ctx.arc(fx, fy, (crop.id === 'berry' ? 5 : 8) * scale, 0, Math.PI * 2);
    ctx.fillStyle = crop.color;
    ctx.fill();
    ctx.beginPath();
    ctx.arc(fx - 2 * scale, fy - 2 * scale, 2.5 * scale, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.fill();
  }
}

function drawCarrotTops(ctx, cx, baseY, scale, stage) {
  ctx.strokeStyle = '#3e9e4d';
  ctx.lineWidth = 3 * scale;
  for (const dx of [-8, 0, 8]) {
    ctx.beginPath();
    ctx.moveTo(cx + dx * scale, baseY - 2);
    ctx.quadraticCurveTo(cx + dx * scale + 3, baseY - 16 * scale, cx + dx * scale - 2, baseY - 24 * scale);
    ctx.stroke();
  }
  if (stage === 3) {
    ctx.beginPath();
    ctx.moveTo(cx - 12 * scale, baseY - 2);
    ctx.lineTo(cx + 12 * scale, baseY - 2);
    ctx.lineTo(cx, baseY - 18 * scale);
    ctx.closePath();
    ctx.fillStyle = '#ff8c2e';
    ctx.fill();
  }
}

function drawWeed(ctx, cx, baseY, scale, t) {
  ctx.strokeStyle = '#5a7d2a';
  ctx.lineWidth = 2.5 * scale;
  for (const dx of [-10, 0, 10]) {
    ctx.beginPath();
    ctx.moveTo(cx + dx * scale, baseY);
    ctx.quadraticCurveTo(cx + dx * scale + Math.sin(t / 500 + dx) * 3, baseY - 18 * scale, cx + dx * scale, baseY - 26 * scale);
    ctx.stroke();
  }
  text(ctx, 'WEED!', cx, baseY - 34 * scale, 11 * scale, '#5a7d2a', 'bold', 'center');
}

function drawBackground(ctx, state, t) {
  const season = seasonOfDay(state.day);
  const g = ctx.createLinearGradient(0, 64, 0, 640);
  g.addColorStop(0, season.sky);
  g.addColorStop(1, '#eaf7d8');
  ctx.fillStyle = g;
  ctx.fillRect(200, 64, 880, 576);
  // Sun and drifting clouds.
  ctx.beginPath();
  ctx.arc(1010, 110, 26, 0, Math.PI * 2);
  ctx.fillStyle = '#ffd94d';
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  for (const [cx, cy, s] of [[300, 100, 1], [620, 88, 0.8], [880, 130, 0.7]]) {
    const drift = ((t / 40 + cx) % 900);
    ctx.beginPath();
    ctx.ellipse(200 + drift * 0.9, cy, 34 * s, 12 * s, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Rolling hills and a fence behind the beds.
  ctx.fillStyle = season.hill;
  ctx.beginPath();
  ctx.moveTo(200, 168);
  ctx.quadraticCurveTo(480, 120, 760, 160);
  ctx.quadraticCurveTo(960, 185, 1080, 150);
  ctx.lineTo(1080, 168);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#8a6b46';
  for (let x = 220; x < 1080; x += 46) ctx.fillRect(x, 138, 6, 26);
  ctx.fillRect(200, 146, 880, 5);
  ctx.fillRect(200, 158, 880, 4);
}

function drawPlot(ctx, state, index, t) {
  const col = index % PLOTS_COLS;
  const row = Math.floor(index / PLOTS_COLS);
  const r = plotRect(col, row);
  const plot = state.plots[index];
  const moist = plot.moisture;
  const soil = moist > 60 ? '#4a3220' : moist > 25 ? '#6b4a2f' : '#8a6b46';
  ctx.save();
  if (plot.crop !== null && plot.age >= plot.needed) {
    ctx.shadowColor = '#ffd94d';
    ctx.shadowBlur = 18 + Math.sin(t / 300) * 6;
  }
  roundRect(ctx, r.x, r.y, r.w, r.h, 12);
  ctx.fillStyle = soil;
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = '#3d2b1a';
  ctx.lineWidth = 2;
  roundRect(ctx, r.x, r.y, r.w, r.h, 12);
  ctx.stroke();
  // Furrows.
  ctx.strokeStyle = 'rgba(0,0,0,0.18)';
  ctx.lineWidth = 3;
  for (let i = 1; i <= 3; i += 1) {
    ctx.beginPath();
    ctx.moveTo(r.x + 14, r.y + (r.h / 4) * i);
    ctx.lineTo(r.x + r.w - 14, r.y + (r.h / 4) * i);
    ctx.stroke();
  }
  const cx = r.x + r.w / 2;
  const baseY = r.y + r.h - 26;
  if (plot.crop !== null) {
    const crop = cropById(plot.crop);
    const stage = plot.age >= plot.needed ? 3 : plot.age >= Math.ceil(plot.needed * 0.66) ? 2 : plot.age >= 1 ? 1 : 0;
    drawPlant(ctx, crop, stage, cx, baseY, 1.05, t);
    if (plot.age >= plot.needed) {
      const bounce = Math.abs(Math.sin(t / 250)) * 5;
      text(ctx, 'READY!', cx, r.y + 16 - bounce, 13, '#fff200', 'bold', 'center');
    }
  } else {
    text(ctx, 'empty bed', cx, baseY - 8, 12, 'rgba(255,255,255,0.45)', 'bold', 'center');
  }
  if (plot.weed) drawWeed(ctx, cx - 40, baseY, 0.8, t);
  // Growth pips + moisture droplet.
  if (plot.crop !== null) {
    for (let i = 0; i < plot.needed; i += 1) {
      ctx.beginPath();
      ctx.arc(r.x + 16 + i * 14, r.y + r.h - 12, 4.5, 0, Math.PI * 2);
      ctx.fillStyle = i < plot.age ? '#7ec850' : 'rgba(255,255,255,0.35)';
      ctx.fill();
    }
  }
  if (moist <= 25) {
    dropletIcon(ctx, r.x + r.w - 18, r.y + 18, 9, '#ffb347');
    text(ctx, 'DRY', r.x + r.w - 34, r.y + 18, 10, '#ffb347', 'bold', 'right');
  } else {
    dropletIcon(ctx, r.x + r.w - 18, r.y + 18, 9, '#4db2ff');
  }
}

function drawTopBar(ctx, state) {
  const bar = LAYOUT.topBar;
  ctx.fillStyle = '#224d2e';
  ctx.fillRect(bar.x, bar.y, bar.w, bar.h);
  text(ctx, 'MEADOWPATCH GARDEN', 16, 34, 21, '#eaf7d8');
  coinIcon(ctx, 348, 32, 13);
  text(ctx, `${state.coins}`, 368, 33, 22, '#ffd94d');
  text(ctx, `GOAL ${GOAL_COINS}`, 428, 33, 13, '#bfe3a8');
  const goalW = 100;
  ctx.fillStyle = 'rgba(255,255,255,0.2)';
  roundRect(ctx, 518, 22, goalW, 18, 9);
  ctx.fill();
  ctx.fillStyle = '#ffd94d';
  roundRect(ctx, 518, 22, goalW * Math.min(1, state.coins / GOAL_COINS), 18, 9);
  ctx.fill();
  // Season calendar: four seasons, five day-dots each, today in gold.
  const calX = 640;
  text(ctx, 'SEASON CALENDAR', calX, 14, 11, '#bfe3a8', 'bold', 'left');
  SEASONS.forEach((season, s) => {
    const x = calX + s * 118;
    const current = seasonOfDay(state.day).id === season.id;
    ctx.fillStyle = current ? season.color : 'rgba(255,255,255,0.16)';
    roundRect(ctx, x, 22, 110, 32, 8);
    ctx.fill();
    text(ctx, season.name, x + 55, 33, 12, current ? '#1d3a24' : '#eaf7d8', 'bold', 'center');
    for (let d = 0; d < DAYS_PER_SEASON; d += 1) {
      const dotX = x + 18 + d * 18;
      const isToday = current && d === dayInSeason(state.day) - 1;
      const isPast = s < SEASONS.indexOf(seasonOfDay(state.day))
        || (current && d < dayInSeason(state.day) - 1);
      ctx.beginPath();
      ctx.arc(dotX, 47, isToday ? 5.5 : 4, 0, Math.PI * 2);
      ctx.fillStyle = isToday ? '#ffd94d' : isPast ? '#ffffff' : 'rgba(255,255,255,0.4)';
      ctx.fill();
    }
  });
  text(ctx, `DAY ${state.day} / ${TOTAL_DAYS}`, 1140, 26, 15, '#eaf7d8', 'bold', 'left');
  text(ctx, state.weather === 'rainy' ? 'Rain today' : 'Sunny today', 1140, 48, 12, '#bfe3a8', 'bold', 'left');
}

function drawSeedPacket(ctx, crop, x, y, w, h, selected, count) {
  ctx.fillStyle = selected ? '#fff8dc' : '#f4efe2';
  roundRect(ctx, x, y, w, h, 8);
  ctx.fill();
  ctx.strokeStyle = selected ? '#e8a100' : '#c9bfa5';
  ctx.lineWidth = selected ? 3 : 1.5;
  roundRect(ctx, x, y, w, h, 8);
  ctx.stroke();
  drawPlant(ctx, crop, 2, x + 26, y + h - 12, 0.55, 0);
  text(ctx, crop.name, x + 48, y + 14, 13, '#224d2e');
  text(ctx, `¢${crop.seedCost}  ·  x${count}`, x + 48, y + 32, 12, '#6b7a5a');
  if (crop.season) text(ctx, `${crop.season} ★`, x + w - 8, y + h - 10, 10, '#b8860b', 'bold', 'right');
}

function drawLeftPanel(ctx, state) {
  const p = LAYOUT.leftPanel;
  ctx.fillStyle = '#f4efe2';
  ctx.fillRect(p.x, p.y, p.w, p.h);
  ctx.fillStyle = '#224d2e';
  ctx.fillRect(p.x, p.y, p.w, 30);
  text(ctx, 'SEED INVENTORY', 12, p.y + 16, 14, '#eaf7d8');
  CROPS.forEach((crop, i) => {
    const y = p.y + 40 + i * 62;
    drawSeedPacket(ctx, crop, 10, y, 180, 54, state.selectedCrop === crop.id && state.tool === TOOL_SEED, state.seeds[crop.id]);
  });
  const toolsY = p.y + 362;
  ctx.fillStyle = '#224d2e';
  ctx.fillRect(p.x, toolsY, p.w, 30);
  text(ctx, 'TOOLS — click a bed', 12, toolsY + 16, 14, '#eaf7d8');
  // Seed tool.
  ctx.fillStyle = state.tool === TOOL_SEED ? '#fff8dc' : '#ffffff';
  roundRect(ctx, 10, toolsY + 40, 180, 40, 8);
  ctx.fill();
  ctx.strokeStyle = state.tool === TOOL_SEED ? '#e8a100' : '#c9bfa5';
  ctx.lineWidth = state.tool === TOOL_SEED ? 3 : 1.5;
  roundRect(ctx, 10, toolsY + 40, 180, 40, 8);
  ctx.stroke();
  text(ctx, '1-5  Plant seed', 22, toolsY + 61, 13, '#224d2e');
  // Watering can tool.
  ctx.fillStyle = state.tool === TOOL_CAN ? '#fff8dc' : '#ffffff';
  roundRect(ctx, 10, toolsY + 88, 180, 52, 8);
  ctx.fill();
  ctx.strokeStyle = state.tool === TOOL_CAN ? '#e8a100' : '#c9bfa5';
  ctx.lineWidth = state.tool === TOOL_CAN ? 3 : 1.5;
  roundRect(ctx, 10, toolsY + 88, 180, 52, 8);
  ctx.stroke();
  drawWateringCan(ctx, 34, toolsY + 114, 0.9);
  text(ctx, 'C  Watering can', 56, toolsY + 104, 13, '#224d2e');
  ctx.fillStyle = '#dfe9f5';
  roundRect(ctx, 56, toolsY + 118, 120, 10, 5);
  ctx.fill();
  ctx.fillStyle = '#4db2ff';
  roundRect(ctx, 56, toolsY + 118, 120 * (state.canWater / 100), 10, 5);
  ctx.fill();
  text(ctx, state.tool === TOOL_CAN ? 'Watering can in hand' : `${state.canWater}% water`, 56, toolsY + 136, 10, '#6b7a5a');
  // Hand tool.
  ctx.fillStyle = state.tool === TOOL_HAND ? '#fff8dc' : '#ffffff';
  roundRect(ctx, 10, toolsY + 148, 180, 40, 8);
  ctx.fill();
  ctx.strokeStyle = state.tool === TOOL_HAND ? '#e8a100' : '#c9bfa5';
  ctx.lineWidth = state.tool === TOOL_HAND ? 3 : 1.5;
  roundRect(ctx, 10, toolsY + 148, 180, 40, 8);
  ctx.stroke();
  text(ctx, 'H  Hand: harvest / weed', 22, toolsY + 169, 13, '#224d2e');
  // Refill button.
  ctx.fillStyle = '#4db2ff';
  roundRect(ctx, 10, toolsY + 198, 180, 36, 8);
  ctx.fill();
  text(ctx, 'Refill can at pond (free)', 100, toolsY + 217, 13, '#ffffff', 'bold', 'center');
}

function drawRightPanel(ctx, state) {
  const p = LAYOUT.rightPanel;
  ctx.fillStyle = '#f4efe2';
  ctx.fillRect(p.x, p.y, p.w, p.h);
  ctx.fillStyle = '#224d2e';
  ctx.fillRect(p.x, p.y, p.w, 30);
  text(ctx, 'HARVEST BASKET', 1092, p.y + 16, 14, '#eaf7d8');
  const season = seasonOfDay(state.day);
  CROPS.forEach((crop, i) => {
    const y = p.y + 40 + i * 52;
    ctx.fillStyle = '#ffffff';
    roundRect(ctx, 1090, y, 180, 44, 8);
    ctx.fill();
    ctx.strokeStyle = '#c9bfa5';
    ctx.lineWidth = 1.5;
    roundRect(ctx, 1090, y, 180, 44, 8);
    ctx.stroke();
    drawPlant(ctx, crop, 3, 1114, y + 36, 0.5, 0);
    text(ctx, crop.name, 1132, y + 14, 12, '#224d2e');
    const price = sellPriceFor(crop, season.id);
    text(ctx, `x${state.harvest[crop.id]}  ·  ¢${price} each`, 1132, y + 31, 11, '#6b7a5a');
  });
  const sellY = p.y + 308;
  ctx.fillStyle = '#e8862e';
  roundRect(ctx, 1090, sellY, 180, 38, 8);
  ctx.fill();
  text(ctx, 'Sell all harvest', 1180, sellY + 20, 14, '#ffffff', 'bold', 'center');
  // Season bonus box.
  const bonusY = sellY + 52;
  ctx.fillStyle = '#fff8dc';
  roundRect(ctx, 1090, bonusY, 180, 86, 8);
  ctx.fill();
  ctx.strokeStyle = '#e8a100';
  ctx.lineWidth = 1.5;
  roundRect(ctx, 1090, bonusY, 180, 86, 8);
  ctx.stroke();
  text(ctx, `${season.name} bonus`, 1100, bonusY + 16, 12, '#8a5a00');
  const bonusCrop = CROPS.find((c) => c.season === season.id);
  if (bonusCrop) {
    drawPlant(ctx, bonusCrop, 3, 1122, bonusY + 62, 0.6, 0);
    text(ctx, bonusCrop.name, 1140, bonusY + 36, 13, '#224d2e');
    text(ctx, 'grows 1 day faster', 1140, bonusY + 54, 11, '#6b7a5a');
    text(ctx, 'sells +50%', 1140, bonusY + 70, 11, '#6b7a5a');
  } else {
    text(ctx, 'No bonus crop', 1100, bonusY + 40, 12, '#224d2e');
  }
  // Messages.
  const msgY = bonusY + 100;
  text(ctx, 'GARDEN NEWS', 1092, msgY + 8, 12, '#224d2e');
  state.messages.slice(-3).forEach((m, i) => {
    text(ctx, m.length > 34 ? m.slice(0, 33) + '…' : m, 1092, msgY + 28 + i * 18, 11, '#4a5a44', 'normal');
  });
  // Ready count.
  const ready = readyCount(state);
  text(ctx, `${ready} bed${ready === 1 ? '' : 's'} ready to pick`, 1092, p.y + p.h - 16, 12, '#224d2e', 'bold');
}

function drawBottomBar(ctx, state) {
  const b = LAYOUT.bottomBar;
  ctx.fillStyle = '#224d2e';
  ctx.fillRect(b.x, b.y, b.w, b.h);
  const toolLine = state.tool === TOOL_CAN
    ? 'Watering can in hand — click a bed to water it. Dry soil stops growth!'
    : state.tool === TOOL_SEED
      ? `Planting ${cropById(state.selectedCrop).name} — click an empty bed. Keys 1-5 pick a seed.`
      : 'Hand tool — click a ripe bed to harvest, or a weed to pull it.';
  text(ctx, toolLine, b.x + 16, b.y + 22, 14, '#eaf7d8');
  text(ctx, 'Click bed to use tool  ·  Space: end day  ·  M: mute  ·  R: restart', b.x + 16, b.y + 48, 12, '#bfe3a8');
  // End Day button.
  ctx.fillStyle = '#e8a100';
  roundRect(ctx, b.x + b.w - 190, b.y + 14, 174, 52, 10);
  ctx.fill();
  text(ctx, 'END DAY  →', b.x + b.w - 103, b.y + 41, 18, '#ffffff', 'bold', 'center');
}

function drawTitleOverlay(ctx, state) {
  ctx.fillStyle = 'rgba(20,40,24,0.55)';
  ctx.fillRect(200, 64, 880, 576);
  ctx.fillStyle = '#fff8dc';
  roundRect(ctx, 330, 150, 620, 330, 18);
  ctx.fill();
  ctx.strokeStyle = '#e8a100';
  ctx.lineWidth = 3;
  roundRect(ctx, 330, 150, 620, 330, 18);
  ctx.stroke();
  drawWateringCan(ctx, 640, 205, 1.6);
  text(ctx, 'MEADOWPATCH GARDEN', 640, 260, 34, '#224d2e', 'bold', 'center');
  text(ctx, 'A pocket garden in four seasons', 640, 296, 16, '#6b7a5a', 'normal', 'center');
  text(ctx, 'Plant seeds. Water the beds. Pull the weeds.', 640, 326, 15, '#224d2e', 'normal', 'center');
  text(ctx, 'Harvest, sell, and earn 200 coins before winter ends!', 640, 350, 15, '#224d2e', 'normal', 'center');
  text(ctx, 'Season bonus crops grow faster and sell for +50%.', 640, 374, 13, '#8a5a00', 'normal', 'center');
  ctx.fillStyle = '#3f8f5f';
  roundRect(ctx, 520, 400, 240, 52, 12);
  ctx.fill();
  text(ctx, 'CLICK TO START', 640, 427, 18, '#ffffff', 'bold', 'center');
}

function drawEndOverlay(ctx, state) {
  ctx.fillStyle = 'rgba(20,40,24,0.6)';
  ctx.fillRect(200, 64, 880, 576);
  ctx.fillStyle = '#fff8dc';
  roundRect(ctx, 330, 160, 620, 300, 18);
  ctx.fill();
  ctx.strokeStyle = state.won ? '#e8a100' : '#8a6b46';
  ctx.lineWidth = 3;
  roundRect(ctx, 330, 160, 620, 300, 18);
  ctx.stroke();
  text(ctx, state.won ? 'THE GARDEN BLOOMS!' : 'WINTER HAS COME', 640, 220, 30, '#224d2e', 'bold', 'center');
  text(ctx, state.won
    ? `You earned ${state.coins} coins — past the ${GOAL_COINS} goal!`
    : `You earned ${state.coins} coins — the ${GOAL_COINS} goal slipped away.`, 640, 262, 16, '#224d2e', 'normal', 'center');
  text(ctx, `Final score: ${state.score} coins in ${TOTAL_DAYS} days`, 640, 292, 16, '#6b7a5a', 'normal', 'center');
  text(ctx, 'Meadowpatch Garden — grown, watered and harvested by you.', 640, 322, 13, '#8a5a00', 'normal', 'center');
  ctx.fillStyle = '#3f8f5f';
  roundRect(ctx, 520, 360, 240, 52, 12);
  ctx.fill();
  text(ctx, 'PLAY AGAIN (R)', 640, 387, 18, '#ffffff', 'bold', 'center');
}

/** Draw the whole game for the current state. `mouse` is {x, y} in canvas pixels. */
export function renderGame(ctx, state, mouse, t) {
  ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  ctx.fillStyle = '#1d3a24';
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  drawBackground(ctx, state, t);
  for (let i = 0; i < state.plots.length; i += 1) drawPlot(ctx, state, i, t);
  drawTopBar(ctx, state);
  drawLeftPanel(ctx, state);
  drawRightPanel(ctx, state);
  drawBottomBar(ctx, state);
  if (state.screen === SCREEN_TITLE) drawTitleOverlay(ctx, state);
  if (state.screen === SCREEN_END) drawEndOverlay(ctx, state);
  // The watering can follows the hand while it is the active tool.
  if (state.tool === TOOL_CAN && state.screen !== SCREEN_TITLE && state.screen !== SCREEN_END && mouse) {
    drawWateringCan(ctx, mouse.x, mouse.y - 6, 1.1);
    if (mouse.down) {
      for (let i = 0; i < 3; i += 1) {
        dropletIcon(ctx, mouse.x + 18 + i * 7, mouse.y + 14 + ((t / 90 + i * 7) % 18), 5);
      }
    }
  }
}
