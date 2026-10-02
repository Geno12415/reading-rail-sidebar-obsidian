const assert = require('node:assert/strict');
const test = require('node:test');
const Module = require('node:module');

const realLoad = Module._load;
Module._load = function (name, ...args) {
  if (name === 'obsidian') {
    class Base {}
    return { Plugin: Base, PluginSettingTab: Base, Setting: Base, Notice: Base,
      ItemView: Base, MarkdownView: Base };
  }
  return realLoad.call(this, name, ...args);
};
const ReadingRail = require('../main.js');
Module._load = realLoad;

function rail() {
  const plugin = Object.create(ReadingRail.prototype);
  plugin.settings = { ticksReadFade: false };
  return plugin;
}

test('an otherwise uniform dense note gets longer ticks than a uniform sparse note', () => {
  const plugin = rail();
  const widths = (value) => {
    plugin.ticksBaseEl = { children: Array.from({ length: 48 }, () => ({ style: {} })) };
    plugin.computeDensity = () => Array(48).fill(value);
    plugin.paintDensity();
    return Number.parseFloat(plugin.ticksBaseEl.children[24].style.width);
  };
  const sparse = widths(0.3);
  const dense = widths(8);
  assert.ok(dense >= sparse + 6, `dense ${dense}px must exceed sparse ${sparse}px`);
  assert.ok(sparse >= 8 && dense <= 28);
});

test('relative peaks still remain visible within one mixed note', () => {
  const plugin = rail();
  plugin.ticksBaseEl = { children: Array.from({ length: 48 }, () => ({ style: {} })) };
  plugin.computeDensity = () => Array.from({ length: 48 }, (_, i) => i < 24 ? 0.5 : 8);
  plugin.paintDensity();
  const ticks = plugin.ticksBaseEl.children;
  assert.ok(Number.parseFloat(ticks[36].style.width) > Number.parseFloat(ticks[10].style.width) + 7);
});

test('reading view mounts the ruler when preview container is the scroll element itself', () => {
  const plugin = rail();
  const appended = [];
  const host = { appendChild(el) { appended.push(el); el.parentNode = this; },
    removeChild(el) { appended.splice(appended.indexOf(el), 1); } };
  const preview = { matches(selector) { return selector === '.markdown-preview-view'; },
    querySelector() { return null; }, addEventListener() {}, removeEventListener() {} };
  const view = { file: { path: 'reading.md' }, getMode: () => 'preview',
    previewMode: { containerEl: preview },
    containerEl: { querySelector(selector) { return selector === '.view-content' ? host : null; } } };
  plugin.app = { workspace: { getActiveViewOfType() { return view; } } };
  plugin.paintTicks = () => {};
  plugin.updateTicks = () => {};
  plugin.attachTicksDrag = () => {};
  global.createDiv = () => ({ className: '' });
  global.window = { cancelAnimationFrame() {}, requestAnimationFrame() {} };
  plugin.refreshTicks();
  assert.equal(plugin.ticksScroller, preview);
  assert.equal(appended.length, 1);
});

test('switching edit to reading mode refreshes the ruler without changing leaves', () => {
  const plugin = rail();
  let mode = 'source';
  let checkMode;
  let refreshes = 0;
  const view = { getMode: () => mode };
  plugin.app = { workspace: { onLayoutReady() {}, on() { return {}; },
    getActiveViewOfType() { return view; } } };
  plugin.registerEvent = () => {};
  plugin.registerInterval = () => {};
  plugin.refreshTicks = () => { refreshes++; plugin.ticksView = view; plugin.ticksMode = mode; };
  global.window = { setInterval(fn) { checkMode = fn; return 1; } };
  plugin.setupTicks();
  plugin.refreshTicks();
  mode = 'preview';
  assert.equal(typeof checkMode, 'function');
  checkMode();
  assert.equal(refreshes, 2);
});
