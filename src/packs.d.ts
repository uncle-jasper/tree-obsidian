// Types for packs.js, the theme-pack engine shared with Tree and Ginkgo.
// packs.js is a copy of ../tree/packs.js, byte for byte (scripts/check-engine.cjs).
export interface PackColors { bg: string; surface: string; text: string; accent: string; muted: string; border: string; selection?: string; }
export interface PackEffect { type: string; switch?: string; on?: boolean; choice?: string; className?: string; [k: string]: unknown; }
export interface PackTheme {
  id: string; name: string; light: boolean; colors: PackColors; effects: PackEffect[];
  native?: { theme: string; classes: string[] }; custom?: boolean; remembered?: boolean;
}
export interface Pack {
  treePack: number; id: string; name: string; version: string; description: string; everyday: string; themes: PackTheme[];
  builtin?: boolean; newerEffects?: boolean;   // uses effects from a newer version, which this one skips
}
export interface Remembered { pack: string; theme: string; name: string; light: boolean; colors: PackColors; }
// A switch's setting: on or off, or for a choice switch the choice ('off' included)
export type Choices = Record<string, boolean | string>;
// A theme's switch. Choice switches list their choices and the one they start on;
// pack: set once for the whole pack (the screensaver), not per theme.
export interface PackSwitch { label: string; on: boolean; choices?: string[]; start?: string | null; pack?: boolean; }
export interface Saver { readonly on: boolean; readonly delay: number; show(): void; hide(): void; poke(): void; wake(): void; tick(): void; }
export interface Stage {
  apply(theme: PackTheme, choices?: Choices): void; clear(): void; destroy(): void; setIdleMinutes(m: number): void;
  readonly theme: PackTheme | null; readonly screensaver: Saver;
}
export interface StageOptions {
  root?: HTMLElement; layers?: HTMLElement; selectors?: Partial<Record<'text' | 'links' | 'cursor' | 'headings' | 'scrollers', string>>;
  themeAttr?: string | false; packTheme?: string; backdropClass?: string;
  parts?: ('colors' | 'css' | 'layers' | 'chrome' | 'screensaver')[]; varPrefix?: string; contained?: boolean;
  idleMinutes?: number; onScreensaver?: (on: boolean) => void;
}
declare const TreePacks: {
  FORMAT: number;
  check(input: unknown): { ok: true; pack: Pack } | { ok: false; error: string };
  newer(a: string, b: string): boolean;
  BUILTIN: Pack[];
  fromLegacy(s: unknown): { pack: string; theme: string; switches: Choices };
  findTheme(pack: Pack | null, id: string): PackTheme | null;
  openingTheme(pack: Pack, lastUsed: Record<string, string>): PackTheme;
  stepTheme(pack: Pack, id: string, dir: number): PackTheme;
  switchesOf(theme: PackTheme | null): PackSwitch[];
  switchValue(sw: PackSwitch, choices?: Choices): boolean | string;
  activeEffects(theme: PackTheme | null, choices?: Choices): PackEffect[];
  choicesFor(store: Record<string, Choices>, packId: string, theme: PackTheme | null): Choices;
  setChoice(store: Record<string, Choices>, packId: string, theme: PackTheme, label: string, value: boolean | string): Record<string, Choices>;
  remember(pack: Pack, theme: PackTheme): Remembered;
  fromMemory(m: unknown): PackTheme | null;
  cssVars(theme: PackTheme): Record<string, string>;
  luminance(hex: string): number;
  createStage(opts?: StageOptions): Stage;
};
export default TreePacks;
