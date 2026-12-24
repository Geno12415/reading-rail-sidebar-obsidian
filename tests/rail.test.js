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
    removeChild(el) { appended.splice(appended.indexOf(el), 1); },
    classList: { add() {}, remove() {} } };
  const preview = { matches(selector) { return selector === '.markdown-preview-view'; },
    querySelector() { return null; }, addEventListener() {}, removeEventListener() {} };
  const view = { file: { path: 'reading.md' }, getMode: () => 'preview',
    previewMode: { containerEl: preview },
    containerEl: { querySelector(selector) { return selector === '.view-content' ? host : null; } } };
  plugin.app = { workspace: { getActiveViewOfType() { return view; } } };
  plugin.paintTicks = () => {};
  plugin.updateTicks = () => {};
  plugin.attachTicksDrag = () => {};
  plugin.buildRailChildren = () => {};
  global.createDiv = () => ({ className: '', style: {} });
  global.window = { cancelAnimationFrame() {}, requestAnimationFrame() {} };
  plugin.refreshTicks();
  assert.equal(plugin.ticksScroller, preview);
  // 轨道 + 长按预览的标题气泡，两个都挂在正文容器上
  assert.equal(appended.length, 2);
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
  plugin.registerDomEvent = () => {};
  plugin.refreshTicks = () => { refreshes++; plugin.ticksView = view; plugin.ticksMode = mode; };
  global.window = { setInterval(fn) { checkMode = fn; return 1; } };
  plugin.setupTicks();
  plugin.refreshTicks();
  mode = 'preview';
  assert.equal(typeof checkMode, 'function');
  checkMode();
  assert.equal(refreshes, 2);
});

function railPlugin(overrides) {
  const p = Object.create(ReadingRail.prototype);
  p.settings = Object.assign({ railPosition: 'right', railStyle: 'ticks',
    haptic: 'light', ticksReadFade: false }, overrides || {});
  return p;
}

/* ---------- 页码：一屏 = 一页 ---------- */

test('page numbers come from document height divided by the visible height', () => {
  const p = railPlugin();
  // 十屏高的笔记，可见 900px
  assert.deepEqual(p.pageInfo({ scrollHeight: 9000, clientHeight: 900, scrollTop: 0 }), { cur: 1, total: 10 });
  // 正好滚过一屏 → 第 2 页
  assert.deepEqual(p.pageInfo({ scrollHeight: 9000, clientHeight: 900, scrollTop: 900 }), { cur: 2, total: 10 });
  // 半屏 → 还是第 1 页
  assert.deepEqual(p.pageInfo({ scrollHeight: 9000, clientHeight: 900, scrollTop: 450 }), { cur: 1, total: 10 });
  // 滚到底（scrollHeight - clientHeight = 8100）→ 最后一页，不越界
  assert.deepEqual(p.pageInfo({ scrollHeight: 9000, clientHeight: 900, scrollTop: 8100 }), { cur: 10, total: 10 });
});

test('a note shorter than the screen is one page', () => {
  const p = railPlugin();
  assert.deepEqual(p.pageInfo({ scrollHeight: 400, clientHeight: 900, scrollTop: 0 }), { cur: 1, total: 1 });
});

test('a partial last screen still counts as a page', () => {
  const p = railPlugin();
  // 1000px 内容 / 900px 可见 → 两页
  assert.deepEqual(p.pageInfo({ scrollHeight: 1000, clientHeight: 900, scrollTop: 0 }), { cur: 1, total: 2 });
});

/* ---------- 长按预览：指针位置 → 部分 ---------- */

test('the section under the pointer is the last heading at or above it', () => {
  const p = railPlugin();
  p.ticksHeadingItems = [
    { p: 0, title: 'المقدمة' },
    { p: 0.4, title: 'الجزء الثاني' },
    { p: 0.8, title: 'الخلاصة' },
  ];
  assert.equal(p.sectionIndexAt(0), 0);
  assert.equal(p.sectionIndexAt(0.2), 0);
  assert.equal(p.sectionIndexAt(0.4), 1);
  assert.equal(p.sectionIndexAt(0.79), 1);
  assert.equal(p.sectionIndexAt(1), 2);
});

test('before the first heading there is no section', () => {
  const p = railPlugin();
  p.ticksHeadingItems = [{ p: 0.1, title: 'A' }];
  assert.equal(p.sectionIndexAt(0), -1);
});

/* ---------- 轴向：位置决定指针看 X 还是看 Y ---------- */

test('vertical positions map the pointer along Y, horizontal along X', () => {
  const rail = { getBoundingClientRect: () => ({ left: 100, top: 200, width: 400, height: 400 }) };
  for (const pos of ['right', 'left']) {
    const p = railPlugin({ railPosition: pos });
    p.ticksEl = rail;
    assert.equal(p.railHorizontal, false);
    assert.equal(p.ticksPointToProgress(0, 400), 0.5);
    // 竖排时 X 无关
    assert.equal(p.ticksPointToProgress(999, 200), 0);
  }
  for (const pos of ['top', 'bottom']) {
    const p = railPlugin({ railPosition: pos });
    p.ticksEl = rail;
    assert.equal(p.railHorizontal, true);
    assert.equal(p.ticksPointToProgress(300, 0), 0.5);
    assert.equal(p.ticksPointToProgress(100, 999), 0);
  }
});

test('pointer positions outside the rail are clamped to 0..1', () => {
  const p = railPlugin();
  p.ticksEl = { getBoundingClientRect: () => ({ left: 0, top: 0, width: 10, height: 100 }) };
  assert.equal(p.ticksPointToProgress(0, -50), 0);
  assert.equal(p.ticksPointToProgress(0, 500), 1);
});

test('tick length is written to width when vertical and to height when horizontal', () => {
  const tick = { style: {} };
  const v = railPlugin({ railPosition: 'right' });
  v.setTickExtent(tick, 12.34);
  assert.equal(tick.style.width, '12.3px');
  assert.equal(tick.style.height, undefined);

  const h = { style: {} };
  const p = railPlugin({ railPosition: 'bottom' });
  p.setTickExtent(h, 20);
  assert.equal(h.style.height, '20.0px');
  assert.equal(h.style.width, undefined);
});

/* ---------- 触感强度 ---------- */

test('haptic feedback is skipped entirely when it is switched off', () => {
  const p = railPlugin({ haptic: 'off' });
  let pulses = 0;
  p.ticksEl = { classList: { add() { pulses++; }, remove() {} } };
  global.navigator = { vibrate() { throw new Error('should not vibrate when off'); } };
  p.haptic();
  assert.equal(pulses, 0);
});
