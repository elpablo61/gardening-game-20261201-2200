// Meadowpatch Garden bootstrap: build the state, wire input, run the loop.
// A ?shot=start|play|harvest|end query stages a deterministic screenshot
// scene instead of the title screen; otherwise the game starts at the title.

import { freshState } from './state.js';
import { attachInput } from './input.js';
import { renderGame } from './render.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const state = freshState();

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
if (shot) {
  stageShot(shot, state);
}

const mouse = attachInput(canvas, state, {
  restart() {
    const next = freshState();
    Object.assign(state, next);
    state.screen = 'play';
  },
});

function frame(now) {
  renderGame(ctx, state, mouse, now || 0);
  window.requestAnimationFrame(frame);
}

window.requestAnimationFrame(frame);
window.__meadowpatch = { state };
