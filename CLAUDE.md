# Tree for Obsidian: notes for Claude

An Obsidian plugin (id `tree-writer`) that brings the writing feel of Tree, a single-file CodeMirror 6 markdown editor PWA, into Obsidian. Tree's source is the sibling folder `../tree/` (`index.html`). That is the live app: never put plugin files in that repo. Port from it by reading, not by importing.

## Principles

- Only build what Obsidian, macOS and iPadOS don't already do. When porting, list every Tree feature you're leaving out, with a reason, and let Dan decide. Never drop one silently.
- Match Tree's behavior and wording. Status messages are Tree's exact lowercase lines.
- It must work on iPad. Obsidian has no status bar there, which is why the status line is our own element.
- Dan has strong aesthetic instincts. Treat "this feels crowded or off" as a requirement.
- Dan writes in Live Preview, never Source mode.

## Layout

- `src/main.ts`: plugin wiring, settings apply, focus mode, word goal, ⋯ peek.
- `src/settings.ts`: settings, theme, font and size lists, settings tab.
- `src/status.ts`: status line, typed messages, milestones, idle, goal display.
- `src/quick.ts`: the Aa panel.
- `src/editor.ts`: zen, typewriter, Tab-out (CodeMirror extensions).
- `src/proof.ts`: proof mode (Harper). `src/copy.ts`: Copy clean Markdown.
- `src/justwrite.ts`, `src/wordpress.ts`, `src/custom.ts`.
- `src/packs.js`: the theme-pack engine, a byte-for-byte copy of `../tree/packs.js` (types in `packs.d.ts`). Never edit it here: change Tree's, copy it over. `scripts/check-engine.cjs` stops the build when the two differ.
- `src/packstore.ts`: installed packs (files in the vault's `Tree packs/` folder) and the shelf. `src/packlayers.ts`: a pack theme's rain, light and scanlines in each note. `src/rain-seed.json`: the Rain pack 1.0.0, installed for anyone who used rain before 2.0.
- `css/themes.css` and `css/plugin.css`, combined with the fonts into `styles.css` by `scripts/build-css.mjs`. Edit `css/`, never `styles.css`.
- `fonts/`: Tree's TTFs, copied from Tree. Other fonts come from npm packages.
  - The build compresses every TTF to WOFF2 (`wawoff2`), whole, with no subsetting. `styles.css` went from 2.4 MB to 0.9 MB; the iPhone was hanging on cold starts.

## Build, install, release

```
npm run build   # engine check, tsc, esbuild, load smoke test (scripts/smoke.cjs), styles.css
node scripts/test-packs.mjs   # packs in the plugin, against a stand-in Obsidian
```

- **Mac:** copy `main.js`, `manifest.json` and `styles.css` to `~/Dropbox/Apps/remotely-save/ObsSync/.obsidian/plugins/tree-writer/`.
- **iPad:** gets updates from GitHub releases through BRAT. It does not sync the config folder, by choice.
- **Every release:**
  1. Bump `version` in `manifest.json` and `package.json`.
  2. Build, commit, push.
  3. Dan runs it: GitHub → Actions → Release → Run workflow (on `main`). `.github/workflows/release.yml` builds on GitHub and publishes release `<version from manifest.json>` with `main.js`, `manifest.json`, `styles.css` and `proof-engine-*.wasm.gz`; notes are the last commit's message, so make that commit describe the release. Claude sessions can't create releases or push tags, so this is Dan's one click. (Pushing a version tag also works, from a machine that can.)
     - The proof engine must be on **every** release: the plugin fetches it from the release matching its own version. The file is named after Harper's version, so devices only download it again when Harper is updated.
- `minAppVersion` is 1.11.4, because the WordPress password uses `app.secretStorage`.

## Decisions already made

- **Window effects from packs** (2.1.0, Desktop '95): bevels, the title bar and the chunky scrollbars go on each note only (its header becomes the title bar, the note is sunken, the status line splits into sunken fields), never the sidebars, ribbon or Obsidian's title bar: Dan's choice, the same rule as rain (bevels widened to the whole window in 2.2.0, below). The starfield screensaver covers the whole window. Its switch is one for the whole pack (`'pack/*'` in `packSwitches`), its delay a plugin setting (`screensaverMinutes`: 1, 2, 5, 10 or 15, default 5) shown under it in settings and as "after" in the Aa panel. Title bar is a choice switch (off / '95 flat / '98 fade). Pack files are kept in the vault exactly as installed, so a later version can draw effects this one skips; such a pack shows "This pack has effects from a newer version. Update to see them." once per pack version, in settings and the Aa panel (`packNoted`).
  - **The whole window** (2.2.0, Dan: the tab strip and sidebars stood out; "try it, revert if it doesn't work"): with bevels on, on desktop only, the tab strip gets '95 tabs (the open one joined to the note), the ribbon and each sidebar are raised panels, a sidebar's list or results are sunk like Explorer's file pane, toolbar buttons are flat until pointed at, the vault switcher is a raised button, and the selected file is a square highlight in the title bar's color. Sidebar panes get the chunky scrollbars too. The title bar stays on the note's header, and Obsidian's own window title bar is untouched. Phones and tablets keep the note-only look (their layout is built differently and wasn't tested). With bevels off it's plain Obsidian. Checked in real Obsidian 1.15.1 (Linux AppImage under Xvfb, connected over its debugging port).
  - The Aa panel's lists (theme, font, size…) float over the panel under the name you clicked (2.2.1, Dan: the panel jumped, so he had to move the mouse for every theme). The panel grows up from the status line, so a list laid out among the rows pushed the row you'd clicked about 140px up, and it dropped back when you picked. A list that would run off the window opens above its row instead.
  - **Aa panel order** (2.2.2, Dan's pick): font, size, zen, typewriter, proof, then the theme's switches, then pack and theme at the bottom, nearest Aa. The panel grows up from the status line, so only rows above the switches move when their number changes (Classic has none, Desktop '95 five); stepping packs or themes, pack and theme never move under the pointer. This replaced padding with empty rows: padded to the most switches of any pack it left a tall gap (2.1.0), padded within the current pack the panel jumped between packs (2.1.1).
- **Settings layout** (2.0.1, Dan found it long and messy): Appearance (pack, theme, its switches, font, size, line length), Packs, Custom themes (one editor: an Edit dropdown picks the slot, opening on the custom theme in use), Writing (zen, typewriter, tab out, focus mode), Status line, Proof mode, WordPress. Descriptions kept to a line where the name doesn't say it all.
- **Just Write locks the whole look** (2.0.2): pack, theme and its switches, font, size, line length, custom themes, and installing, updating, uninstalling or importing packs. The Aa panel closes and won't open. Exporting stays open.
- **Status line:** Aa and ¶ on the left; reading time or goal in the middle; word count, character count and cursor position on the right.
  - Counts, reading time, goal, milestones, Just Write and the line number cover only what's written: properties are left out (`noteBody()` in `status.ts`). Mentions aren't part of the note's text.
  - It stays on its note while a sidebar has the focus (`currentNote()` in `main.ts`), and goes only when the main area's most recent pane isn't a note. It used to vanish on a click into the file explorer.
- **Quiet mode, ¶ (Ctrl+Shift+H on Mac and iPad):** says "quiet mode on." / "quiet mode off." (not when focus mode does it), and hides properties and linked/unlinked mentions in every note, and stays until pressed again. Focus mode hides them too and shows them on the way out, unless they were already hidden going in. Pressing ¶ during focus mode sticks. While on, the note keeps Tree's 6rem under the last line (also when a note has no mentions).
- **Bottom room:** CodeMirror keeps the line you're typing 80px above the status line, as Tree's `ensureCursorPadding()` does, quiet mode or not. Bottom only, by choice (Tree also does the top). Not in typewriter mode.
  - Obsidian's own status bar is hidden, and appears only while hovering the faint ⋯ at the far right.
- **Clickable status messages:** a message that can be clicked holds while hovered, comes back if it was fading, and underlines on hover (`.is-action`). A click clears it at once, so the line is free for what follows. Only two can be clicked:
  - The word frequency (double-click a word) opens Obsidian's find and replace with the word filled in (`findWord()` in `main.ts`). Its count is whole words; Obsidian's find also matches inside words, so it can show more. Accepted.
  - "goal cleared." brings the goal back as it was, words or minutes so far included, and says "goal restored." (plugin-only wording).
  - The theme export notice was considered and dropped. It's an Obsidian notice over settings, and on Mac the file is a plain download.
- **Word goal:** set by clicking the word count or with Ctrl+Shift+W (Mac only). It belongs to one note, and shows "200 / 500 words" in the middle.
- **Time goal:** the same box takes time: `25m`, `25 min`, `1h`, `1h30m`, `90m`, `1:30` (h:mm). `500` is still words, `0` clears.
  - A note has one goal at a time. Setting either kind replaces the other.
  - Shows "12 / 25 min" in whole minutes (nothing ticks) and fills the same bar. After the target it keeps counting.
    - A goal of an hour or more shows hours and minutes on both sides: "12m / 1h 30m", "1h 15m / 1h 30m", "45m / 2h" (`fmtTimeGoal()` in `status.ts`). Tree shows the same.
  - It counts only while its note is the current one and its Obsidian window (the main one or a popout) is in front and visible: a 5s tick, with gaps over 10s dropped. Switching notes or apps, locking the screen and sleep all pause it. Clicking into a sidebar (files, search, outline) doesn't: the current note is then the main area's most recent pane (`currentNote()` in `main.ts`). Typing isn't required, on purpose: it's for time spent with the page, not words produced.
  - Setting a goal says "word goal: 500." / "time goal: 25 minutes." / "goal cleared." Tree has the same time goal.
- **Custom themes:** three slots (`custom`, `custom2`, `custom3`), in Tree and Ginkgo too. Only these can be named, given a cursor, exported or imported over. Built-in themes are fixed.
  - A name (24 characters at most) replaces "custom 2" wherever themes are listed, followed by (C1), (C2) or (C3) so it still reads as a custom theme: "Dusk (C2)" (`themeName()` in `settings.ts`).
  - Cursor: line (Tree's own), block (the CRT shape, no glow) or underline (Doogie Journal's), in the accent color. The block is the accent at 40%, not solid, so the letter under it stays readable. Dan chose tinted over solid. A muted accent gets more than 40%, just enough for the block to show, and never so much that the letter is lost (`blockStrength()` in `custom.ts`, `--tree-block-strength`): Cool VIM stays at 40%, Midnight VIM gets 65%. The block is drawn over the letter, so readability is the letter seen through the tint; a solid block hides it. Tree and Ginkgo do the same. Body classes `tree-cursor-block` / `tree-cursor-underline`, set only while a custom theme is on.
    - Cursor color: the accent, unless it sits too close to the background to see (under 3:1). Then it's the accent nudged toward white or black, just until it reaches 3:1 (`cursorColor()` in `custom.ts`, `--tree-cursor`). It colors all three shapes, and the block's strength is worked out from it. Dan's dark theme (bg `#1C212C`, accent `#13171F`, 1.11:1) gets `#6A6D72`. Tree and Ginkgo do the same.
    - Link color: the same nudge, to 4.5:1 since links are read (`linkColor()` in `custom.ts`, `--tree-link`). It feeds `--text-accent`, so links, tags and the selection (`--tree-selection`, 25% of it) follow; buttons and toggles (`--interactive-accent`) keep the accent. Dan's dark theme gets `#87898D`. Tree and Ginkgo use it for preview links, footnote marks, the selection and find matches (`--link`); their editor links are text-colored already.
    - Readable colors (0.17.0, replaced the accent bump): when a custom theme's accent is under 4.5:1 against its background (`needsReadable()` in `custom.ts`), it asks once: "adjust theme colors for readability?" with yes / ignore (`ReadableModal` in `main.ts`; Tree and Ginkgo: "Adjust theme colors for readability?", matching their WordPress confirm). It asks on startup, on choosing or importing the theme, and when the picker for Accent or Background closes, never mid-drag (`askReadable()`, `pickingColor`). Closing it unanswered asks again next launch.
      - The answer is the theme's Readable colors switch (`readable` in its settings and in the theme file; unset until asked). The colors picked are always what's saved: adjusting is only in what's shown (`shownColors()`), so it can be switched back with nothing lost. Dan wanted it reversible.
      - On: the cursor and link nudges above, and an accent under 3:1 is shown as the link color. Off: the accent, links and cursor are exactly the accent. Unset: the nudges, accent as picked.
      - The row shows the accent and what links take instead, as swatches (`#3ed0fd → #257b95`), only when there's something to adjust.
      - Dan's iA Writer theme (bg `#f7f7f7`, accent `#3ed0fd`) is Off, so links and cursor are `#3ed0fd`, as in Ginkgo's sidebar. Midnight VIM is On.
    - Drawn by `shapeCursorExtension()` in `editor.ts`, a CodeMirror layer that measures the character under the cursor. Terminal CRT, Amber CRT (solid block with glow) and Doogie Journal (underline) are drawn the same way. Styling `.cm-cursor` with `width: 1ch` was tried first and didn't line up in headings or formatted text: 1ch is body-text width, whatever the cursor sits on.
  - Theme file, shared by all three apps: `Name.tree-theme.json` holding `{ treeTheme: 1, name, bg, text, accent, cursor, readable }`. `readable` is left out until answered; a file without it asks on import if it's faint. Import needs three `#rrggbb` colors, and fills the slot it was started from. Messages are Tree's: "theme exported." / "theme imported." / "not a theme file."
  - Export on desktop is a download. Obsidian on iPad can't download, so there the file is written to the vault root.
  - Ginkgo's shell works out surface, muted and border differently from Tree and the plugin, so a shared theme matches on the three main colors only.
- **Line cursor** (0.17.1): iA Writer's shape, a 3px bar with rounded ends (`border-radius: 1.5px`), still 1.2× the line height, in the theme's cursor/accent color, with Tree's blink. Was 2.5px square. Tree and Ginkgo have it too since their 2.0.
- **Font sizes:** 12 to 26px in steps of 2, plus Obsidian's own. The same list in Tree and Ginkgo (12px added in 2.0).
- **Tables** (0.17.2): Markdown and Dataview tables are 90% of Tree's font size, while a Tree size is on (`--tree-table-size` in `plugin.css`). Obsidian resolves `--table-text-size` on body from its own size, so tables used to come out bigger than the note's text. Dan chose 90% over matching the text: monospace cells wrap less.
- **Theme packs** (2.0, `PACKS-PLAN.md` in Tree): themes come in packs, as in Tree and Ginkgo 2.0. Settings hold `pack` and `theme` (a theme of that pack). The Aa panel has a **pack** row above **theme**; theme steps within the pack, never into the next one; a pack opens on the theme last used in it (`packLast`), its everyday theme the first time. Installed packs follow Classic and Retro, alphabetically.
  - **Classic** (none, parchment … slate, custom 1–3) and **Retro** (game boy, moonwalker, terminal, amber terminal, doogie journal) are built in and drawn by this plugin's own CSS, one class per look (`LOOKS`, `lookOf()` in `settings.ts`). "none" (leave Obsidian's theme alone) is plugin-only, first in Classic. It's remembered as Classic's last theme like any other (`selectPack()` in `main.ts`): the engine only knows Classic's own themes.
  - A theme's switches come from its pack (`TreePacks.switchesOf`), saved per theme in `packSwitches['pack/theme']`. They show under the theme in the Aa panel and in settings. Terminal, amber terminal and doogie journal have **crt** (on by default for amber and doogie): `terminal`/`terminal-crt`, `amber-terminal`/`amber-crt`, `doogie-plain`/`doogie-journal`. Crt off gives a bar cursor (amber, or doogie's light grey).
  - The Konami, ABACABB and umbre11a codes are gone (2.0). Amber crt is now amber terminal, an ordinary Retro theme.
  - **Shelf packs** (`tree-packs` on GitHub Pages) are painted by `packs.js`: colors as `--tree-*` on body plus glow and sheen rules, once for the window (`colorStage` in `main.ts`, body class `tree-theme-pack`); rain, light and scanlines behind or over **each note only** (`packlayers.ts`, one contained stage per markdown leaf's `.view-content`; the note's backgrounds go see-through while something is drawn behind it, `.tree-pack-backdrop`). Not behind the sidebars or the title bar: Dan's choice for rain, kept for every pack.
  - Installed packs are files in the vault's `Tree packs/` folder (`<id>.tree-pack.json`), so they sync to the iPad; they're reloaded when a file there changes. A shelf theme whose pack isn't on this device (not synced yet) shows its remembered colors (`packRemembered`) and keeps the setting, so it comes back by itself.
  - Packs section in settings, as Tree's Packs screen: installed (export, uninstall, update when the shelf has a newer version), the shelf (install), import a pack file. Uninstalling the pack in use falls back to Classic's dark and says so.
  - 2.0 moved old settings over (`movePacksOver()` in `main.ts`): terminal keeps its crt, rain and downpour become the Rain pack (installed from `rain-seed.json`) with falling rain as it was, amber crt and doogie journal go to Retro with crt on.
- **Falling rain** (the Rain pack's switch): the same streaks as Tree's, drawn by `packs.js`. Paused while Obsidian is hidden; still under reduced motion. Turning it off lets the drops already falling finish; turning it on starts new drops from the top.
- **WordPress:**
  - Title: the opening `# Heading`, else the file name.
  - Repeat the title as an `<h3>` at the top of the body. The blog's theme doesn't show post titles.
  - The body is rendered by Obsidian, so `%%` comments and properties are left out.
- **Moonwalker:** a glow fitted to screenshots of the Genesis *Moonwalker* title screen. The same values are in Tree and Ginkgo, so change all three together.
  - Text `#6cb5f8` on pure black. Links and tags `#8a8aff`, kept brighter than the glow's inner layer so they don't look hollow.
  - The glow is `0 0 0.361em currentColor, 0 0 0.434em #0000ff, 0 0 0.434em #0000ff`. Sizes are in em, so it scales with the font.
  - The inner layer is `currentColor`, so dim text gets a dim glow. A fixed bright inner layer blurs any text darker than itself.
  - Keep it at 4 shadows or fewer. Dan has hit typing lag from stacked shadows.
  - The Aa panel (0.18.1) gets a faint halo only, `0 0 0.3em` at 40% of the text color, and its labels and arrows are the text color at 60%. It sits inside the status line and used to inherit the full glow, which smeared its 11px text; the muted `#1a3fae` labels were nearly invisible on black. Plugin only: Tree and Ginkgo's quick settings don't glow.
  - iOS only: headings glow at 50%, bold text at 50%. WebKit blooms bold text about twice as bright as Chromium, so full-strength headings smeared on iPhone while matching body text on Mac. Check glow changes in both engines.
  - Tree and Ginkgo do the same in WebKit only (`@supports (font: -apple-system-body)`): editor headings at 60%, preview headings at 45%, bold at 50%.
- **Glow themes (Moonwalker, Terminal, Terminal CRT, Amber terminal):** every text glow follows the text color (`currentColor`, or `color-mix(in srgb, currentColor N%, transparent)` for a fainter one), so dim text never sits under a brighter glow and blurs. Applies in all three apps. Terminal links are `#7dff7d`, Amber CRT links `#ffd27a`. Doogie Journal has no glow.
- **Bold:** drawn as Tree draws it, weight 700 plus a 0.6px `-webkit-text-stroke`, the same as bold in the Tree and Ginkgo editors, while a Tree font is on. Most bundled fonts have no bold face, and Chromium's synthetic bold barely shows.
  - Known differences, left for now. Dan may want all three in line later:
    - Reading view bold is 0.6px here; Tree and Ginkgo's preview bold is 0.4px.
    - Tree and Ginkgo give H4 to H6 a 0.4px stroke (`.cm-tree-h4, .cm-tree-h5, .cm-tree-h6`). The plugin gives headings none.
- **Focus mode is the main window only:** Obsidian copies body's classes into popout windows, so every focus rule leaves out `.is-popout-window`. Notes on other displays stay as they are, and keep their properties and mentions unless ¶ was pressed.
  - The pane that stays is the main window's most recent one, marked `.tree-focus-tabs` by `markFocusTabs()`. Not `.mod-active`: that leaves the main window when you click into another, which blanked the note.
- **Focus mode on desktop:** the ribbon waits off the left edge and slides out on hover. Its focus icon is a way out without Escape.
- **Proof mode** (0.16.0): spelling and plain grammar only, never style. Dan's requirement: it must not flag his stylistic choices.
  - Engine: Harper via `harper.js`, `LocalLinter` on the main thread. The first check takes ~2.5s, later ones ~75ms on a 2,000-word essay, so the engine warms up on load. Rechecks 700ms after typing stops.
  - The wasm is ~20 MB, so it's not bundled (iPhone cold starts). `esbuild.config.mjs` writes `proof-engine-<harper version>.wasm.gz` (~8 MB) and bakes the version and the wasm's SHA-256 into main.js. The plugin downloads it once from the matching GitHub release into its own folder and checks the hash.
  - Style is off twice: rules switched off by name (`STYLE_RULES`, picked by running Harper over Dan's published posts and drafts; each fired on something he wrote on purpose) or by a style-sounding description, and lints of style kinds dropped (`DROP_KINDS`).
  - Skipped text is blanked to spaces so positions hold: properties, `%%`/HTML comments, code, wikilinks and embeds, link URLs, bare URLs, tags, `[CAPS: placeholders]`. Harper's spans are UTF-16 offsets (checked with emoji).
  - Always starts off (`loadSettings`). Zen and typewriter pause while it's on, and come back after. Just Write turns it off.
  - Wording: "proof mode on." / "proof mode off." / "fetching the proof engine. once only." / "added to dictionary." / "not during just write." Status count: "3 to check", "clean.", "proof…" while loading.
  - Dictionary: a note, one word per line (default "Tree dictionary"). Each word also covers its possessive. Ignore is per spot, per session.
- **Copy clean Markdown** (0.16.0): the note without properties or comments, for pasting into newsletter tools. Generic on purpose: the plugin is public, so nothing names Dan's own tools.
- **Skipped on purpose:** syntax dimming, smart punctuation, heading shortcuts, dictionary, tabs, library, preview/split, find/replace, and a ✎ port of Tree's annotations. Dan uses Obsidian's `%%` comments.

## Gotchas learned

- Never reuse a class name for both a body state and an element. One clash blanked the whole window.
- Avoid circular imports between modules that read each other's constants at load. The smoke test exists because of one.
- Prefer putting effects in the same transaction, as typewriter does with `transactionExtender`. Scrolling afterward causes a visible double paint.
- Obsidian 1.14 sizes the editor from `--font-preferred-size`, which is worked out on `body`. Setting `--font-text-size` on the note pane alone does nothing; set both.
- A theme rule must be at least as specific as the base rule it overrides. Moonwalker's status color lost to `.workspace-leaf-content[data-type="markdown"] > .tree-status`, and the old glow's white edge hid it.
- CSS padding above `.cm-content` lands between properties and the first line in Obsidian.
- `wawoff2` gives back empty fonts, with no error, when several compress at once. `build-css.mjs` runs them one at a time and throws on an empty result.
