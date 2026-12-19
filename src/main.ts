import { App, MarkdownView, Modal, Platform, Plugin, Setting, setIcon } from 'obsidian';
import { EditorView, drawSelection } from '@codemirror/view';
import { Transaction } from '@codemirror/state';
import { DEFAULT_SETTINGS, LOOKS, SAVER_MINUTES, TreeSettings, TreeSettingTab, choicesOf, customKey, lookOf } from './settings';
import TreePacks, { Pack, PackTheme, Stage } from './packs';
import { PackStore } from './packstore';
import { PackLayers } from './packlayers';
import RAIN_SEED from './rain-seed.json';
import { GoalInput, StatusLine, countWords, fmtMinutes, noteBody, pick, timeMessages } from './status';
import { QuickPanel } from './quick';
import { CUSTOM_KEYS, CUSTOM_VARS, CursorStyle, CustomKey, customPalette, isCustom, needsReadable } from './custom';
import { JustWrite } from './justwrite';
import { WordPress } from './wordpress';
import { Proof } from './proof';
import { CopyClean } from './copy';
import { autoPairExtension, bottomScrollMargin, shapeCursorExtension, tabOutExtension, typewriterExtension, zenExtension } from './editor';

// Asked once for a custom theme whose accent is too faint to read. The answer is the theme's Readable colors switch.
class ReadableModal extends Modal {
  private answered = false;
  constructor(app: App, private onAnswer: (readable: boolean) => void, private onDone: (answered: boolean) => void) { super(app); }
  onOpen() {
    this.contentEl.addClass('tree-wp-confirm');
    this.contentEl.createEl('p', { text: 'adjust theme colors for readability?' });
    const answer = (readable: boolean) => { this.answered = true; this.close(); this.onAnswer(readable); };
    new Setting(this.contentEl)
      .addButton(b => b.setButtonText('ignore').onClick(() => answer(false)))
      .addButton(b => b.setButtonText('yes').setCta().onClick(() => answer(true)));
  }
  onClose() { this.contentEl.empty(); this.onDone(this.answered); }
}

export default class TreePlugin extends Plugin {
  settings!: TreeSettings;
  status!: StatusLine;
  quick!: QuickPanel;
  justWrite!: JustWrite;
  proof!: Proof;
  packs!: PackStore;
  private layers?: PackLayers;
  private colorStage?: Stage;   // a pack theme's colors, glow, sheen, bevels, title bar and screensaver, for the whole window
  settingTab!: TreeSettingTab;
  focusActive = false;
  private focusHidExtras = false;   // focus mode hid properties and mentions, so leaving it shows them again
  private exitEl: HTMLElement | null = null;
  private focusTabsEl: HTMLElement | null = null;   // the pane focus mode keeps on screen
  private refreshQueued = false;
  pickingColor = false;   // a color picker is open in settings: wait until it closes before asking about readability
  private readableAsking = false;
  private readableSkipped = new Set<CustomKey>();   // closed without an answer: asked again next time Obsidian starts
  private editQueued = false;

  async onload() {
    this.packs = new PackStore(this);
    await this.loadSettings();
    await this.packs.load();
    await this.movePacksOver();
    this.colorStage = TreePacks.createStage({
      parts: ['colors', 'css', 'chrome', 'screensaver'], varPrefix: '--tree-', themeAttr: false,
      idleMinutes: this.settings.screensaverMinutes,
      selectors: {
        // Bevels and the title bar are drawn on each note only (plugin.css); so are the chunky scrollbars
        scrollers: '.workspace-leaf-content[data-type="markdown"] :is(.cm-scroller, .markdown-preview-view), .workspace-split.mod-sidedock .workspace-leaf-content > *',
        text: '.markdown-source-view.mod-cm6 .cm-content, .markdown-rendered',
        links: '.markdown-source-view.mod-cm6 .cm-link, .markdown-source-view.mod-cm6 .cm-url, .markdown-source-view.mod-cm6 .cm-hmd-internal-link, .markdown-rendered a',
        cursor: '.cm-cursor',
        headings: '.markdown-source-view.mod-cm6 .HyperMD-header, .markdown-rendered :is(h1, h2, h3, h4, h5, h6)',
      },
    });
    this.register(() => this.colorStage?.destroy());
    this.layers = new PackLayers(this);
    this.layers.register();
    this.packs.watch();
    this.applyAppearance();

    this.quick  = new QuickPanel(this);
    this.justWrite = new JustWrite(this);
    new WordPress(this).register();
    new CopyClean(this).register();
    this.proof = new Proof(this);
    this.app.workspace.onLayoutReady(() => this.layers?.sync());
    this.status = new StatusLine(() => this.settings, {
      onQuick: anchor => this.quick.toggle(anchor),
      onSetGoal: goal => this.setGoal(goal),
      onPeekObsidian: on => this.peekObsidian(on),
      onToggleExtras: () => this.toggleExtras(),
      onFindWord: word => this.findWord(word),
      onProofNext: () => this.proof.next(),
    });
    this.proof.register();
    this.settingTab = new TreeSettingTab(this.app, this);
    this.addSettingTab(this.settingTab);

    // Status line follows the active note
    this.registerEvent(this.app.workspace.on('active-leaf-change', () => { this.attachStatus(); this.markFocusTabs(); }));
    this.registerEvent(this.app.workspace.on('layout-change', () => { this.attachStatus(); this.justWrite.apply(); this.markFocusTabs(); this.layers?.sync(); }));
    // Make sure the editor draws its own cursor (so Tree's cursor styles apply), blinking at Tree's 1s rate
    this.registerEditorExtension(drawSelection({ cursorBlinkRate: 1000 }));
    this.registerEditorExtension([zenExtension(() => this.settings), typewriterExtension(() => this.settings), tabOutExtension(() => this.settings), autoPairExtension(), bottomScrollMargin(), shapeCursorExtension(() => this.cursorStyle())]);
    this.registerEditorExtension(EditorView.updateListener.of(u => {
      if (!(u.docChanged || u.selectionSet)) return;
      // Only your own typing counts toward milestones and idle nudges, not sync or other plugins
      if (u.docChanged && u.transactions.some(tr => tr.annotation(Transaction.userEvent) !== undefined)) this.editQueued = true;
      this.queueRefresh();
    }));

    // Word frequency: double-click a word to see how often it appears in the note (Tree's dblclick)
    this.registerDomEvent(document, 'dblclick', (e: MouseEvent) => {
      const view = this.app.workspace.getActiveViewOfType(MarkdownView);
      if (!view || !(e.target as HTMLElement).closest('.markdown-source-view')) return;
      const sel = view.editor.getSelection().trim().toLowerCase();
      if (!sel || /\s/.test(sel)) return;
      const escaped = sel.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const count = (noteBody(view.editor.getValue()).body.toLowerCase().match(new RegExp('\\b' + escaped + '\\b', 'g')) || []).length;
      if (count > 0) this.status.showWordCount(sel, count);
    });

    this.app.workspace.onLayoutReady(() => {
      const bar = document.querySelector<HTMLElement>('.status-bar');
      if (bar) {
        this.registerDomEvent(bar, 'mouseenter', () => this.peekObsidian(true));
        this.registerDomEvent(bar, 'mouseleave', () => this.peekObsidian(false));
      }
      this.attachStatus();
      this.justWrite.resume();
      this.lastTick = Date.now();
      this.registerInterval(window.setInterval(() => this.tickTimeGoal(), 5000));
      window.setTimeout(() => this.status.welcome(), 800);
      this.askReadable();
    });

    // Focus mode
    this.addCommand({ id: 'toggle-focus', name: 'Toggle focus mode', callback: () => this.toggleFocus() });
    this.addCommand({ id: 'quick-style', name: 'Change theme and font', callback: () => {
      if (this.justWrite.active) return;   // the look is locked during Just Write
      this.quick.toggle(this.status.el.isConnected ? this.status.el : document.body);
    } });
    // Tree's Ctrl+Shift+W. Free on Mac (Obsidian closes windows with Cmd+Shift+W); elsewhere Ctrl is Mod, so no default.
    this.addCommand({ id: 'word-goal', name: 'Set word or time goal for this note',
      hotkeys: Platform.isMacOS ? [{ modifiers: ['Ctrl', 'Shift'], key: 'W' }] : [],
      callback: () => this.status.editGoal() });
    this.addCommand({ id: 'time-goal', name: 'Set time goal for this note', callback: () => this.status.editGoal('m') });
    // A goal belongs to its note, so it follows the note when it's renamed or moved
    this.registerEvent(this.app.vault.on('rename', (file, oldPath) => {
      const { goal, timeGoal, justWrite } = this.settings;
      if (goal?.path !== oldPath && timeGoal?.path !== oldPath && justWrite?.path !== oldPath) return;
      if (goal?.path === oldPath) goal.path = file.path;
      if (timeGoal?.path === oldPath) timeGoal.path = file.path;
      // Just Write follows its note too, or 500 words could never release you
      if (justWrite?.path === oldPath) { justWrite.path = file.path; this.justWrite.apply(); }
      void this.saveData(this.settings);
    }));
    this.addCommand({ id: 'just-write', name: 'Just Write (30 minutes or 500 words)', hotkeys: [{ modifiers: ['Mod', 'Shift'], key: 'J' }],
      callback: () => this.justWrite.start() });
    this.addCommand({ id: 'toggle-zen', name: 'Toggle zen mode', callback: () => this.toggleZen() });
    this.addCommand({ id: 'cycle-zen', name: 'Switch zen mode between sentence and paragraph', callback: () => this.cycleZenGranularity() });
    this.addCommand({ id: 'toggle-typewriter', name: 'Toggle typewriter mode', callback: () => this.toggleTypewriter() });
    // Ctrl+Shift+H, as Tree hides its toolbar. Free on Mac and iPad, where Obsidian's shortcuts use Cmd; elsewhere Ctrl is Mod, so no default.
    this.addCommand({ id: 'toggle-extras', name: 'Toggle quiet mode (hide properties and mentions)',
      hotkeys: Platform.isMacOS || Platform.isIosApp ? [{ modifiers: ['Ctrl', 'Shift'], key: 'H' }] : [],
      callback: () => this.toggleExtras() });
    this.addRibbonIcon('maximize-2', 'Tree: focus mode', () => this.toggleFocus());

    this.exitEl = document.body.createDiv({ cls: 'tree-focus-exit', attr: { 'aria-label': 'Leave focus mode' } });
    setIcon(this.exitEl, 'minimize-2');
    this.registerDomEvent(this.exitEl, 'click', () => this.setFocus(false));

    // Escape leaves focus mode, unless something else (a modal, menu, suggester) wants it first
    this.registerDomEvent(document, 'keydown', (e: KeyboardEvent) => {
      if (!this.focusActive || e.key !== 'Escape') return;
      if (this.quick.isOpen || (document.activeElement as HTMLElement | null)?.closest('.tree-status') || document.querySelector('.modal-container, .menu, .suggestion-container, .prompt, .tree-proof-popover')) return;
      if ((this.app.vault as any).getConfig?.('vimMode')) return;
      e.preventDefault();
      this.setFocus(false);
    }, true);
  }

  onunload() {
    this.quick.close();
    this.status.destroy();
    this.exitEl?.remove();
    this.focusTabsEl?.removeClass('tree-focus-tabs');
    document.body.removeClass('tree-focus', 'tree-extras-by-focus', 'tree-typewriter', 'tree-just-write', 'tree-hide-obsidian-status', 'tree-hide-extras', 'tree-obsidian-peek', 'tree-font-on', 'tree-size-on', 'tree-cursor-block', 'tree-cursor-underline', ...this.themeClasses());
    document.body.style.removeProperty('--tree-font');
    document.body.style.removeProperty('--tree-font-size');
    document.body.style.removeProperty('--tree-line-length');
    CUSTOM_VARS.forEach(v => document.body.style.removeProperty(v));
  }

  async loadSettings() {
    const data = await this.loadData();
    this.settings = Object.assign({}, DEFAULT_SETTINGS, data);
    // fresh copies, so editing custom colors never touches the defaults
    for (const key of CUSTOM_KEYS) this.settings[key] = Object.assign({}, DEFAULT_SETTINGS[key], data?.[key]);
    for (const key of ['packLast', 'packSwitches', 'packSeen', 'packNoted'] as const) this.settings[key] = Object.assign({}, data?.[key]);
    if (!SAVER_MINUTES.includes(this.settings.screensaverMinutes)) this.settings.screensaverMinutes = 5;
    delete (this.settings as any).focusWidth;   // replaced by lineLength in 0.2
    this.oldData = data;
    this.settings.proof = false;   // proof mode is for a final read: it never comes back on by itself
  }

  async saveSettings() {
    await this.saveData(this.settings);
    this.applyAppearance();
    this.attachStatus();
  }

  private oldData: any = null;

  // 2.0: themes came in packs. Settings saved by 0.18 or earlier move over, as in Tree and Ginkgo
  // (PACKS-PLAN.md, "Moving today's settings over"). Anyone who used rain gets the Rain pack.
  private async movePacksOver() {
    const s = this.settings, d = this.oldData;
    if (s.packsMigrated) return;
    const old: string = d && typeof d.theme === 'string' ? d.theme : 'parchment';
    // Before 0.18, terminal's crt was its own theme, and amber and doogie only ever came from it
    const crt: boolean = d && typeof d.crt === 'boolean' ? d.crt : old === 'terminal-crt' || d?.secretReturn === 'terminal-crt';
    const classic = ['', ...TreePacks.BUILTIN[0].themes.map(t => t.id)];
    if (classic.includes(old)) { s.pack = 'classic'; s.theme = old; }
    else if (['gameboy', 'moonwalker', 'amber-crt', 'doogie-journal'].includes(old)) { s.pack = 'retro'; s.theme = old; }
    else if (old === 'terminal' || old === 'terminal-crt') { s.pack = 'retro'; s.theme = 'terminal'; s.packSwitches['retro/terminal'] = { crt }; }
    else if (old === 'rain' || old === 'downpour') {
      const downpour = old === 'downpour' || !!d?.downpour;
      if (!this.packs.installed.rain) await this.packs.install(RAIN_SEED);
      s.pack = 'rain';
      s.theme = downpour ? 'downpour' : 'rain';
      s.packSwitches['rain/' + s.theme] = { 'falling rain': downpour ? d?.fallingRain !== false : false };
    } else { s.pack = 'classic'; s.theme = 'parchment'; }
    this.selectTheme(s.pack, s.theme);   // remembers it as the pack's last theme, and a shelf theme's colors
    for (const k of ['crt', 'downpour', 'fallingRain', 'secretReturn']) delete (s as any)[k];
    s.packsMigrated = true;
    await this.saveData(s);
  }

  // The pack and theme in use. A shelf pack that isn't here (not synced yet, or removed) shows its remembered
  // colors until it's back; failing that, parchment. The setting itself is kept, so it comes back by itself.
  currentTheme(): { pack: Pack | null; theme: PackTheme | null } {
    const s = this.settings;
    const pack = this.packs.find(s.pack);
    const theme = pack && (s.theme === '' && pack.id === 'classic' ? null : TreePacks.findTheme(pack, s.theme));
    if (pack && (theme || s.theme === '')) return { pack, theme };
    const mem = s.packRemembered?.pack === s.pack && s.packRemembered.theme === s.theme ? TreePacks.fromMemory(s.packRemembered) : null;
    return { pack: null, theme: mem ?? TreePacks.findTheme(TreePacks.BUILTIN[0], 'parchment') };
  }

  // Choosing: the pack row opens a pack on the theme last used in it, the everyday one the first time
  selectPack(id: string) {
    const pack = this.packs.find(id);
    if (!pack) return;
    // "none" isn't one of Classic's own themes, so the engine can't remember it: remembered here
    if (id === 'classic' && this.settings.packLast.classic === '') { this.selectTheme('classic', ''); return; }
    this.selectTheme(id, TreePacks.openingTheme(pack, this.settings.packLast).id);
  }
  selectTheme(packId: string, themeId: string) {
    const s = this.settings, pack = this.packs.find(packId);
    if (!pack) return;
    const theme = TreePacks.findTheme(pack, themeId);
    s.pack = packId;
    s.theme = theme ? theme.id : packId === 'classic' && themeId === '' ? '' : TreePacks.openingTheme(pack, s.packLast).id;
    s.packLast[packId] = s.theme;
    s.packRemembered = theme && !theme.native ? TreePacks.remember(pack, theme) : null;
  }
  // On or off, or for a choice switch its choice. The screensaver's switch is kept for the whole pack.
  setSwitch(label: string, value: boolean | string) {
    const s = this.settings, { theme } = this.currentTheme();
    if (theme && this.packs.find(s.pack)) { TreePacks.setChoice(s.packSwitches, s.pack, theme, label, value); return; }
    const key = s.pack + '/' + s.theme;
    s.packSwitches[key] = Object.assign({}, s.packSwitches[key], { [label]: value });
  }

  private themeClasses() { return LOOKS.map(t => 'tree-theme-' + t); }

  // A custom theme picks its cursor. The CRT themes have their block and Doogie Journal (crt on) its underline;
  // the rest use the line.
  private cursorStyle(): CursorStyle {
    const s = this.settings;
    const look = this.currentTheme().pack ? lookOf(s) : 'pack';
    if (look === 'terminal-crt' || look === 'amber-crt') return 'block';
    if (look === 'doogie-journal') return 'underline';
    const key = customKey(s);
    return (key && s[key].cursor) || 'line';
  }

  applyAppearance() {
    const s = this.settings;
    const body = document.body;
    body.removeClass(...this.themeClasses());
    const { pack, theme } = this.currentTheme();
    const look = pack ? lookOf(s) : 'pack';   // no pack: its remembered colors (or parchment)
    if (look) body.addClass('tree-theme-' + (look === 'pack' && theme?.native ? theme.id : look));
    CUSTOM_VARS.forEach(v => body.style.removeProperty(v));
    const key = customKey(s);
    if (key && pack) {
      for (const [v, val] of Object.entries(customPalette(s[key]))) body.style.setProperty(v, val);
    }
    // A theme from a pack: packs.js paints its colors (as --tree-*), glow and sheen for the window,
    // and PackLayers its rain, light and scanlines behind or over each note
    const fromPack = !!theme && !theme.native;
    if (fromPack) {
      this.colorStage?.setIdleMinutes(s.screensaverMinutes);
      this.colorStage?.apply(theme!, choicesOf(s, theme));
      body.style.setProperty('--tree-on-accent', theme!.colors.bg);
    } else {
      this.colorStage?.clear();
      body.style.removeProperty('--tree-on-accent');
    }
    this.layers?.show(fromPack && pack ? theme : null, choicesOf(s, theme));
    body.toggleClass('tree-cursor-block', this.cursorStyle() === 'block');
    body.toggleClass('tree-cursor-underline', this.cursorStyle() === 'underline');

    body.toggleClass('tree-font-on', !!s.font);
    body.style.setProperty('--tree-font', s.font);
    body.toggleClass('tree-size-on', s.fontSize > 0);
    body.style.setProperty('--tree-font-size', s.fontSize + 'px');
    body.style.setProperty('--tree-line-length', s.lineLength + 'ch');
    body.toggleClass('tree-typewriter', s.typewriter && !s.proof);   // typewriter waits while proofing
    body.toggleClass('tree-hide-obsidian-status', s.statusLine && s.hideObsidianStatus);
    body.toggleClass('tree-hide-extras', s.hideExtras || this.focusHidExtras);
    body.toggleClass('tree-extras-by-focus', this.focusHidExtras);   // so other windows keep theirs
    this.app.workspace.updateOptions();   // re-run editor extensions so zen/typewriter changes show at once
    this.proof?.sync();
    this.askReadable();
  }

  // A custom theme too faint to read asks, once, whether to adjust it: on starting up, choosing or importing it, or
  // closing the color picker. The answer is saved with the theme and can be changed with its Readable colors switch.
  askReadable() {
    const s = this.settings, key = customKey(s);
    if (!key || this.readableAsking || this.pickingColor || !this.app.workspace.layoutReady) return;
    if (s[key].readable !== undefined || !needsReadable(s[key]) || this.readableSkipped.has(key)) return;
    this.readableAsking = true;
    new ReadableModal(this.app, async readable => {
      s[key].readable = readable;
      await this.saveSettings();
      if (this.settingTab.containerEl.isConnected) this.settingTab.display();
    }, answered => {
      this.readableAsking = false;
      if (!answered) this.readableSkipped.add(key);
    }).open();
  }

  // The note you're with: the active one, or while a sidebar (files, search, outline) has the focus, the main
  // area's most recent pane if that's a note. So a click into the file explorer doesn't take the status line away.
  // Obsidian's own find and replace (plain find where replace isn't offered), with the word in the box
  private findWord(word: string) {
    const view = this.currentNote();
    if (!view || view.getMode() !== 'source') return;
    view.editor.focus();
    const commands = (this.app as unknown as { commands: { executeCommandById(id: string): boolean } }).commands;
    if (!commands.executeCommandById('editor:open-search-replace')) commands.executeCommandById('editor:open-search');
    window.requestAnimationFrame(() => {
      const input = view.containerEl.querySelector<HTMLInputElement>('.document-search-input');
      if (!input) return;
      input.value = word;
      input.dispatchEvent(new Event('input', { bubbles: true }));
      input.focus();
      input.select();
    });
  }

    private currentNote(): MarkdownView | null {
    const ws = this.app.workspace;
    const active = ws.getActiveViewOfType(MarkdownView);
    if (active) return active;
    const view = ws.getMostRecentLeaf(ws.rootSplit)?.view;
    return view instanceof MarkdownView ? view : null;
  }

  private attachStatus() {
    this.status.attach(this.currentNote());
    this.proof.updateCount();
  }

  private queueRefresh() {
    if (this.refreshQueued) return;
    this.refreshQueued = true;
    requestAnimationFrame(() => {
      this.refreshQueued = false;
      const edited = this.editQueued;
      this.editQueued = false;
      const view = this.currentNote();
      this.status.refresh(view, edited);
      this.proof.updateCount();
      if (edited) this.justWrite.checkRelease(view);
    });
  }

  toggleFocus() {
    this.setFocus(!this.focusActive);
  }

  setFocus(on: boolean) {
    if (on === this.focusActive) return;
    this.focusActive = on;
    document.body.toggleClass('tree-focus', on);
    // Focus mode hides properties and mentions too, and brings them back on the way out,
    // unless they were already hidden going in
    this.focusHidExtras = on && !this.settings.hideExtras;
    this.applyAppearance();
    this.markFocusTabs();
    this.attachStatus();
    if (on) {
      this.app.workspace.getActiveViewOfType(MarkdownView)?.editor.focus();
      this.status.typeMessage('focus mode.');
    }
  }

  // Focus mode shows one pane: the main window's most recent, even while the active note is in another window.
  private markFocusTabs() {
    const ws = this.app.workspace;
    const leaf = this.focusActive ? ws.getMostRecentLeaf(ws.rootSplit) : null;
    const el = leaf?.view.containerEl.closest<HTMLElement>('.workspace-tabs') ?? null;
    if (el === this.focusTabsEl) return;
    this.focusTabsEl?.removeClass('tree-focus-tabs');
    el?.addClass('tree-focus-tabs');
    this.focusTabsEl = el;
  }

  async toggleZen() {
    this.settings.zen = !this.settings.zen;
    await this.saveSettings();
    this.status.typeMessage(this.settings.zen ? 'zen mode on.' : 'zen mode off.');
  }

  async cycleZenGranularity() {
    this.settings.zenGranularity = this.settings.zenGranularity === 'sentence' ? 'paragraph' : 'sentence';
    this.settings.zen = true;
    await this.saveSettings();
    this.status.typeMessage('zen: ' + this.settings.zenGranularity + '.');
  }

  // The ¶ (or Ctrl+Shift+H). Pressing it in focus mode is your call, so leaving focus mode won't undo it.
  async toggleExtras() {
    const hide = !document.body.hasClass('tree-hide-extras');
    this.focusHidExtras = false;
    this.settings.hideExtras = hide;
    await this.saveSettings();
    this.status.typeMessage(hide ? 'quiet mode on.' : 'quiet mode off.');
  }

  async toggleTypewriter() {
    this.settings.typewriter = !this.settings.typewriter;
    await this.saveSettings();
    this.status.typeMessage(this.settings.typewriter ? 'typewriter on.' : 'typewriter off.');
  }

  // Word goal (Tree's setGoal): counts from now, in this note only. A time goal works the same way,
  // and a note has one or the other.
  async setGoal(input: GoalInput) {
    const view = this.currentNote();
    if (!view?.file) return;
    const path = view.file.path;
    const before = { goal: this.settings.goal, timeGoal: this.settings.timeGoal };
    this.settings.goal = 'words' in input
      ? { target: input.words, baseline: countWords(noteBody(view.editor.getValue()).body), path }
      : null;
    this.settings.timeGoal = 'minutes' in input ? { minutes: input.minutes, spentMs: 0, path } : null;
    this.lastTick = Date.now();
    await this.saveSettings();
    if ('words' in input) this.status.typeMessage('word goal: ' + input.words + '.');
    else if ('minutes' in input) this.status.typeMessage('time goal: ' + fmtMinutes(input.minutes) + '.');
    else {
      // Click "goal cleared." to bring back what was there, with its words or minutes so far
      const had = !!(before.goal || before.timeGoal);
      this.status.typeMessage('goal cleared.', false, had ? () => void this.restoreGoal(before) : null);
    }
  }

  private async restoreGoal(before: Pick<TreeSettings, 'goal' | 'timeGoal'>) {
    // Not if another goal has been set since
    if (this.settings.goal || this.settings.timeGoal) return;
    this.settings.goal = before.goal;
    this.settings.timeGoal = before.timeGoal;
    this.lastTick = Date.now();
    await this.saveSettings();
    this.status.typeMessage('goal restored.');
  }

  // Time goal: every 5s, add the time since the last tick, but only while the goal's note is the one you're with (currentNote)
  // and its Obsidian window (the main one or a popout) is in front. Locking the screen takes focus away;
  // sleep leaves a gap, which is dropped.
  private lastTick = 0;
  private tickTimeGoal() {
    const now = Date.now(), gap = now - this.lastTick;
    this.lastTick = now;
    const g = this.settings.timeGoal;
    if (!g || gap > 10000) return;
    const view = this.currentNote();
    if (view?.file?.path !== g.path) return;
    const doc = view.containerEl.ownerDocument;
    if (doc.visibilityState !== 'visible' || !doc.hasFocus()) return;
    const target = g.minutes * 60000, before = g.spentMs;
    g.spentMs += gap;
    if (before < target && g.spentMs >= target) this.status.typeMessage(pick(timeMessages));
    // The status line shows whole minutes, so refresh (and save) only when the minute turns over
    if (Math.floor(before / 60000) !== Math.floor(g.spentMs / 60000)) {
      this.status.refresh(view);
      void this.saveData(this.settings);
    }
  }

  // Obsidian's status bar shows while the mouse is on Tree's ⋯ or on the bar itself
  private peekTimer = 0;
  peekObsidian(on: boolean) {
    clearTimeout(this.peekTimer);
    if (on) { document.body.addClass('tree-obsidian-peek'); return; }
    // a moment's grace to move from the ⋯ onto the bar
    this.peekTimer = window.setTimeout(() => {
      if (!document.querySelector('.status-bar:hover')) document.body.removeClass('tree-obsidian-peek');
    }, 250);
  }
}
