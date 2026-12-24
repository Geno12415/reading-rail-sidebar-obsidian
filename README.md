# Reading Rail Sidebar — modified build (0.3.0)

> **This is a modified build of [yunmin311/reading-rail-sidebar-obsidian](https://github.com/yunmin311/reading-rail-sidebar-obsidian).**
> Upstream is MIT-licensed; this fork keeps the original copyright notices and adds
> the features listed below. It is **not** published in the Obsidian community
> directory, and it keeps the upstream plugin id `reading-rail-sidebar` so it
> replaces the installed plugin and reads the same `data.json` (your settings and
> saved reading positions are kept).

نسخة معدّلة من بلوجن **Reading Rail Sidebar** الأصلي (رخصة MIT، حقوق المؤلف محفوظة).
نفس معرّف البلوجن، فبتاخد مكان المثبت عندك وبتقرأ نفس الإعدادات. الزيادات كلها تحت.

## What this build adds

| Feature | Where |
|---|---|
| **Rail on any edge** — right, left, top or bottom of the note | Settings → *Rail position* |
| **Progress-bar shape** — a filled bar with the page number inside | Settings → *Rail style* |
| **Heading marks by level** — H2 stands out most, then H3, then H4 | Settings → *Heading marks* |
| **Long-press to preview a section** — press and hold on the rail, the section title appears, drag to walk through sections, release to jump | On the rail |
| **Haptic tick per section** while dragging, with strength (off / light / medium / strong) | Settings → *Haptic strength* |
| **Immersive reading** — hides the status bar, the mobile bottom bar and the note header (the ⋮ menu) while reading; tap the note to bring it back | Settings → *Immersive reading* |
| **Arabic interface** (in addition to Chinese and English) | Settings → *Interface language* |

All upstream settings keep their names, defaults and behaviour. Nothing was
removed or renamed.

## Page number: how it is calculated

Obsidian has no real pages, so **one page = one screenful**:

- total pages = note height ÷ the height of the reading area (rounded up);
- current page = scroll position ÷ the same height + 1.

Both numbers come from live layout values, so they follow the window size, the
font size and the text itself — nothing to configure. The settings page repeats
this next to the rail controls.

## The rail

- **Ticks** (default, the upstream look): one short tick per slice of the
  document; a tick's length follows how text-dense that part is. Heading marks
  sit on top, longer and stronger the higher the heading level.
- **Progress bar**: a filled bar along the chosen edge with `current / total`
  inside it. Vertically the number is set vertically; horizontally it is set
  horizontally. The bar is deliberately thin and sits in the note's side padding.
- **Gestures**: tap to jump, drag to scrub, long-press to preview a section.
  The first two are the upstream behaviour, unchanged; long-press is layered on
  top of them.

## Immersive reading, and the ⋮ menu

Immersive reading hides Obsidian's own chrome: the status bar, the mobile bottom
bar and the note header. The header is where the ⋮ menu lives, so:

- everything is hidden with `opacity`/`transform`, never `display: none` — the
  space stays reserved and **the text never shifts** when the chrome appears or
  disappears;
- **one tap anywhere on the note brings the chrome back**, and the command
  **“Show Obsidian interface”** in the command palette restores it at any time;
- it only applies while a Markdown note is open, and never in edit view.

The hiding logic was adapted from [mrrepac/obsidian-md-reader](https://github.com/mrrepac/obsidian-md-reader)
(MIT) — see the credits below.

## Install (BRAT)

1. Settings → Community plugins: **disable** the store build of *Reading Rail
   Sidebar* (Disable, do not uninstall — that keeps your settings).
2. Install **BRAT** from Browse, open it, **Add beta plugin**, enter:
   `Geno12415/reading-rail-sidebar-obsidian`
3. Enable **Reading Rail Sidebar**.

**Turn off auto-update for this plugin.** A community-store update replaces the
whole folder with the upstream build and wipes these additions. Re-installing
from BRAT after an update restores them.

Manual install: copy `main.js`, `manifest.json` and `styles.css` from the
[latest release](https://github.com/Geno12415/reading-rail-sidebar-obsidian/releases)
into `<vault>/.obsidian/plugins/reading-rail-sidebar/`.

## Testing

```bash
node --test tests/rail.test.js     # 13 unit tests: page maths, section lookup,
                                   # axis mapping, tick extent, haptics-off
node bundle-inline.cjs --check     # main.js is in sync with locales/i18n/sponsor
```

`main.js` must be a single self-contained file: Obsidian's injected `require`
resolves only `obsidian`, `@codemirror/*` and `@lezer/*`, so the sibling modules
are inlined by `bundle-inline.cjs` (run it after editing `locales.js`,
`i18n.js` or `sponsor.js`).

The rail was checked visually in a headless-Chrome mock of the reading view at
360 × 800 (phone width) in all eight combinations of edge × shape, light and
dark, plus the long-press tooltip. Those screenshots live in `docs/`.

## Credits and license

- Upstream plugin: **yunmin311**, MIT — https://github.com/yunmin311/reading-rail-sidebar-obsidian
- Immersive-reading approach and CSS adapted from **mrrepac**, MD Reader, MIT —
  https://github.com/mrrepac/obsidian-md-reader
- This build keeps both copyright notices in [LICENSE](LICENSE) and is released
  under the same MIT license.

---

## Original documentation (upstream, kept for reference)

### What's in the panel

- **Progress** — percentage and a progress bar for the current note.
- **Current heading** — follows the section you are reading and shows `n / total`.
- **Heading outline** — click any heading to jump to it.
- **Resume hint** — when you reopen a note you were partway through, it offers a
  one-click jump back.

### Why

Obsidian's built-in outline tells you the structure; the scrollbar tells you a
percentage. Neither tells you where the reading got dense — which is usually
exactly the part you were in the middle of, and exactly the part you can't find
again next session.

### How it works

Headings come from Obsidian's `metadataCache.getFileCache()`. Scrolling and the
rail use the active Markdown view's edit or preview container; these view
adapters depend on Obsidian's DOM and may need maintenance after app updates.
Density is measured from the rendered blocks at paint time and cached per file.

### Commands

| Command | What it does |
|---|---|
| Open rail panel | Open the sidebar panel |
| Toggle rail panel | Open or close it |
| Jump to last position | Return to where you stopped in this note |
| Show Obsidian interface | Bring back the chrome hidden by immersive reading |

### Privacy

No network access. No telemetry. No accounts. Reading positions are stored
locally in the plugin's `data.json`, keyed by note path — they never leave your
machine.
