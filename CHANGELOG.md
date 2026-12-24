# Changelog

All notable changes to this plugin are documented here.
This project follows [Semantic Versioning](https://semver.org/).

## 0.3.0 — 2026-12-24

Modified build (fork of yunmin311's plugin, same plugin id, MIT kept).

- **Rail position**: right (default), left, top or bottom. Vertical rails keep
  the upstream geometry; horizontal ones get their own layout.
- **Rail style**: `Ticks` (upstream density ticks) or `Progress bar` — a filled
  bar with an estimated page number inside. One page = one screenful: total
  pages = note height ÷ reading-area height, current page = scroll ÷ the same
  height + 1. Recomputed from live layout values on every scroll and resize.
- **Heading marks** on the rail, shaped by heading level (H2 longest/strongest,
  then H3, then H4). They follow the existing heading-depth setting instead of
  adding a second depth setting; the level step is configurable (off / clear /
  strong).
- **Long-press preview**: hold on the rail for ~0.4 s to see the section title
  under the pointer, drag to walk through sections, release to jump. Tap-to-jump
  and drag-to-scrub behave exactly as before.
- **Haptic feedback** each time the pointer crosses into another section while
  dragging, with a strength setting (off / light / medium / strong). Where the
  platform has no vibration (desktop, or a WebView without the permission), the
  rail flashes briefly instead.
- **Immersive reading** (optional, off by default): hides the status bar, the
  mobile bottom bar and the note header while reading. Hidden with
  opacity/transform so the layout — and the text — never shifts; one tap on the
  note or the “Show Obsidian interface” command brings it back, so the ⋮ menu
  stays reachable. Adapted from mrrepac/obsidian-md-reader (MIT).
- **Arabic interface** added alongside Chinese and English.
- `minAppVersion` raised to 1.8.7; `isDesktopOnly` stays false.
- New tests for page maths, section lookup, axis mapping and tick extents;
  `bundle-inline.cjs` keeps the inlined modules in `main.js` in sync.

## 0.2.3 — 2026-10-02

- Combine a fixed text-density scale with per-note peaks: uniformly dense notes
  no longer look identical to uniformly sparse notes; keep the existing tick
  count, smoothing, and 8–28px length range.
- Reattach the ruler when a Markdown note switches to reading mode and accept
  preview containers that are themselves the scrolling element.

## 0.2.2

- Sponsorship now points at GitHub Sponsors only; the previous
  international/China split (Ko-fi, 爱发电) has been removed.

## 0.2.1

- **Fixed: the plugin failed to load in Obsidian.** 0.2.0 split the code into
  sibling modules and pulled them in with `require("./i18n")`. Obsidian injects
  a whitelist `require` that resolves *only* `obsidian`, `@codemirror/*` and
  `@lezer/*`; anything else falls through to Electron's `window.require`, which
  resolves relative paths against Obsidian's install directory rather than the
  plugin folder. The call returned `undefined` and the plugin threw
  `Cannot destructure property 'bindI18n' of 'require(...)' as it is undefined.`
  The three modules are now inlined into `main.js`, which is self-contained.
  The readable sources are still shipped as `i18n.js` / `locales.js` /
  `sponsor.js` and are inlined by a packaging step.

## 0.2.0

- Bilingual interface: settings page, the panel itself (empty state, heading
  count, resume hint), command names, the view title and every notice now ship
  in Chinese and English, with an in-settings language selector
  (`Auto` / `简体中文` / `English`). `Auto` follows Obsidian's own language.
  A further language is a pure data change in `locales.js`.
- Settings page footer with version and repository link, plus a sponsorship
  block listing international and China-friendly options.
- Restore-defaults button, which keeps the language choice (that preference is
  about the page itself) and drops the rail's saved reading positions.

## 0.1.1

Community-directory review fixes — no behavioural change.

- Progress-bar resets no longer assign a literal inline width; the bar is set
  through a single `setBarFill()` method so the value is always computed at
  runtime. Per-element static style assignments are rejected by the directory
  (`obsidianmd/no-static-styles-assignment`).
- The ticks container is created with Obsidian's `createDiv()` helper instead of
  `document.createElement()`, which resolves against the correct window in
  pop-out windows.

## 0.1.0

- Initial release.
- Right-sidebar panel: progress percentage, current heading, heading outline.
- Reading rail along the right edge, with tick length reflecting text density.
- Gaussian-smoothed density curve; uniform tick thickness.
- Drag or click the rail to scrub through the document.
- Per-file position memory with a one-click resume hint.
