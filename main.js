"use strict";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __commonJS = (cb, mod) => function __require() {
  try {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  } catch (e) {
    throw mod = 0, e;
  }
};
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/packs.js
var require_packs = __commonJS({
  "src/packs.js"(exports, module2) {
    "use strict";
    (function(root, factory) {
      const api = factory();
      if (typeof module2 === "object" && module2.exports) module2.exports = api;
      else root.TreePacks = api;
    })(typeof self !== "undefined" ? self : exports, function() {
      "use strict";
      const FORMAT = 1;
      const ID2 = /^[a-z0-9][a-z0-9-]{0,30}[a-z0-9]$/;
      const HEX2 = /^#[0-9a-f]{6}$/i;
      const VER = /^\d+\.\d+\.\d+$/;
      const COLORS = ["bg", "surface", "text", "accent", "muted", "border"];
      const GLOW_TARGETS = ["text", "links", "cursor"];
      const isObj = (v) => v !== null && typeof v === "object" && !Array.isArray(v);
      const num = (v, lo, hi, def) => typeof v === "number" && isFinite(v) ? Math.min(hi, Math.max(lo, v)) : def;
      const text = (v, max) => typeof v === "string" ? v.replace(/[\u0000-\u001f\u007f]/g, " ").trim().slice(0, max) : "";
      const hex = (v) => typeof v === "string" && HEX2.test(v) ? v.toLowerCase() : null;
      function rect(r, needsY) {
        if (!isObj(r) || !hex(r.color)) return null;
        const out = { x: num(r.x, 0, 1, 0.5), w: num(r.w, 0, 1, 0.3), h: num(r.h, 0, 1, 0.3), color: hex(r.color) };
        if (needsY) out.y = num(r.y, 0, 1, 0.5);
        return out;
      }
      function sw(e, out) {
        const label = text(e.switch, 24);
        if (label) {
          out.switch = label;
          out.on = e.on === true;
          const choice = text(e.choice, 24);
          if (choice && choice.toLowerCase() !== "off") out.choice = choice;
        }
        return out;
      }
      const KNOWN = {
        particles: ["rain", "snow"],
        light: null,
        overlay: null,
        glow: null,
        sheen: null,
        bevel: null,
        scrollbars: null,
        titlebar: ["windows", "mac"],
        screensaver: ["stars"]
      };
      function fromNewer(e) {
        if (!isObj(e) || typeof e.type !== "string") return false;
        if (!Object.prototype.hasOwnProperty.call(KNOWN, e.type)) return true;
        const styles = KNOWN[e.type];
        return !!styles && e.style !== void 0 && !styles.includes(e.style);
      }
      function cleanEffect(e) {
        if (!isObj(e)) return null;
        if (e.type === "particles") {
          const out = {
            type: "particles",
            color: hex(e.color),
            opacity: num(e.opacity, 0.2, 3, 1),
            density: num(e.density, 0.2, 3, 1),
            speed: num(e.speed, 0.2, 3, 1),
            length: num(e.length, 0.2, 3, 1),
            slant: num(e.slant, -0.5, 0.5, 0.12),
            regions: []
          };
          for (const r of (Array.isArray(e.regions) ? e.regions : []).slice(0, 8)) {
            const c = rect(r, true);
            if (c) {
              c.chance = num(r.chance, 0, 1, 0.5);
              out.regions.push(c);
            }
          }
          if (e.style === "snow") out.style = "snow";
          return sw(e, out);
        }
        if (e.type === "light") {
          const spots = (Array.isArray(e.spots) ? e.spots : []).slice(0, 6).map((s) => {
            const c = rect(s, true);
            if (c) c.strength = num(s.strength, 0, 0.4, 0.15);
            return c;
          }).filter(Boolean);
          const streaks = (Array.isArray(e.streaks) ? e.streaks : []).slice(0, 6).map((s) => {
            const c = rect(s, false);
            if (c) c.strength = num(s.strength, 0, 0.4, 0.1);
            return c;
          }).filter(Boolean);
          if (!spots.length && !streaks.length) return null;
          return sw(e, { type: "light", spots, streaks, flicker: e.flicker === true, pulse: e.pulse === true });
        }
        if (e.type === "overlay") {
          const out = { type: "overlay", scanlines: num(e.scanlines, 0, 0.5, 0), vignette: null };
          if (isObj(e.vignette) && hex(e.vignette.color))
            out.vignette = { color: hex(e.vignette.color), strength: num(e.vignette.strength, 0, 0.8, 0.4) };
          return sw(e, out);
        }
        if (e.type === "glow") {
          if (!GLOW_TARGETS.includes(e.target)) return null;
          return sw(e, { type: "glow", target: e.target, strength: num(e.strength, 0, 1, 0.4) });
        }
        if (e.type === "sheen") {
          const colors = (Array.isArray(e.colors) ? e.colors : []).map(hex).filter(Boolean).slice(0, 8);
          if (colors.length < 2) return null;
          return sw(e, { type: "sheen", colors, seconds: num(e.seconds, 3, 20, 7) });
        }
        if (e.type === "bevel")
          return sw(e, { type: "bevel", light: hex(e.light) || "#ffffff", shadow: hex(e.shadow) || "#808080", dark: hex(e.dark) || "#000000" });
        if (e.type === "scrollbars")
          return sw(e, { type: "scrollbars", face: hex(e.face), light: hex(e.light), shadow: hex(e.shadow), dark: hex(e.dark), arrows: hex(e.arrows) });
        if (e.type === "titlebar") {
          if (e.style === "windows")
            return sw(e, { type: "titlebar", style: "windows", color: hex(e.color) || "#000080", fade: hex(e.fade), text: hex(e.text) || "#ffffff" });
          if (e.style === "mac") return sw(e, { type: "titlebar", style: "mac", stripes: hex(e.stripes) });
          return null;
        }
        if (e.type === "screensaver") {
          if (e.style !== "stars") return null;
          const fps = num(e.fps, 0, 30, 0);
          return sw(e, {
            type: "screensaver",
            style: "stars",
            color: hex(e.color) || "#ffffff",
            density: num(e.density, 0.2, 3, 1),
            speed: num(e.speed, 0.2, 3, 1),
            size: num(e.size, 0.2, 3, 1),
            fps: fps === 0 ? 0 : Math.round(Math.max(6, fps))
          });
        }
        return null;
      }
      function check(input) {
        let p = input;
        if (typeof p === "string") {
          try {
            p = JSON.parse(p);
          } catch (e) {
            return fail("This isn't a pack file (it isn't readable JSON).");
          }
        }
        if (!isObj(p) || p.treePack === void 0) return fail("This isn't a pack file.");
        if (typeof p.treePack !== "number" || p.treePack > FORMAT || p.treePack < 1)
          return fail("This pack needs a newer version of the app.");
        if (typeof p.id !== "string" || !ID2.test(p.id)) return fail("The pack's ID is missing or malformed.");
        const name = text(p.name, 24);
        if (!name) return fail("The pack has no name.");
        if (typeof p.version !== "string" || !VER.test(p.version)) return fail("The pack's version should look like 1.0.0.");
        const description = text(p.description, 120);
        if (!description) return fail("The pack has no description.");
        if (!Array.isArray(p.themes) || !p.themes.length) return fail("The pack has no themes.");
        if (p.themes.length > 8) return fail("A pack can hold at most 8 themes.");
        const themes = [], seen = /* @__PURE__ */ new Set();
        let newerEffects = p.newerEffects === true;
        for (const t of p.themes) {
          if (!isObj(t) || typeof t.id !== "string" || !ID2.test(t.id)) return fail("A theme has a missing or malformed ID.");
          if (seen.has(t.id)) return fail(`Two themes share the ID "${t.id}".`);
          seen.add(t.id);
          const tname = text(t.name, 24);
          if (!tname) return fail(`Theme "${t.id}" has no name.`);
          if (!isObj(t.colors)) return fail(`Theme "${tname}" has no colors.`);
          const colors = {};
          for (const k of COLORS) {
            colors[k] = hex(t.colors[k]);
            if (!colors[k]) return fail(`Theme "${tname}": ${k} should be a color like #1a2b3c.`);
          }
          if (hex(t.colors.selection)) colors.selection = hex(t.colors.selection);
          const given = (Array.isArray(t.effects) ? t.effects : []).slice(0, 6);
          if (given.some(fromNewer)) newerEffects = true;
          const effects = given.map(cleanEffect).filter(Boolean);
          themes.push({ id: t.id, name: tname, light: t.light === true, colors, effects });
        }
        if (!seen.has(p.everyday)) return fail("The pack's everyday theme isn't one of its themes.");
        const pack = { treePack: 1, id: p.id, name, version: p.version, description, everyday: p.everyday, themes };
        if (newerEffects) pack.newerEffects = true;
        return { ok: true, pack };
      }
      function fail(error) {
        return { ok: false, error };
      }
      function newer(a, b) {
        const pa = String(a).split(".").map(Number), pb = String(b).split(".").map(Number);
        for (let i2 = 0; i2 < 3; i2++) if ((pb[i2] || 0) !== (pa[i2] || 0)) return (pb[i2] || 0) > (pa[i2] || 0);
        return false;
      }
      const T = (id, name, light, c, extra) => Object.assign({
        id,
        name,
        light,
        colors: { bg: c[0], surface: c[1], text: c[2], accent: c[3], muted: c[4], border: c[5] },
        effects: [],
        native: { theme: id, classes: [] }
      }, extra || {});
      const custom = (id, name) => T(id, name, true, ["#f5f0e8", "#ede8de", "#2c2416", "#8b6e4e", "#a89880", "#d4c8b4"], { custom: true });
      const CRT = { type: "native", switch: "crt", on: false, className: "crt-on" };
      const CRT_ON = Object.assign({}, CRT, { on: true });
      const BUILTIN = [
        {
          treePack: 1,
          id: "classic",
          name: "Classic",
          version: "1.0.0",
          builtin: true,
          everyday: "parchment",
          description: "Tree's own themes, and your three custom ones.",
          themes: [
            T("parchment", "parchment", true, ["#f5f0e8", "#ede8de", "#2c2416", "#8b6e4e", "#a89880", "#d4c8b4"]),
            T("paper", "paper", true, ["#f5f7fa", "#eceef2", "#1a1d23", "#4a6080", "#8a96a8", "#d4d8e0"]),
            T("ash", "ash", true, ["#b0b0b0", "#a4a4a4", "#0e0e0e", "#3a3a3a", "#555555", "#909090"]),
            T("sage", "sage", true, ["#c4d9c4", "#b8cfb8", "#162016", "#3a6640", "#4a6050", "#a0bfa0"]),
            T("dark", "dark", false, ["#1a1a1a", "#252525", "#d8d8d8", "#444444", "#555555", "#2a2a2a"]),
            T("moss", "moss", false, ["#1e2420", "#242d28", "#d4ddd0", "#82b890", "#607860", "#2e3d30"]),
            T("slate", "slate", false, ["#1c2333", "#232d40", "#d0d8e8", "#7a9fd4", "#5a7090", "#2e3d54"]),
            custom("custom", "custom"),
            custom("custom2", "custom 2"),
            custom("custom3", "custom 3")
          ]
        },
        {
          treePack: 1,
          id: "retro",
          name: "Retro",
          version: "1.0.0",
          builtin: true,
          everyday: "terminal",
          description: "Screens from the 80s and 90s.",
          themes: [
            T("gameboy", "game boy", true, ["#b5bd8e", "#a6ae80", "#33422a", "#5f6f47", "#7c8760", "#96a072"]),
            T("moonwalker", "moonwalker", false, ["#000000", "#0b0f14", "#6cb5f8", "#0127dd", "#1a3fae", "#0d1a4a"]),
            T("terminal", "terminal", false, ["#0a0a0a", "#0f0f0f", "#22cc22", "#0a5c0a", "#1a7a1a", "#1a3a1a"], { effects: [CRT] }),
            T(
              "amber-crt",
              "amber terminal",
              false,
              ["#0a0a0a", "#0f0f0f", "#ffb000", "#7a4a00", "#a06a00", "#3a2200"],
              { native: { theme: "terminal", classes: ["amber-crt"] }, effects: [CRT_ON] }
            ),
            T(
              "doogie-journal",
              "doogie journal",
              false,
              ["#0000aa", "#0000aa", "#eaeaea", "#00aaaa", "#7575ca", "#2323b4"],
              { native: { theme: "terminal", classes: ["doogie-journal"] }, effects: [CRT_ON] }
            )
          ]
        }
      ];
      function customTheme(slot, c) {
        const base = BUILTIN[0].themes.find((t) => t.id === slot);
        if (!base || !c || !hex(c.bg) || !hex(c.text) || !hex(c.accent)) return base;
        const bg = hex(c.bg), tx = hex(c.text), ac = hex(c.accent);
        return Object.assign({}, base, {
          name: text(c.name, 24) || base.name,
          light: luminance2(bg) > 0.4,
          colors: { bg, surface: bg, text: tx, accent: ac, muted: ac, border: ac }
        });
      }
      function fromLegacy(s) {
        const theme = s && typeof s.theme === "string" ? s.theme : "";
        if (["gameboy", "moonwalker"].includes(theme)) return { pack: "retro", theme, switches: {} };
        if (theme === "terminal") return { pack: "retro", theme: "terminal", switches: { crt: !!s.crtEnabled } };
        if (theme === "rain") {
          if (!s.downpour) return { pack: "rain", theme: "rain", switches: { "falling rain": false } };
          return { pack: "rain", theme: "downpour", switches: { "falling rain": !s.rainStill } };
        }
        const classic = BUILTIN[0].themes.map((t) => t.id);
        return { pack: "classic", theme: classic.includes(theme) ? theme : "parchment", switches: {} };
      }
      function findTheme(pack, id) {
        return pack && pack.themes.find((t) => t.id === id) || null;
      }
      function openingTheme(pack, lastUsed) {
        const id = lastUsed && lastUsed[pack.id];
        return findTheme(pack, id) || findTheme(pack, pack.everyday) || pack.themes[0];
      }
      function stepTheme(pack, id, dir) {
        const i2 = Math.max(0, pack.themes.findIndex((t) => t.id === id));
        const n = pack.themes.length;
        return pack.themes[((i2 + (dir < 0 ? -1 : 1)) % n + n) % n];
      }
      function switchesOf(theme) {
        const out = [];
        for (const e of theme && theme.effects || []) {
          if (!e.switch) continue;
          let s = out.find((x2) => x2.label === e.switch);
          if (!s) {
            s = { label: e.switch, on: false };
            out.push(s);
          }
          if (e.choice) {
            if (!s.choices) {
              s.choices = [];
              s.start = null;
            }
            if (!s.choices.includes(e.choice)) s.choices.push(e.choice);
            if (e.on && s.start === null) s.start = e.choice;
          }
          if (e.on) s.on = true;
          if (e.type === "screensaver") s.pack = true;
        }
        return out;
      }
      function switchValue2(sw2, choices) {
        const v = choices ? choices[sw2.label] : void 0;
        if (!sw2.choices) return typeof v === "boolean" ? v : typeof v === "string" ? v !== "off" : sw2.on;
        if (typeof v === "string" && (v === "off" || sw2.choices.includes(v))) return v;
        if (v === false) return "off";
        if (v === true) return sw2.start || sw2.choices[0];
        return sw2.start || "off";
      }
      function activeEffects(theme, choices) {
        const sws = switchesOf(theme);
        return (theme && theme.effects || []).filter((e) => {
          if (!e.switch) return true;
          const v = switchValue2(sws.find((s) => s.label === e.switch), choices);
          return typeof v === "boolean" ? v : v !== "off" && (!e.choice || e.choice === v);
        });
      }
      function choicesFor(store, packId, theme) {
        const own = Object.assign({}, store && store[packId + "/" + (theme && theme.id)]);
        const wide = store && store[packId + "/*"] || {};
        for (const s of switchesOf(theme)) if (s.pack) {
          if (s.label in wide) own[s.label] = wide[s.label];
          else delete own[s.label];
        }
        return own;
      }
      function setChoice(store, packId, theme, label, value) {
        const s = switchesOf(theme).find((x2) => x2.label === label);
        const key = packId + "/" + (s && s.pack ? "*" : theme.id);
        store[key] = Object.assign({}, store[key], { [label]: value });
        return store;
      }
      function remember(pack, theme) {
        return { pack: pack.id, theme: theme.id, name: theme.name, light: !!theme.light, colors: Object.assign({}, theme.colors) };
      }
      function fromMemory(m) {
        if (!isObj(m) || !isObj(m.colors) || !COLORS.every((k) => hex(m.colors[k]))) return null;
        const colors = {};
        for (const k of COLORS) colors[k] = hex(m.colors[k]);
        if (hex(m.colors.selection)) colors.selection = hex(m.colors.selection);
        return { id: String(m.theme || "remembered"), name: text(m.name, 24) || "theme", light: m.light === true, colors, effects: [], remembered: true };
      }
      const rgb = (h) => [1, 3, 5].map((i2) => parseInt(h.slice(i2, i2 + 2), 16));
      const rgba = (h, a) => `rgba(${rgb(h).join(",")},${+a.toFixed(4)})`;
      const shade = (h, f) => "#" + rgb(h).map((c) => Math.round(c * f).toString(16).padStart(2, "0")).join("");
      function luminance2(h) {
        const [r, g, b] = rgb(h).map((c) => c / 255).map((c) => c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
        return 0.2126 * r + 0.7152 * g + 0.0722 * b;
      }
      function cssVars(theme) {
        const c = theme.colors, v = {};
        for (const k of COLORS) v["--" + k] = c[k];
        v["--selection"] = c.selection || rgba(c.accent, 0.24);
        return v;
      }
      const DEFAULT_SELECTORS = { text: "body", links: "a", cursor: ".cm-cursor", headings: "h1, h2, h3, h4, h5, h6", scrollers: "*" };
      let stageCount = 0;
      function createStage(opts) {
        opts = opts || {};
        const doc = opts.root && opts.root.ownerDocument || document;
        const win = doc.defaultView;
        const root = opts.root || doc.body;
        const layersIn = opts.layers || doc.body;
        const sel = Object.assign({}, DEFAULT_SELECTORS, opts.selectors || {});
        const attr = opts.themeAttr === false ? null : opts.themeAttr || "theme";
        const parts = new Set(opts.parts || ["colors", "css", "layers", "chrome", "screensaver"]);
        const prefix = opts.varPrefix || "--";
        const contained = !!opts.contained;
        const packTheme = opts.packTheme || "pack";
        const backdropClass = opts.backdropClass || "tp-backdrop";
        const uid = "tp" + ++stageCount;
        let current = null, setVars = [], setClasses = [], layers = [], styleEl = null, rains = [];
        const saver = makeSaver(opts.idleMinutes, opts.onScreensaver);
        function style(cssText) {
          if (!styleEl) {
            styleEl = doc.createElement("style");
            styleEl.id = uid + "-style";
            doc.head.appendChild(styleEl);
          }
          styleEl.textContent = cssText;
        }
        function place(el, z, css) {
          el.className = uid + "-layer tp-layer " + (z < 0 ? "tp-behind" : "tp-front");
          el.setAttribute("aria-hidden", "true");
          const size = el.tagName === "CANVAS" ? "width:100%;height:100%;" : "";
          el.style.cssText = (contained ? `position:absolute;inset:0;${size}pointer-events:none;z-index:${z < 0 ? "auto" : 10};` : `position:fixed;inset:0;${size}pointer-events:none;z-index:${z};`) + "display:block;" + (css || "");
          if (contained && z < 0) layersIn.prepend(el);
          else layersIn.appendChild(el);
          layers.push(el);
          return el;
        }
        const layer2 = (z, css) => place(doc.createElement("div"), z, css);
        function clearLook() {
          for (const k of setVars) root.style.removeProperty(k);
          for (const c of setClasses) root.classList.remove(c);
          setVars = [];
          setClasses = [];
          root.classList.remove(backdropClass);
          root.style.removeProperty("color-scheme");
          for (const l of layers) l.remove();
          layers = [];
          if (styleEl) styleEl.textContent = "";
          if (root.getAttribute("style") === "") root.removeAttribute("style");
          if (root.getAttribute("class") === "") root.removeAttribute("class");
        }
        function apply(theme, choices) {
          if (!theme) return;
          const on = activeEffects(theme, choices);
          const prevRains = rains;
          clearLook();
          current = theme;
          if (theme.native) {
            if (attr) root.dataset[attr] = theme.native.theme;
            const classes = theme.native.classes.slice();
            for (const e of on) if (e.type === "native" && e.className) classes.push(e.className);
            for (const c of classes) {
              root.classList.add(c);
              setClasses.push(c);
            }
            stopRains(prevRains, true);
            if (parts.has("screensaver")) saver.set(null);
            return;
          }
          if (attr) root.dataset[attr] = packTheme;
          if (parts.has("colors")) {
            const vars = cssVars(theme);
            for (const k in vars) {
              const name = prefix + k.slice(2);
              root.style.setProperty(name, vars[k]);
              setVars.push(name);
            }
            root.style.setProperty("color-scheme", theme.light ? "light" : "dark");
          }
          const bevel = parts.has("chrome") && chrome(on, theme);
          const each = (list, suffix) => list.split(",").map((x2) => x2.trim() + suffix).join(", ");
          const css = [`${each(sel.text, " ::selection")}, ${each(sel.text, "::selection")} { background: var(${prefix}selection); }`];
          let behind = false, keep = [];
          on.forEach((e, i2) => {
            if (!parts.has(e.type === "glow" || e.type === "sheen" ? "css" : "layers")) return;
            if (e.type === "particles") {
              behind = true;
              const old = prevRains.find((r) => r.theme.id === theme.id && r.index === i2);
              if (old) {
                old.setEffect(e, theme);
                old.start();
                keep.push(old);
                place(old.canvas, -1);
              } else {
                const r = makeRain(e, theme, i2);
                keep.push(r);
                r.start();
              }
            } else if (e.type === "light") {
              behind = true;
              lightLayers(e);
            } else if (e.type === "overlay") {
              overlayLayer(e);
            } else if (e.type === "glow") {
              css.push(glowCss(e));
            } else if (e.type === "sheen") {
              css.push(sheenCss(e));
            }
          });
          for (const r of prevRains) if (!keep.includes(r)) {
            if (r.theme.id === theme.id) {
              r.ease();
              keep.push(r);
              place(r.canvas, -1);
              behind = true;
            } else r.destroy();
          }
          rains = keep;
          if (bevel) css.push(scrollbarCss(bevel));
          if (behind) root.classList.add(backdropClass);
          if (parts.has("css")) style(css.join("\n"));
          if (parts.has("screensaver")) saver.set(on.find((e) => e.type === "screensaver") || null);
        }
        function chrome(on, theme) {
          const set = (k, v) => {
            root.style.setProperty(prefix + k, v);
            setVars.push(prefix + k);
          };
          const cls = (c2) => {
            root.classList.add(c2);
            setClasses.push(c2);
          };
          const c = theme.colors;
          const b = on.find((e) => e.type === "bevel");
          let bars = null;
          if (b) {
            cls("tp-bevel");
            set("bevel-light", b.light);
            set("bevel-shadow", b.shadow);
            set("bevel-dark", b.dark);
            const sb = on.find((e) => e.type === "scrollbars") || {};
            bars = {
              face: sb.face || c.surface,
              light: sb.light || b.light,
              shadow: sb.shadow || b.shadow,
              dark: sb.dark || b.dark,
              arrows: sb.arrows || c.text
            };
            for (const k in bars) set("sb-" + k, bars[k]);
          }
          const t = on.find((e) => e.type === "titlebar");
          if (t) {
            cls("tp-titlebar");
            cls("tp-titlebar-" + t.style);
            if (t.style === "windows") {
              set("titlebar", t.color);
              set("titlebar-fade", t.fade || t.color);
              set("titlebar-text", t.text);
            } else set("titlebar-stripes", t.stripes || shade(c.surface, 0.78));
          }
          return bars;
        }
        function scrollbarCss(b) {
          const raised = `box-shadow: inset -1px -1px ${b.dark}, inset 1px 1px ${b.face}, inset -2px -2px ${b.shadow}, inset 2px 2px ${b.light}`;
          const arrow = (pts) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='16' height='16' shape-rendering='crispEdges'><polygon points='${pts}' fill='${b.arrows}'/></svg>`)}")`;
          const w = "::-webkit-scrollbar";
          const r = `.tp-bevel :is(${sel.scrollers})`, all = `:where(.tp-bevel) :where(${sel.scrollers})`;
          return `${all} { scrollbar-width: auto; scrollbar-color: auto; }
@supports not selector(::-webkit-scrollbar) { ${all} { scrollbar-color: ${b.shadow} ${b.face}; } }
${r}${w} { display: block; width: 16px; height: 16px; background: ${b.face}; }
${r}${w}-track { background-color: ${b.face}; background-image: conic-gradient(${b.light} 25%, transparent 0 50%, ${b.light} 0 75%, transparent 0); background-size: 2px 2px; }
${r}${w}-thumb { background: ${b.face}; ${raised}; min-height: 16px; min-width: 16px; border-radius: 0; border: 0; }
${r}${w}-corner { background: ${b.face}; }
${r}${w}-button { display: none; }
${r}${w}-button:start:decrement, ${r}${w}-button:end:increment { display: block; width: 16px; height: 16px; background-color: ${b.face}; background-repeat: no-repeat; ${raised}; }
${r}${w}-button:start:decrement:active, ${r}${w}-button:end:increment:active { box-shadow: inset 1px 1px ${b.shadow}, inset -1px -1px ${b.shadow}; background-position: 1px 1px; }
${r}${w}-button:vertical:decrement { background-image: ${arrow("4,9 12,9 8,5")}; }
${r}${w}-button:vertical:increment { background-image: ${arrow("4,6 12,6 8,10")}; }
${r}${w}-button:horizontal:decrement { background-image: ${arrow("9,4 9,12 5,8")}; }
${r}${w}-button:horizontal:increment { background-image: ${arrow("6,4 6,12 10,8")}; }`;
        }
        function makeSaver(minutes, onChange) {
          const sv = { effect: null, on: false, last: Date.now(), delay: 0, canvas: null, raf: 0, timer: 0, stars: [] };
          const reduce = () => win.matchMedia && win.matchMedia("(prefers-reduced-motion: reduce)").matches;
          const setDelay = (m) => {
            sv.delay = Math.round(num(m, 1, 15, 5)) * 6e4;
          };
          setDelay(minutes);
          let shownAt = 0, from = null, acc = 0, t0 = 0;
          const STOP = ["keydown", "pointerdown", "mousedown", "touchstart"];
          function input(ev) {
            sv.last = Date.now();
            if (!sv.on) return;
            if (ev.type === "pointermove" || ev.type === "mousemove") {
              if (Date.now() - shownAt < 500) return;
              if (!from) {
                from = [ev.clientX, ev.clientY];
                return;
              }
              if (Math.abs(ev.clientX - from[0]) + Math.abs(ev.clientY - from[1]) < 4) return;
            }
            if (STOP.includes(ev.type)) {
              ev.preventDefault();
              ev.stopImmediatePropagation();
            }
            hide();
          }
          const EVENTS = STOP.concat(["pointermove", "mousemove", "wheel", "keyup"]);
          function listen(yes) {
            for (const t of EVENTS) (yes ? win.addEventListener : win.removeEventListener).call(win, t, input, { capture: true, passive: false });
          }
          function tick() {
            if (sv.effect && !sv.on && !doc.hidden && Date.now() - sv.last >= sv.delay) show();
          }
          const star = () => ({ x: Math.random() * 2 - 1, y: Math.random() * 2 - 1, z: Math.random() * 0.95 + 0.05 });
          function size() {
            sv.canvas.width = Math.max(1, Math.round(win.innerWidth));
            sv.canvas.height = Math.max(1, Math.round(win.innerHeight));
            const n = Math.round(420 * sv.effect.density * Math.min(3, Math.max(0.4, sv.canvas.width * sv.canvas.height / 63e4)));
            sv.stars = Array.from({ length: n }, star);
          }
          function frame(ts) {
            const e = sv.effect, cv = sv.canvas;
            if (!e || !cv) return;
            let dt = Math.min(0.25, (ts - (t0 || ts)) / 1e3);
            t0 = ts;
            if (e.fps) {
              acc += dt;
              if (acc < 1 / e.fps && sv.drawn) {
                sv.raf = win.requestAnimationFrame(frame);
                return;
              }
              dt = acc;
              acc = 0;
            }
            sv.drawn = true;
            const cx = cv.getContext("2d"), w = cv.width, h = cv.height, k = Math.max(w, h) * 0.25, still = reduce();
            const [cr, cg, cb] = rgb(e.color);
            cx.fillStyle = "#000";
            cx.fillRect(0, 0, w, h);
            for (const s of sv.stars) {
              if (!still) s.z -= dt * 0.38 * e.speed;
              const px = w / 2 + s.x / s.z * k, py = h / 2 + s.y / s.z * k;
              if (s.z <= 0.02 || px < 0 || px > w || py < 0 || py > h) {
                Object.assign(s, star(), { z: 1 });
                continue;
              }
              const near = 1 - s.z, f = (120 + 135 * near) / 255;
              const sz = Math.max(1, Math.round((near < 0.5 ? 1 : near < 0.8 ? 2 : 3) * e.size));
              cx.fillStyle = `rgb(${Math.round(cr * f)},${Math.round(cg * f)},${Math.round(cb * f)})`;
              cx.fillRect(Math.round(px), Math.round(py), sz, sz);
            }
            if (sv.on && !still && !doc.hidden) sv.raf = win.requestAnimationFrame(frame);
          }
          function show() {
            if (sv.on || !sv.effect) return;
            sv.on = true;
            shownAt = Date.now();
            from = null;
            acc = 0;
            t0 = 0;
            sv.drawn = false;
            if (!sv.canvas) {
              sv.canvas = doc.createElement("canvas");
              sv.canvas.className = "tp-screensaver";
              sv.canvas.setAttribute("aria-hidden", "true");
            }
            sv.canvas.style.cssText = "position:fixed;inset:0;width:100vw;height:100vh;z-index:2147483600;background:#000;opacity:0;transition:opacity 1.2s;pointer-events:auto;cursor:none;image-rendering:pixelated;display:block;";
            doc.body.appendChild(sv.canvas);
            size();
            win.cancelAnimationFrame(sv.raf);
            sv.raf = win.requestAnimationFrame(frame);
            void sv.canvas.offsetWidth;
            sv.canvas.style.opacity = "1";
            if (onChange) onChange(true);
          }
          function hide(now) {
            sv.last = Date.now();
            if (!sv.on && !now) return;
            const was = sv.on;
            sv.on = false;
            if (was && onChange) onChange(false);
            const cv = sv.canvas;
            if (!cv) return;
            cv.style.transition = "opacity 0.25s";
            cv.style.opacity = "0";
            cv.style.pointerEvents = "none";
            const gone = () => {
              if (!sv.on) {
                win.cancelAnimationFrame(sv.raf);
                cv.remove();
              }
            };
            if (now) gone();
            else win.setTimeout(gone, 300);
          }
          function visibility() {
            if (doc.hidden) win.cancelAnimationFrame(sv.raf);
            else {
              sv.last = Date.now();
              if (sv.on) {
                t0 = 0;
                sv.raf = win.requestAnimationFrame(frame);
              }
            }
          }
          return {
            set(effect) {
              const was = !!sv.effect;
              sv.effect = effect;
              if (effect && !was) {
                sv.last = Date.now();
                listen(true);
                doc.addEventListener("visibilitychange", visibility);
                sv.timer = win.setInterval(tick, 1e3);
              }
              if (!effect && was) {
                hide(true);
                listen(false);
                doc.removeEventListener("visibilitychange", visibility);
                win.clearInterval(sv.timer);
              }
            },
            setDelay(m) {
              setDelay(m);
              sv.last = Date.now();
            },
            poke() {
              sv.last = Date.now();
            },
            wake() {
              hide();
            },
            show,
            hide: () => hide(true),
            tick,
            get on() {
              return sv.on;
            },
            get delay() {
              return sv.delay;
            },
            get canvas() {
              return sv.canvas;
            },
            get stars() {
              return sv.stars;
            }
          };
        }
        function stopRains(list, destroy) {
          for (const r of list) destroy ? r.destroy() : r.stop();
          rains = [];
        }
        function makeRain(effect, theme, index) {
          const canvas = place(doc.createElement("canvas"), -1);
          const ctx = canvas.getContext("2d");
          const r = { canvas, theme, index, drops: [], w: 0, h: 0, running: false, easing: false, frame: 0, booted: false };
          let e, base, snow = false;
          r.setEffect = (eff, th) => {
            e = eff;
            snow = eff.style === "snow";
            base = rgb(eff.color || th.colors.muted).join(",");
          };
          r.setEffect(effect, theme);
          function flake(anywhere) {
            const z = Math.random();
            return {
              x: Math.random() * (r.w + 60) - 30,
              y: anywhere ? Math.random() * r.h : -10 - Math.random() * r.h * 0.6,
              rad: (0.8 + z * 1.6) * e.length,
              v: (0.5 + z * 1.1) * e.speed,
              a: Math.min(1, (0.25 + z * 0.35) * e.opacity),
              phase: Math.random() * Math.PI * 2,
              sway: 0.3 + z * 0.6
            };
          }
          function drop(anywhere) {
            if (snow) return flake(anywhere);
            const z = Math.random();
            const d = {
              x: Math.random() * (r.w + 60) - 30,
              y: anywhere ? Math.random() * r.h : -20 - Math.random() * r.h * 0.6,
              len: (14 + z * 22) * e.length,
              v: (7 + z * 9) * e.speed,
              a: (0.05 + z * 0.09) * e.opacity
            };
            if (e.regions.length) d.lit = Math.random();
            return d;
          }
          const count = () => Math.round(r.w * r.h / (snow ? 6e3 : 2600) * e.density);
          function size() {
            const dpr = Math.min(win.devicePixelRatio || 1, 2);
            r.w = contained ? canvas.clientWidth : win.innerWidth;
            r.h = contained ? canvas.clientHeight : win.innerHeight;
            canvas.width = r.w * dpr;
            canvas.height = r.h * dpr;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          }
          function fill(anywhere) {
            r.drops = [];
            for (let i2 = 0, n = count(); i2 < n; i2++) r.drops.push(drop(anywhere));
          }
          function colorAt(d) {
            if (d.lit !== void 0) {
              const fx = d.x / r.w, fy = d.y / r.h;
              for (const g of e.regions)
                if (d.lit < g.chance && fx >= g.x && fx <= g.x + g.w && fy >= g.y && fy <= g.y + g.h) return rgb(g.color).join(",");
            }
            return base;
          }
          function draw() {
            ctx.clearRect(0, 0, r.w, r.h);
            if (snow) {
              for (const d of r.drops) {
                if (!d) continue;
                ctx.fillStyle = "rgba(" + base + "," + d.a + ")";
                ctx.beginPath();
                ctx.arc(d.x, d.y, d.rad, 0, Math.PI * 2);
                ctx.fill();
              }
              return;
            }
            ctx.lineWidth = 1;
            ctx.lineCap = "round";
            for (const d of r.drops) {
              if (!d) continue;
              const lit = colorAt(d);
              const a = lit === base ? d.a : d.a * (1 + 0.5 * Math.abs(1 - 2 * Math.min(1, Math.max(0, d.y / r.h))));
              ctx.strokeStyle = "rgba(" + lit + "," + a + ")";
              ctx.beginPath();
              ctx.moveTo(d.x, d.y);
              ctx.lineTo(d.x - d.len * e.slant, d.y + d.len);
              ctx.stroke();
            }
          }
          function step() {
            if (!r.running) return;
            let left = 0;
            for (let i2 = 0; i2 < r.drops.length; i2++) {
              const d = r.drops[i2];
              if (!d) continue;
              d.y += d.v;
              d.x -= snow ? d.v * e.slant - Math.sin(d.phase + d.y * 0.015) * d.sway * 0.35 : d.v * e.slant;
              if (d.y > r.h + 20) r.drops[i2] = r.easing ? null : drop(false);
              if (r.drops[i2]) left++;
            }
            draw();
            if (r.easing && !left) {
              r.running = false;
              r.drops = [];
              return;
            }
            r.frame = win.requestAnimationFrame(step);
          }
          const reduce = () => win.matchMedia && win.matchMedia("(prefers-reduced-motion: reduce)").matches;
          r.start = () => {
            r.easing = false;
            if (!r.w) size();
            if (reduce()) {
              r.running = false;
              win.cancelAnimationFrame(r.frame);
              fill(true);
              draw();
              return;
            }
            if (doc.hidden) return;
            if (!r.drops.some(Boolean)) fill(!r.booted);
            else r.drops = r.drops.map((d) => d || drop(false));
            r.booted = true;
            if (!r.running) {
              r.running = true;
              r.frame = win.requestAnimationFrame(step);
            }
          };
          r.ease = () => {
            r.easing = true;
            if (reduce() || !r.running) {
              r.running = false;
              r.drops = [];
              draw();
            }
          };
          r.stop = () => {
            r.running = false;
            win.cancelAnimationFrame(r.frame);
          };
          if (contained && win.ResizeObserver) {
            r.ro = new win.ResizeObserver(() => {
              if (canvas.clientWidth !== r.w || canvas.clientHeight !== r.h) r.resize();
            });
            r.ro.observe(canvas);
          }
          r.destroy = () => {
            r.stop();
            if (r.ro) r.ro.disconnect();
            canvas.remove();
          };
          r.resize = () => {
            size();
            if (!r.easing) {
              fill(true);
            }
            draw();
          };
          r.visibility = () => {
            if (doc.hidden) r.stop();
            else if (!r.easing) r.start();
            else if (r.drops.some(Boolean)) {
              r.running = true;
              r.frame = win.requestAnimationFrame(step);
            }
          };
          r._internals = { fill, draw, step, size };
          return r;
        }
        function lightLayers(e) {
          const reduce = win.matchMedia && win.matchMedia("(prefers-reduced-motion: reduce)").matches;
          if (e.spots.length) {
            const g = e.spots.map((s) => `radial-gradient(ellipse ${s.w * 100}% ${s.h * 100}% at ${s.x * 100}% ${s.y * 100}%, ${rgba(s.color, s.strength)}, transparent 70%)`);
            const el = layer2(-1, `background:${g.join(",")};`);
            if (e.flicker && !reduce && el.animate)
              el.animate([
                { opacity: 1 },
                { opacity: 1, offset: 0.47 },
                { opacity: 0.82, offset: 0.48 },
                { opacity: 1, offset: 0.5 },
                { opacity: 0.9, offset: 0.76 },
                { opacity: 1 }
              ], { duration: 6e3, iterations: Infinity, easing: "ease-in-out" });
          }
          if (e.streaks.length) {
            const g = e.streaks.map((s) => {
              const pos = s.w >= 1 ? 0 : Math.min(1, Math.max(0, (s.x - s.w / 2) / (1 - s.w))) * 100;
              return `linear-gradient(to top, ${rgba(s.color, s.strength)}, transparent) ${pos.toFixed(2)}% 100% / ${s.w * 100}% ${s.h * 100}% no-repeat`;
            });
            let el;
            if (contained) {
              el = doc.createElement("div");
              el.style.cssText = `position:absolute;inset:-40px;background:${g.join(",")};filter:blur(14px);`;
              layer2(-1, "overflow:hidden;").appendChild(el);
            } else el = layer2(-1, `inset:-40px;background:${g.join(",")};filter:blur(14px);`);
            if (e.pulse && !reduce && el.animate)
              el.animate([{ opacity: 1 }, { opacity: 0.75 }, { opacity: 1 }], { duration: 9e3, iterations: Infinity, easing: "ease-in-out" });
          }
        }
        function overlayLayer(e) {
          const g = [];
          if (e.scanlines > 0) g.push(`repeating-linear-gradient(to bottom, transparent 0 2px, rgba(0,0,0,${e.scanlines}) 2px 3px)`);
          if (e.vignette && e.vignette.strength > 0) g.push(`radial-gradient(ellipse at center, transparent 55%, ${rgba(e.vignette.color, e.vignette.strength)} 100%)`);
          if (g.length) layer2(2147483e3, `background:${g.join(",")};`);
        }
        function glowCss(e) {
          const pct = Math.round(e.strength * 100);
          if (e.target === "cursor")
            return `${sel.cursor} { box-shadow: 0 0 ${Math.round(2 + 8 * e.strength)}px color-mix(in srgb, var(--accent) ${pct}%, transparent), 0 0 2px color-mix(in srgb, var(--accent) ${pct}%, white); }`;
          const shadow = `0 0 ${(0.4 + 0.4 * e.strength).toFixed(2)}em color-mix(in srgb, currentColor ${pct}%, transparent)`;
          return `${e.target === "links" ? sel.links : sel.text} { text-shadow: ${shadow}; }`;
        }
        function sheenCss(e) {
          const reduce = win.matchMedia && win.matchMedia("(prefers-reduced-motion: reduce)").matches;
          const name = uid + "-sheen";
          const n = e.colors.length - 1;
          const stops = e.colors.map((c, i2) => `${c} ${Math.round(i2 / n * 100)}%`).join(", ");
          return `@keyframes ${name} { 0%, 100% { background-position: 0% 0; } 50% { background-position: 100% 0; } }
${sel.headings} { background-image: linear-gradient(100deg, ${stops});
  background-size: 220% 100%; -webkit-background-clip: text; background-clip: text; color: transparent; -webkit-text-fill-color: transparent;
  ${reduce ? "" : `animation: ${name} ${e.seconds}s ease-in-out infinite;`} }`;
        }
        function onResize() {
          for (const r of rains) r.resize();
        }
        function onVisibility() {
          for (const r of rains) r.visibility();
        }
        win.addEventListener("resize", onResize);
        doc.addEventListener("visibilitychange", onVisibility);
        return {
          apply,
          clear() {
            stopRains(rains, true);
            clearLook();
            saver.set(null);
            current = null;
          },
          destroy() {
            stopRains(rains, true);
            clearLook();
            saver.set(null);
            current = null;
            if (styleEl) styleEl.remove();
            win.removeEventListener("resize", onResize);
            doc.removeEventListener("visibilitychange", onVisibility);
          },
          setIdleMinutes(m) {
            saver.setDelay(m);
          },
          get theme() {
            return current;
          },
          get screensaver() {
            return saver;
          },
          // for tests
          get rains() {
            return rains;
          }
          // for tests
        };
      }
      return {
        FORMAT,
        check,
        newer,
        BUILTIN,
        customTheme,
        fromLegacy,
        findTheme,
        openingTheme,
        stepTheme,
        switchesOf,
        switchValue: switchValue2,
        activeEffects,
        choicesFor,
        setChoice,
        remember,
        fromMemory,
        cssVars,
        luminance: luminance2,
        createStage
      };
    });
  }
});

// src/main.ts
var main_exports = {};
__export(main_exports, {
  default: () => TreePlugin
});
module.exports = __toCommonJS(main_exports);
var import_obsidian7 = require("obsidian");
var import_view3 = require("@codemirror/view");
var import_state3 = require("@codemirror/state");

// src/settings.ts
var import_obsidian3 = require("obsidian");

// src/custom.ts
var CURSOR_STYLES = ["line", "block", "underline"];
var CUSTOM_KEYS = ["custom", "custom2", "custom3"];
var isCustom = (theme) => CUSTOM_KEYS.includes(theme);
var themeFileName = (c, fallback) => ((c.name || fallback).replace(/[\\/:*?"<>|]/g, "").trim() || fallback) + ".tree-theme.json";
var themeToFile = (c) => JSON.stringify({
  treeTheme: 1,
  name: c.name ?? "",
  bg: c.bg,
  text: c.text,
  accent: c.accent,
  cursor: c.cursor ?? "line",
  ...typeof c.readable === "boolean" ? { readable: c.readable } : {}
}, null, 2) + "\n";
function themeFromFile(raw) {
  let t = null;
  try {
    t = JSON.parse(raw);
  } catch {
  }
  const hex = /^#[0-9a-fA-F]{6}$/;
  if (!t || !hex.test(t.bg) || !hex.test(t.text) || !hex.test(t.accent)) return null;
  return {
    bg: t.bg.toLowerCase(),
    text: t.text.toLowerCase(),
    accent: t.accent.toLowerCase(),
    name: typeof t.name === "string" ? t.name.trim().slice(0, 24) : "",
    cursor: CURSOR_STYLES.includes(t.cursor) ? t.cursor : "line",
    ...typeof t.readable === "boolean" ? { readable: t.readable } : {}
  };
}
var hexToRgb = (h) => {
  const n = parseInt(h.slice(1), 16);
  return [n >> 16 & 255, n >> 8 & 255, n & 255];
};
var rgbToHex = (r, g, b) => "#" + [r, g, b].map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join("");
var adjustHex = (h, a) => {
  const [r, g, b] = hexToRgb(h);
  return rgbToHex(r + a, g + a, b + a);
};
var blendHex = (f, b, t) => {
  const [r1, g1, b1] = hexToRgb(f), [r2, g2, b2] = hexToRgb(b);
  return rgbToHex(r1 * t + r2 * (1 - t), g1 * t + g2 * (1 - t), b1 * t + b2 * (1 - t));
};
var luminance = (rgb) => {
  const [r, g, b] = rgb.map((v) => {
    v /= 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
var contrast = (a, b) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x2, y) => y - x2);
  return (hi + 0.05) / (lo + 0.05);
};
var BLOCK_BASE = 40;
var BLOCK_SEEN = 2.05;
var LETTER_READABLE = 1.85;
function blockStrength({ bg, text, accent }) {
  const b = hexToRgb(bg), t = hexToRgb(text), a = hexToRgb(accent);
  const under = (c, pct2) => a.map((v, i2) => v * pct2 / 100 + c[i2] * (1 - pct2 / 100));
  let pct = BLOCK_BASE;
  while (pct < 100 && contrast(under(b, pct), b) < BLOCK_SEEN && contrast(under(t, pct + 1), under(b, pct + 1)) >= LETTER_READABLE) pct++;
  return pct;
}
var CURSOR_SEEN = 3;
var LINK_READABLE = 4.5;
function readableAgainst(bg, color, target) {
  const b = hexToRgb(bg), a = hexToRgb(color);
  if (contrast(a, b) >= target) return color;
  const toward = (end, pct) => a.map((v, i2) => v + (end[i2] - v) * pct / 100);
  let best = null;
  for (const end of [[255, 255, 255], [0, 0, 0]]) {
    for (let pct = 1; pct <= 100; pct++) {
      if (contrast(toward(end, pct), b) >= target) {
        if (!best || pct < best.pct) best = { end, pct };
        break;
      }
    }
  }
  if (!best) best = { end: luminance(b) > 0.18 ? [0, 0, 0] : [255, 255, 255], pct: 100 };
  const [r, g, bl] = toward(best.end, best.pct);
  return rgbToHex(r, g, bl);
}
var cursorColor = (bg, accent) => readableAgainst(bg, accent, CURSOR_SEEN);
var linkColor = (bg, accent) => readableAgainst(bg, accent, LINK_READABLE);
var ACCENT_SEEN = 3;
var needsReadable = ({ bg, accent }) => contrast(hexToRgb(accent), hexToRgb(bg)) < LINK_READABLE;
function shownColors(c) {
  if (c.readable === false) return { accent: c.accent, cursor: c.accent, link: c.accent };
  const link = linkColor(c.bg, c.accent);
  const accent = c.readable && contrast(hexToRgb(c.accent), hexToRgb(c.bg)) < ACCENT_SEEN ? link : c.accent;
  return { accent, cursor: cursorColor(c.bg, c.accent), link };
}
var CUSTOM_VARS = ["--tree-bg", "--tree-surface", "--tree-text", "--tree-accent", "--tree-muted", "--tree-border", "--tree-on-accent", "--tree-selection", "--tree-cursor", "--tree-link", "--tree-block-strength"];
function customPalette(colors) {
  const { bg, text } = colors;
  const { accent, cursor, link } = shownColors(colors);
  const [r, g, b] = hexToRgb(link);
  return {
    "--tree-bg": bg,
    "--tree-surface": adjustHex(bg, -10),
    "--tree-text": text,
    "--tree-accent": accent,
    "--tree-muted": blendHex(text, bg, 0.5),
    "--tree-border": blendHex(text, bg, 0.15),
    "--tree-on-accent": bg,
    "--tree-selection": `rgba(${r},${g},${b},0.25)`,
    "--tree-cursor": cursor,
    "--tree-link": link,
    "--tree-block-strength": blockStrength({ ...colors, accent: cursor }) + "%"
  };
}

// src/wordpress.ts
var import_obsidian = require("obsidian");
var WP_SECRET_ID = "tree-wordpress-password";
function splitTitle(markdown, fallback) {
  const lines = markdown.split("\n");
  const first = lines.findIndex((l) => l.trim() !== "");
  const h1 = first >= 0 ? lines[first].match(/^# (.+)$/) : null;
  if (h1) return { title: h1[1].trim(), body: lines.slice(first + 1).join("\n").trim() };
  return { title: fallback, body: markdown.trim() };
}
function basicAuth(user, pass) {
  const bytes = new TextEncoder().encode(user + ":" + pass);
  let bin = "";
  bytes.forEach((b) => {
    bin += String.fromCharCode(b);
  });
  return "Basic " + btoa(bin);
}
function cleanForWordPress(root) {
  root.querySelectorAll("a.internal-link").forEach((a) => a.replaceWith(document.createTextNode(a.textContent ?? "")));
  root.querySelectorAll(".internal-embed, .frontmatter, .frontmatter-container, button, svg, input, .collapse-indicator, .heading-collapse-indicator, .list-collapse-indicator").forEach((el) => el.remove());
  root.querySelectorAll("img").forEach((img) => {
    if (!/^https?:/.test(img.getAttribute("src") ?? "")) img.remove();
  });
  const keep = /* @__PURE__ */ new Set(["href", "src", "alt", "title", "colspan", "rowspan", "start", "id"]);
  root.querySelectorAll("*").forEach((el) => {
    for (const attr of Array.from(el.attributes)) if (!keep.has(attr.name)) el.removeAttribute(attr.name);
  });
}
var ConfirmModal = class extends import_obsidian.Modal {
  constructor(app, title, onYes) {
    super(app);
    this.title = title;
    this.onYes = onYes;
  }
  onOpen() {
    this.contentEl.addClass("tree-wp-confirm");
    this.contentEl.createEl("p", { text: `send "${this.title}" to wordpress as a draft?` });
    new import_obsidian.Setting(this.contentEl).addButton((b) => b.setButtonText("cancel").onClick(() => this.close())).addButton((b) => b.setButtonText("send").setCta().onClick(() => {
      this.close();
      this.onYes();
    }));
  }
  onClose() {
    this.contentEl.empty();
  }
};
var WordPress = class {
  constructor(plugin) {
    this.plugin = plugin;
    this.sending = false;
  }
  get app() {
    return this.plugin.app;
  }
  // Messages go in Tree's status line like Tree; if it isn't showing, an Obsidian notice instead
  say(msg) {
    if (this.plugin.status.el.isConnected) this.plugin.status.typeMessage(msg, true);
    else new import_obsidian.Notice(msg);
  }
  register() {
    this.plugin.addCommand({
      id: "send-to-wordpress",
      name: "Send to WordPress as draft",
      checkCallback: (checking) => {
        const file = this.app.workspace.getActiveViewOfType(import_obsidian.MarkdownView)?.file;
        if (!file) return false;
        if (!checking) void this.confirm(file);
        return true;
      }
    });
    this.plugin.registerEvent(this.app.workspace.on("file-menu", (menu, file) => {
      if (!(file instanceof import_obsidian.TFile) || file.extension !== "md") return;
      menu.addItem((item) => item.setTitle("Send to WordPress as draft").setIcon("send").onClick(() => this.confirm(file)));
    }));
  }
  async confirm(file) {
    const s = this.plugin.settings;
    const password = this.app.secretStorage.getSecret(WP_SECRET_ID);
    if (!s.wpUrl || !s.wpUser || !password) {
      this.say("add your wordpress credentials in settings first.");
      const setting = this.app.setting;
      setting?.open?.();
      setting?.openTabById?.(this.plugin.manifest.id);
      return;
    }
    const { title, body } = await this.read(file);
    if (!body && !title) {
      this.say("nothing to send.");
      return;
    }
    new ConfirmModal(this.app, title, () => void this.send(file)).open();
  }
  async read(file) {
    let text = await this.app.vault.cachedRead(file);
    const end = this.app.metadataCache.getFileCache(file)?.frontmatterPosition?.end.offset;
    if (end !== void 0) text = text.slice(end);
    text = text.replace(/%\{[^}]*\}/g, "");
    return splitTitle(text, file.basename);
  }
  async send(file) {
    if (this.sending) return;
    this.sending = true;
    const s = this.plugin.settings;
    const url = s.wpUrl.trim().replace(/\/+$/, "");
    const password = this.app.secretStorage.getSecret(WP_SECRET_ID) ?? "";
    const component = new import_obsidian.Component();
    try {
      const { title, body } = await this.read(file);
      const el = createDiv();
      component.load();
      await import_obsidian.MarkdownRenderer.render(this.app, body, el, file.path, component);
      cleanForWordPress(el);
      el.prepend(createEl("h3", { text: title }));
      this.say("sending to wordpress\u2026");
      const res = await (0, import_obsidian.requestUrl)({
        url: url + "/wp-json/wp/v2/posts",
        method: "POST",
        headers: { Authorization: basicAuth(s.wpUser.trim(), password), "Content-Type": "application/json" },
        body: JSON.stringify({ title, content: el.innerHTML, status: "draft" }),
        throw: false
      });
      if (res.status >= 200 && res.status < 300) this.say("draft sent to wordpress \u2713");
      else {
        let message = "error " + res.status;
        try {
          message = res.json?.message || message;
        } catch {
        }
        this.say("wordpress: " + message);
      }
    } catch {
      this.say("could not reach wordpress. check the site url.");
    } finally {
      component.unload();
      this.sending = false;
    }
  }
};

// src/proof.ts
var import_obsidian2 = require("obsidian");
var import_view = require("@codemirror/view");
var import_state = require("@codemirror/state");

// node_modules/harper.js/dist/BinaryModule-S5UABkWQ.js
var __defProp2 = Object.defineProperty;
var __typeError = (msg) => {
  throw TypeError(msg);
};
var __defNormalProp = (obj, key, value) => key in obj ? __defProp2(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
var __publicField = (obj, key, value) => __defNormalProp(obj, typeof key !== "symbol" ? key + "" : key, value);
var __accessCheck = (obj, member, msg) => member.has(obj) || __typeError("Cannot " + msg);
var __privateGet = (obj, member, getter) => (__accessCheck(obj, member, "read from private field"), getter ? getter.call(obj) : member.get(obj));
var __privateAdd = (obj, member, value) => member.has(obj) ? __typeError("Cannot add the same private member more than once") : member instanceof WeakSet ? member.add(obj) : member.set(obj, value);
var __privateSet = (obj, member, value, setter) => (__accessCheck(obj, member, "write to private field"), setter ? setter.call(obj, value) : member.set(obj, value), value);
var _executor;
var _promise;
var Dialect$1 = Object.freeze({
  American: 0,
  "0": "American",
  British: 1,
  "1": "British",
  Australian: 2,
  "2": "Australian",
  Canadian: 3,
  "3": "Canadian",
  Indian: 4,
  "4": "Indian"
});
var Language$1 = Object.freeze({
  Plain: 0,
  "0": "Plain",
  Markdown: 1,
  "1": "Markdown",
  Typst: 2,
  "2": "Typst"
});
var Lint$1 = class Lint {
  static __wrap(ptr) {
    const obj = Object.create(Lint.prototype);
    obj.__wbg_ptr = ptr;
    LintFinalization$1.register(obj, obj.__wbg_ptr, obj);
    return obj;
  }
  static __unwrap(jsValue) {
    if (!(jsValue instanceof Lint)) {
      return 0;
    }
    return jsValue.__destroy_into_raw();
  }
  __destroy_into_raw() {
    const ptr = this.__wbg_ptr;
    this.__wbg_ptr = 0;
    LintFinalization$1.unregister(this);
    return ptr;
  }
  free() {
    const ptr = this.__destroy_into_raw();
    wasm$1.__wbg_lint_free(ptr, 0);
  }
  /**
   * @param {string} json
   * @returns {Lint}
   */
  static from_json(json) {
    const ptr0 = passStringToWasm0$1(json, wasm$1.__wbindgen_malloc, wasm$1.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN$1;
    const ret = wasm$1.lint_from_json(ptr0, len0);
    if (ret[2]) {
      throw takeFromExternrefTable0$1(ret[1]);
    }
    return Lint.__wrap(ret[0]);
  }
  /**
   * Get the content of the source material pointed to by [`Self::span`]
   * @returns {string}
   */
  get_problem_text() {
    let deferred1_0;
    let deferred1_1;
    try {
      const ret = wasm$1.lint_get_problem_text(this.__wbg_ptr);
      deferred1_0 = ret[0];
      deferred1_1 = ret[1];
      return getStringFromWasm0$1(ret[0], ret[1]);
    } finally {
      wasm$1.__wbindgen_free(deferred1_0, deferred1_1, 1);
    }
  }
  /**
   * Get a string representing the general category of the lint.
   * @returns {string}
   */
  lint_kind() {
    let deferred1_0;
    let deferred1_1;
    try {
      const ret = wasm$1.lint_lint_kind(this.__wbg_ptr);
      deferred1_0 = ret[0];
      deferred1_1 = ret[1];
      return getStringFromWasm0$1(ret[0], ret[1]);
    } finally {
      wasm$1.__wbindgen_free(deferred1_0, deferred1_1, 1);
    }
  }
  /**
   * Get a string representing the general category of the lint.
   * @returns {string}
   */
  lint_kind_pretty() {
    let deferred1_0;
    let deferred1_1;
    try {
      const ret = wasm$1.lint_lint_kind_pretty(this.__wbg_ptr);
      deferred1_0 = ret[0];
      deferred1_1 = ret[1];
      return getStringFromWasm0$1(ret[0], ret[1]);
    } finally {
      wasm$1.__wbindgen_free(deferred1_0, deferred1_1, 1);
    }
  }
  /**
   * Get a description of the error.
   * @returns {string}
   */
  message() {
    let deferred1_0;
    let deferred1_1;
    try {
      const ret = wasm$1.lint_message(this.__wbg_ptr);
      deferred1_0 = ret[0];
      deferred1_1 = ret[1];
      return getStringFromWasm0$1(ret[0], ret[1]);
    } finally {
      wasm$1.__wbindgen_free(deferred1_0, deferred1_1, 1);
    }
  }
  /**
   * Get a description of the error as HTML.
   * @returns {string}
   */
  message_html() {
    let deferred1_0;
    let deferred1_1;
    try {
      const ret = wasm$1.lint_message_html(this.__wbg_ptr);
      deferred1_0 = ret[0];
      deferred1_1 = ret[1];
      return getStringFromWasm0$1(ret[0], ret[1]);
    } finally {
      wasm$1.__wbindgen_free(deferred1_0, deferred1_1, 1);
    }
  }
  /**
   * Get the location of the problematic text.
   * @returns {Span}
   */
  span() {
    const ret = wasm$1.lint_span(this.__wbg_ptr);
    return Span$1.__wrap(ret);
  }
  /**
   * Equivalent to calling `.length` on the result of `suggestions()`.
   * @returns {number}
   */
  suggestion_count() {
    const ret = wasm$1.lint_suggestion_count(this.__wbg_ptr);
    return ret >>> 0;
  }
  /**
   * Get an array of any suggestions that may resolve the issue.
   * @returns {Suggestion[]}
   */
  suggestions() {
    const ret = wasm$1.lint_suggestions(this.__wbg_ptr);
    var v1 = getArrayJsValueFromWasm0$1(ret[0], ret[1]);
    wasm$1.__wbindgen_free(ret[0], ret[1] * 4, 4);
    return v1;
  }
  /**
   * @returns {string}
   */
  to_json() {
    let deferred1_0;
    let deferred1_1;
    try {
      const ret = wasm$1.lint_to_json(this.__wbg_ptr);
      deferred1_0 = ret[0];
      deferred1_1 = ret[1];
      return getStringFromWasm0$1(ret[0], ret[1]);
    } finally {
      wasm$1.__wbindgen_free(deferred1_0, deferred1_1, 1);
    }
  }
};
if (Symbol.dispose) Lint$1.prototype[Symbol.dispose] = Lint$1.prototype.free;
var Linter$1 = class Linter {
  static __wrap(ptr) {
    const obj = Object.create(Linter.prototype);
    obj.__wbg_ptr = ptr;
    LinterFinalization$1.register(obj, obj.__wbg_ptr, obj);
    return obj;
  }
  __destroy_into_raw() {
    const ptr = this.__wbg_ptr;
    this.__wbg_ptr = 0;
    LinterFinalization$1.unregister(this);
    return ptr;
  }
  free() {
    const ptr = this.__destroy_into_raw();
    wasm$1.__wbg_linter_free(ptr, 0);
  }
  /**
   * Apply a suggestion from a given lint.
   * This action will be logged to the Linter's statistics.
   * @param {string} source_text
   * @param {Lint} lint
   * @param {Suggestion} suggestion
   * @returns {string}
   */
  apply_suggestion(source_text, lint, suggestion) {
    let deferred3_0;
    let deferred3_1;
    try {
      const ptr0 = passStringToWasm0$1(source_text, wasm$1.__wbindgen_malloc, wasm$1.__wbindgen_realloc);
      const len0 = WASM_VECTOR_LEN$1;
      _assertClass$1(lint, Lint$1);
      _assertClass$1(suggestion, Suggestion$1);
      const ret = wasm$1.linter_apply_suggestion(this.__wbg_ptr, ptr0, len0, lint.__wbg_ptr, suggestion.__wbg_ptr);
      var ptr2 = ret[0];
      var len2 = ret[1];
      if (ret[3]) {
        ptr2 = 0;
        len2 = 0;
        throw takeFromExternrefTable0$1(ret[2]);
      }
      deferred3_0 = ptr2;
      deferred3_1 = len2;
      return getStringFromWasm0$1(ptr2, len2);
    } finally {
      wasm$1.__wbindgen_free(deferred3_0, deferred3_1, 1);
    }
  }
  clear_ignored_lints() {
    wasm$1.linter_clear_ignored_lints(this.__wbg_ptr);
  }
  /**
   * Clear the user dictionary.
   */
  clear_words() {
    wasm$1.linter_clear_words(this.__wbg_ptr);
  }
  /**
   * Compute the context hash of a given lint.
   * @param {string} source_text
   * @param {Lint} lint
   * @returns {bigint}
   */
  context_hash(source_text, lint) {
    const ptr0 = passStringToWasm0$1(source_text, wasm$1.__wbindgen_malloc, wasm$1.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN$1;
    _assertClass$1(lint, Lint$1);
    const ret = wasm$1.linter_context_hash(this.__wbg_ptr, ptr0, len0, lint.__wbg_ptr);
    return BigInt.asUintN(64, ret);
  }
  /**
   * Export the linter's ignored lints as a privacy-respecting JSON list of hashes.
   * @returns {string}
   */
  export_ignored_lints() {
    let deferred1_0;
    let deferred1_1;
    try {
      const ret = wasm$1.linter_export_ignored_lints(this.__wbg_ptr);
      deferred1_0 = ret[0];
      deferred1_1 = ret[1];
      return getStringFromWasm0$1(ret[0], ret[1]);
    } finally {
      wasm$1.__wbindgen_free(deferred1_0, deferred1_1, 1);
    }
  }
  /**
   * Export words from the dictionary.
   * Note: this will only return words previously added by [`Self::import_words`].
   * @returns {string[]}
   */
  export_words() {
    const ret = wasm$1.linter_export_words(this.__wbg_ptr);
    var v1 = getArrayJsValueFromWasm0$1(ret[0], ret[1]);
    wasm$1.__wbindgen_free(ret[0], ret[1] * 4, 4);
    return v1;
  }
  /**
   * @returns {string}
   */
  generate_stats_file() {
    let deferred1_0;
    let deferred1_1;
    try {
      const ret = wasm$1.linter_generate_stats_file(this.__wbg_ptr);
      deferred1_0 = ret[0];
      deferred1_1 = ret[1];
      return getStringFromWasm0$1(ret[0], ret[1]);
    } finally {
      wasm$1.__wbindgen_free(deferred1_0, deferred1_1, 1);
    }
  }
  /**
   * Get the dialect this struct was constructed for.
   * @returns {Dialect}
   */
  get_dialect() {
    const ret = wasm$1.linter_get_dialect(this.__wbg_ptr);
    return ret;
  }
  /**
   * @returns {string}
   */
  get_lint_config_as_json() {
    let deferred1_0;
    let deferred1_1;
    try {
      const ret = wasm$1.linter_get_lint_config_as_json(this.__wbg_ptr);
      deferred1_0 = ret[0];
      deferred1_1 = ret[1];
      return getStringFromWasm0$1(ret[0], ret[1]);
    } finally {
      wasm$1.__wbindgen_free(deferred1_0, deferred1_1, 1);
    }
  }
  /**
   * @returns {any}
   */
  get_lint_config_as_object() {
    const ret = wasm$1.linter_get_lint_config_as_object(this.__wbg_ptr);
    return ret;
  }
  /**
   * Get a JSON map containing the descriptions of all the linting rules, formatted as Markdown.
   * @returns {string}
   */
  get_lint_descriptions_as_json() {
    let deferred1_0;
    let deferred1_1;
    try {
      const ret = wasm$1.linter_get_lint_descriptions_as_json(this.__wbg_ptr);
      deferred1_0 = ret[0];
      deferred1_1 = ret[1];
      return getStringFromWasm0$1(ret[0], ret[1]);
    } finally {
      wasm$1.__wbindgen_free(deferred1_0, deferred1_1, 1);
    }
  }
  /**
   * Get a Record containing the descriptions of all the linting rules, formatted as Markdown.
   * @returns {any}
   */
  get_lint_descriptions_as_object() {
    const ret = wasm$1.linter_get_lint_descriptions_as_object(this.__wbg_ptr);
    return ret;
  }
  /**
   * Get a JSON map containing the descriptions of all the linting rules, formatted as HTML.
   * @returns {string}
   */
  get_lint_descriptions_html_as_json() {
    let deferred1_0;
    let deferred1_1;
    try {
      const ret = wasm$1.linter_get_lint_descriptions_html_as_json(this.__wbg_ptr);
      deferred1_0 = ret[0];
      deferred1_1 = ret[1];
      return getStringFromWasm0$1(ret[0], ret[1]);
    } finally {
      wasm$1.__wbindgen_free(deferred1_0, deferred1_1, 1);
    }
  }
  /**
   * Get a Record containing the descriptions of all the linting rules, formatted as HTML.
   * @returns {any}
   */
  get_lint_descriptions_html_as_object() {
    const ret = wasm$1.linter_get_lint_descriptions_html_as_object(this.__wbg_ptr);
    return ret;
  }
  /**
   * @returns {string}
   */
  get_structured_lint_config_as_json() {
    let deferred1_0;
    let deferred1_1;
    try {
      const ret = wasm$1.linter_get_structured_lint_config_as_json(this.__wbg_ptr);
      deferred1_0 = ret[0];
      deferred1_1 = ret[1];
      return getStringFromWasm0$1(ret[0], ret[1]);
    } finally {
      wasm$1.__wbindgen_free(deferred1_0, deferred1_1, 1);
    }
  }
  /**
   * @returns {any}
   */
  get_structured_lint_config_as_object() {
    const ret = wasm$1.linter_get_structured_lint_config_as_object(this.__wbg_ptr);
    return ret;
  }
  /**
   * Add a specific context hash to the ignored lints list.
   * @param {BigUint64Array} hashes
   */
  ignore_hashes(hashes) {
    const ptr0 = passArray64ToWasm0$1(hashes, wasm$1.__wbindgen_malloc);
    const len0 = WASM_VECTOR_LEN$1;
    wasm$1.linter_ignore_hashes(this.__wbg_ptr, ptr0, len0);
  }
  /**
   * @param {string} source_text
   * @param {Lint[]} lints
   */
  ignore_lints(source_text, lints) {
    const ptr0 = passStringToWasm0$1(source_text, wasm$1.__wbindgen_malloc, wasm$1.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN$1;
    const ptr1 = passArrayJsValueToWasm0$1(lints, wasm$1.__wbindgen_malloc);
    const len1 = WASM_VECTOR_LEN$1;
    wasm$1.linter_ignore_lints(this.__wbg_ptr, ptr0, len0, ptr1, len1);
  }
  /**
   * Import into the linter's ignored lints from a privacy-respecting JSON list of hashes.
   * @param {string} json
   */
  import_ignored_lints(json) {
    const ptr0 = passStringToWasm0$1(json, wasm$1.__wbindgen_malloc, wasm$1.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN$1;
    const ret = wasm$1.linter_import_ignored_lints(this.__wbg_ptr, ptr0, len0);
    if (ret[1]) {
      throw takeFromExternrefTable0$1(ret[0]);
    }
  }
  /**
   * @param {string} file
   */
  import_stats_file(file) {
    const ptr0 = passStringToWasm0$1(file, wasm$1.__wbindgen_malloc, wasm$1.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN$1;
    const ret = wasm$1.linter_import_stats_file(this.__wbg_ptr, ptr0, len0);
    if (ret[1]) {
      throw takeFromExternrefTable0$1(ret[0]);
    }
  }
  /**
   * Load a Weirpack from raw bytes, merging its rules into the current linter.
   * Returns test failures if any are found, and does not import in that case.
   * @param {Uint8Array} bytes
   * @returns {any}
   */
  import_weirpack(bytes) {
    const ptr0 = passArray8ToWasm0$1(bytes, wasm$1.__wbindgen_malloc);
    const len0 = WASM_VECTOR_LEN$1;
    const ret = wasm$1.linter_import_weirpack(this.__wbg_ptr, ptr0, len0);
    if (ret[2]) {
      throw takeFromExternrefTable0$1(ret[1]);
    }
    return takeFromExternrefTable0$1(ret[0]);
  }
  /**
   * Import words into the dictionary.
   * @param {string[]} additional_words
   */
  import_words(additional_words) {
    const ptr0 = passArrayJsValueToWasm0$1(additional_words, wasm$1.__wbindgen_malloc);
    const len0 = WASM_VECTOR_LEN$1;
    wasm$1.linter_import_words(this.__wbg_ptr, ptr0, len0);
  }
  /**
   * Helper method to quickly check if a plain string is likely intended to be English
   * @param {string} text
   * @returns {boolean}
   */
  is_likely_english(text) {
    const ptr0 = passStringToWasm0$1(text, wasm$1.__wbindgen_malloc, wasm$1.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN$1;
    const ret = wasm$1.linter_is_likely_english(this.__wbg_ptr, ptr0, len0);
    return ret !== 0;
  }
  /**
   * Helper method to remove non-English text from a plain English document.
   * @param {string} text
   * @returns {string}
   */
  isolate_english(text) {
    let deferred2_0;
    let deferred2_1;
    try {
      const ptr0 = passStringToWasm0$1(text, wasm$1.__wbindgen_malloc, wasm$1.__wbindgen_realloc);
      const len0 = WASM_VECTOR_LEN$1;
      const ret = wasm$1.linter_isolate_english(this.__wbg_ptr, ptr0, len0);
      deferred2_0 = ret[0];
      deferred2_1 = ret[1];
      return getStringFromWasm0$1(ret[0], ret[1]);
    } finally {
      wasm$1.__wbindgen_free(deferred2_0, deferred2_1, 1);
    }
  }
  /**
   * Perform the configured linting on the provided text.
   *
   * If the provided regex mask cannot be parsed, this method will return an empty array.
   * @param {string} text
   * @param {Language} language
   * @param {boolean} all_headings
   * @param {string | null | undefined} regex_mask
   * @param {boolean} dedup
   * @param {boolean} isolate_english
   * @returns {Lint[]}
   */
  lint(text, language, all_headings, regex_mask, dedup, isolate_english) {
    const ptr0 = passStringToWasm0$1(text, wasm$1.__wbindgen_malloc, wasm$1.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN$1;
    var ptr1 = isLikeNone$1(regex_mask) ? 0 : passStringToWasm0$1(regex_mask, wasm$1.__wbindgen_malloc, wasm$1.__wbindgen_realloc);
    var len1 = WASM_VECTOR_LEN$1;
    const ret = wasm$1.linter_lint(this.__wbg_ptr, ptr0, len0, language, all_headings, ptr1, len1, dedup, isolate_english);
    var v3 = getArrayJsValueFromWasm0$1(ret[0], ret[1]);
    wasm$1.__wbindgen_free(ret[0], ret[1] * 4, 4);
    return v3;
  }
  /**
   * Construct a new `Linter`.
   * Note that this can mean constructing the curated dictionary, which is the most expensive operation
   * in Harper.
   * @param {Dialect} dialect
   * @returns {Linter}
   */
  static new(dialect) {
    const ret = wasm$1.linter_new(dialect);
    return Linter.__wrap(ret);
  }
  /**
   * @param {string} text
   * @param {Language} language
   * @param {boolean} all_headings
   * @param {string | null | undefined} regex_mask
   * @param {boolean} dedup
   * @param {boolean} isolate_english
   * @returns {OrganizedGroup[]}
   */
  organized_lints(text, language, all_headings, regex_mask, dedup, isolate_english) {
    const ptr0 = passStringToWasm0$1(text, wasm$1.__wbindgen_malloc, wasm$1.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN$1;
    var ptr1 = isLikeNone$1(regex_mask) ? 0 : passStringToWasm0$1(regex_mask, wasm$1.__wbindgen_malloc, wasm$1.__wbindgen_realloc);
    var len1 = WASM_VECTOR_LEN$1;
    const ret = wasm$1.linter_organized_lints(this.__wbg_ptr, ptr0, len0, language, all_headings, ptr1, len1, dedup, isolate_english);
    var v3 = getArrayJsValueFromWasm0$1(ret[0], ret[1]);
    wasm$1.__wbindgen_free(ret[0], ret[1] * 4, 4);
    return v3;
  }
  /**
   * @param {string} json
   */
  set_lint_config_from_json(json) {
    const ptr0 = passStringToWasm0$1(json, wasm$1.__wbindgen_malloc, wasm$1.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN$1;
    const ret = wasm$1.linter_set_lint_config_from_json(this.__wbg_ptr, ptr0, len0);
    if (ret[1]) {
      throw takeFromExternrefTable0$1(ret[0]);
    }
  }
  /**
   * @param {any} object
   */
  set_lint_config_from_object(object) {
    const ret = wasm$1.linter_set_lint_config_from_object(this.__wbg_ptr, object);
    if (ret[1]) {
      throw takeFromExternrefTable0$1(ret[0]);
    }
  }
  /**
   * @param {bigint | null} [start_time]
   * @param {bigint | null} [end_time]
   * @returns {any}
   */
  summarize_stats(start_time, end_time) {
    const ret = wasm$1.linter_summarize_stats(this.__wbg_ptr, !isLikeNone$1(start_time), isLikeNone$1(start_time) ? BigInt(0) : start_time, !isLikeNone$1(end_time), isLikeNone$1(end_time) ? BigInt(0) : end_time);
    return ret;
  }
};
if (Symbol.dispose) Linter$1.prototype[Symbol.dispose] = Linter$1.prototype.free;
var OrganizedGroup$1 = class OrganizedGroup {
  static __wrap(ptr) {
    const obj = Object.create(OrganizedGroup.prototype);
    obj.__wbg_ptr = ptr;
    OrganizedGroupFinalization$1.register(obj, obj.__wbg_ptr, obj);
    return obj;
  }
  __destroy_into_raw() {
    const ptr = this.__wbg_ptr;
    this.__wbg_ptr = 0;
    OrganizedGroupFinalization$1.unregister(this);
    return ptr;
  }
  free() {
    const ptr = this.__destroy_into_raw();
    wasm$1.__wbg_organizedgroup_free(ptr, 0);
  }
  /**
   * @returns {string}
   */
  get group() {
    let deferred1_0;
    let deferred1_1;
    try {
      const ret = wasm$1.__wbg_get_organizedgroup_group(this.__wbg_ptr);
      deferred1_0 = ret[0];
      deferred1_1 = ret[1];
      return getStringFromWasm0$1(ret[0], ret[1]);
    } finally {
      wasm$1.__wbindgen_free(deferred1_0, deferred1_1, 1);
    }
  }
  /**
   * @returns {Lint[]}
   */
  get lints() {
    const ret = wasm$1.__wbg_get_organizedgroup_lints(this.__wbg_ptr);
    var v1 = getArrayJsValueFromWasm0$1(ret[0], ret[1]);
    wasm$1.__wbindgen_free(ret[0], ret[1] * 4, 4);
    return v1;
  }
  /**
   * @param {string} arg0
   */
  set group(arg0) {
    const ptr0 = passStringToWasm0$1(arg0, wasm$1.__wbindgen_malloc, wasm$1.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN$1;
    wasm$1.__wbg_set_organizedgroup_group(this.__wbg_ptr, ptr0, len0);
  }
  /**
   * @param {Lint[]} arg0
   */
  set lints(arg0) {
    const ptr0 = passArrayJsValueToWasm0$1(arg0, wasm$1.__wbindgen_malloc);
    const len0 = WASM_VECTOR_LEN$1;
    wasm$1.__wbg_set_organizedgroup_lints(this.__wbg_ptr, ptr0, len0);
  }
};
if (Symbol.dispose) OrganizedGroup$1.prototype[Symbol.dispose] = OrganizedGroup$1.prototype.free;
var Span$1 = class Span {
  static __wrap(ptr) {
    const obj = Object.create(Span.prototype);
    obj.__wbg_ptr = ptr;
    SpanFinalization$1.register(obj, obj.__wbg_ptr, obj);
    return obj;
  }
  __destroy_into_raw() {
    const ptr = this.__wbg_ptr;
    this.__wbg_ptr = 0;
    SpanFinalization$1.unregister(this);
    return ptr;
  }
  free() {
    const ptr = this.__destroy_into_raw();
    wasm$1.__wbg_span_free(ptr, 0);
  }
  /**
   * @returns {number}
   */
  get end() {
    const ret = wasm$1.__wbg_get_span_end(this.__wbg_ptr);
    return ret >>> 0;
  }
  /**
   * @returns {number}
   */
  get start() {
    const ret = wasm$1.__wbg_get_span_start(this.__wbg_ptr);
    return ret >>> 0;
  }
  /**
   * @param {number} arg0
   */
  set end(arg0) {
    wasm$1.__wbg_set_span_end(this.__wbg_ptr, arg0);
  }
  /**
   * @param {number} arg0
   */
  set start(arg0) {
    wasm$1.__wbg_set_span_start(this.__wbg_ptr, arg0);
  }
  /**
   * @param {string} json
   * @returns {Span}
   */
  static from_json(json) {
    const ptr0 = passStringToWasm0$1(json, wasm$1.__wbindgen_malloc, wasm$1.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN$1;
    const ret = wasm$1.span_from_json(ptr0, len0);
    if (ret[2]) {
      throw takeFromExternrefTable0$1(ret[1]);
    }
    return Span.__wrap(ret[0]);
  }
  /**
   * @returns {boolean}
   */
  is_empty() {
    const ret = wasm$1.span_is_empty(this.__wbg_ptr);
    return ret !== 0;
  }
  /**
   * @returns {number}
   */
  len() {
    const ret = wasm$1.span_len(this.__wbg_ptr);
    return ret >>> 0;
  }
  /**
   * @param {number} start
   * @param {number} end
   * @returns {Span}
   */
  static new(start, end) {
    const ret = wasm$1.span_new(start, end);
    return Span.__wrap(ret);
  }
  /**
   * @returns {string}
   */
  to_json() {
    let deferred1_0;
    let deferred1_1;
    try {
      const ret = wasm$1.span_to_json(this.__wbg_ptr);
      deferred1_0 = ret[0];
      deferred1_1 = ret[1];
      return getStringFromWasm0$1(ret[0], ret[1]);
    } finally {
      wasm$1.__wbindgen_free(deferred1_0, deferred1_1, 1);
    }
  }
};
if (Symbol.dispose) Span$1.prototype[Symbol.dispose] = Span$1.prototype.free;
var Suggestion$1 = class Suggestion {
  static __wrap(ptr) {
    const obj = Object.create(Suggestion.prototype);
    obj.__wbg_ptr = ptr;
    SuggestionFinalization$1.register(obj, obj.__wbg_ptr, obj);
    return obj;
  }
  __destroy_into_raw() {
    const ptr = this.__wbg_ptr;
    this.__wbg_ptr = 0;
    SuggestionFinalization$1.unregister(this);
    return ptr;
  }
  free() {
    const ptr = this.__destroy_into_raw();
    wasm$1.__wbg_suggestion_free(ptr, 0);
  }
  /**
   * @param {string} json
   * @returns {Suggestion}
   */
  static from_json(json) {
    const ptr0 = passStringToWasm0$1(json, wasm$1.__wbindgen_malloc, wasm$1.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN$1;
    const ret = wasm$1.suggestion_from_json(ptr0, len0);
    if (ret[2]) {
      throw takeFromExternrefTable0$1(ret[1]);
    }
    return Suggestion.__wrap(ret[0]);
  }
  /**
   * Get the text that is going to replace the problematic section.
   * If [`Self::kind`] is `SuggestionKind::Remove`, this will return an empty
   * string.
   * @returns {string}
   */
  get_replacement_text() {
    let deferred1_0;
    let deferred1_1;
    try {
      const ret = wasm$1.suggestion_get_replacement_text(this.__wbg_ptr);
      deferred1_0 = ret[0];
      deferred1_1 = ret[1];
      return getStringFromWasm0$1(ret[0], ret[1]);
    } finally {
      wasm$1.__wbindgen_free(deferred1_0, deferred1_1, 1);
    }
  }
  /**
   * @returns {SuggestionKind}
   */
  kind() {
    const ret = wasm$1.suggestion_kind(this.__wbg_ptr);
    return ret;
  }
  /**
   * @returns {string}
   */
  to_json() {
    let deferred1_0;
    let deferred1_1;
    try {
      const ret = wasm$1.suggestion_to_json(this.__wbg_ptr);
      deferred1_0 = ret[0];
      deferred1_1 = ret[1];
      return getStringFromWasm0$1(ret[0], ret[1]);
    } finally {
      wasm$1.__wbindgen_free(deferred1_0, deferred1_1, 1);
    }
  }
};
if (Symbol.dispose) Suggestion$1.prototype[Symbol.dispose] = Suggestion$1.prototype.free;
var SuggestionKind$1 = Object.freeze({
  /**
   * Replace the problematic text.
   */
  Replace: 0,
  "0": "Replace",
  /**
   * Remove the problematic text.
   */
  Remove: 1,
  "1": "Remove",
  /**
   * Insert additional text after the error.
   */
  InsertAfter: 2,
  "2": "InsertAfter"
});
function get_default_lint_config$1() {
  const ret = wasm$1.get_default_lint_config();
  return ret;
}
function get_default_lint_config_as_json$1() {
  let deferred1_0;
  let deferred1_1;
  try {
    const ret = wasm$1.get_default_lint_config_as_json();
    deferred1_0 = ret[0];
    deferred1_1 = ret[1];
    return getStringFromWasm0$1(ret[0], ret[1]);
  } finally {
    wasm$1.__wbindgen_free(deferred1_0, deferred1_1, 1);
  }
}
function setup$1() {
  wasm$1.setup();
}
function to_title_case$1(text) {
  let deferred2_0;
  let deferred2_1;
  try {
    const ptr0 = passStringToWasm0$1(text, wasm$1.__wbindgen_malloc, wasm$1.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN$1;
    const ret = wasm$1.to_title_case(ptr0, len0);
    deferred2_0 = ret[0];
    deferred2_1 = ret[1];
    return getStringFromWasm0$1(ret[0], ret[1]);
  } finally {
    wasm$1.__wbindgen_free(deferred2_0, deferred2_1, 1);
  }
}
function __wbg_get_imports$1() {
  const import0 = {
    __proto__: null,
    __wbg_Error_30c8987f7c2ed4e2: function(arg0, arg1) {
      const ret = Error(getStringFromWasm0$1(arg0, arg1));
      return ret;
    },
    __wbg_String_8564e559799eccda: function(arg0, arg1) {
      const ret = String(arg1);
      const ptr1 = passStringToWasm0$1(ret, wasm$1.__wbindgen_malloc, wasm$1.__wbindgen_realloc);
      const len1 = WASM_VECTOR_LEN$1;
      getDataViewMemory0$1().setInt32(arg0 + 4 * 1, len1, true);
      getDataViewMemory0$1().setInt32(arg0 + 4 * 0, ptr1, true);
    },
    __wbg___wbindgen_boolean_get_5b446f51afd21013: function(arg0) {
      const v = arg0;
      const ret = typeof v === "boolean" ? v : void 0;
      return isLikeNone$1(ret) ? 16777215 : ret ? 1 : 0;
    },
    __wbg___wbindgen_debug_string_4687d8d8c2017d52: function(arg0, arg1) {
      const ret = debugString$1(arg1);
      const ptr1 = passStringToWasm0$1(ret, wasm$1.__wbindgen_malloc, wasm$1.__wbindgen_realloc);
      const len1 = WASM_VECTOR_LEN$1;
      getDataViewMemory0$1().setInt32(arg0 + 4 * 1, len1, true);
      getDataViewMemory0$1().setInt32(arg0 + 4 * 0, ptr1, true);
    },
    __wbg___wbindgen_is_function_1f9d30630b8b1d3d: function(arg0) {
      const ret = typeof arg0 === "function";
      return ret;
    },
    __wbg___wbindgen_is_object_3c45d4f2dde4e749: function(arg0) {
      const val = arg0;
      const ret = typeof val === "object" && val !== null;
      return ret;
    },
    __wbg___wbindgen_is_string_90b56bc79aad6f6c: function(arg0) {
      const ret = typeof arg0 === "string";
      return ret;
    },
    __wbg___wbindgen_jsval_loose_eq_677f21e468d6b461: function(arg0, arg1) {
      const ret = arg0 == arg1;
      return ret;
    },
    __wbg___wbindgen_number_get_2e0e7dee9f701a71: function(arg0, arg1) {
      const obj = arg1;
      const ret = typeof obj === "number" ? obj : void 0;
      getDataViewMemory0$1().setFloat64(arg0 + 8 * 1, isLikeNone$1(ret) ? 0 : ret, true);
      getDataViewMemory0$1().setInt32(arg0 + 4 * 0, !isLikeNone$1(ret), true);
    },
    __wbg___wbindgen_string_get_0380ccaa2f57f0d9: function(arg0, arg1) {
      const obj = arg1;
      const ret = typeof obj === "string" ? obj : void 0;
      var ptr1 = isLikeNone$1(ret) ? 0 : passStringToWasm0$1(ret, wasm$1.__wbindgen_malloc, wasm$1.__wbindgen_realloc);
      var len1 = WASM_VECTOR_LEN$1;
      getDataViewMemory0$1().setInt32(arg0 + 4 * 1, len1, true);
      getDataViewMemory0$1().setInt32(arg0 + 4 * 0, ptr1, true);
    },
    __wbg___wbindgen_throw_41e9ee4f547fc59a: function(arg0, arg1) {
      throw new Error(getStringFromWasm0$1(arg0, arg1));
    },
    __wbg_call_6137034ef55c9d0f: function() {
      return handleError$1(function(arg0, arg1) {
        const ret = arg0.call(arg1);
        return ret;
      }, arguments);
    },
    __wbg_done_b41a1d26cdb37fb6: function(arg0) {
      const ret = arg0.done;
      return ret;
    },
    __wbg_entries_fb6397112b1de25f: function(arg0) {
      const ret = Object.entries(arg0);
      return ret;
    },
    __wbg_error_757e9472f8410341: function(arg0, arg1) {
      let deferred0_0;
      let deferred0_1;
      try {
        deferred0_0 = arg0;
        deferred0_1 = arg1;
        console.error(getStringFromWasm0$1(arg0, arg1));
      } finally {
        wasm$1.__wbindgen_free(deferred0_0, deferred0_1, 1);
      }
    },
    __wbg_getRandomValues_973dabfb0ad1769f: function() {
      return handleError$1(function(arg0, arg1) {
        globalThis.crypto.getRandomValues(getArrayU8FromWasm0$1(arg0, arg1));
      }, arguments);
    },
    __wbg_getRandomValues_a608c4436c19407a: function() {
      return handleError$1(function(arg0, arg1) {
        globalThis.crypto.getRandomValues(getArrayU8FromWasm0$1(arg0, arg1));
      }, arguments);
    },
    __wbg_getTime_f5a55efff2585d5d: function(arg0) {
      const ret = arg0.getTime();
      return ret;
    },
    __wbg_get_658f6698067d9515: function() {
      return handleError$1(function(arg0, arg1) {
        const ret = Reflect.get(arg0, arg1);
        return ret;
      }, arguments);
    },
    __wbg_get_6c896e0571ddae51: function(arg0, arg1) {
      const ret = arg0[arg1 >>> 0];
      return ret;
    },
    __wbg_get_unchecked_288889d017702237: function(arg0, arg1) {
      const ret = arg0[arg1 >>> 0];
      return ret;
    },
    __wbg_instanceof_ArrayBuffer_a99f175873e5d9b8: function(arg0) {
      let result;
      try {
        result = arg0 instanceof ArrayBuffer;
      } catch (_) {
        result = false;
      }
      const ret = result;
      return ret;
    },
    __wbg_instanceof_Uint8Array_828cef2aaacafc31: function(arg0) {
      let result;
      try {
        result = arg0 instanceof Uint8Array;
      } catch (_) {
        result = false;
      }
      const ret = result;
      return ret;
    },
    __wbg_iterator_e3c31c892080e444: function() {
      const ret = Symbol.iterator;
      return ret;
    },
    __wbg_length_7f3c00c40364105e: function(arg0) {
      const ret = arg0.length;
      return ret;
    },
    __wbg_length_d4bdea10311bd9cf: function(arg0) {
      const ret = arg0.length;
      return ret;
    },
    __wbg_lint_new: function(arg0) {
      const ret = Lint$1.__wrap(arg0);
      return ret;
    },
    __wbg_lint_unwrap: function(arg0) {
      const ret = Lint$1.__unwrap(arg0);
      return ret;
    },
    __wbg_log_1f8cbb01c83d06c2: function(arg0, arg1, arg2, arg3, arg4, arg5, arg6, arg7) {
      let deferred0_0;
      let deferred0_1;
      try {
        deferred0_0 = arg0;
        deferred0_1 = arg1;
        console.log(getStringFromWasm0$1(arg0, arg1), getStringFromWasm0$1(arg2, arg3), getStringFromWasm0$1(arg4, arg5), getStringFromWasm0$1(arg6, arg7));
      } finally {
        wasm$1.__wbindgen_free(deferred0_0, deferred0_1, 1);
      }
    },
    __wbg_log_a54ca6b45e09078a: function(arg0, arg1) {
      let deferred0_0;
      let deferred0_1;
      try {
        deferred0_0 = arg0;
        deferred0_1 = arg1;
        console.log(getStringFromWasm0$1(arg0, arg1));
      } finally {
        wasm$1.__wbindgen_free(deferred0_0, deferred0_1, 1);
      }
    },
    __wbg_mark_6b7f03786f5e4d61: function(arg0, arg1) {
      performance.mark(getStringFromWasm0$1(arg0, arg1));
    },
    __wbg_measure_0e21b33a1c6e3a29: function() {
      return handleError$1(function(arg0, arg1, arg2, arg3) {
        let deferred0_0;
        let deferred0_1;
        let deferred1_0;
        let deferred1_1;
        try {
          deferred0_0 = arg0;
          deferred0_1 = arg1;
          deferred1_0 = arg2;
          deferred1_1 = arg3;
          performance.measure(getStringFromWasm0$1(arg0, arg1), getStringFromWasm0$1(arg2, arg3));
        } finally {
          wasm$1.__wbindgen_free(deferred0_0, deferred0_1, 1);
          wasm$1.__wbindgen_free(deferred1_0, deferred1_1, 1);
        }
      }, arguments);
    },
    __wbg_new_0_72d020f0c63443d4: function() {
      const ret = /* @__PURE__ */ new Date();
      return ret;
    },
    __wbg_new_1dbf7428bba60a42: function(arg0) {
      const ret = new Uint8Array(arg0);
      return ret;
    },
    __wbg_new_227d7c05414eb861: function() {
      const ret = new Error();
      return ret;
    },
    __wbg_new_28744009d011f847: function() {
      const ret = /* @__PURE__ */ new Map();
      return ret;
    },
    __wbg_new_617a8cdb8bb1130e: function() {
      const ret = new Object();
      return ret;
    },
    __wbg_new_ee2291f50781bf1d: function() {
      const ret = new Array();
      return ret;
    },
    __wbg_next_33784799010f1bbe: function(arg0) {
      const ret = arg0.next;
      return ret;
    },
    __wbg_next_f4aac29c42af995c: function() {
      return handleError$1(function(arg0) {
        const ret = arg0.next();
        return ret;
      }, arguments);
    },
    __wbg_organizedgroup_new: function(arg0) {
      const ret = OrganizedGroup$1.__wrap(arg0);
      return ret;
    },
    __wbg_prototypesetcall_bc27214492979395: function(arg0, arg1, arg2) {
      Uint8Array.prototype.set.call(getArrayU8FromWasm0$1(arg0, arg1), arg2);
    },
    __wbg_set_6ae97e73113c4f0b: function(arg0, arg1, arg2) {
      const ret = arg0.set(arg1, arg2);
      return ret;
    },
    __wbg_set_6be42768c690e380: function(arg0, arg1, arg2) {
      arg0[arg1] = arg2;
    },
    __wbg_set_bea140a88be9b277: function(arg0, arg1, arg2) {
      arg0[arg1 >>> 0] = arg2;
    },
    __wbg_stack_3b0d974bbf31e44f: function(arg0, arg1) {
      const ret = arg1.stack;
      const ptr1 = passStringToWasm0$1(ret, wasm$1.__wbindgen_malloc, wasm$1.__wbindgen_realloc);
      const len1 = WASM_VECTOR_LEN$1;
      getDataViewMemory0$1().setInt32(arg0 + 4 * 1, len1, true);
      getDataViewMemory0$1().setInt32(arg0 + 4 * 0, ptr1, true);
    },
    __wbg_suggestion_new: function(arg0) {
      const ret = Suggestion$1.__wrap(arg0);
      return ret;
    },
    __wbg_value_f3c585ee8f5ba40c: function(arg0) {
      const ret = arg0.value;
      return ret;
    },
    __wbindgen_generic_0000000000000001: function(arg0) {
      const ret = arg0;
      return ret;
    },
    __wbindgen_generic_0000000000000002: function(arg0, arg1) {
      const ret = getStringFromWasm0$1(arg0, arg1);
      return ret;
    },
    __wbindgen_init_externref_table: function() {
      const table = wasm$1.__wbindgen_externrefs;
      const offset = table.grow(4);
      table.set(0, void 0);
      table.set(offset + 0, void 0);
      table.set(offset + 1, null);
      table.set(offset + 2, true);
      table.set(offset + 3, false);
    }
  };
  return {
    __proto__: null,
    "./harper_wasm_slim_bg.js": import0
  };
}
var LintFinalization$1 = typeof FinalizationRegistry === "undefined" ? { register: () => {
}, unregister: () => {
} } : new FinalizationRegistry((ptr) => wasm$1.__wbg_lint_free(ptr, 1));
var LinterFinalization$1 = typeof FinalizationRegistry === "undefined" ? { register: () => {
}, unregister: () => {
} } : new FinalizationRegistry((ptr) => wasm$1.__wbg_linter_free(ptr, 1));
var OrganizedGroupFinalization$1 = typeof FinalizationRegistry === "undefined" ? { register: () => {
}, unregister: () => {
} } : new FinalizationRegistry((ptr) => wasm$1.__wbg_organizedgroup_free(ptr, 1));
var SpanFinalization$1 = typeof FinalizationRegistry === "undefined" ? { register: () => {
}, unregister: () => {
} } : new FinalizationRegistry((ptr) => wasm$1.__wbg_span_free(ptr, 1));
var SuggestionFinalization$1 = typeof FinalizationRegistry === "undefined" ? { register: () => {
}, unregister: () => {
} } : new FinalizationRegistry((ptr) => wasm$1.__wbg_suggestion_free(ptr, 1));
function addToExternrefTable0$1(obj) {
  const idx = wasm$1.__externref_table_alloc();
  wasm$1.__wbindgen_externrefs.set(idx, obj);
  return idx;
}
function _assertClass$1(instance, klass) {
  if (!(instance instanceof klass)) {
    throw new Error(`expected instance of ${klass.name}`);
  }
}
function debugString$1(val) {
  const type = typeof val;
  if (type == "number" || type == "boolean" || val == null) {
    return `${val}`;
  }
  if (type == "string") {
    return `"${val}"`;
  }
  if (type == "symbol") {
    const description = val.description;
    if (description == null) {
      return "Symbol";
    } else {
      return `Symbol(${description})`;
    }
  }
  if (type == "function") {
    const name = val.name;
    if (typeof name == "string" && name.length > 0) {
      return `Function(${name})`;
    } else {
      return "Function";
    }
  }
  if (Array.isArray(val)) {
    const length = val.length;
    let debug = "[";
    if (length > 0) {
      debug += debugString$1(val[0]);
    }
    for (let i2 = 1; i2 < length; i2++) {
      debug += ", " + debugString$1(val[i2]);
    }
    debug += "]";
    return debug;
  }
  const builtInMatches = /\[object ([^\]]+)\]/.exec(toString.call(val));
  let className;
  if (builtInMatches && builtInMatches.length > 1) {
    className = builtInMatches[1];
  } else {
    return toString.call(val);
  }
  if (className == "Object") {
    try {
      return "Object(" + JSON.stringify(val) + ")";
    } catch (_) {
      return "Object";
    }
  }
  if (val instanceof Error) {
    return `${val.name}: ${val.message}
${val.stack}`;
  }
  return className;
}
function getArrayJsValueFromWasm0$1(ptr, len) {
  ptr = ptr >>> 0;
  const mem = getDataViewMemory0$1();
  const result = [];
  for (let i2 = ptr; i2 < ptr + 4 * len; i2 += 4) {
    result.push(wasm$1.__wbindgen_externrefs.get(mem.getUint32(i2, true)));
  }
  wasm$1.__externref_drop_slice(ptr, len);
  return result;
}
function getArrayU8FromWasm0$1(ptr, len) {
  ptr = ptr >>> 0;
  return getUint8ArrayMemory0$1().subarray(ptr / 1, ptr / 1 + len);
}
var cachedBigUint64ArrayMemory0$1 = null;
function getBigUint64ArrayMemory0$1() {
  if (cachedBigUint64ArrayMemory0$1 === null || cachedBigUint64ArrayMemory0$1.byteLength === 0) {
    cachedBigUint64ArrayMemory0$1 = new BigUint64Array(wasm$1.memory.buffer);
  }
  return cachedBigUint64ArrayMemory0$1;
}
var cachedDataViewMemory0$1 = null;
function getDataViewMemory0$1() {
  if (cachedDataViewMemory0$1 === null || cachedDataViewMemory0$1.buffer.detached === true || cachedDataViewMemory0$1.buffer.detached === void 0 && cachedDataViewMemory0$1.buffer !== wasm$1.memory.buffer) {
    cachedDataViewMemory0$1 = new DataView(wasm$1.memory.buffer);
  }
  return cachedDataViewMemory0$1;
}
function getStringFromWasm0$1(ptr, len) {
  return decodeText$1(ptr >>> 0, len);
}
var cachedUint8ArrayMemory0$1 = null;
function getUint8ArrayMemory0$1() {
  if (cachedUint8ArrayMemory0$1 === null || cachedUint8ArrayMemory0$1.byteLength === 0) {
    cachedUint8ArrayMemory0$1 = new Uint8Array(wasm$1.memory.buffer);
  }
  return cachedUint8ArrayMemory0$1;
}
function handleError$1(f, args) {
  try {
    return f.apply(this, args);
  } catch (e) {
    const idx = addToExternrefTable0$1(e);
    wasm$1.__wbindgen_exn_store(idx);
  }
}
function isLikeNone$1(x2) {
  return x2 === void 0 || x2 === null;
}
function passArray64ToWasm0$1(arg, malloc) {
  const ptr = malloc(arg.length * 8, 8) >>> 0;
  getBigUint64ArrayMemory0$1().set(arg, ptr / 8);
  WASM_VECTOR_LEN$1 = arg.length;
  return ptr;
}
function passArray8ToWasm0$1(arg, malloc) {
  const ptr = malloc(arg.length * 1, 1) >>> 0;
  getUint8ArrayMemory0$1().set(arg, ptr / 1);
  WASM_VECTOR_LEN$1 = arg.length;
  return ptr;
}
function passArrayJsValueToWasm0$1(array, malloc) {
  const ptr = malloc(array.length * 4, 4) >>> 0;
  for (let i2 = 0; i2 < array.length; i2++) {
    const add = addToExternrefTable0$1(array[i2]);
    getDataViewMemory0$1().setUint32(ptr + 4 * i2, add, true);
  }
  WASM_VECTOR_LEN$1 = array.length;
  return ptr;
}
function passStringToWasm0$1(arg, malloc, realloc) {
  if (realloc === void 0) {
    const buf = cachedTextEncoder$1.encode(arg);
    const ptr2 = malloc(buf.length, 1) >>> 0;
    getUint8ArrayMemory0$1().subarray(ptr2, ptr2 + buf.length).set(buf);
    WASM_VECTOR_LEN$1 = buf.length;
    return ptr2;
  }
  let len = arg.length;
  let ptr = malloc(len, 1) >>> 0;
  const mem = getUint8ArrayMemory0$1();
  let offset = 0;
  for (; offset < len; offset++) {
    const code = arg.charCodeAt(offset);
    if (code > 127) break;
    mem[ptr + offset] = code;
  }
  if (offset !== len) {
    if (offset !== 0) {
      arg = arg.slice(offset);
    }
    ptr = realloc(ptr, len, len = offset + arg.length * 3, 1) >>> 0;
    const view = getUint8ArrayMemory0$1().subarray(ptr + offset, ptr + len);
    const ret = cachedTextEncoder$1.encodeInto(arg, view);
    offset += ret.written;
    ptr = realloc(ptr, len, offset, 1) >>> 0;
  }
  WASM_VECTOR_LEN$1 = offset;
  return ptr;
}
function takeFromExternrefTable0$1(idx) {
  const value = wasm$1.__wbindgen_externrefs.get(idx);
  wasm$1.__externref_table_dealloc(idx);
  return value;
}
var cachedTextDecoder$1 = new TextDecoder("utf-8", { ignoreBOM: true, fatal: true });
cachedTextDecoder$1.decode();
var MAX_SAFARI_DECODE_BYTES$1 = 2146435072;
var numBytesDecoded$1 = 0;
function decodeText$1(ptr, len) {
  numBytesDecoded$1 += len;
  if (numBytesDecoded$1 >= MAX_SAFARI_DECODE_BYTES$1) {
    cachedTextDecoder$1 = new TextDecoder("utf-8", { ignoreBOM: true, fatal: true });
    cachedTextDecoder$1.decode();
    numBytesDecoded$1 = len;
  }
  return cachedTextDecoder$1.decode(getUint8ArrayMemory0$1().subarray(ptr, ptr + len));
}
var cachedTextEncoder$1 = new TextEncoder();
if (!("encodeInto" in cachedTextEncoder$1)) {
  cachedTextEncoder$1.encodeInto = function(arg, view) {
    const buf = cachedTextEncoder$1.encode(arg);
    view.set(buf);
    return {
      read: arg.length,
      written: buf.length
    };
  };
}
var WASM_VECTOR_LEN$1 = 0;
var wasm$1;
function __wbg_finalize_init$1(instance, module2) {
  wasm$1 = instance.exports;
  cachedBigUint64ArrayMemory0$1 = null;
  cachedDataViewMemory0$1 = null;
  cachedUint8ArrayMemory0$1 = null;
  wasm$1.__wbindgen_start();
  return wasm$1;
}
async function __wbg_load$1(module2, imports) {
  if (typeof Response === "function" && module2 instanceof Response) {
    if (!module2.ok) {
      throw new Error(`failed to fetch Wasm: ${module2.status} ${module2.statusText} fetching '${module2.url}'`);
    }
    if (typeof WebAssembly.instantiateStreaming === "function") {
      try {
        return await WebAssembly.instantiateStreaming(module2, imports);
      } catch (e) {
        const validResponse = expectedResponseType(module2.type);
        if (validResponse && module2.headers.get("Content-Type") !== "application/wasm") {
          console.warn("`WebAssembly.instantiateStreaming` failed because your server does not serve Wasm with `application/wasm` MIME type. Falling back to `WebAssembly.instantiate` which is slower. Original error:\n", e);
        } else {
          throw e;
        }
      }
    }
    const bytes = await module2.arrayBuffer();
    return await WebAssembly.instantiate(bytes, imports);
  } else {
    const instance = await WebAssembly.instantiate(module2, imports);
    if (instance instanceof WebAssembly.Instance) {
      return { instance, module: module2 };
    } else {
      return instance;
    }
  }
  function expectedResponseType(type) {
    switch (type) {
      case "basic":
      case "cors":
      case "default":
        return true;
    }
    return false;
  }
}
function initSync$1(module2) {
  if (wasm$1 !== void 0) return wasm$1;
  if (module2 !== void 0) {
    if (Object.getPrototypeOf(module2) === Object.prototype) {
      ({ module: module2 } = module2);
    } else {
      console.warn("using deprecated parameters for `initSync()`; pass a single object instead");
    }
  }
  const imports = __wbg_get_imports$1();
  if (!(module2 instanceof WebAssembly.Module)) {
    module2 = new WebAssembly.Module(module2);
  }
  const instance = new WebAssembly.Instance(module2, imports);
  return __wbg_finalize_init$1(instance);
}
async function __wbg_init$1(module_or_path) {
  if (wasm$1 !== void 0) return wasm$1;
  if (module_or_path !== void 0) {
    if (Object.getPrototypeOf(module_or_path) === Object.prototype) {
      ({ module_or_path } = module_or_path);
    } else {
      console.warn("using deprecated parameters for the initialization function; pass a single object instead");
    }
  }
  if (module_or_path === void 0) {
    module_or_path = new URL();
  }
  const imports = __wbg_get_imports$1();
  if (typeof module_or_path === "string" || typeof Request === "function" && module_or_path instanceof Request || typeof URL === "function" && module_or_path instanceof URL) {
    module_or_path = fetch(module_or_path);
  }
  const { instance } = await __wbg_load$1(await module_or_path, imports);
  return __wbg_finalize_init$1(instance);
}
var defaultGlue = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  Dialect: Dialect$1,
  Language: Language$1,
  Lint: Lint$1,
  Linter: Linter$1,
  OrganizedGroup: OrganizedGroup$1,
  Span: Span$1,
  Suggestion: Suggestion$1,
  SuggestionKind: SuggestionKind$1,
  default: __wbg_init$1,
  get_default_lint_config: get_default_lint_config$1,
  get_default_lint_config_as_json: get_default_lint_config_as_json$1,
  initSync: initSync$1,
  setup: setup$1,
  to_title_case: to_title_case$1
}, Symbol.toStringTag, { value: "Module" }));
var Dialect = Object.freeze({
  American: 0,
  "0": "American",
  British: 1,
  "1": "British",
  Australian: 2,
  "2": "Australian",
  Canadian: 3,
  "3": "Canadian",
  Indian: 4,
  "4": "Indian"
});
var Language = Object.freeze({
  Plain: 0,
  "0": "Plain",
  Markdown: 1,
  "1": "Markdown",
  Typst: 2,
  "2": "Typst"
});
var Lint2 = class _Lint2 {
  static __wrap(ptr) {
    const obj = Object.create(_Lint2.prototype);
    obj.__wbg_ptr = ptr;
    LintFinalization.register(obj, obj.__wbg_ptr, obj);
    return obj;
  }
  static __unwrap(jsValue) {
    if (!(jsValue instanceof _Lint2)) {
      return 0;
    }
    return jsValue.__destroy_into_raw();
  }
  __destroy_into_raw() {
    const ptr = this.__wbg_ptr;
    this.__wbg_ptr = 0;
    LintFinalization.unregister(this);
    return ptr;
  }
  free() {
    const ptr = this.__destroy_into_raw();
    wasm.__wbg_lint_free(ptr, 0);
  }
  /**
   * @param {string} json
   * @returns {Lint}
   */
  static from_json(json) {
    const ptr0 = passStringToWasm0(json, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.lint_from_json(ptr0, len0);
    if (ret[2]) {
      throw takeFromExternrefTable0(ret[1]);
    }
    return _Lint2.__wrap(ret[0]);
  }
  /**
   * Get the content of the source material pointed to by [`Self::span`]
   * @returns {string}
   */
  get_problem_text() {
    let deferred1_0;
    let deferred1_1;
    try {
      const ret = wasm.lint_get_problem_text(this.__wbg_ptr);
      deferred1_0 = ret[0];
      deferred1_1 = ret[1];
      return getStringFromWasm0(ret[0], ret[1]);
    } finally {
      wasm.__wbindgen_free(deferred1_0, deferred1_1, 1);
    }
  }
  /**
   * Get a string representing the general category of the lint.
   * @returns {string}
   */
  lint_kind() {
    let deferred1_0;
    let deferred1_1;
    try {
      const ret = wasm.lint_lint_kind(this.__wbg_ptr);
      deferred1_0 = ret[0];
      deferred1_1 = ret[1];
      return getStringFromWasm0(ret[0], ret[1]);
    } finally {
      wasm.__wbindgen_free(deferred1_0, deferred1_1, 1);
    }
  }
  /**
   * Get a string representing the general category of the lint.
   * @returns {string}
   */
  lint_kind_pretty() {
    let deferred1_0;
    let deferred1_1;
    try {
      const ret = wasm.lint_lint_kind_pretty(this.__wbg_ptr);
      deferred1_0 = ret[0];
      deferred1_1 = ret[1];
      return getStringFromWasm0(ret[0], ret[1]);
    } finally {
      wasm.__wbindgen_free(deferred1_0, deferred1_1, 1);
    }
  }
  /**
   * Get a description of the error.
   * @returns {string}
   */
  message() {
    let deferred1_0;
    let deferred1_1;
    try {
      const ret = wasm.lint_message(this.__wbg_ptr);
      deferred1_0 = ret[0];
      deferred1_1 = ret[1];
      return getStringFromWasm0(ret[0], ret[1]);
    } finally {
      wasm.__wbindgen_free(deferred1_0, deferred1_1, 1);
    }
  }
  /**
   * Get a description of the error as HTML.
   * @returns {string}
   */
  message_html() {
    let deferred1_0;
    let deferred1_1;
    try {
      const ret = wasm.lint_message_html(this.__wbg_ptr);
      deferred1_0 = ret[0];
      deferred1_1 = ret[1];
      return getStringFromWasm0(ret[0], ret[1]);
    } finally {
      wasm.__wbindgen_free(deferred1_0, deferred1_1, 1);
    }
  }
  /**
   * Get the location of the problematic text.
   * @returns {Span}
   */
  span() {
    const ret = wasm.lint_span(this.__wbg_ptr);
    return Span2.__wrap(ret);
  }
  /**
   * Equivalent to calling `.length` on the result of `suggestions()`.
   * @returns {number}
   */
  suggestion_count() {
    const ret = wasm.lint_suggestion_count(this.__wbg_ptr);
    return ret >>> 0;
  }
  /**
   * Get an array of any suggestions that may resolve the issue.
   * @returns {Suggestion[]}
   */
  suggestions() {
    const ret = wasm.lint_suggestions(this.__wbg_ptr);
    var v1 = getArrayJsValueFromWasm0(ret[0], ret[1]);
    wasm.__wbindgen_free(ret[0], ret[1] * 4, 4);
    return v1;
  }
  /**
   * @returns {string}
   */
  to_json() {
    let deferred1_0;
    let deferred1_1;
    try {
      const ret = wasm.lint_to_json(this.__wbg_ptr);
      deferred1_0 = ret[0];
      deferred1_1 = ret[1];
      return getStringFromWasm0(ret[0], ret[1]);
    } finally {
      wasm.__wbindgen_free(deferred1_0, deferred1_1, 1);
    }
  }
};
if (Symbol.dispose) Lint2.prototype[Symbol.dispose] = Lint2.prototype.free;
var Linter2 = class _Linter2 {
  static __wrap(ptr) {
    const obj = Object.create(_Linter2.prototype);
    obj.__wbg_ptr = ptr;
    LinterFinalization.register(obj, obj.__wbg_ptr, obj);
    return obj;
  }
  __destroy_into_raw() {
    const ptr = this.__wbg_ptr;
    this.__wbg_ptr = 0;
    LinterFinalization.unregister(this);
    return ptr;
  }
  free() {
    const ptr = this.__destroy_into_raw();
    wasm.__wbg_linter_free(ptr, 0);
  }
  /**
   * Apply a suggestion from a given lint.
   * This action will be logged to the Linter's statistics.
   * @param {string} source_text
   * @param {Lint} lint
   * @param {Suggestion} suggestion
   * @returns {string}
   */
  apply_suggestion(source_text, lint, suggestion) {
    let deferred3_0;
    let deferred3_1;
    try {
      const ptr0 = passStringToWasm0(source_text, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
      const len0 = WASM_VECTOR_LEN;
      _assertClass(lint, Lint2);
      _assertClass(suggestion, Suggestion2);
      const ret = wasm.linter_apply_suggestion(this.__wbg_ptr, ptr0, len0, lint.__wbg_ptr, suggestion.__wbg_ptr);
      var ptr2 = ret[0];
      var len2 = ret[1];
      if (ret[3]) {
        ptr2 = 0;
        len2 = 0;
        throw takeFromExternrefTable0(ret[2]);
      }
      deferred3_0 = ptr2;
      deferred3_1 = len2;
      return getStringFromWasm0(ptr2, len2);
    } finally {
      wasm.__wbindgen_free(deferred3_0, deferred3_1, 1);
    }
  }
  clear_ignored_lints() {
    wasm.linter_clear_ignored_lints(this.__wbg_ptr);
  }
  /**
   * Clear the user dictionary.
   */
  clear_words() {
    wasm.linter_clear_words(this.__wbg_ptr);
  }
  /**
   * Compute the context hash of a given lint.
   * @param {string} source_text
   * @param {Lint} lint
   * @returns {bigint}
   */
  context_hash(source_text, lint) {
    const ptr0 = passStringToWasm0(source_text, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    _assertClass(lint, Lint2);
    const ret = wasm.linter_context_hash(this.__wbg_ptr, ptr0, len0, lint.__wbg_ptr);
    return BigInt.asUintN(64, ret);
  }
  /**
   * Export the linter's ignored lints as a privacy-respecting JSON list of hashes.
   * @returns {string}
   */
  export_ignored_lints() {
    let deferred1_0;
    let deferred1_1;
    try {
      const ret = wasm.linter_export_ignored_lints(this.__wbg_ptr);
      deferred1_0 = ret[0];
      deferred1_1 = ret[1];
      return getStringFromWasm0(ret[0], ret[1]);
    } finally {
      wasm.__wbindgen_free(deferred1_0, deferred1_1, 1);
    }
  }
  /**
   * Export words from the dictionary.
   * Note: this will only return words previously added by [`Self::import_words`].
   * @returns {string[]}
   */
  export_words() {
    const ret = wasm.linter_export_words(this.__wbg_ptr);
    var v1 = getArrayJsValueFromWasm0(ret[0], ret[1]);
    wasm.__wbindgen_free(ret[0], ret[1] * 4, 4);
    return v1;
  }
  /**
   * @returns {string}
   */
  generate_stats_file() {
    let deferred1_0;
    let deferred1_1;
    try {
      const ret = wasm.linter_generate_stats_file(this.__wbg_ptr);
      deferred1_0 = ret[0];
      deferred1_1 = ret[1];
      return getStringFromWasm0(ret[0], ret[1]);
    } finally {
      wasm.__wbindgen_free(deferred1_0, deferred1_1, 1);
    }
  }
  /**
   * Get the dialect this struct was constructed for.
   * @returns {Dialect}
   */
  get_dialect() {
    const ret = wasm.linter_get_dialect(this.__wbg_ptr);
    return ret;
  }
  /**
   * @returns {string}
   */
  get_lint_config_as_json() {
    let deferred1_0;
    let deferred1_1;
    try {
      const ret = wasm.linter_get_lint_config_as_json(this.__wbg_ptr);
      deferred1_0 = ret[0];
      deferred1_1 = ret[1];
      return getStringFromWasm0(ret[0], ret[1]);
    } finally {
      wasm.__wbindgen_free(deferred1_0, deferred1_1, 1);
    }
  }
  /**
   * @returns {any}
   */
  get_lint_config_as_object() {
    const ret = wasm.linter_get_lint_config_as_object(this.__wbg_ptr);
    return ret;
  }
  /**
   * Get a JSON map containing the descriptions of all the linting rules, formatted as Markdown.
   * @returns {string}
   */
  get_lint_descriptions_as_json() {
    let deferred1_0;
    let deferred1_1;
    try {
      const ret = wasm.linter_get_lint_descriptions_as_json(this.__wbg_ptr);
      deferred1_0 = ret[0];
      deferred1_1 = ret[1];
      return getStringFromWasm0(ret[0], ret[1]);
    } finally {
      wasm.__wbindgen_free(deferred1_0, deferred1_1, 1);
    }
  }
  /**
   * Get a Record containing the descriptions of all the linting rules, formatted as Markdown.
   * @returns {any}
   */
  get_lint_descriptions_as_object() {
    const ret = wasm.linter_get_lint_descriptions_as_object(this.__wbg_ptr);
    return ret;
  }
  /**
   * Get a JSON map containing the descriptions of all the linting rules, formatted as HTML.
   * @returns {string}
   */
  get_lint_descriptions_html_as_json() {
    let deferred1_0;
    let deferred1_1;
    try {
      const ret = wasm.linter_get_lint_descriptions_html_as_json(this.__wbg_ptr);
      deferred1_0 = ret[0];
      deferred1_1 = ret[1];
      return getStringFromWasm0(ret[0], ret[1]);
    } finally {
      wasm.__wbindgen_free(deferred1_0, deferred1_1, 1);
    }
  }
  /**
   * Get a Record containing the descriptions of all the linting rules, formatted as HTML.
   * @returns {any}
   */
  get_lint_descriptions_html_as_object() {
    const ret = wasm.linter_get_lint_descriptions_html_as_object(this.__wbg_ptr);
    return ret;
  }
  /**
   * @returns {string}
   */
  get_structured_lint_config_as_json() {
    let deferred1_0;
    let deferred1_1;
    try {
      const ret = wasm.linter_get_structured_lint_config_as_json(this.__wbg_ptr);
      deferred1_0 = ret[0];
      deferred1_1 = ret[1];
      return getStringFromWasm0(ret[0], ret[1]);
    } finally {
      wasm.__wbindgen_free(deferred1_0, deferred1_1, 1);
    }
  }
  /**
   * @returns {any}
   */
  get_structured_lint_config_as_object() {
    const ret = wasm.linter_get_structured_lint_config_as_object(this.__wbg_ptr);
    return ret;
  }
  /**
   * Add a specific context hash to the ignored lints list.
   * @param {BigUint64Array} hashes
   */
  ignore_hashes(hashes) {
    const ptr0 = passArray64ToWasm0(hashes, wasm.__wbindgen_malloc);
    const len0 = WASM_VECTOR_LEN;
    wasm.linter_ignore_hashes(this.__wbg_ptr, ptr0, len0);
  }
  /**
   * @param {string} source_text
   * @param {Lint[]} lints
   */
  ignore_lints(source_text, lints) {
    const ptr0 = passStringToWasm0(source_text, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ptr1 = passArrayJsValueToWasm0(lints, wasm.__wbindgen_malloc);
    const len1 = WASM_VECTOR_LEN;
    wasm.linter_ignore_lints(this.__wbg_ptr, ptr0, len0, ptr1, len1);
  }
  /**
   * Import into the linter's ignored lints from a privacy-respecting JSON list of hashes.
   * @param {string} json
   */
  import_ignored_lints(json) {
    const ptr0 = passStringToWasm0(json, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.linter_import_ignored_lints(this.__wbg_ptr, ptr0, len0);
    if (ret[1]) {
      throw takeFromExternrefTable0(ret[0]);
    }
  }
  /**
   * @param {string} file
   */
  import_stats_file(file) {
    const ptr0 = passStringToWasm0(file, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.linter_import_stats_file(this.__wbg_ptr, ptr0, len0);
    if (ret[1]) {
      throw takeFromExternrefTable0(ret[0]);
    }
  }
  /**
   * Load a Weirpack from raw bytes, merging its rules into the current linter.
   * Returns test failures if any are found, and does not import in that case.
   * @param {Uint8Array} bytes
   * @returns {any}
   */
  import_weirpack(bytes) {
    const ptr0 = passArray8ToWasm0(bytes, wasm.__wbindgen_malloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.linter_import_weirpack(this.__wbg_ptr, ptr0, len0);
    if (ret[2]) {
      throw takeFromExternrefTable0(ret[1]);
    }
    return takeFromExternrefTable0(ret[0]);
  }
  /**
   * Import words into the dictionary.
   * @param {string[]} additional_words
   */
  import_words(additional_words) {
    const ptr0 = passArrayJsValueToWasm0(additional_words, wasm.__wbindgen_malloc);
    const len0 = WASM_VECTOR_LEN;
    wasm.linter_import_words(this.__wbg_ptr, ptr0, len0);
  }
  /**
   * Helper method to quickly check if a plain string is likely intended to be English
   * @param {string} text
   * @returns {boolean}
   */
  is_likely_english(text) {
    const ptr0 = passStringToWasm0(text, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.linter_is_likely_english(this.__wbg_ptr, ptr0, len0);
    return ret !== 0;
  }
  /**
   * Helper method to remove non-English text from a plain English document.
   * @param {string} text
   * @returns {string}
   */
  isolate_english(text) {
    let deferred2_0;
    let deferred2_1;
    try {
      const ptr0 = passStringToWasm0(text, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
      const len0 = WASM_VECTOR_LEN;
      const ret = wasm.linter_isolate_english(this.__wbg_ptr, ptr0, len0);
      deferred2_0 = ret[0];
      deferred2_1 = ret[1];
      return getStringFromWasm0(ret[0], ret[1]);
    } finally {
      wasm.__wbindgen_free(deferred2_0, deferred2_1, 1);
    }
  }
  /**
   * Perform the configured linting on the provided text.
   *
   * If the provided regex mask cannot be parsed, this method will return an empty array.
   * @param {string} text
   * @param {Language} language
   * @param {boolean} all_headings
   * @param {string | null | undefined} regex_mask
   * @param {boolean} dedup
   * @param {boolean} isolate_english
   * @returns {Lint[]}
   */
  lint(text, language, all_headings, regex_mask, dedup, isolate_english) {
    const ptr0 = passStringToWasm0(text, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    var ptr1 = isLikeNone(regex_mask) ? 0 : passStringToWasm0(regex_mask, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    var len1 = WASM_VECTOR_LEN;
    const ret = wasm.linter_lint(this.__wbg_ptr, ptr0, len0, language, all_headings, ptr1, len1, dedup, isolate_english);
    var v3 = getArrayJsValueFromWasm0(ret[0], ret[1]);
    wasm.__wbindgen_free(ret[0], ret[1] * 4, 4);
    return v3;
  }
  /**
   * Construct a new `Linter`.
   * Note that this can mean constructing the curated dictionary, which is the most expensive operation
   * in Harper.
   * @param {Dialect} dialect
   * @returns {Linter}
   */
  static new(dialect) {
    const ret = wasm.linter_new(dialect);
    return _Linter2.__wrap(ret);
  }
  /**
   * @param {string} text
   * @param {Language} language
   * @param {boolean} all_headings
   * @param {string | null | undefined} regex_mask
   * @param {boolean} dedup
   * @param {boolean} isolate_english
   * @returns {OrganizedGroup[]}
   */
  organized_lints(text, language, all_headings, regex_mask, dedup, isolate_english) {
    const ptr0 = passStringToWasm0(text, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    var ptr1 = isLikeNone(regex_mask) ? 0 : passStringToWasm0(regex_mask, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    var len1 = WASM_VECTOR_LEN;
    const ret = wasm.linter_organized_lints(this.__wbg_ptr, ptr0, len0, language, all_headings, ptr1, len1, dedup, isolate_english);
    var v3 = getArrayJsValueFromWasm0(ret[0], ret[1]);
    wasm.__wbindgen_free(ret[0], ret[1] * 4, 4);
    return v3;
  }
  /**
   * @param {string} json
   */
  set_lint_config_from_json(json) {
    const ptr0 = passStringToWasm0(json, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.linter_set_lint_config_from_json(this.__wbg_ptr, ptr0, len0);
    if (ret[1]) {
      throw takeFromExternrefTable0(ret[0]);
    }
  }
  /**
   * @param {any} object
   */
  set_lint_config_from_object(object) {
    const ret = wasm.linter_set_lint_config_from_object(this.__wbg_ptr, object);
    if (ret[1]) {
      throw takeFromExternrefTable0(ret[0]);
    }
  }
  /**
   * @param {bigint | null} [start_time]
   * @param {bigint | null} [end_time]
   * @returns {any}
   */
  summarize_stats(start_time, end_time) {
    const ret = wasm.linter_summarize_stats(this.__wbg_ptr, !isLikeNone(start_time), isLikeNone(start_time) ? BigInt(0) : start_time, !isLikeNone(end_time), isLikeNone(end_time) ? BigInt(0) : end_time);
    return ret;
  }
};
if (Symbol.dispose) Linter2.prototype[Symbol.dispose] = Linter2.prototype.free;
var OrganizedGroup2 = class _OrganizedGroup2 {
  static __wrap(ptr) {
    const obj = Object.create(_OrganizedGroup2.prototype);
    obj.__wbg_ptr = ptr;
    OrganizedGroupFinalization.register(obj, obj.__wbg_ptr, obj);
    return obj;
  }
  __destroy_into_raw() {
    const ptr = this.__wbg_ptr;
    this.__wbg_ptr = 0;
    OrganizedGroupFinalization.unregister(this);
    return ptr;
  }
  free() {
    const ptr = this.__destroy_into_raw();
    wasm.__wbg_organizedgroup_free(ptr, 0);
  }
  /**
   * @returns {string}
   */
  get group() {
    let deferred1_0;
    let deferred1_1;
    try {
      const ret = wasm.__wbg_get_organizedgroup_group(this.__wbg_ptr);
      deferred1_0 = ret[0];
      deferred1_1 = ret[1];
      return getStringFromWasm0(ret[0], ret[1]);
    } finally {
      wasm.__wbindgen_free(deferred1_0, deferred1_1, 1);
    }
  }
  /**
   * @returns {Lint[]}
   */
  get lints() {
    const ret = wasm.__wbg_get_organizedgroup_lints(this.__wbg_ptr);
    var v1 = getArrayJsValueFromWasm0(ret[0], ret[1]);
    wasm.__wbindgen_free(ret[0], ret[1] * 4, 4);
    return v1;
  }
  /**
   * @param {string} arg0
   */
  set group(arg0) {
    const ptr0 = passStringToWasm0(arg0, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    wasm.__wbg_set_organizedgroup_group(this.__wbg_ptr, ptr0, len0);
  }
  /**
   * @param {Lint[]} arg0
   */
  set lints(arg0) {
    const ptr0 = passArrayJsValueToWasm0(arg0, wasm.__wbindgen_malloc);
    const len0 = WASM_VECTOR_LEN;
    wasm.__wbg_set_organizedgroup_lints(this.__wbg_ptr, ptr0, len0);
  }
};
if (Symbol.dispose) OrganizedGroup2.prototype[Symbol.dispose] = OrganizedGroup2.prototype.free;
var Span2 = class _Span2 {
  static __wrap(ptr) {
    const obj = Object.create(_Span2.prototype);
    obj.__wbg_ptr = ptr;
    SpanFinalization.register(obj, obj.__wbg_ptr, obj);
    return obj;
  }
  __destroy_into_raw() {
    const ptr = this.__wbg_ptr;
    this.__wbg_ptr = 0;
    SpanFinalization.unregister(this);
    return ptr;
  }
  free() {
    const ptr = this.__destroy_into_raw();
    wasm.__wbg_span_free(ptr, 0);
  }
  /**
   * @returns {number}
   */
  get end() {
    const ret = wasm.__wbg_get_span_end(this.__wbg_ptr);
    return ret >>> 0;
  }
  /**
   * @returns {number}
   */
  get start() {
    const ret = wasm.__wbg_get_span_start(this.__wbg_ptr);
    return ret >>> 0;
  }
  /**
   * @param {number} arg0
   */
  set end(arg0) {
    wasm.__wbg_set_span_end(this.__wbg_ptr, arg0);
  }
  /**
   * @param {number} arg0
   */
  set start(arg0) {
    wasm.__wbg_set_span_start(this.__wbg_ptr, arg0);
  }
  /**
   * @param {string} json
   * @returns {Span}
   */
  static from_json(json) {
    const ptr0 = passStringToWasm0(json, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.span_from_json(ptr0, len0);
    if (ret[2]) {
      throw takeFromExternrefTable0(ret[1]);
    }
    return _Span2.__wrap(ret[0]);
  }
  /**
   * @returns {boolean}
   */
  is_empty() {
    const ret = wasm.span_is_empty(this.__wbg_ptr);
    return ret !== 0;
  }
  /**
   * @returns {number}
   */
  len() {
    const ret = wasm.span_len(this.__wbg_ptr);
    return ret >>> 0;
  }
  /**
   * @param {number} start
   * @param {number} end
   * @returns {Span}
   */
  static new(start, end) {
    const ret = wasm.span_new(start, end);
    return _Span2.__wrap(ret);
  }
  /**
   * @returns {string}
   */
  to_json() {
    let deferred1_0;
    let deferred1_1;
    try {
      const ret = wasm.span_to_json(this.__wbg_ptr);
      deferred1_0 = ret[0];
      deferred1_1 = ret[1];
      return getStringFromWasm0(ret[0], ret[1]);
    } finally {
      wasm.__wbindgen_free(deferred1_0, deferred1_1, 1);
    }
  }
};
if (Symbol.dispose) Span2.prototype[Symbol.dispose] = Span2.prototype.free;
var Suggestion2 = class _Suggestion2 {
  static __wrap(ptr) {
    const obj = Object.create(_Suggestion2.prototype);
    obj.__wbg_ptr = ptr;
    SuggestionFinalization.register(obj, obj.__wbg_ptr, obj);
    return obj;
  }
  __destroy_into_raw() {
    const ptr = this.__wbg_ptr;
    this.__wbg_ptr = 0;
    SuggestionFinalization.unregister(this);
    return ptr;
  }
  free() {
    const ptr = this.__destroy_into_raw();
    wasm.__wbg_suggestion_free(ptr, 0);
  }
  /**
   * @param {string} json
   * @returns {Suggestion}
   */
  static from_json(json) {
    const ptr0 = passStringToWasm0(json, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.suggestion_from_json(ptr0, len0);
    if (ret[2]) {
      throw takeFromExternrefTable0(ret[1]);
    }
    return _Suggestion2.__wrap(ret[0]);
  }
  /**
   * Get the text that is going to replace the problematic section.
   * If [`Self::kind`] is `SuggestionKind::Remove`, this will return an empty
   * string.
   * @returns {string}
   */
  get_replacement_text() {
    let deferred1_0;
    let deferred1_1;
    try {
      const ret = wasm.suggestion_get_replacement_text(this.__wbg_ptr);
      deferred1_0 = ret[0];
      deferred1_1 = ret[1];
      return getStringFromWasm0(ret[0], ret[1]);
    } finally {
      wasm.__wbindgen_free(deferred1_0, deferred1_1, 1);
    }
  }
  /**
   * @returns {SuggestionKind}
   */
  kind() {
    const ret = wasm.suggestion_kind(this.__wbg_ptr);
    return ret;
  }
  /**
   * @returns {string}
   */
  to_json() {
    let deferred1_0;
    let deferred1_1;
    try {
      const ret = wasm.suggestion_to_json(this.__wbg_ptr);
      deferred1_0 = ret[0];
      deferred1_1 = ret[1];
      return getStringFromWasm0(ret[0], ret[1]);
    } finally {
      wasm.__wbindgen_free(deferred1_0, deferred1_1, 1);
    }
  }
};
if (Symbol.dispose) Suggestion2.prototype[Symbol.dispose] = Suggestion2.prototype.free;
var SuggestionKind = Object.freeze({
  /**
   * Replace the problematic text.
   */
  Replace: 0,
  "0": "Replace",
  /**
   * Remove the problematic text.
   */
  Remove: 1,
  "1": "Remove",
  /**
   * Insert additional text after the error.
   */
  InsertAfter: 2,
  "2": "InsertAfter"
});
function get_default_lint_config() {
  const ret = wasm.get_default_lint_config();
  return ret;
}
function get_default_lint_config_as_json() {
  let deferred1_0;
  let deferred1_1;
  try {
    const ret = wasm.get_default_lint_config_as_json();
    deferred1_0 = ret[0];
    deferred1_1 = ret[1];
    return getStringFromWasm0(ret[0], ret[1]);
  } finally {
    wasm.__wbindgen_free(deferred1_0, deferred1_1, 1);
  }
}
function setup() {
  wasm.setup();
}
function to_title_case(text) {
  let deferred2_0;
  let deferred2_1;
  try {
    const ptr0 = passStringToWasm0(text, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.to_title_case(ptr0, len0);
    deferred2_0 = ret[0];
    deferred2_1 = ret[1];
    return getStringFromWasm0(ret[0], ret[1]);
  } finally {
    wasm.__wbindgen_free(deferred2_0, deferred2_1, 1);
  }
}
function __wbg_get_imports() {
  const import0 = {
    __proto__: null,
    __wbg_Error_30c8987f7c2ed4e2: function(arg0, arg1) {
      const ret = Error(getStringFromWasm0(arg0, arg1));
      return ret;
    },
    __wbg_String_8564e559799eccda: function(arg0, arg1) {
      const ret = String(arg1);
      const ptr1 = passStringToWasm0(ret, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
      const len1 = WASM_VECTOR_LEN;
      getDataViewMemory0().setInt32(arg0 + 4 * 1, len1, true);
      getDataViewMemory0().setInt32(arg0 + 4 * 0, ptr1, true);
    },
    __wbg___wbindgen_boolean_get_5b446f51afd21013: function(arg0) {
      const v = arg0;
      const ret = typeof v === "boolean" ? v : void 0;
      return isLikeNone(ret) ? 16777215 : ret ? 1 : 0;
    },
    __wbg___wbindgen_debug_string_4687d8d8c2017d52: function(arg0, arg1) {
      const ret = debugString(arg1);
      const ptr1 = passStringToWasm0(ret, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
      const len1 = WASM_VECTOR_LEN;
      getDataViewMemory0().setInt32(arg0 + 4 * 1, len1, true);
      getDataViewMemory0().setInt32(arg0 + 4 * 0, ptr1, true);
    },
    __wbg___wbindgen_is_function_1f9d30630b8b1d3d: function(arg0) {
      const ret = typeof arg0 === "function";
      return ret;
    },
    __wbg___wbindgen_is_object_3c45d4f2dde4e749: function(arg0) {
      const val = arg0;
      const ret = typeof val === "object" && val !== null;
      return ret;
    },
    __wbg___wbindgen_is_string_90b56bc79aad6f6c: function(arg0) {
      const ret = typeof arg0 === "string";
      return ret;
    },
    __wbg___wbindgen_jsval_loose_eq_677f21e468d6b461: function(arg0, arg1) {
      const ret = arg0 == arg1;
      return ret;
    },
    __wbg___wbindgen_number_get_2e0e7dee9f701a71: function(arg0, arg1) {
      const obj = arg1;
      const ret = typeof obj === "number" ? obj : void 0;
      getDataViewMemory0().setFloat64(arg0 + 8 * 1, isLikeNone(ret) ? 0 : ret, true);
      getDataViewMemory0().setInt32(arg0 + 4 * 0, !isLikeNone(ret), true);
    },
    __wbg___wbindgen_string_get_0380ccaa2f57f0d9: function(arg0, arg1) {
      const obj = arg1;
      const ret = typeof obj === "string" ? obj : void 0;
      var ptr1 = isLikeNone(ret) ? 0 : passStringToWasm0(ret, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
      var len1 = WASM_VECTOR_LEN;
      getDataViewMemory0().setInt32(arg0 + 4 * 1, len1, true);
      getDataViewMemory0().setInt32(arg0 + 4 * 0, ptr1, true);
    },
    __wbg___wbindgen_throw_41e9ee4f547fc59a: function(arg0, arg1) {
      throw new Error(getStringFromWasm0(arg0, arg1));
    },
    __wbg_call_6137034ef55c9d0f: function() {
      return handleError(function(arg0, arg1) {
        const ret = arg0.call(arg1);
        return ret;
      }, arguments);
    },
    __wbg_done_b41a1d26cdb37fb6: function(arg0) {
      const ret = arg0.done;
      return ret;
    },
    __wbg_entries_fb6397112b1de25f: function(arg0) {
      const ret = Object.entries(arg0);
      return ret;
    },
    __wbg_error_757e9472f8410341: function(arg0, arg1) {
      let deferred0_0;
      let deferred0_1;
      try {
        deferred0_0 = arg0;
        deferred0_1 = arg1;
        console.error(getStringFromWasm0(arg0, arg1));
      } finally {
        wasm.__wbindgen_free(deferred0_0, deferred0_1, 1);
      }
    },
    __wbg_getRandomValues_973dabfb0ad1769f: function() {
      return handleError(function(arg0, arg1) {
        globalThis.crypto.getRandomValues(getArrayU8FromWasm0(arg0, arg1));
      }, arguments);
    },
    __wbg_getRandomValues_a608c4436c19407a: function() {
      return handleError(function(arg0, arg1) {
        globalThis.crypto.getRandomValues(getArrayU8FromWasm0(arg0, arg1));
      }, arguments);
    },
    __wbg_getTime_f5a55efff2585d5d: function(arg0) {
      const ret = arg0.getTime();
      return ret;
    },
    __wbg_get_658f6698067d9515: function() {
      return handleError(function(arg0, arg1) {
        const ret = Reflect.get(arg0, arg1);
        return ret;
      }, arguments);
    },
    __wbg_get_6c896e0571ddae51: function(arg0, arg1) {
      const ret = arg0[arg1 >>> 0];
      return ret;
    },
    __wbg_get_unchecked_288889d017702237: function(arg0, arg1) {
      const ret = arg0[arg1 >>> 0];
      return ret;
    },
    __wbg_instanceof_ArrayBuffer_a99f175873e5d9b8: function(arg0) {
      let result;
      try {
        result = arg0 instanceof ArrayBuffer;
      } catch (_) {
        result = false;
      }
      const ret = result;
      return ret;
    },
    __wbg_instanceof_Uint8Array_828cef2aaacafc31: function(arg0) {
      let result;
      try {
        result = arg0 instanceof Uint8Array;
      } catch (_) {
        result = false;
      }
      const ret = result;
      return ret;
    },
    __wbg_iterator_e3c31c892080e444: function() {
      const ret = Symbol.iterator;
      return ret;
    },
    __wbg_length_7f3c00c40364105e: function(arg0) {
      const ret = arg0.length;
      return ret;
    },
    __wbg_length_d4bdea10311bd9cf: function(arg0) {
      const ret = arg0.length;
      return ret;
    },
    __wbg_lint_new: function(arg0) {
      const ret = Lint2.__wrap(arg0);
      return ret;
    },
    __wbg_lint_unwrap: function(arg0) {
      const ret = Lint2.__unwrap(arg0);
      return ret;
    },
    __wbg_log_1f8cbb01c83d06c2: function(arg0, arg1, arg2, arg3, arg4, arg5, arg6, arg7) {
      let deferred0_0;
      let deferred0_1;
      try {
        deferred0_0 = arg0;
        deferred0_1 = arg1;
        console.log(getStringFromWasm0(arg0, arg1), getStringFromWasm0(arg2, arg3), getStringFromWasm0(arg4, arg5), getStringFromWasm0(arg6, arg7));
      } finally {
        wasm.__wbindgen_free(deferred0_0, deferred0_1, 1);
      }
    },
    __wbg_log_a54ca6b45e09078a: function(arg0, arg1) {
      let deferred0_0;
      let deferred0_1;
      try {
        deferred0_0 = arg0;
        deferred0_1 = arg1;
        console.log(getStringFromWasm0(arg0, arg1));
      } finally {
        wasm.__wbindgen_free(deferred0_0, deferred0_1, 1);
      }
    },
    __wbg_mark_6b7f03786f5e4d61: function(arg0, arg1) {
      performance.mark(getStringFromWasm0(arg0, arg1));
    },
    __wbg_measure_0e21b33a1c6e3a29: function() {
      return handleError(function(arg0, arg1, arg2, arg3) {
        let deferred0_0;
        let deferred0_1;
        let deferred1_0;
        let deferred1_1;
        try {
          deferred0_0 = arg0;
          deferred0_1 = arg1;
          deferred1_0 = arg2;
          deferred1_1 = arg3;
          performance.measure(getStringFromWasm0(arg0, arg1), getStringFromWasm0(arg2, arg3));
        } finally {
          wasm.__wbindgen_free(deferred0_0, deferred0_1, 1);
          wasm.__wbindgen_free(deferred1_0, deferred1_1, 1);
        }
      }, arguments);
    },
    __wbg_new_0_72d020f0c63443d4: function() {
      const ret = /* @__PURE__ */ new Date();
      return ret;
    },
    __wbg_new_1dbf7428bba60a42: function(arg0) {
      const ret = new Uint8Array(arg0);
      return ret;
    },
    __wbg_new_227d7c05414eb861: function() {
      const ret = new Error();
      return ret;
    },
    __wbg_new_28744009d011f847: function() {
      const ret = /* @__PURE__ */ new Map();
      return ret;
    },
    __wbg_new_617a8cdb8bb1130e: function() {
      const ret = new Object();
      return ret;
    },
    __wbg_new_ee2291f50781bf1d: function() {
      const ret = new Array();
      return ret;
    },
    __wbg_next_33784799010f1bbe: function(arg0) {
      const ret = arg0.next;
      return ret;
    },
    __wbg_next_f4aac29c42af995c: function() {
      return handleError(function(arg0) {
        const ret = arg0.next();
        return ret;
      }, arguments);
    },
    __wbg_organizedgroup_new: function(arg0) {
      const ret = OrganizedGroup2.__wrap(arg0);
      return ret;
    },
    __wbg_prototypesetcall_bc27214492979395: function(arg0, arg1, arg2) {
      Uint8Array.prototype.set.call(getArrayU8FromWasm0(arg0, arg1), arg2);
    },
    __wbg_set_6ae97e73113c4f0b: function(arg0, arg1, arg2) {
      const ret = arg0.set(arg1, arg2);
      return ret;
    },
    __wbg_set_6be42768c690e380: function(arg0, arg1, arg2) {
      arg0[arg1] = arg2;
    },
    __wbg_set_bea140a88be9b277: function(arg0, arg1, arg2) {
      arg0[arg1 >>> 0] = arg2;
    },
    __wbg_stack_3b0d974bbf31e44f: function(arg0, arg1) {
      const ret = arg1.stack;
      const ptr1 = passStringToWasm0(ret, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
      const len1 = WASM_VECTOR_LEN;
      getDataViewMemory0().setInt32(arg0 + 4 * 1, len1, true);
      getDataViewMemory0().setInt32(arg0 + 4 * 0, ptr1, true);
    },
    __wbg_suggestion_new: function(arg0) {
      const ret = Suggestion2.__wrap(arg0);
      return ret;
    },
    __wbg_value_f3c585ee8f5ba40c: function(arg0) {
      const ret = arg0.value;
      return ret;
    },
    __wbindgen_generic_0000000000000001: function(arg0) {
      const ret = arg0;
      return ret;
    },
    __wbindgen_generic_0000000000000002: function(arg0, arg1) {
      const ret = getStringFromWasm0(arg0, arg1);
      return ret;
    },
    __wbindgen_init_externref_table: function() {
      const table = wasm.__wbindgen_externrefs;
      const offset = table.grow(4);
      table.set(0, void 0);
      table.set(offset + 0, void 0);
      table.set(offset + 1, null);
      table.set(offset + 2, true);
      table.set(offset + 3, false);
    }
  };
  return {
    __proto__: null,
    "./harper_wasm_bg.js": import0
  };
}
var LintFinalization = typeof FinalizationRegistry === "undefined" ? { register: () => {
}, unregister: () => {
} } : new FinalizationRegistry((ptr) => wasm.__wbg_lint_free(ptr, 1));
var LinterFinalization = typeof FinalizationRegistry === "undefined" ? { register: () => {
}, unregister: () => {
} } : new FinalizationRegistry((ptr) => wasm.__wbg_linter_free(ptr, 1));
var OrganizedGroupFinalization = typeof FinalizationRegistry === "undefined" ? { register: () => {
}, unregister: () => {
} } : new FinalizationRegistry((ptr) => wasm.__wbg_organizedgroup_free(ptr, 1));
var SpanFinalization = typeof FinalizationRegistry === "undefined" ? { register: () => {
}, unregister: () => {
} } : new FinalizationRegistry((ptr) => wasm.__wbg_span_free(ptr, 1));
var SuggestionFinalization = typeof FinalizationRegistry === "undefined" ? { register: () => {
}, unregister: () => {
} } : new FinalizationRegistry((ptr) => wasm.__wbg_suggestion_free(ptr, 1));
function addToExternrefTable0(obj) {
  const idx = wasm.__externref_table_alloc();
  wasm.__wbindgen_externrefs.set(idx, obj);
  return idx;
}
function _assertClass(instance, klass) {
  if (!(instance instanceof klass)) {
    throw new Error(`expected instance of ${klass.name}`);
  }
}
function debugString(val) {
  const type = typeof val;
  if (type == "number" || type == "boolean" || val == null) {
    return `${val}`;
  }
  if (type == "string") {
    return `"${val}"`;
  }
  if (type == "symbol") {
    const description = val.description;
    if (description == null) {
      return "Symbol";
    } else {
      return `Symbol(${description})`;
    }
  }
  if (type == "function") {
    const name = val.name;
    if (typeof name == "string" && name.length > 0) {
      return `Function(${name})`;
    } else {
      return "Function";
    }
  }
  if (Array.isArray(val)) {
    const length = val.length;
    let debug = "[";
    if (length > 0) {
      debug += debugString(val[0]);
    }
    for (let i2 = 1; i2 < length; i2++) {
      debug += ", " + debugString(val[i2]);
    }
    debug += "]";
    return debug;
  }
  const builtInMatches = /\[object ([^\]]+)\]/.exec(toString.call(val));
  let className;
  if (builtInMatches && builtInMatches.length > 1) {
    className = builtInMatches[1];
  } else {
    return toString.call(val);
  }
  if (className == "Object") {
    try {
      return "Object(" + JSON.stringify(val) + ")";
    } catch (_) {
      return "Object";
    }
  }
  if (val instanceof Error) {
    return `${val.name}: ${val.message}
${val.stack}`;
  }
  return className;
}
function getArrayJsValueFromWasm0(ptr, len) {
  ptr = ptr >>> 0;
  const mem = getDataViewMemory0();
  const result = [];
  for (let i2 = ptr; i2 < ptr + 4 * len; i2 += 4) {
    result.push(wasm.__wbindgen_externrefs.get(mem.getUint32(i2, true)));
  }
  wasm.__externref_drop_slice(ptr, len);
  return result;
}
function getArrayU8FromWasm0(ptr, len) {
  ptr = ptr >>> 0;
  return getUint8ArrayMemory0().subarray(ptr / 1, ptr / 1 + len);
}
var cachedBigUint64ArrayMemory0 = null;
function getBigUint64ArrayMemory0() {
  if (cachedBigUint64ArrayMemory0 === null || cachedBigUint64ArrayMemory0.byteLength === 0) {
    cachedBigUint64ArrayMemory0 = new BigUint64Array(wasm.memory.buffer);
  }
  return cachedBigUint64ArrayMemory0;
}
var cachedDataViewMemory0 = null;
function getDataViewMemory0() {
  if (cachedDataViewMemory0 === null || cachedDataViewMemory0.buffer.detached === true || cachedDataViewMemory0.buffer.detached === void 0 && cachedDataViewMemory0.buffer !== wasm.memory.buffer) {
    cachedDataViewMemory0 = new DataView(wasm.memory.buffer);
  }
  return cachedDataViewMemory0;
}
function getStringFromWasm0(ptr, len) {
  return decodeText(ptr >>> 0, len);
}
var cachedUint8ArrayMemory0 = null;
function getUint8ArrayMemory0() {
  if (cachedUint8ArrayMemory0 === null || cachedUint8ArrayMemory0.byteLength === 0) {
    cachedUint8ArrayMemory0 = new Uint8Array(wasm.memory.buffer);
  }
  return cachedUint8ArrayMemory0;
}
function handleError(f, args) {
  try {
    return f.apply(this, args);
  } catch (e) {
    const idx = addToExternrefTable0(e);
    wasm.__wbindgen_exn_store(idx);
  }
}
function isLikeNone(x2) {
  return x2 === void 0 || x2 === null;
}
function passArray64ToWasm0(arg, malloc) {
  const ptr = malloc(arg.length * 8, 8) >>> 0;
  getBigUint64ArrayMemory0().set(arg, ptr / 8);
  WASM_VECTOR_LEN = arg.length;
  return ptr;
}
function passArray8ToWasm0(arg, malloc) {
  const ptr = malloc(arg.length * 1, 1) >>> 0;
  getUint8ArrayMemory0().set(arg, ptr / 1);
  WASM_VECTOR_LEN = arg.length;
  return ptr;
}
function passArrayJsValueToWasm0(array, malloc) {
  const ptr = malloc(array.length * 4, 4) >>> 0;
  for (let i2 = 0; i2 < array.length; i2++) {
    const add = addToExternrefTable0(array[i2]);
    getDataViewMemory0().setUint32(ptr + 4 * i2, add, true);
  }
  WASM_VECTOR_LEN = array.length;
  return ptr;
}
function passStringToWasm0(arg, malloc, realloc) {
  if (realloc === void 0) {
    const buf = cachedTextEncoder.encode(arg);
    const ptr2 = malloc(buf.length, 1) >>> 0;
    getUint8ArrayMemory0().subarray(ptr2, ptr2 + buf.length).set(buf);
    WASM_VECTOR_LEN = buf.length;
    return ptr2;
  }
  let len = arg.length;
  let ptr = malloc(len, 1) >>> 0;
  const mem = getUint8ArrayMemory0();
  let offset = 0;
  for (; offset < len; offset++) {
    const code = arg.charCodeAt(offset);
    if (code > 127) break;
    mem[ptr + offset] = code;
  }
  if (offset !== len) {
    if (offset !== 0) {
      arg = arg.slice(offset);
    }
    ptr = realloc(ptr, len, len = offset + arg.length * 3, 1) >>> 0;
    const view = getUint8ArrayMemory0().subarray(ptr + offset, ptr + len);
    const ret = cachedTextEncoder.encodeInto(arg, view);
    offset += ret.written;
    ptr = realloc(ptr, len, offset, 1) >>> 0;
  }
  WASM_VECTOR_LEN = offset;
  return ptr;
}
function takeFromExternrefTable0(idx) {
  const value = wasm.__wbindgen_externrefs.get(idx);
  wasm.__externref_table_dealloc(idx);
  return value;
}
var cachedTextDecoder = new TextDecoder("utf-8", { ignoreBOM: true, fatal: true });
cachedTextDecoder.decode();
var MAX_SAFARI_DECODE_BYTES = 2146435072;
var numBytesDecoded = 0;
function decodeText(ptr, len) {
  numBytesDecoded += len;
  if (numBytesDecoded >= MAX_SAFARI_DECODE_BYTES) {
    cachedTextDecoder = new TextDecoder("utf-8", { ignoreBOM: true, fatal: true });
    cachedTextDecoder.decode();
    numBytesDecoded = len;
  }
  return cachedTextDecoder.decode(getUint8ArrayMemory0().subarray(ptr, ptr + len));
}
var cachedTextEncoder = new TextEncoder();
if (!("encodeInto" in cachedTextEncoder)) {
  cachedTextEncoder.encodeInto = function(arg, view) {
    const buf = cachedTextEncoder.encode(arg);
    view.set(buf);
    return {
      read: arg.length,
      written: buf.length
    };
  };
}
var WASM_VECTOR_LEN = 0;
var wasm;
function __wbg_finalize_init(instance, module2) {
  wasm = instance.exports;
  cachedBigUint64ArrayMemory0 = null;
  cachedDataViewMemory0 = null;
  cachedUint8ArrayMemory0 = null;
  wasm.__wbindgen_start();
  return wasm;
}
async function __wbg_load(module2, imports) {
  if (typeof Response === "function" && module2 instanceof Response) {
    if (!module2.ok) {
      throw new Error(`failed to fetch Wasm: ${module2.status} ${module2.statusText} fetching '${module2.url}'`);
    }
    if (typeof WebAssembly.instantiateStreaming === "function") {
      try {
        return await WebAssembly.instantiateStreaming(module2, imports);
      } catch (e) {
        const validResponse = expectedResponseType(module2.type);
        if (validResponse && module2.headers.get("Content-Type") !== "application/wasm") {
          console.warn("`WebAssembly.instantiateStreaming` failed because your server does not serve Wasm with `application/wasm` MIME type. Falling back to `WebAssembly.instantiate` which is slower. Original error:\n", e);
        } else {
          throw e;
        }
      }
    }
    const bytes = await module2.arrayBuffer();
    return await WebAssembly.instantiate(bytes, imports);
  } else {
    const instance = await WebAssembly.instantiate(module2, imports);
    if (instance instanceof WebAssembly.Instance) {
      return { instance, module: module2 };
    } else {
      return instance;
    }
  }
  function expectedResponseType(type) {
    switch (type) {
      case "basic":
      case "cors":
      case "default":
        return true;
    }
    return false;
  }
}
function initSync(module2) {
  if (wasm !== void 0) return wasm;
  if (module2 !== void 0) {
    if (Object.getPrototypeOf(module2) === Object.prototype) {
      ({ module: module2 } = module2);
    } else {
      console.warn("using deprecated parameters for `initSync()`; pass a single object instead");
    }
  }
  const imports = __wbg_get_imports();
  if (!(module2 instanceof WebAssembly.Module)) {
    module2 = new WebAssembly.Module(module2);
  }
  const instance = new WebAssembly.Instance(module2, imports);
  return __wbg_finalize_init(instance);
}
async function __wbg_init(module_or_path) {
  if (wasm !== void 0) return wasm;
  if (module_or_path !== void 0) {
    if (Object.getPrototypeOf(module_or_path) === Object.prototype) {
      ({ module_or_path } = module_or_path);
    } else {
      console.warn("using deprecated parameters for the initialization function; pass a single object instead");
    }
  }
  if (module_or_path === void 0) {
    module_or_path = new URL();
  }
  const imports = __wbg_get_imports();
  if (typeof module_or_path === "string" || typeof Request === "function" && module_or_path instanceof Request || typeof URL === "function" && module_or_path instanceof URL) {
    module_or_path = fetch(module_or_path);
  }
  const { instance } = await __wbg_load(await module_or_path, imports);
  return __wbg_finalize_init(instance);
}
var fullGlue = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  Dialect,
  Language,
  Lint: Lint2,
  Linter: Linter2,
  OrganizedGroup: OrganizedGroup2,
  Span: Span2,
  Suggestion: Suggestion2,
  SuggestionKind,
  default: __wbg_init,
  get_default_lint_config,
  get_default_lint_config_as_json,
  initSync,
  setup,
  to_title_case
}, Symbol.toStringTag, { value: "Module" }));
var _PLazy = class _PLazy2 extends Promise {
  constructor(executor) {
    super((resolve) => {
      resolve();
    });
    __privateAdd(this, _executor);
    __privateAdd(this, _promise);
    __privateSet(this, _executor, executor);
  }
  static from(function_) {
    return new _PLazy2((resolve) => {
      resolve(function_());
    });
  }
  static resolve(value) {
    return new _PLazy2((resolve) => {
      resolve(value);
    });
  }
  static reject(error) {
    return new _PLazy2((resolve, reject) => {
      reject(error);
    });
  }
  then(onFulfilled, onRejected) {
    __privateGet(this, _promise) ?? __privateSet(this, _promise, new Promise(__privateGet(this, _executor)));
    return __privateGet(this, _promise).then(onFulfilled, onRejected);
  }
  catch(onRejected) {
    __privateGet(this, _promise) ?? __privateSet(this, _promise, new Promise(__privateGet(this, _executor)));
    return __privateGet(this, _promise).catch(onRejected);
  }
  finally(onFinally) {
    __privateGet(this, _promise) ?? __privateSet(this, _promise, new Promise(__privateGet(this, _executor)));
    return __privateGet(this, _promise).finally(onFinally);
  }
};
_executor = /* @__PURE__ */ new WeakMap();
_promise = /* @__PURE__ */ new WeakMap();
var PLazy = _PLazy;
var copyProperty = (to, from, property, ignoreNonConfigurable) => {
  if (property === "length" || property === "prototype") {
    return;
  }
  if (property === "arguments" || property === "caller") {
    return;
  }
  const toDescriptor = Object.getOwnPropertyDescriptor(to, property);
  const fromDescriptor = Object.getOwnPropertyDescriptor(from, property);
  if (!canCopyProperty(toDescriptor, fromDescriptor) && ignoreNonConfigurable) {
    return;
  }
  Object.defineProperty(to, property, fromDescriptor);
};
var canCopyProperty = function(toDescriptor, fromDescriptor) {
  return toDescriptor === void 0 || toDescriptor.configurable || toDescriptor.writable === fromDescriptor.writable && toDescriptor.enumerable === fromDescriptor.enumerable && toDescriptor.configurable === fromDescriptor.configurable && (toDescriptor.writable || toDescriptor.value === fromDescriptor.value);
};
var changePrototype = (to, from) => {
  const fromPrototype = Object.getPrototypeOf(from);
  if (fromPrototype === Object.getPrototypeOf(to)) {
    return;
  }
  Object.setPrototypeOf(to, fromPrototype);
};
var wrappedToString = (withName, fromBody) => `/* Wrapped ${withName}*/
${fromBody}`;
var toStringDescriptor = Object.getOwnPropertyDescriptor(Function.prototype, "toString");
var toStringName = Object.getOwnPropertyDescriptor(Function.prototype.toString, "name");
var changeToString = (to, from, name) => {
  const withName = name === "" ? "" : `with ${name.trim()}() `;
  const newToString = wrappedToString.bind(null, withName, from.toString());
  Object.defineProperty(newToString, "name", toStringName);
  Object.defineProperty(to, "toString", { ...toStringDescriptor, value: newToString });
};
function mimicFunction(to, from, { ignoreNonConfigurable = false } = {}) {
  const { name } = to;
  for (const property of Reflect.ownKeys(from)) {
    copyProperty(to, from, property, ignoreNonConfigurable);
  }
  changePrototype(to, from);
  changeToString(to, from, name);
  return to;
}
var cacheStore = /* @__PURE__ */ new WeakMap();
function pMemoize(fn, { cacheKey = ([firstArgument]) => firstArgument, cache = /* @__PURE__ */ new Map() } = {}) {
  const promiseCache = /* @__PURE__ */ new Map();
  const memoized = function(...arguments_) {
    const key = cacheKey(arguments_);
    if (promiseCache.has(key)) {
      return promiseCache.get(key);
    }
    const promise = (async () => {
      try {
        if (cache && await cache.has(key)) {
          return await cache.get(key);
        }
        const promise2 = fn.apply(this, arguments_);
        const result = await promise2;
        try {
          return result;
        } finally {
          if (cache) {
            await cache.set(key, result);
          }
        }
      } finally {
        promiseCache.delete(key);
      }
    })();
    promiseCache.set(key, promise);
    return promise;
  };
  mimicFunction(memoized, fn, {
    ignoreNonConfigurable: true
  });
  cacheStore.set(memoized, cache);
  return memoized;
}
function inferGlueFlavor(binary) {
  return binary.includes("harper_wasm_slim") ? "slim" : "full";
}
function loadGlue(glueFlavor) {
  if (glueFlavor === "slim") {
    return defaultGlue;
  }
  return fullGlue;
}
function getDefaultGlueBinary(binary, glueFlavor) {
  if (glueFlavor === "slim") {
    return binary;
  }
  if (binary.includes("harper_wasm_bg.wasm")) {
    return binary.replace("harper_wasm_bg.wasm", "harper_wasm_slim_bg.wasm");
  }
  return null;
}
function getInitInput(binary) {
  if (typeof process !== "undefined" && binary.startsWith("file://")) {
    return import(
      /* webpackIgnore: true */
      /* @vite-ignore */
      "fs"
    ).then(
      (fs) => new Promise((resolve, reject) => {
        fs.readFile(new URL(binary).pathname, (err, data) => {
          if (err) reject(err);
          resolve(data);
        });
      })
    );
  }
  return binary;
}
async function loadBinaryUncached(binary, glueFlavor) {
  const exports = loadGlue(glueFlavor);
  const defaultGlueBinary = getDefaultGlueBinary(binary, glueFlavor);
  if (defaultGlueBinary != null) {
    try {
      await __wbg_init$1({ module_or_path: getInitInput(defaultGlueBinary) });
    } catch (err) {
      if (glueFlavor === "slim") {
        throw err;
      }
    }
  }
  await exports.default({ module_or_path: getInitInput(binary) });
  return exports;
}
var loadBinaryByFlavor = {
  full: pMemoize((binary) => loadBinaryUncached(binary, "full")),
  slim: pMemoize((binary) => loadBinaryUncached(binary, "slim"))
};
function loadBinary(binary, glueFlavor) {
  return loadBinaryByFlavor[glueFlavor](binary);
}
function createBinaryModuleFromUrl(url, glueFlavor) {
  return BinaryModuleImpl.create(url, glueFlavor);
}
var BinaryModuleImpl = class {
  constructor() {
    __publicField(this, "url", "");
    __publicField(this, "glueFlavor", "full");
    __publicField(this, "inner", null);
  }
  /** Load a binary from a specified URL. This is the only recommended way to construct this type. */
  static create(url, glueFlavor) {
    const module2 = new SuperBinaryModule();
    module2.url = url;
    module2.glueFlavor = glueFlavor ?? inferGlueFlavor(typeof url === "string" ? url : url.href);
    module2.inner = PLazy.from(
      () => loadBinary(typeof module2.url === "string" ? module2.url : module2.url.href, module2.glueFlavor)
    );
    return module2;
  }
  async getDefaultLintConfigAsJSON() {
    const exported = await this.inner;
    return exported.get_default_lint_config_as_json();
  }
  async getDefaultLintConfig() {
    const exported = await this.inner;
    return exported.get_default_lint_config();
  }
  async toTitleCase(text) {
    const exported = await this.inner;
    return exported.to_title_case(text);
  }
  async setup() {
    const exported = await this.inner;
    exported.setup();
  }
};
var SuperBinaryModule = class extends BinaryModuleImpl {
  async createLinter(dialect) {
    const exported = await this.getBinaryModule();
    return exported.Linter.new(dialect ?? Dialect$1.American);
  }
  async getBinaryModule() {
    return await PLazy.from(
      () => loadBinary(typeof this.url === "string" ? this.url : this.url.href, this.glueFlavor)
    );
  }
};

// node_modules/harper.js/dist/index.js
var __defProp3 = Object.defineProperty;
var __defNormalProp2 = (obj, key, value) => key in obj ? __defProp3(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
var __publicField2 = (obj, key, value) => __defNormalProp2(obj, typeof key !== "symbol" ? key + "" : key, value);
function toWasmLanguage(language) {
  switch (language) {
    case "plaintext":
      return Language$1.Plain;
    case "typst":
      return Language$1.Typst;
    case "markdown":
    case void 0:
      return Language$1.Markdown;
    default:
      console.warn(`Unknown Harper language '${String(language)}'; using markdown.`);
      return Language$1.Markdown;
  }
}
function toWasmLintArgs(text, options) {
  return [
    text,
    toWasmLanguage(options == null ? void 0 : options.language),
    (options == null ? void 0 : options.forceAllHeadings) ?? false,
    options == null ? void 0 : options.regex_mask,
    (options == null ? void 0 : options.dedup) ?? true,
    (options == null ? void 0 : options.isolateEnglish) ?? false
  ];
}
var LocalLinter = class {
  constructor(init) {
    __publicField2(this, "binary");
    __publicField2(this, "inner");
    __publicField2(this, "disposed", false);
    this.binary = init.binary;
    this.binary.setup();
    this.inner = this.createInner(init.dialect);
  }
  createInner(dialect) {
    return PLazy.from(async () => {
      await this.binary.setup();
      return this.binary.createLinter(dialect);
    });
  }
  async setup() {
    await this.lint("", { language: "plaintext" });
    const exported = await this.exportIgnoredLints();
    await this.importIgnoredLints(exported);
  }
  async lint(text, options) {
    const inner = await this.inner;
    return inner.lint(...toWasmLintArgs(text, options));
  }
  async organizedLints(text, options) {
    const inner = await this.inner;
    const lintGroups = inner.organized_lints(...toWasmLintArgs(text, options));
    const output = {};
    for (const group of lintGroups) {
      output[group.group] = group.lints;
      group.free();
    }
    return output;
  }
  async applySuggestion(text, lint, suggestion) {
    const inner = await this.inner;
    return inner.apply_suggestion(text, lint, suggestion);
  }
  async isLikelyEnglish(text) {
    const inner = await this.inner;
    return inner.is_likely_english(text);
  }
  async isolateEnglish(text) {
    const inner = await this.inner;
    return inner.isolate_english(text);
  }
  async getLintConfig() {
    const inner = await this.inner;
    return inner.get_lint_config_as_object();
  }
  async getDefaultLintConfigAsJSON() {
    return await this.binary.getDefaultLintConfigAsJSON();
  }
  async getDefaultLintConfig() {
    return await this.binary.getDefaultLintConfig();
  }
  async getStructuredLintConfig() {
    const inner = await this.inner;
    return inner.get_structured_lint_config_as_object();
  }
  async getStructuredLintConfigJSON() {
    const inner = await this.inner;
    return inner.get_structured_lint_config_as_json();
  }
  async setLintConfig(config) {
    const inner = await this.inner;
    inner.set_lint_config_from_object(config);
  }
  async getLintConfigAsJSON() {
    const inner = await this.inner;
    return inner.get_lint_config_as_json();
  }
  async setLintConfigWithJSON(config) {
    const inner = await this.inner;
    inner.set_lint_config_from_json(config);
  }
  async toTitleCase(text) {
    return await this.binary.toTitleCase(text);
  }
  async getLintDescriptions() {
    const inner = await this.inner;
    return inner.get_lint_descriptions_as_object();
  }
  async getLintDescriptionsAsJSON() {
    const inner = await this.inner;
    return inner.get_lint_descriptions_as_json();
  }
  async getLintDescriptionsHTML() {
    const inner = await this.inner;
    return inner.get_lint_descriptions_html_as_object();
  }
  async getLintDescriptionsHTMLAsJSON() {
    const inner = await this.inner;
    return inner.get_lint_descriptions_html_as_json();
  }
  async ignoreLint(source, lint) {
    return await this.ignoreLints(source, [lint]);
  }
  async ignoreLints(source, lints) {
    const inner = await this.inner;
    inner.ignore_lints(source, lints);
  }
  async ignoreLintHash(hash) {
    const inner = await this.inner;
    inner.ignore_hashes(new BigUint64Array([hash]));
  }
  async exportIgnoredLints() {
    const inner = await this.inner;
    return inner.export_ignored_lints();
  }
  async importIgnoredLints(json) {
    const inner = await this.inner;
    inner.import_ignored_lints(json);
  }
  async contextHash(source, lint) {
    const inner = await this.inner;
    return inner.context_hash(source, lint);
  }
  async clearIgnoredLints() {
    const inner = await this.inner;
    inner.clear_ignored_lints();
  }
  async clearWords() {
    const inner = await this.inner;
    return inner.clear_words();
  }
  async importWords(words) {
    const inner = await this.inner;
    return inner.import_words(words);
  }
  async exportWords() {
    const inner = await this.inner;
    return inner.export_words();
  }
  async getDialect() {
    const inner = await this.inner;
    return inner.get_dialect();
  }
  async setDialect(dialect) {
    const inner = await this.inner;
    if (inner.get_dialect() !== dialect) {
      inner.free();
      this.inner = this.createInner(dialect);
    }
    return Promise.resolve();
  }
  async summarizeStats(start, end) {
    const inner = await this.inner;
    return inner.summarize_stats(start, end);
  }
  async generateStatsFile() {
    const inner = await this.inner;
    return inner.generate_stats_file();
  }
  async importStatsFile(statsFile) {
    const inner = await this.inner;
    return inner.import_stats_file(statsFile);
  }
  /**
   * Load a Weirpack from a Blob.
   *
   * Returns `undefined` if tests pass and rules are imported, otherwise returns
   * the Weirpack test failures.
   */
  async loadWeirpackFromBlob(blob2) {
    const bytes = new Uint8Array(await blob2.arrayBuffer());
    return this.loadWeirpackFromBytes(bytes);
  }
  /**
   * Load a Weirpack from a byte array.
   *
   * Returns `undefined` if tests pass and rules are imported, otherwise returns
   * the Weirpack test failures.
   */
  async loadWeirpackFromBytes(bytes) {
    const inner = await this.inner;
    const data = bytes instanceof Uint8Array ? bytes : Uint8Array.from(bytes);
    const result = inner.import_weirpack(data);
    return result;
  }
  async dispose() {
    if (this.disposed) {
      return;
    }
    this.disposed = true;
    const inner = await this.inner;
    inner.free();
  }
};
var jsContent = 'var __defProp = Object.defineProperty;\nvar __typeError = (msg) => {\n  throw TypeError(msg);\n};\nvar __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;\nvar __publicField = (obj, key, value) => __defNormalProp(obj, typeof key !== "symbol" ? key + "" : key, value);\nvar __accessCheck = (obj, member, msg) => member.has(obj) || __typeError("Cannot " + msg);\nvar __privateGet = (obj, member, getter) => (__accessCheck(obj, member, "read from private field"), getter ? getter.call(obj) : member.get(obj));\nvar __privateAdd = (obj, member, value) => member.has(obj) ? __typeError("Cannot add the same private member more than once") : member instanceof WeakSet ? member.add(obj) : member.set(obj, value);\nvar __privateSet = (obj, member, value, setter) => (__accessCheck(obj, member, "write to private field"), setter ? setter.call(obj, value) : member.set(obj, value), value);\nvar _executor, _promise;\nconst Dialect$1 = Object.freeze({\n  American: 0,\n  "0": "American",\n  British: 1,\n  "1": "British",\n  Australian: 2,\n  "2": "Australian",\n  Canadian: 3,\n  "3": "Canadian",\n  Indian: 4,\n  "4": "Indian"\n});\nconst Language$1 = Object.freeze({\n  Plain: 0,\n  "0": "Plain",\n  Markdown: 1,\n  "1": "Markdown",\n  Typst: 2,\n  "2": "Typst"\n});\nlet Lint$1 = class Lint {\n  static __wrap(ptr) {\n    const obj = Object.create(Lint.prototype);\n    obj.__wbg_ptr = ptr;\n    LintFinalization$1.register(obj, obj.__wbg_ptr, obj);\n    return obj;\n  }\n  static __unwrap(jsValue) {\n    if (!(jsValue instanceof Lint)) {\n      return 0;\n    }\n    return jsValue.__destroy_into_raw();\n  }\n  __destroy_into_raw() {\n    const ptr = this.__wbg_ptr;\n    this.__wbg_ptr = 0;\n    LintFinalization$1.unregister(this);\n    return ptr;\n  }\n  free() {\n    const ptr = this.__destroy_into_raw();\n    wasm$1.__wbg_lint_free(ptr, 0);\n  }\n  /**\n   * @param {string} json\n   * @returns {Lint}\n   */\n  static from_json(json) {\n    const ptr0 = passStringToWasm0$1(json, wasm$1.__wbindgen_malloc, wasm$1.__wbindgen_realloc);\n    const len0 = WASM_VECTOR_LEN$1;\n    const ret = wasm$1.lint_from_json(ptr0, len0);\n    if (ret[2]) {\n      throw takeFromExternrefTable0$1(ret[1]);\n    }\n    return Lint.__wrap(ret[0]);\n  }\n  /**\n   * Get the content of the source material pointed to by [`Self::span`]\n   * @returns {string}\n   */\n  get_problem_text() {\n    let deferred1_0;\n    let deferred1_1;\n    try {\n      const ret = wasm$1.lint_get_problem_text(this.__wbg_ptr);\n      deferred1_0 = ret[0];\n      deferred1_1 = ret[1];\n      return getStringFromWasm0$1(ret[0], ret[1]);\n    } finally {\n      wasm$1.__wbindgen_free(deferred1_0, deferred1_1, 1);\n    }\n  }\n  /**\n   * Get a string representing the general category of the lint.\n   * @returns {string}\n   */\n  lint_kind() {\n    let deferred1_0;\n    let deferred1_1;\n    try {\n      const ret = wasm$1.lint_lint_kind(this.__wbg_ptr);\n      deferred1_0 = ret[0];\n      deferred1_1 = ret[1];\n      return getStringFromWasm0$1(ret[0], ret[1]);\n    } finally {\n      wasm$1.__wbindgen_free(deferred1_0, deferred1_1, 1);\n    }\n  }\n  /**\n   * Get a string representing the general category of the lint.\n   * @returns {string}\n   */\n  lint_kind_pretty() {\n    let deferred1_0;\n    let deferred1_1;\n    try {\n      const ret = wasm$1.lint_lint_kind_pretty(this.__wbg_ptr);\n      deferred1_0 = ret[0];\n      deferred1_1 = ret[1];\n      return getStringFromWasm0$1(ret[0], ret[1]);\n    } finally {\n      wasm$1.__wbindgen_free(deferred1_0, deferred1_1, 1);\n    }\n  }\n  /**\n   * Get a description of the error.\n   * @returns {string}\n   */\n  message() {\n    let deferred1_0;\n    let deferred1_1;\n    try {\n      const ret = wasm$1.lint_message(this.__wbg_ptr);\n      deferred1_0 = ret[0];\n      deferred1_1 = ret[1];\n      return getStringFromWasm0$1(ret[0], ret[1]);\n    } finally {\n      wasm$1.__wbindgen_free(deferred1_0, deferred1_1, 1);\n    }\n  }\n  /**\n   * Get a description of the error as HTML.\n   * @returns {string}\n   */\n  message_html() {\n    let deferred1_0;\n    let deferred1_1;\n    try {\n      const ret = wasm$1.lint_message_html(this.__wbg_ptr);\n      deferred1_0 = ret[0];\n      deferred1_1 = ret[1];\n      return getStringFromWasm0$1(ret[0], ret[1]);\n    } finally {\n      wasm$1.__wbindgen_free(deferred1_0, deferred1_1, 1);\n    }\n  }\n  /**\n   * Get the location of the problematic text.\n   * @returns {Span}\n   */\n  span() {\n    const ret = wasm$1.lint_span(this.__wbg_ptr);\n    return Span$1.__wrap(ret);\n  }\n  /**\n   * Equivalent to calling `.length` on the result of `suggestions()`.\n   * @returns {number}\n   */\n  suggestion_count() {\n    const ret = wasm$1.lint_suggestion_count(this.__wbg_ptr);\n    return ret >>> 0;\n  }\n  /**\n   * Get an array of any suggestions that may resolve the issue.\n   * @returns {Suggestion[]}\n   */\n  suggestions() {\n    const ret = wasm$1.lint_suggestions(this.__wbg_ptr);\n    var v1 = getArrayJsValueFromWasm0$1(ret[0], ret[1]);\n    wasm$1.__wbindgen_free(ret[0], ret[1] * 4, 4);\n    return v1;\n  }\n  /**\n   * @returns {string}\n   */\n  to_json() {\n    let deferred1_0;\n    let deferred1_1;\n    try {\n      const ret = wasm$1.lint_to_json(this.__wbg_ptr);\n      deferred1_0 = ret[0];\n      deferred1_1 = ret[1];\n      return getStringFromWasm0$1(ret[0], ret[1]);\n    } finally {\n      wasm$1.__wbindgen_free(deferred1_0, deferred1_1, 1);\n    }\n  }\n};\nif (Symbol.dispose) Lint$1.prototype[Symbol.dispose] = Lint$1.prototype.free;\nlet Linter$1 = class Linter {\n  static __wrap(ptr) {\n    const obj = Object.create(Linter.prototype);\n    obj.__wbg_ptr = ptr;\n    LinterFinalization$1.register(obj, obj.__wbg_ptr, obj);\n    return obj;\n  }\n  __destroy_into_raw() {\n    const ptr = this.__wbg_ptr;\n    this.__wbg_ptr = 0;\n    LinterFinalization$1.unregister(this);\n    return ptr;\n  }\n  free() {\n    const ptr = this.__destroy_into_raw();\n    wasm$1.__wbg_linter_free(ptr, 0);\n  }\n  /**\n   * Apply a suggestion from a given lint.\n   * This action will be logged to the Linter\'s statistics.\n   * @param {string} source_text\n   * @param {Lint} lint\n   * @param {Suggestion} suggestion\n   * @returns {string}\n   */\n  apply_suggestion(source_text, lint, suggestion) {\n    let deferred3_0;\n    let deferred3_1;\n    try {\n      const ptr0 = passStringToWasm0$1(source_text, wasm$1.__wbindgen_malloc, wasm$1.__wbindgen_realloc);\n      const len0 = WASM_VECTOR_LEN$1;\n      _assertClass$1(lint, Lint$1);\n      _assertClass$1(suggestion, Suggestion$1);\n      const ret = wasm$1.linter_apply_suggestion(this.__wbg_ptr, ptr0, len0, lint.__wbg_ptr, suggestion.__wbg_ptr);\n      var ptr2 = ret[0];\n      var len2 = ret[1];\n      if (ret[3]) {\n        ptr2 = 0;\n        len2 = 0;\n        throw takeFromExternrefTable0$1(ret[2]);\n      }\n      deferred3_0 = ptr2;\n      deferred3_1 = len2;\n      return getStringFromWasm0$1(ptr2, len2);\n    } finally {\n      wasm$1.__wbindgen_free(deferred3_0, deferred3_1, 1);\n    }\n  }\n  clear_ignored_lints() {\n    wasm$1.linter_clear_ignored_lints(this.__wbg_ptr);\n  }\n  /**\n   * Clear the user dictionary.\n   */\n  clear_words() {\n    wasm$1.linter_clear_words(this.__wbg_ptr);\n  }\n  /**\n   * Compute the context hash of a given lint.\n   * @param {string} source_text\n   * @param {Lint} lint\n   * @returns {bigint}\n   */\n  context_hash(source_text, lint) {\n    const ptr0 = passStringToWasm0$1(source_text, wasm$1.__wbindgen_malloc, wasm$1.__wbindgen_realloc);\n    const len0 = WASM_VECTOR_LEN$1;\n    _assertClass$1(lint, Lint$1);\n    const ret = wasm$1.linter_context_hash(this.__wbg_ptr, ptr0, len0, lint.__wbg_ptr);\n    return BigInt.asUintN(64, ret);\n  }\n  /**\n   * Export the linter\'s ignored lints as a privacy-respecting JSON list of hashes.\n   * @returns {string}\n   */\n  export_ignored_lints() {\n    let deferred1_0;\n    let deferred1_1;\n    try {\n      const ret = wasm$1.linter_export_ignored_lints(this.__wbg_ptr);\n      deferred1_0 = ret[0];\n      deferred1_1 = ret[1];\n      return getStringFromWasm0$1(ret[0], ret[1]);\n    } finally {\n      wasm$1.__wbindgen_free(deferred1_0, deferred1_1, 1);\n    }\n  }\n  /**\n   * Export words from the dictionary.\n   * Note: this will only return words previously added by [`Self::import_words`].\n   * @returns {string[]}\n   */\n  export_words() {\n    const ret = wasm$1.linter_export_words(this.__wbg_ptr);\n    var v1 = getArrayJsValueFromWasm0$1(ret[0], ret[1]);\n    wasm$1.__wbindgen_free(ret[0], ret[1] * 4, 4);\n    return v1;\n  }\n  /**\n   * @returns {string}\n   */\n  generate_stats_file() {\n    let deferred1_0;\n    let deferred1_1;\n    try {\n      const ret = wasm$1.linter_generate_stats_file(this.__wbg_ptr);\n      deferred1_0 = ret[0];\n      deferred1_1 = ret[1];\n      return getStringFromWasm0$1(ret[0], ret[1]);\n    } finally {\n      wasm$1.__wbindgen_free(deferred1_0, deferred1_1, 1);\n    }\n  }\n  /**\n   * Get the dialect this struct was constructed for.\n   * @returns {Dialect}\n   */\n  get_dialect() {\n    const ret = wasm$1.linter_get_dialect(this.__wbg_ptr);\n    return ret;\n  }\n  /**\n   * @returns {string}\n   */\n  get_lint_config_as_json() {\n    let deferred1_0;\n    let deferred1_1;\n    try {\n      const ret = wasm$1.linter_get_lint_config_as_json(this.__wbg_ptr);\n      deferred1_0 = ret[0];\n      deferred1_1 = ret[1];\n      return getStringFromWasm0$1(ret[0], ret[1]);\n    } finally {\n      wasm$1.__wbindgen_free(deferred1_0, deferred1_1, 1);\n    }\n  }\n  /**\n   * @returns {any}\n   */\n  get_lint_config_as_object() {\n    const ret = wasm$1.linter_get_lint_config_as_object(this.__wbg_ptr);\n    return ret;\n  }\n  /**\n   * Get a JSON map containing the descriptions of all the linting rules, formatted as Markdown.\n   * @returns {string}\n   */\n  get_lint_descriptions_as_json() {\n    let deferred1_0;\n    let deferred1_1;\n    try {\n      const ret = wasm$1.linter_get_lint_descriptions_as_json(this.__wbg_ptr);\n      deferred1_0 = ret[0];\n      deferred1_1 = ret[1];\n      return getStringFromWasm0$1(ret[0], ret[1]);\n    } finally {\n      wasm$1.__wbindgen_free(deferred1_0, deferred1_1, 1);\n    }\n  }\n  /**\n   * Get a Record containing the descriptions of all the linting rules, formatted as Markdown.\n   * @returns {any}\n   */\n  get_lint_descriptions_as_object() {\n    const ret = wasm$1.linter_get_lint_descriptions_as_object(this.__wbg_ptr);\n    return ret;\n  }\n  /**\n   * Get a JSON map containing the descriptions of all the linting rules, formatted as HTML.\n   * @returns {string}\n   */\n  get_lint_descriptions_html_as_json() {\n    let deferred1_0;\n    let deferred1_1;\n    try {\n      const ret = wasm$1.linter_get_lint_descriptions_html_as_json(this.__wbg_ptr);\n      deferred1_0 = ret[0];\n      deferred1_1 = ret[1];\n      return getStringFromWasm0$1(ret[0], ret[1]);\n    } finally {\n      wasm$1.__wbindgen_free(deferred1_0, deferred1_1, 1);\n    }\n  }\n  /**\n   * Get a Record containing the descriptions of all the linting rules, formatted as HTML.\n   * @returns {any}\n   */\n  get_lint_descriptions_html_as_object() {\n    const ret = wasm$1.linter_get_lint_descriptions_html_as_object(this.__wbg_ptr);\n    return ret;\n  }\n  /**\n   * @returns {string}\n   */\n  get_structured_lint_config_as_json() {\n    let deferred1_0;\n    let deferred1_1;\n    try {\n      const ret = wasm$1.linter_get_structured_lint_config_as_json(this.__wbg_ptr);\n      deferred1_0 = ret[0];\n      deferred1_1 = ret[1];\n      return getStringFromWasm0$1(ret[0], ret[1]);\n    } finally {\n      wasm$1.__wbindgen_free(deferred1_0, deferred1_1, 1);\n    }\n  }\n  /**\n   * @returns {any}\n   */\n  get_structured_lint_config_as_object() {\n    const ret = wasm$1.linter_get_structured_lint_config_as_object(this.__wbg_ptr);\n    return ret;\n  }\n  /**\n   * Add a specific context hash to the ignored lints list.\n   * @param {BigUint64Array} hashes\n   */\n  ignore_hashes(hashes) {\n    const ptr0 = passArray64ToWasm0$1(hashes, wasm$1.__wbindgen_malloc);\n    const len0 = WASM_VECTOR_LEN$1;\n    wasm$1.linter_ignore_hashes(this.__wbg_ptr, ptr0, len0);\n  }\n  /**\n   * @param {string} source_text\n   * @param {Lint[]} lints\n   */\n  ignore_lints(source_text, lints) {\n    const ptr0 = passStringToWasm0$1(source_text, wasm$1.__wbindgen_malloc, wasm$1.__wbindgen_realloc);\n    const len0 = WASM_VECTOR_LEN$1;\n    const ptr1 = passArrayJsValueToWasm0$1(lints, wasm$1.__wbindgen_malloc);\n    const len1 = WASM_VECTOR_LEN$1;\n    wasm$1.linter_ignore_lints(this.__wbg_ptr, ptr0, len0, ptr1, len1);\n  }\n  /**\n   * Import into the linter\'s ignored lints from a privacy-respecting JSON list of hashes.\n   * @param {string} json\n   */\n  import_ignored_lints(json) {\n    const ptr0 = passStringToWasm0$1(json, wasm$1.__wbindgen_malloc, wasm$1.__wbindgen_realloc);\n    const len0 = WASM_VECTOR_LEN$1;\n    const ret = wasm$1.linter_import_ignored_lints(this.__wbg_ptr, ptr0, len0);\n    if (ret[1]) {\n      throw takeFromExternrefTable0$1(ret[0]);\n    }\n  }\n  /**\n   * @param {string} file\n   */\n  import_stats_file(file) {\n    const ptr0 = passStringToWasm0$1(file, wasm$1.__wbindgen_malloc, wasm$1.__wbindgen_realloc);\n    const len0 = WASM_VECTOR_LEN$1;\n    const ret = wasm$1.linter_import_stats_file(this.__wbg_ptr, ptr0, len0);\n    if (ret[1]) {\n      throw takeFromExternrefTable0$1(ret[0]);\n    }\n  }\n  /**\n   * Load a Weirpack from raw bytes, merging its rules into the current linter.\n   * Returns test failures if any are found, and does not import in that case.\n   * @param {Uint8Array} bytes\n   * @returns {any}\n   */\n  import_weirpack(bytes) {\n    const ptr0 = passArray8ToWasm0$1(bytes, wasm$1.__wbindgen_malloc);\n    const len0 = WASM_VECTOR_LEN$1;\n    const ret = wasm$1.linter_import_weirpack(this.__wbg_ptr, ptr0, len0);\n    if (ret[2]) {\n      throw takeFromExternrefTable0$1(ret[1]);\n    }\n    return takeFromExternrefTable0$1(ret[0]);\n  }\n  /**\n   * Import words into the dictionary.\n   * @param {string[]} additional_words\n   */\n  import_words(additional_words) {\n    const ptr0 = passArrayJsValueToWasm0$1(additional_words, wasm$1.__wbindgen_malloc);\n    const len0 = WASM_VECTOR_LEN$1;\n    wasm$1.linter_import_words(this.__wbg_ptr, ptr0, len0);\n  }\n  /**\n   * Helper method to quickly check if a plain string is likely intended to be English\n   * @param {string} text\n   * @returns {boolean}\n   */\n  is_likely_english(text) {\n    const ptr0 = passStringToWasm0$1(text, wasm$1.__wbindgen_malloc, wasm$1.__wbindgen_realloc);\n    const len0 = WASM_VECTOR_LEN$1;\n    const ret = wasm$1.linter_is_likely_english(this.__wbg_ptr, ptr0, len0);\n    return ret !== 0;\n  }\n  /**\n   * Helper method to remove non-English text from a plain English document.\n   * @param {string} text\n   * @returns {string}\n   */\n  isolate_english(text) {\n    let deferred2_0;\n    let deferred2_1;\n    try {\n      const ptr0 = passStringToWasm0$1(text, wasm$1.__wbindgen_malloc, wasm$1.__wbindgen_realloc);\n      const len0 = WASM_VECTOR_LEN$1;\n      const ret = wasm$1.linter_isolate_english(this.__wbg_ptr, ptr0, len0);\n      deferred2_0 = ret[0];\n      deferred2_1 = ret[1];\n      return getStringFromWasm0$1(ret[0], ret[1]);\n    } finally {\n      wasm$1.__wbindgen_free(deferred2_0, deferred2_1, 1);\n    }\n  }\n  /**\n   * Perform the configured linting on the provided text.\n   *\n   * If the provided regex mask cannot be parsed, this method will return an empty array.\n   * @param {string} text\n   * @param {Language} language\n   * @param {boolean} all_headings\n   * @param {string | null | undefined} regex_mask\n   * @param {boolean} dedup\n   * @param {boolean} isolate_english\n   * @returns {Lint[]}\n   */\n  lint(text, language, all_headings, regex_mask, dedup, isolate_english) {\n    const ptr0 = passStringToWasm0$1(text, wasm$1.__wbindgen_malloc, wasm$1.__wbindgen_realloc);\n    const len0 = WASM_VECTOR_LEN$1;\n    var ptr1 = isLikeNone$1(regex_mask) ? 0 : passStringToWasm0$1(regex_mask, wasm$1.__wbindgen_malloc, wasm$1.__wbindgen_realloc);\n    var len1 = WASM_VECTOR_LEN$1;\n    const ret = wasm$1.linter_lint(this.__wbg_ptr, ptr0, len0, language, all_headings, ptr1, len1, dedup, isolate_english);\n    var v3 = getArrayJsValueFromWasm0$1(ret[0], ret[1]);\n    wasm$1.__wbindgen_free(ret[0], ret[1] * 4, 4);\n    return v3;\n  }\n  /**\n   * Construct a new `Linter`.\n   * Note that this can mean constructing the curated dictionary, which is the most expensive operation\n   * in Harper.\n   * @param {Dialect} dialect\n   * @returns {Linter}\n   */\n  static new(dialect) {\n    const ret = wasm$1.linter_new(dialect);\n    return Linter.__wrap(ret);\n  }\n  /**\n   * @param {string} text\n   * @param {Language} language\n   * @param {boolean} all_headings\n   * @param {string | null | undefined} regex_mask\n   * @param {boolean} dedup\n   * @param {boolean} isolate_english\n   * @returns {OrganizedGroup[]}\n   */\n  organized_lints(text, language, all_headings, regex_mask, dedup, isolate_english) {\n    const ptr0 = passStringToWasm0$1(text, wasm$1.__wbindgen_malloc, wasm$1.__wbindgen_realloc);\n    const len0 = WASM_VECTOR_LEN$1;\n    var ptr1 = isLikeNone$1(regex_mask) ? 0 : passStringToWasm0$1(regex_mask, wasm$1.__wbindgen_malloc, wasm$1.__wbindgen_realloc);\n    var len1 = WASM_VECTOR_LEN$1;\n    const ret = wasm$1.linter_organized_lints(this.__wbg_ptr, ptr0, len0, language, all_headings, ptr1, len1, dedup, isolate_english);\n    var v3 = getArrayJsValueFromWasm0$1(ret[0], ret[1]);\n    wasm$1.__wbindgen_free(ret[0], ret[1] * 4, 4);\n    return v3;\n  }\n  /**\n   * @param {string} json\n   */\n  set_lint_config_from_json(json) {\n    const ptr0 = passStringToWasm0$1(json, wasm$1.__wbindgen_malloc, wasm$1.__wbindgen_realloc);\n    const len0 = WASM_VECTOR_LEN$1;\n    const ret = wasm$1.linter_set_lint_config_from_json(this.__wbg_ptr, ptr0, len0);\n    if (ret[1]) {\n      throw takeFromExternrefTable0$1(ret[0]);\n    }\n  }\n  /**\n   * @param {any} object\n   */\n  set_lint_config_from_object(object) {\n    const ret = wasm$1.linter_set_lint_config_from_object(this.__wbg_ptr, object);\n    if (ret[1]) {\n      throw takeFromExternrefTable0$1(ret[0]);\n    }\n  }\n  /**\n   * @param {bigint | null} [start_time]\n   * @param {bigint | null} [end_time]\n   * @returns {any}\n   */\n  summarize_stats(start_time, end_time) {\n    const ret = wasm$1.linter_summarize_stats(this.__wbg_ptr, !isLikeNone$1(start_time), isLikeNone$1(start_time) ? BigInt(0) : start_time, !isLikeNone$1(end_time), isLikeNone$1(end_time) ? BigInt(0) : end_time);\n    return ret;\n  }\n};\nif (Symbol.dispose) Linter$1.prototype[Symbol.dispose] = Linter$1.prototype.free;\nlet OrganizedGroup$1 = class OrganizedGroup {\n  static __wrap(ptr) {\n    const obj = Object.create(OrganizedGroup.prototype);\n    obj.__wbg_ptr = ptr;\n    OrganizedGroupFinalization$1.register(obj, obj.__wbg_ptr, obj);\n    return obj;\n  }\n  __destroy_into_raw() {\n    const ptr = this.__wbg_ptr;\n    this.__wbg_ptr = 0;\n    OrganizedGroupFinalization$1.unregister(this);\n    return ptr;\n  }\n  free() {\n    const ptr = this.__destroy_into_raw();\n    wasm$1.__wbg_organizedgroup_free(ptr, 0);\n  }\n  /**\n   * @returns {string}\n   */\n  get group() {\n    let deferred1_0;\n    let deferred1_1;\n    try {\n      const ret = wasm$1.__wbg_get_organizedgroup_group(this.__wbg_ptr);\n      deferred1_0 = ret[0];\n      deferred1_1 = ret[1];\n      return getStringFromWasm0$1(ret[0], ret[1]);\n    } finally {\n      wasm$1.__wbindgen_free(deferred1_0, deferred1_1, 1);\n    }\n  }\n  /**\n   * @returns {Lint[]}\n   */\n  get lints() {\n    const ret = wasm$1.__wbg_get_organizedgroup_lints(this.__wbg_ptr);\n    var v1 = getArrayJsValueFromWasm0$1(ret[0], ret[1]);\n    wasm$1.__wbindgen_free(ret[0], ret[1] * 4, 4);\n    return v1;\n  }\n  /**\n   * @param {string} arg0\n   */\n  set group(arg0) {\n    const ptr0 = passStringToWasm0$1(arg0, wasm$1.__wbindgen_malloc, wasm$1.__wbindgen_realloc);\n    const len0 = WASM_VECTOR_LEN$1;\n    wasm$1.__wbg_set_organizedgroup_group(this.__wbg_ptr, ptr0, len0);\n  }\n  /**\n   * @param {Lint[]} arg0\n   */\n  set lints(arg0) {\n    const ptr0 = passArrayJsValueToWasm0$1(arg0, wasm$1.__wbindgen_malloc);\n    const len0 = WASM_VECTOR_LEN$1;\n    wasm$1.__wbg_set_organizedgroup_lints(this.__wbg_ptr, ptr0, len0);\n  }\n};\nif (Symbol.dispose) OrganizedGroup$1.prototype[Symbol.dispose] = OrganizedGroup$1.prototype.free;\nlet Span$1 = class Span {\n  static __wrap(ptr) {\n    const obj = Object.create(Span.prototype);\n    obj.__wbg_ptr = ptr;\n    SpanFinalization$1.register(obj, obj.__wbg_ptr, obj);\n    return obj;\n  }\n  __destroy_into_raw() {\n    const ptr = this.__wbg_ptr;\n    this.__wbg_ptr = 0;\n    SpanFinalization$1.unregister(this);\n    return ptr;\n  }\n  free() {\n    const ptr = this.__destroy_into_raw();\n    wasm$1.__wbg_span_free(ptr, 0);\n  }\n  /**\n   * @returns {number}\n   */\n  get end() {\n    const ret = wasm$1.__wbg_get_span_end(this.__wbg_ptr);\n    return ret >>> 0;\n  }\n  /**\n   * @returns {number}\n   */\n  get start() {\n    const ret = wasm$1.__wbg_get_span_start(this.__wbg_ptr);\n    return ret >>> 0;\n  }\n  /**\n   * @param {number} arg0\n   */\n  set end(arg0) {\n    wasm$1.__wbg_set_span_end(this.__wbg_ptr, arg0);\n  }\n  /**\n   * @param {number} arg0\n   */\n  set start(arg0) {\n    wasm$1.__wbg_set_span_start(this.__wbg_ptr, arg0);\n  }\n  /**\n   * @param {string} json\n   * @returns {Span}\n   */\n  static from_json(json) {\n    const ptr0 = passStringToWasm0$1(json, wasm$1.__wbindgen_malloc, wasm$1.__wbindgen_realloc);\n    const len0 = WASM_VECTOR_LEN$1;\n    const ret = wasm$1.span_from_json(ptr0, len0);\n    if (ret[2]) {\n      throw takeFromExternrefTable0$1(ret[1]);\n    }\n    return Span.__wrap(ret[0]);\n  }\n  /**\n   * @returns {boolean}\n   */\n  is_empty() {\n    const ret = wasm$1.span_is_empty(this.__wbg_ptr);\n    return ret !== 0;\n  }\n  /**\n   * @returns {number}\n   */\n  len() {\n    const ret = wasm$1.span_len(this.__wbg_ptr);\n    return ret >>> 0;\n  }\n  /**\n   * @param {number} start\n   * @param {number} end\n   * @returns {Span}\n   */\n  static new(start, end) {\n    const ret = wasm$1.span_new(start, end);\n    return Span.__wrap(ret);\n  }\n  /**\n   * @returns {string}\n   */\n  to_json() {\n    let deferred1_0;\n    let deferred1_1;\n    try {\n      const ret = wasm$1.span_to_json(this.__wbg_ptr);\n      deferred1_0 = ret[0];\n      deferred1_1 = ret[1];\n      return getStringFromWasm0$1(ret[0], ret[1]);\n    } finally {\n      wasm$1.__wbindgen_free(deferred1_0, deferred1_1, 1);\n    }\n  }\n};\nif (Symbol.dispose) Span$1.prototype[Symbol.dispose] = Span$1.prototype.free;\nlet Suggestion$1 = class Suggestion {\n  static __wrap(ptr) {\n    const obj = Object.create(Suggestion.prototype);\n    obj.__wbg_ptr = ptr;\n    SuggestionFinalization$1.register(obj, obj.__wbg_ptr, obj);\n    return obj;\n  }\n  __destroy_into_raw() {\n    const ptr = this.__wbg_ptr;\n    this.__wbg_ptr = 0;\n    SuggestionFinalization$1.unregister(this);\n    return ptr;\n  }\n  free() {\n    const ptr = this.__destroy_into_raw();\n    wasm$1.__wbg_suggestion_free(ptr, 0);\n  }\n  /**\n   * @param {string} json\n   * @returns {Suggestion}\n   */\n  static from_json(json) {\n    const ptr0 = passStringToWasm0$1(json, wasm$1.__wbindgen_malloc, wasm$1.__wbindgen_realloc);\n    const len0 = WASM_VECTOR_LEN$1;\n    const ret = wasm$1.suggestion_from_json(ptr0, len0);\n    if (ret[2]) {\n      throw takeFromExternrefTable0$1(ret[1]);\n    }\n    return Suggestion.__wrap(ret[0]);\n  }\n  /**\n   * Get the text that is going to replace the problematic section.\n   * If [`Self::kind`] is `SuggestionKind::Remove`, this will return an empty\n   * string.\n   * @returns {string}\n   */\n  get_replacement_text() {\n    let deferred1_0;\n    let deferred1_1;\n    try {\n      const ret = wasm$1.suggestion_get_replacement_text(this.__wbg_ptr);\n      deferred1_0 = ret[0];\n      deferred1_1 = ret[1];\n      return getStringFromWasm0$1(ret[0], ret[1]);\n    } finally {\n      wasm$1.__wbindgen_free(deferred1_0, deferred1_1, 1);\n    }\n  }\n  /**\n   * @returns {SuggestionKind}\n   */\n  kind() {\n    const ret = wasm$1.suggestion_kind(this.__wbg_ptr);\n    return ret;\n  }\n  /**\n   * @returns {string}\n   */\n  to_json() {\n    let deferred1_0;\n    let deferred1_1;\n    try {\n      const ret = wasm$1.suggestion_to_json(this.__wbg_ptr);\n      deferred1_0 = ret[0];\n      deferred1_1 = ret[1];\n      return getStringFromWasm0$1(ret[0], ret[1]);\n    } finally {\n      wasm$1.__wbindgen_free(deferred1_0, deferred1_1, 1);\n    }\n  }\n};\nif (Symbol.dispose) Suggestion$1.prototype[Symbol.dispose] = Suggestion$1.prototype.free;\nconst SuggestionKind$1 = Object.freeze({\n  /**\n   * Replace the problematic text.\n   */\n  Replace: 0,\n  "0": "Replace",\n  /**\n   * Remove the problematic text.\n   */\n  Remove: 1,\n  "1": "Remove",\n  /**\n   * Insert additional text after the error.\n   */\n  InsertAfter: 2,\n  "2": "InsertAfter"\n});\nfunction get_default_lint_config$1() {\n  const ret = wasm$1.get_default_lint_config();\n  return ret;\n}\nfunction get_default_lint_config_as_json$1() {\n  let deferred1_0;\n  let deferred1_1;\n  try {\n    const ret = wasm$1.get_default_lint_config_as_json();\n    deferred1_0 = ret[0];\n    deferred1_1 = ret[1];\n    return getStringFromWasm0$1(ret[0], ret[1]);\n  } finally {\n    wasm$1.__wbindgen_free(deferred1_0, deferred1_1, 1);\n  }\n}\nfunction setup$1() {\n  wasm$1.setup();\n}\nfunction to_title_case$1(text) {\n  let deferred2_0;\n  let deferred2_1;\n  try {\n    const ptr0 = passStringToWasm0$1(text, wasm$1.__wbindgen_malloc, wasm$1.__wbindgen_realloc);\n    const len0 = WASM_VECTOR_LEN$1;\n    const ret = wasm$1.to_title_case(ptr0, len0);\n    deferred2_0 = ret[0];\n    deferred2_1 = ret[1];\n    return getStringFromWasm0$1(ret[0], ret[1]);\n  } finally {\n    wasm$1.__wbindgen_free(deferred2_0, deferred2_1, 1);\n  }\n}\nfunction __wbg_get_imports$1() {\n  const import0 = {\n    __proto__: null,\n    __wbg_Error_30c8987f7c2ed4e2: function(arg0, arg1) {\n      const ret = Error(getStringFromWasm0$1(arg0, arg1));\n      return ret;\n    },\n    __wbg_String_8564e559799eccda: function(arg0, arg1) {\n      const ret = String(arg1);\n      const ptr1 = passStringToWasm0$1(ret, wasm$1.__wbindgen_malloc, wasm$1.__wbindgen_realloc);\n      const len1 = WASM_VECTOR_LEN$1;\n      getDataViewMemory0$1().setInt32(arg0 + 4 * 1, len1, true);\n      getDataViewMemory0$1().setInt32(arg0 + 4 * 0, ptr1, true);\n    },\n    __wbg___wbindgen_boolean_get_5b446f51afd21013: function(arg0) {\n      const v = arg0;\n      const ret = typeof v === "boolean" ? v : void 0;\n      return isLikeNone$1(ret) ? 16777215 : ret ? 1 : 0;\n    },\n    __wbg___wbindgen_debug_string_4687d8d8c2017d52: function(arg0, arg1) {\n      const ret = debugString$1(arg1);\n      const ptr1 = passStringToWasm0$1(ret, wasm$1.__wbindgen_malloc, wasm$1.__wbindgen_realloc);\n      const len1 = WASM_VECTOR_LEN$1;\n      getDataViewMemory0$1().setInt32(arg0 + 4 * 1, len1, true);\n      getDataViewMemory0$1().setInt32(arg0 + 4 * 0, ptr1, true);\n    },\n    __wbg___wbindgen_is_function_1f9d30630b8b1d3d: function(arg0) {\n      const ret = typeof arg0 === "function";\n      return ret;\n    },\n    __wbg___wbindgen_is_object_3c45d4f2dde4e749: function(arg0) {\n      const val = arg0;\n      const ret = typeof val === "object" && val !== null;\n      return ret;\n    },\n    __wbg___wbindgen_is_string_90b56bc79aad6f6c: function(arg0) {\n      const ret = typeof arg0 === "string";\n      return ret;\n    },\n    __wbg___wbindgen_jsval_loose_eq_677f21e468d6b461: function(arg0, arg1) {\n      const ret = arg0 == arg1;\n      return ret;\n    },\n    __wbg___wbindgen_number_get_2e0e7dee9f701a71: function(arg0, arg1) {\n      const obj = arg1;\n      const ret = typeof obj === "number" ? obj : void 0;\n      getDataViewMemory0$1().setFloat64(arg0 + 8 * 1, isLikeNone$1(ret) ? 0 : ret, true);\n      getDataViewMemory0$1().setInt32(arg0 + 4 * 0, !isLikeNone$1(ret), true);\n    },\n    __wbg___wbindgen_string_get_0380ccaa2f57f0d9: function(arg0, arg1) {\n      const obj = arg1;\n      const ret = typeof obj === "string" ? obj : void 0;\n      var ptr1 = isLikeNone$1(ret) ? 0 : passStringToWasm0$1(ret, wasm$1.__wbindgen_malloc, wasm$1.__wbindgen_realloc);\n      var len1 = WASM_VECTOR_LEN$1;\n      getDataViewMemory0$1().setInt32(arg0 + 4 * 1, len1, true);\n      getDataViewMemory0$1().setInt32(arg0 + 4 * 0, ptr1, true);\n    },\n    __wbg___wbindgen_throw_41e9ee4f547fc59a: function(arg0, arg1) {\n      throw new Error(getStringFromWasm0$1(arg0, arg1));\n    },\n    __wbg_call_6137034ef55c9d0f: function() {\n      return handleError$1(function(arg0, arg1) {\n        const ret = arg0.call(arg1);\n        return ret;\n      }, arguments);\n    },\n    __wbg_done_b41a1d26cdb37fb6: function(arg0) {\n      const ret = arg0.done;\n      return ret;\n    },\n    __wbg_entries_fb6397112b1de25f: function(arg0) {\n      const ret = Object.entries(arg0);\n      return ret;\n    },\n    __wbg_error_757e9472f8410341: function(arg0, arg1) {\n      let deferred0_0;\n      let deferred0_1;\n      try {\n        deferred0_0 = arg0;\n        deferred0_1 = arg1;\n        console.error(getStringFromWasm0$1(arg0, arg1));\n      } finally {\n        wasm$1.__wbindgen_free(deferred0_0, deferred0_1, 1);\n      }\n    },\n    __wbg_getRandomValues_973dabfb0ad1769f: function() {\n      return handleError$1(function(arg0, arg1) {\n        globalThis.crypto.getRandomValues(getArrayU8FromWasm0$1(arg0, arg1));\n      }, arguments);\n    },\n    __wbg_getRandomValues_a608c4436c19407a: function() {\n      return handleError$1(function(arg0, arg1) {\n        globalThis.crypto.getRandomValues(getArrayU8FromWasm0$1(arg0, arg1));\n      }, arguments);\n    },\n    __wbg_getTime_f5a55efff2585d5d: function(arg0) {\n      const ret = arg0.getTime();\n      return ret;\n    },\n    __wbg_get_658f6698067d9515: function() {\n      return handleError$1(function(arg0, arg1) {\n        const ret = Reflect.get(arg0, arg1);\n        return ret;\n      }, arguments);\n    },\n    __wbg_get_6c896e0571ddae51: function(arg0, arg1) {\n      const ret = arg0[arg1 >>> 0];\n      return ret;\n    },\n    __wbg_get_unchecked_288889d017702237: function(arg0, arg1) {\n      const ret = arg0[arg1 >>> 0];\n      return ret;\n    },\n    __wbg_instanceof_ArrayBuffer_a99f175873e5d9b8: function(arg0) {\n      let result;\n      try {\n        result = arg0 instanceof ArrayBuffer;\n      } catch (_) {\n        result = false;\n      }\n      const ret = result;\n      return ret;\n    },\n    __wbg_instanceof_Uint8Array_828cef2aaacafc31: function(arg0) {\n      let result;\n      try {\n        result = arg0 instanceof Uint8Array;\n      } catch (_) {\n        result = false;\n      }\n      const ret = result;\n      return ret;\n    },\n    __wbg_iterator_e3c31c892080e444: function() {\n      const ret = Symbol.iterator;\n      return ret;\n    },\n    __wbg_length_7f3c00c40364105e: function(arg0) {\n      const ret = arg0.length;\n      return ret;\n    },\n    __wbg_length_d4bdea10311bd9cf: function(arg0) {\n      const ret = arg0.length;\n      return ret;\n    },\n    __wbg_lint_new: function(arg0) {\n      const ret = Lint$1.__wrap(arg0);\n      return ret;\n    },\n    __wbg_lint_unwrap: function(arg0) {\n      const ret = Lint$1.__unwrap(arg0);\n      return ret;\n    },\n    __wbg_log_1f8cbb01c83d06c2: function(arg0, arg1, arg2, arg3, arg4, arg5, arg6, arg7) {\n      let deferred0_0;\n      let deferred0_1;\n      try {\n        deferred0_0 = arg0;\n        deferred0_1 = arg1;\n        console.log(getStringFromWasm0$1(arg0, arg1), getStringFromWasm0$1(arg2, arg3), getStringFromWasm0$1(arg4, arg5), getStringFromWasm0$1(arg6, arg7));\n      } finally {\n        wasm$1.__wbindgen_free(deferred0_0, deferred0_1, 1);\n      }\n    },\n    __wbg_log_a54ca6b45e09078a: function(arg0, arg1) {\n      let deferred0_0;\n      let deferred0_1;\n      try {\n        deferred0_0 = arg0;\n        deferred0_1 = arg1;\n        console.log(getStringFromWasm0$1(arg0, arg1));\n      } finally {\n        wasm$1.__wbindgen_free(deferred0_0, deferred0_1, 1);\n      }\n    },\n    __wbg_mark_6b7f03786f5e4d61: function(arg0, arg1) {\n      performance.mark(getStringFromWasm0$1(arg0, arg1));\n    },\n    __wbg_measure_0e21b33a1c6e3a29: function() {\n      return handleError$1(function(arg0, arg1, arg2, arg3) {\n        let deferred0_0;\n        let deferred0_1;\n        let deferred1_0;\n        let deferred1_1;\n        try {\n          deferred0_0 = arg0;\n          deferred0_1 = arg1;\n          deferred1_0 = arg2;\n          deferred1_1 = arg3;\n          performance.measure(getStringFromWasm0$1(arg0, arg1), getStringFromWasm0$1(arg2, arg3));\n        } finally {\n          wasm$1.__wbindgen_free(deferred0_0, deferred0_1, 1);\n          wasm$1.__wbindgen_free(deferred1_0, deferred1_1, 1);\n        }\n      }, arguments);\n    },\n    __wbg_new_0_72d020f0c63443d4: function() {\n      const ret = /* @__PURE__ */ new Date();\n      return ret;\n    },\n    __wbg_new_1dbf7428bba60a42: function(arg0) {\n      const ret = new Uint8Array(arg0);\n      return ret;\n    },\n    __wbg_new_227d7c05414eb861: function() {\n      const ret = new Error();\n      return ret;\n    },\n    __wbg_new_28744009d011f847: function() {\n      const ret = /* @__PURE__ */ new Map();\n      return ret;\n    },\n    __wbg_new_617a8cdb8bb1130e: function() {\n      const ret = new Object();\n      return ret;\n    },\n    __wbg_new_ee2291f50781bf1d: function() {\n      const ret = new Array();\n      return ret;\n    },\n    __wbg_next_33784799010f1bbe: function(arg0) {\n      const ret = arg0.next;\n      return ret;\n    },\n    __wbg_next_f4aac29c42af995c: function() {\n      return handleError$1(function(arg0) {\n        const ret = arg0.next();\n        return ret;\n      }, arguments);\n    },\n    __wbg_organizedgroup_new: function(arg0) {\n      const ret = OrganizedGroup$1.__wrap(arg0);\n      return ret;\n    },\n    __wbg_prototypesetcall_bc27214492979395: function(arg0, arg1, arg2) {\n      Uint8Array.prototype.set.call(getArrayU8FromWasm0$1(arg0, arg1), arg2);\n    },\n    __wbg_set_6ae97e73113c4f0b: function(arg0, arg1, arg2) {\n      const ret = arg0.set(arg1, arg2);\n      return ret;\n    },\n    __wbg_set_6be42768c690e380: function(arg0, arg1, arg2) {\n      arg0[arg1] = arg2;\n    },\n    __wbg_set_bea140a88be9b277: function(arg0, arg1, arg2) {\n      arg0[arg1 >>> 0] = arg2;\n    },\n    __wbg_stack_3b0d974bbf31e44f: function(arg0, arg1) {\n      const ret = arg1.stack;\n      const ptr1 = passStringToWasm0$1(ret, wasm$1.__wbindgen_malloc, wasm$1.__wbindgen_realloc);\n      const len1 = WASM_VECTOR_LEN$1;\n      getDataViewMemory0$1().setInt32(arg0 + 4 * 1, len1, true);\n      getDataViewMemory0$1().setInt32(arg0 + 4 * 0, ptr1, true);\n    },\n    __wbg_suggestion_new: function(arg0) {\n      const ret = Suggestion$1.__wrap(arg0);\n      return ret;\n    },\n    __wbg_value_f3c585ee8f5ba40c: function(arg0) {\n      const ret = arg0.value;\n      return ret;\n    },\n    __wbindgen_generic_0000000000000001: function(arg0) {\n      const ret = arg0;\n      return ret;\n    },\n    __wbindgen_generic_0000000000000002: function(arg0, arg1) {\n      const ret = getStringFromWasm0$1(arg0, arg1);\n      return ret;\n    },\n    __wbindgen_init_externref_table: function() {\n      const table = wasm$1.__wbindgen_externrefs;\n      const offset = table.grow(4);\n      table.set(0, void 0);\n      table.set(offset + 0, void 0);\n      table.set(offset + 1, null);\n      table.set(offset + 2, true);\n      table.set(offset + 3, false);\n    }\n  };\n  return {\n    __proto__: null,\n    "./harper_wasm_slim_bg.js": import0\n  };\n}\nconst LintFinalization$1 = typeof FinalizationRegistry === "undefined" ? { register: () => {\n}, unregister: () => {\n} } : new FinalizationRegistry((ptr) => wasm$1.__wbg_lint_free(ptr, 1));\nconst LinterFinalization$1 = typeof FinalizationRegistry === "undefined" ? { register: () => {\n}, unregister: () => {\n} } : new FinalizationRegistry((ptr) => wasm$1.__wbg_linter_free(ptr, 1));\nconst OrganizedGroupFinalization$1 = typeof FinalizationRegistry === "undefined" ? { register: () => {\n}, unregister: () => {\n} } : new FinalizationRegistry((ptr) => wasm$1.__wbg_organizedgroup_free(ptr, 1));\nconst SpanFinalization$1 = typeof FinalizationRegistry === "undefined" ? { register: () => {\n}, unregister: () => {\n} } : new FinalizationRegistry((ptr) => wasm$1.__wbg_span_free(ptr, 1));\nconst SuggestionFinalization$1 = typeof FinalizationRegistry === "undefined" ? { register: () => {\n}, unregister: () => {\n} } : new FinalizationRegistry((ptr) => wasm$1.__wbg_suggestion_free(ptr, 1));\nfunction addToExternrefTable0$1(obj) {\n  const idx = wasm$1.__externref_table_alloc();\n  wasm$1.__wbindgen_externrefs.set(idx, obj);\n  return idx;\n}\nfunction _assertClass$1(instance, klass) {\n  if (!(instance instanceof klass)) {\n    throw new Error(`expected instance of ${klass.name}`);\n  }\n}\nfunction debugString$1(val) {\n  const type = typeof val;\n  if (type == "number" || type == "boolean" || val == null) {\n    return `${val}`;\n  }\n  if (type == "string") {\n    return `"${val}"`;\n  }\n  if (type == "symbol") {\n    const description = val.description;\n    if (description == null) {\n      return "Symbol";\n    } else {\n      return `Symbol(${description})`;\n    }\n  }\n  if (type == "function") {\n    const name = val.name;\n    if (typeof name == "string" && name.length > 0) {\n      return `Function(${name})`;\n    } else {\n      return "Function";\n    }\n  }\n  if (Array.isArray(val)) {\n    const length = val.length;\n    let debug = "[";\n    if (length > 0) {\n      debug += debugString$1(val[0]);\n    }\n    for (let i = 1; i < length; i++) {\n      debug += ", " + debugString$1(val[i]);\n    }\n    debug += "]";\n    return debug;\n  }\n  const builtInMatches = /\\[object ([^\\]]+)\\]/.exec(toString.call(val));\n  let className;\n  if (builtInMatches && builtInMatches.length > 1) {\n    className = builtInMatches[1];\n  } else {\n    return toString.call(val);\n  }\n  if (className == "Object") {\n    try {\n      return "Object(" + JSON.stringify(val) + ")";\n    } catch (_) {\n      return "Object";\n    }\n  }\n  if (val instanceof Error) {\n    return `${val.name}: ${val.message}\n${val.stack}`;\n  }\n  return className;\n}\nfunction getArrayJsValueFromWasm0$1(ptr, len) {\n  ptr = ptr >>> 0;\n  const mem = getDataViewMemory0$1();\n  const result = [];\n  for (let i = ptr; i < ptr + 4 * len; i += 4) {\n    result.push(wasm$1.__wbindgen_externrefs.get(mem.getUint32(i, true)));\n  }\n  wasm$1.__externref_drop_slice(ptr, len);\n  return result;\n}\nfunction getArrayU8FromWasm0$1(ptr, len) {\n  ptr = ptr >>> 0;\n  return getUint8ArrayMemory0$1().subarray(ptr / 1, ptr / 1 + len);\n}\nlet cachedBigUint64ArrayMemory0$1 = null;\nfunction getBigUint64ArrayMemory0$1() {\n  if (cachedBigUint64ArrayMemory0$1 === null || cachedBigUint64ArrayMemory0$1.byteLength === 0) {\n    cachedBigUint64ArrayMemory0$1 = new BigUint64Array(wasm$1.memory.buffer);\n  }\n  return cachedBigUint64ArrayMemory0$1;\n}\nlet cachedDataViewMemory0$1 = null;\nfunction getDataViewMemory0$1() {\n  if (cachedDataViewMemory0$1 === null || cachedDataViewMemory0$1.buffer.detached === true || cachedDataViewMemory0$1.buffer.detached === void 0 && cachedDataViewMemory0$1.buffer !== wasm$1.memory.buffer) {\n    cachedDataViewMemory0$1 = new DataView(wasm$1.memory.buffer);\n  }\n  return cachedDataViewMemory0$1;\n}\nfunction getStringFromWasm0$1(ptr, len) {\n  return decodeText$1(ptr >>> 0, len);\n}\nlet cachedUint8ArrayMemory0$1 = null;\nfunction getUint8ArrayMemory0$1() {\n  if (cachedUint8ArrayMemory0$1 === null || cachedUint8ArrayMemory0$1.byteLength === 0) {\n    cachedUint8ArrayMemory0$1 = new Uint8Array(wasm$1.memory.buffer);\n  }\n  return cachedUint8ArrayMemory0$1;\n}\nfunction handleError$1(f, args) {\n  try {\n    return f.apply(this, args);\n  } catch (e) {\n    const idx = addToExternrefTable0$1(e);\n    wasm$1.__wbindgen_exn_store(idx);\n  }\n}\nfunction isLikeNone$1(x) {\n  return x === void 0 || x === null;\n}\nfunction passArray64ToWasm0$1(arg, malloc) {\n  const ptr = malloc(arg.length * 8, 8) >>> 0;\n  getBigUint64ArrayMemory0$1().set(arg, ptr / 8);\n  WASM_VECTOR_LEN$1 = arg.length;\n  return ptr;\n}\nfunction passArray8ToWasm0$1(arg, malloc) {\n  const ptr = malloc(arg.length * 1, 1) >>> 0;\n  getUint8ArrayMemory0$1().set(arg, ptr / 1);\n  WASM_VECTOR_LEN$1 = arg.length;\n  return ptr;\n}\nfunction passArrayJsValueToWasm0$1(array, malloc) {\n  const ptr = malloc(array.length * 4, 4) >>> 0;\n  for (let i = 0; i < array.length; i++) {\n    const add = addToExternrefTable0$1(array[i]);\n    getDataViewMemory0$1().setUint32(ptr + 4 * i, add, true);\n  }\n  WASM_VECTOR_LEN$1 = array.length;\n  return ptr;\n}\nfunction passStringToWasm0$1(arg, malloc, realloc) {\n  if (realloc === void 0) {\n    const buf = cachedTextEncoder$1.encode(arg);\n    const ptr2 = malloc(buf.length, 1) >>> 0;\n    getUint8ArrayMemory0$1().subarray(ptr2, ptr2 + buf.length).set(buf);\n    WASM_VECTOR_LEN$1 = buf.length;\n    return ptr2;\n  }\n  let len = arg.length;\n  let ptr = malloc(len, 1) >>> 0;\n  const mem = getUint8ArrayMemory0$1();\n  let offset = 0;\n  for (; offset < len; offset++) {\n    const code = arg.charCodeAt(offset);\n    if (code > 127) break;\n    mem[ptr + offset] = code;\n  }\n  if (offset !== len) {\n    if (offset !== 0) {\n      arg = arg.slice(offset);\n    }\n    ptr = realloc(ptr, len, len = offset + arg.length * 3, 1) >>> 0;\n    const view = getUint8ArrayMemory0$1().subarray(ptr + offset, ptr + len);\n    const ret = cachedTextEncoder$1.encodeInto(arg, view);\n    offset += ret.written;\n    ptr = realloc(ptr, len, offset, 1) >>> 0;\n  }\n  WASM_VECTOR_LEN$1 = offset;\n  return ptr;\n}\nfunction takeFromExternrefTable0$1(idx) {\n  const value = wasm$1.__wbindgen_externrefs.get(idx);\n  wasm$1.__externref_table_dealloc(idx);\n  return value;\n}\nlet cachedTextDecoder$1 = new TextDecoder("utf-8", { ignoreBOM: true, fatal: true });\ncachedTextDecoder$1.decode();\nconst MAX_SAFARI_DECODE_BYTES$1 = 2146435072;\nlet numBytesDecoded$1 = 0;\nfunction decodeText$1(ptr, len) {\n  numBytesDecoded$1 += len;\n  if (numBytesDecoded$1 >= MAX_SAFARI_DECODE_BYTES$1) {\n    cachedTextDecoder$1 = new TextDecoder("utf-8", { ignoreBOM: true, fatal: true });\n    cachedTextDecoder$1.decode();\n    numBytesDecoded$1 = len;\n  }\n  return cachedTextDecoder$1.decode(getUint8ArrayMemory0$1().subarray(ptr, ptr + len));\n}\nconst cachedTextEncoder$1 = new TextEncoder();\nif (!("encodeInto" in cachedTextEncoder$1)) {\n  cachedTextEncoder$1.encodeInto = function(arg, view) {\n    const buf = cachedTextEncoder$1.encode(arg);\n    view.set(buf);\n    return {\n      read: arg.length,\n      written: buf.length\n    };\n  };\n}\nlet WASM_VECTOR_LEN$1 = 0;\nlet wasm$1;\nfunction __wbg_finalize_init$1(instance, module) {\n  wasm$1 = instance.exports;\n  cachedBigUint64ArrayMemory0$1 = null;\n  cachedDataViewMemory0$1 = null;\n  cachedUint8ArrayMemory0$1 = null;\n  wasm$1.__wbindgen_start();\n  return wasm$1;\n}\nasync function __wbg_load$1(module, imports) {\n  if (typeof Response === "function" && module instanceof Response) {\n    if (!module.ok) {\n      throw new Error(`failed to fetch Wasm: ${module.status} ${module.statusText} fetching \'${module.url}\'`);\n    }\n    if (typeof WebAssembly.instantiateStreaming === "function") {\n      try {\n        return await WebAssembly.instantiateStreaming(module, imports);\n      } catch (e) {\n        const validResponse = expectedResponseType(module.type);\n        if (validResponse && module.headers.get("Content-Type") !== "application/wasm") {\n          console.warn("`WebAssembly.instantiateStreaming` failed because your server does not serve Wasm with `application/wasm` MIME type. Falling back to `WebAssembly.instantiate` which is slower. Original error:\\n", e);\n        } else {\n          throw e;\n        }\n      }\n    }\n    const bytes = await module.arrayBuffer();\n    return await WebAssembly.instantiate(bytes, imports);\n  } else {\n    const instance = await WebAssembly.instantiate(module, imports);\n    if (instance instanceof WebAssembly.Instance) {\n      return { instance, module };\n    } else {\n      return instance;\n    }\n  }\n  function expectedResponseType(type) {\n    switch (type) {\n      case "basic":\n      case "cors":\n      case "default":\n        return true;\n    }\n    return false;\n  }\n}\nfunction initSync$1(module) {\n  if (wasm$1 !== void 0) return wasm$1;\n  if (module !== void 0) {\n    if (Object.getPrototypeOf(module) === Object.prototype) {\n      ({ module } = module);\n    } else {\n      console.warn("using deprecated parameters for `initSync()`; pass a single object instead");\n    }\n  }\n  const imports = __wbg_get_imports$1();\n  if (!(module instanceof WebAssembly.Module)) {\n    module = new WebAssembly.Module(module);\n  }\n  const instance = new WebAssembly.Instance(module, imports);\n  return __wbg_finalize_init$1(instance);\n}\nasync function __wbg_init$1(module_or_path) {\n  if (wasm$1 !== void 0) return wasm$1;\n  if (module_or_path !== void 0) {\n    if (Object.getPrototypeOf(module_or_path) === Object.prototype) {\n      ({ module_or_path } = module_or_path);\n    } else {\n      console.warn("using deprecated parameters for the initialization function; pass a single object instead");\n    }\n  }\n  if (module_or_path === void 0) {\n    module_or_path = new URL();\n  }\n  const imports = __wbg_get_imports$1();\n  if (typeof module_or_path === "string" || typeof Request === "function" && module_or_path instanceof Request || typeof URL === "function" && module_or_path instanceof URL) {\n    module_or_path = fetch(module_or_path);\n  }\n  const { instance, module } = await __wbg_load$1(await module_or_path, imports);\n  return __wbg_finalize_init$1(instance);\n}\nvar defaultGlue = /* @__PURE__ */ Object.freeze({\n  __proto__: null,\n  Dialect: Dialect$1,\n  Language: Language$1,\n  Lint: Lint$1,\n  Linter: Linter$1,\n  OrganizedGroup: OrganizedGroup$1,\n  Span: Span$1,\n  Suggestion: Suggestion$1,\n  SuggestionKind: SuggestionKind$1,\n  default: __wbg_init$1,\n  get_default_lint_config: get_default_lint_config$1,\n  get_default_lint_config_as_json: get_default_lint_config_as_json$1,\n  initSync: initSync$1,\n  setup: setup$1,\n  to_title_case: to_title_case$1\n});\nconst Dialect = Object.freeze({\n  American: 0,\n  "0": "American",\n  British: 1,\n  "1": "British",\n  Australian: 2,\n  "2": "Australian",\n  Canadian: 3,\n  "3": "Canadian",\n  Indian: 4,\n  "4": "Indian"\n});\nconst Language = Object.freeze({\n  Plain: 0,\n  "0": "Plain",\n  Markdown: 1,\n  "1": "Markdown",\n  Typst: 2,\n  "2": "Typst"\n});\nclass Lint2 {\n  static __wrap(ptr) {\n    const obj = Object.create(Lint2.prototype);\n    obj.__wbg_ptr = ptr;\n    LintFinalization.register(obj, obj.__wbg_ptr, obj);\n    return obj;\n  }\n  static __unwrap(jsValue) {\n    if (!(jsValue instanceof Lint2)) {\n      return 0;\n    }\n    return jsValue.__destroy_into_raw();\n  }\n  __destroy_into_raw() {\n    const ptr = this.__wbg_ptr;\n    this.__wbg_ptr = 0;\n    LintFinalization.unregister(this);\n    return ptr;\n  }\n  free() {\n    const ptr = this.__destroy_into_raw();\n    wasm.__wbg_lint_free(ptr, 0);\n  }\n  /**\n   * @param {string} json\n   * @returns {Lint}\n   */\n  static from_json(json) {\n    const ptr0 = passStringToWasm0(json, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);\n    const len0 = WASM_VECTOR_LEN;\n    const ret = wasm.lint_from_json(ptr0, len0);\n    if (ret[2]) {\n      throw takeFromExternrefTable0(ret[1]);\n    }\n    return Lint2.__wrap(ret[0]);\n  }\n  /**\n   * Get the content of the source material pointed to by [`Self::span`]\n   * @returns {string}\n   */\n  get_problem_text() {\n    let deferred1_0;\n    let deferred1_1;\n    try {\n      const ret = wasm.lint_get_problem_text(this.__wbg_ptr);\n      deferred1_0 = ret[0];\n      deferred1_1 = ret[1];\n      return getStringFromWasm0(ret[0], ret[1]);\n    } finally {\n      wasm.__wbindgen_free(deferred1_0, deferred1_1, 1);\n    }\n  }\n  /**\n   * Get a string representing the general category of the lint.\n   * @returns {string}\n   */\n  lint_kind() {\n    let deferred1_0;\n    let deferred1_1;\n    try {\n      const ret = wasm.lint_lint_kind(this.__wbg_ptr);\n      deferred1_0 = ret[0];\n      deferred1_1 = ret[1];\n      return getStringFromWasm0(ret[0], ret[1]);\n    } finally {\n      wasm.__wbindgen_free(deferred1_0, deferred1_1, 1);\n    }\n  }\n  /**\n   * Get a string representing the general category of the lint.\n   * @returns {string}\n   */\n  lint_kind_pretty() {\n    let deferred1_0;\n    let deferred1_1;\n    try {\n      const ret = wasm.lint_lint_kind_pretty(this.__wbg_ptr);\n      deferred1_0 = ret[0];\n      deferred1_1 = ret[1];\n      return getStringFromWasm0(ret[0], ret[1]);\n    } finally {\n      wasm.__wbindgen_free(deferred1_0, deferred1_1, 1);\n    }\n  }\n  /**\n   * Get a description of the error.\n   * @returns {string}\n   */\n  message() {\n    let deferred1_0;\n    let deferred1_1;\n    try {\n      const ret = wasm.lint_message(this.__wbg_ptr);\n      deferred1_0 = ret[0];\n      deferred1_1 = ret[1];\n      return getStringFromWasm0(ret[0], ret[1]);\n    } finally {\n      wasm.__wbindgen_free(deferred1_0, deferred1_1, 1);\n    }\n  }\n  /**\n   * Get a description of the error as HTML.\n   * @returns {string}\n   */\n  message_html() {\n    let deferred1_0;\n    let deferred1_1;\n    try {\n      const ret = wasm.lint_message_html(this.__wbg_ptr);\n      deferred1_0 = ret[0];\n      deferred1_1 = ret[1];\n      return getStringFromWasm0(ret[0], ret[1]);\n    } finally {\n      wasm.__wbindgen_free(deferred1_0, deferred1_1, 1);\n    }\n  }\n  /**\n   * Get the location of the problematic text.\n   * @returns {Span}\n   */\n  span() {\n    const ret = wasm.lint_span(this.__wbg_ptr);\n    return Span2.__wrap(ret);\n  }\n  /**\n   * Equivalent to calling `.length` on the result of `suggestions()`.\n   * @returns {number}\n   */\n  suggestion_count() {\n    const ret = wasm.lint_suggestion_count(this.__wbg_ptr);\n    return ret >>> 0;\n  }\n  /**\n   * Get an array of any suggestions that may resolve the issue.\n   * @returns {Suggestion[]}\n   */\n  suggestions() {\n    const ret = wasm.lint_suggestions(this.__wbg_ptr);\n    var v1 = getArrayJsValueFromWasm0(ret[0], ret[1]);\n    wasm.__wbindgen_free(ret[0], ret[1] * 4, 4);\n    return v1;\n  }\n  /**\n   * @returns {string}\n   */\n  to_json() {\n    let deferred1_0;\n    let deferred1_1;\n    try {\n      const ret = wasm.lint_to_json(this.__wbg_ptr);\n      deferred1_0 = ret[0];\n      deferred1_1 = ret[1];\n      return getStringFromWasm0(ret[0], ret[1]);\n    } finally {\n      wasm.__wbindgen_free(deferred1_0, deferred1_1, 1);\n    }\n  }\n}\nif (Symbol.dispose) Lint2.prototype[Symbol.dispose] = Lint2.prototype.free;\nclass Linter2 {\n  static __wrap(ptr) {\n    const obj = Object.create(Linter2.prototype);\n    obj.__wbg_ptr = ptr;\n    LinterFinalization.register(obj, obj.__wbg_ptr, obj);\n    return obj;\n  }\n  __destroy_into_raw() {\n    const ptr = this.__wbg_ptr;\n    this.__wbg_ptr = 0;\n    LinterFinalization.unregister(this);\n    return ptr;\n  }\n  free() {\n    const ptr = this.__destroy_into_raw();\n    wasm.__wbg_linter_free(ptr, 0);\n  }\n  /**\n   * Apply a suggestion from a given lint.\n   * This action will be logged to the Linter\'s statistics.\n   * @param {string} source_text\n   * @param {Lint} lint\n   * @param {Suggestion} suggestion\n   * @returns {string}\n   */\n  apply_suggestion(source_text, lint, suggestion) {\n    let deferred3_0;\n    let deferred3_1;\n    try {\n      const ptr0 = passStringToWasm0(source_text, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);\n      const len0 = WASM_VECTOR_LEN;\n      _assertClass(lint, Lint2);\n      _assertClass(suggestion, Suggestion2);\n      const ret = wasm.linter_apply_suggestion(this.__wbg_ptr, ptr0, len0, lint.__wbg_ptr, suggestion.__wbg_ptr);\n      var ptr2 = ret[0];\n      var len2 = ret[1];\n      if (ret[3]) {\n        ptr2 = 0;\n        len2 = 0;\n        throw takeFromExternrefTable0(ret[2]);\n      }\n      deferred3_0 = ptr2;\n      deferred3_1 = len2;\n      return getStringFromWasm0(ptr2, len2);\n    } finally {\n      wasm.__wbindgen_free(deferred3_0, deferred3_1, 1);\n    }\n  }\n  clear_ignored_lints() {\n    wasm.linter_clear_ignored_lints(this.__wbg_ptr);\n  }\n  /**\n   * Clear the user dictionary.\n   */\n  clear_words() {\n    wasm.linter_clear_words(this.__wbg_ptr);\n  }\n  /**\n   * Compute the context hash of a given lint.\n   * @param {string} source_text\n   * @param {Lint} lint\n   * @returns {bigint}\n   */\n  context_hash(source_text, lint) {\n    const ptr0 = passStringToWasm0(source_text, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);\n    const len0 = WASM_VECTOR_LEN;\n    _assertClass(lint, Lint2);\n    const ret = wasm.linter_context_hash(this.__wbg_ptr, ptr0, len0, lint.__wbg_ptr);\n    return BigInt.asUintN(64, ret);\n  }\n  /**\n   * Export the linter\'s ignored lints as a privacy-respecting JSON list of hashes.\n   * @returns {string}\n   */\n  export_ignored_lints() {\n    let deferred1_0;\n    let deferred1_1;\n    try {\n      const ret = wasm.linter_export_ignored_lints(this.__wbg_ptr);\n      deferred1_0 = ret[0];\n      deferred1_1 = ret[1];\n      return getStringFromWasm0(ret[0], ret[1]);\n    } finally {\n      wasm.__wbindgen_free(deferred1_0, deferred1_1, 1);\n    }\n  }\n  /**\n   * Export words from the dictionary.\n   * Note: this will only return words previously added by [`Self::import_words`].\n   * @returns {string[]}\n   */\n  export_words() {\n    const ret = wasm.linter_export_words(this.__wbg_ptr);\n    var v1 = getArrayJsValueFromWasm0(ret[0], ret[1]);\n    wasm.__wbindgen_free(ret[0], ret[1] * 4, 4);\n    return v1;\n  }\n  /**\n   * @returns {string}\n   */\n  generate_stats_file() {\n    let deferred1_0;\n    let deferred1_1;\n    try {\n      const ret = wasm.linter_generate_stats_file(this.__wbg_ptr);\n      deferred1_0 = ret[0];\n      deferred1_1 = ret[1];\n      return getStringFromWasm0(ret[0], ret[1]);\n    } finally {\n      wasm.__wbindgen_free(deferred1_0, deferred1_1, 1);\n    }\n  }\n  /**\n   * Get the dialect this struct was constructed for.\n   * @returns {Dialect}\n   */\n  get_dialect() {\n    const ret = wasm.linter_get_dialect(this.__wbg_ptr);\n    return ret;\n  }\n  /**\n   * @returns {string}\n   */\n  get_lint_config_as_json() {\n    let deferred1_0;\n    let deferred1_1;\n    try {\n      const ret = wasm.linter_get_lint_config_as_json(this.__wbg_ptr);\n      deferred1_0 = ret[0];\n      deferred1_1 = ret[1];\n      return getStringFromWasm0(ret[0], ret[1]);\n    } finally {\n      wasm.__wbindgen_free(deferred1_0, deferred1_1, 1);\n    }\n  }\n  /**\n   * @returns {any}\n   */\n  get_lint_config_as_object() {\n    const ret = wasm.linter_get_lint_config_as_object(this.__wbg_ptr);\n    return ret;\n  }\n  /**\n   * Get a JSON map containing the descriptions of all the linting rules, formatted as Markdown.\n   * @returns {string}\n   */\n  get_lint_descriptions_as_json() {\n    let deferred1_0;\n    let deferred1_1;\n    try {\n      const ret = wasm.linter_get_lint_descriptions_as_json(this.__wbg_ptr);\n      deferred1_0 = ret[0];\n      deferred1_1 = ret[1];\n      return getStringFromWasm0(ret[0], ret[1]);\n    } finally {\n      wasm.__wbindgen_free(deferred1_0, deferred1_1, 1);\n    }\n  }\n  /**\n   * Get a Record containing the descriptions of all the linting rules, formatted as Markdown.\n   * @returns {any}\n   */\n  get_lint_descriptions_as_object() {\n    const ret = wasm.linter_get_lint_descriptions_as_object(this.__wbg_ptr);\n    return ret;\n  }\n  /**\n   * Get a JSON map containing the descriptions of all the linting rules, formatted as HTML.\n   * @returns {string}\n   */\n  get_lint_descriptions_html_as_json() {\n    let deferred1_0;\n    let deferred1_1;\n    try {\n      const ret = wasm.linter_get_lint_descriptions_html_as_json(this.__wbg_ptr);\n      deferred1_0 = ret[0];\n      deferred1_1 = ret[1];\n      return getStringFromWasm0(ret[0], ret[1]);\n    } finally {\n      wasm.__wbindgen_free(deferred1_0, deferred1_1, 1);\n    }\n  }\n  /**\n   * Get a Record containing the descriptions of all the linting rules, formatted as HTML.\n   * @returns {any}\n   */\n  get_lint_descriptions_html_as_object() {\n    const ret = wasm.linter_get_lint_descriptions_html_as_object(this.__wbg_ptr);\n    return ret;\n  }\n  /**\n   * @returns {string}\n   */\n  get_structured_lint_config_as_json() {\n    let deferred1_0;\n    let deferred1_1;\n    try {\n      const ret = wasm.linter_get_structured_lint_config_as_json(this.__wbg_ptr);\n      deferred1_0 = ret[0];\n      deferred1_1 = ret[1];\n      return getStringFromWasm0(ret[0], ret[1]);\n    } finally {\n      wasm.__wbindgen_free(deferred1_0, deferred1_1, 1);\n    }\n  }\n  /**\n   * @returns {any}\n   */\n  get_structured_lint_config_as_object() {\n    const ret = wasm.linter_get_structured_lint_config_as_object(this.__wbg_ptr);\n    return ret;\n  }\n  /**\n   * Add a specific context hash to the ignored lints list.\n   * @param {BigUint64Array} hashes\n   */\n  ignore_hashes(hashes) {\n    const ptr0 = passArray64ToWasm0(hashes, wasm.__wbindgen_malloc);\n    const len0 = WASM_VECTOR_LEN;\n    wasm.linter_ignore_hashes(this.__wbg_ptr, ptr0, len0);\n  }\n  /**\n   * @param {string} source_text\n   * @param {Lint[]} lints\n   */\n  ignore_lints(source_text, lints) {\n    const ptr0 = passStringToWasm0(source_text, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);\n    const len0 = WASM_VECTOR_LEN;\n    const ptr1 = passArrayJsValueToWasm0(lints, wasm.__wbindgen_malloc);\n    const len1 = WASM_VECTOR_LEN;\n    wasm.linter_ignore_lints(this.__wbg_ptr, ptr0, len0, ptr1, len1);\n  }\n  /**\n   * Import into the linter\'s ignored lints from a privacy-respecting JSON list of hashes.\n   * @param {string} json\n   */\n  import_ignored_lints(json) {\n    const ptr0 = passStringToWasm0(json, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);\n    const len0 = WASM_VECTOR_LEN;\n    const ret = wasm.linter_import_ignored_lints(this.__wbg_ptr, ptr0, len0);\n    if (ret[1]) {\n      throw takeFromExternrefTable0(ret[0]);\n    }\n  }\n  /**\n   * @param {string} file\n   */\n  import_stats_file(file) {\n    const ptr0 = passStringToWasm0(file, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);\n    const len0 = WASM_VECTOR_LEN;\n    const ret = wasm.linter_import_stats_file(this.__wbg_ptr, ptr0, len0);\n    if (ret[1]) {\n      throw takeFromExternrefTable0(ret[0]);\n    }\n  }\n  /**\n   * Load a Weirpack from raw bytes, merging its rules into the current linter.\n   * Returns test failures if any are found, and does not import in that case.\n   * @param {Uint8Array} bytes\n   * @returns {any}\n   */\n  import_weirpack(bytes) {\n    const ptr0 = passArray8ToWasm0(bytes, wasm.__wbindgen_malloc);\n    const len0 = WASM_VECTOR_LEN;\n    const ret = wasm.linter_import_weirpack(this.__wbg_ptr, ptr0, len0);\n    if (ret[2]) {\n      throw takeFromExternrefTable0(ret[1]);\n    }\n    return takeFromExternrefTable0(ret[0]);\n  }\n  /**\n   * Import words into the dictionary.\n   * @param {string[]} additional_words\n   */\n  import_words(additional_words) {\n    const ptr0 = passArrayJsValueToWasm0(additional_words, wasm.__wbindgen_malloc);\n    const len0 = WASM_VECTOR_LEN;\n    wasm.linter_import_words(this.__wbg_ptr, ptr0, len0);\n  }\n  /**\n   * Helper method to quickly check if a plain string is likely intended to be English\n   * @param {string} text\n   * @returns {boolean}\n   */\n  is_likely_english(text) {\n    const ptr0 = passStringToWasm0(text, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);\n    const len0 = WASM_VECTOR_LEN;\n    const ret = wasm.linter_is_likely_english(this.__wbg_ptr, ptr0, len0);\n    return ret !== 0;\n  }\n  /**\n   * Helper method to remove non-English text from a plain English document.\n   * @param {string} text\n   * @returns {string}\n   */\n  isolate_english(text) {\n    let deferred2_0;\n    let deferred2_1;\n    try {\n      const ptr0 = passStringToWasm0(text, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);\n      const len0 = WASM_VECTOR_LEN;\n      const ret = wasm.linter_isolate_english(this.__wbg_ptr, ptr0, len0);\n      deferred2_0 = ret[0];\n      deferred2_1 = ret[1];\n      return getStringFromWasm0(ret[0], ret[1]);\n    } finally {\n      wasm.__wbindgen_free(deferred2_0, deferred2_1, 1);\n    }\n  }\n  /**\n   * Perform the configured linting on the provided text.\n   *\n   * If the provided regex mask cannot be parsed, this method will return an empty array.\n   * @param {string} text\n   * @param {Language} language\n   * @param {boolean} all_headings\n   * @param {string | null | undefined} regex_mask\n   * @param {boolean} dedup\n   * @param {boolean} isolate_english\n   * @returns {Lint[]}\n   */\n  lint(text, language, all_headings, regex_mask, dedup, isolate_english) {\n    const ptr0 = passStringToWasm0(text, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);\n    const len0 = WASM_VECTOR_LEN;\n    var ptr1 = isLikeNone(regex_mask) ? 0 : passStringToWasm0(regex_mask, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);\n    var len1 = WASM_VECTOR_LEN;\n    const ret = wasm.linter_lint(this.__wbg_ptr, ptr0, len0, language, all_headings, ptr1, len1, dedup, isolate_english);\n    var v3 = getArrayJsValueFromWasm0(ret[0], ret[1]);\n    wasm.__wbindgen_free(ret[0], ret[1] * 4, 4);\n    return v3;\n  }\n  /**\n   * Construct a new `Linter`.\n   * Note that this can mean constructing the curated dictionary, which is the most expensive operation\n   * in Harper.\n   * @param {Dialect} dialect\n   * @returns {Linter}\n   */\n  static new(dialect) {\n    const ret = wasm.linter_new(dialect);\n    return Linter2.__wrap(ret);\n  }\n  /**\n   * @param {string} text\n   * @param {Language} language\n   * @param {boolean} all_headings\n   * @param {string | null | undefined} regex_mask\n   * @param {boolean} dedup\n   * @param {boolean} isolate_english\n   * @returns {OrganizedGroup[]}\n   */\n  organized_lints(text, language, all_headings, regex_mask, dedup, isolate_english) {\n    const ptr0 = passStringToWasm0(text, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);\n    const len0 = WASM_VECTOR_LEN;\n    var ptr1 = isLikeNone(regex_mask) ? 0 : passStringToWasm0(regex_mask, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);\n    var len1 = WASM_VECTOR_LEN;\n    const ret = wasm.linter_organized_lints(this.__wbg_ptr, ptr0, len0, language, all_headings, ptr1, len1, dedup, isolate_english);\n    var v3 = getArrayJsValueFromWasm0(ret[0], ret[1]);\n    wasm.__wbindgen_free(ret[0], ret[1] * 4, 4);\n    return v3;\n  }\n  /**\n   * @param {string} json\n   */\n  set_lint_config_from_json(json) {\n    const ptr0 = passStringToWasm0(json, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);\n    const len0 = WASM_VECTOR_LEN;\n    const ret = wasm.linter_set_lint_config_from_json(this.__wbg_ptr, ptr0, len0);\n    if (ret[1]) {\n      throw takeFromExternrefTable0(ret[0]);\n    }\n  }\n  /**\n   * @param {any} object\n   */\n  set_lint_config_from_object(object) {\n    const ret = wasm.linter_set_lint_config_from_object(this.__wbg_ptr, object);\n    if (ret[1]) {\n      throw takeFromExternrefTable0(ret[0]);\n    }\n  }\n  /**\n   * @param {bigint | null} [start_time]\n   * @param {bigint | null} [end_time]\n   * @returns {any}\n   */\n  summarize_stats(start_time, end_time) {\n    const ret = wasm.linter_summarize_stats(this.__wbg_ptr, !isLikeNone(start_time), isLikeNone(start_time) ? BigInt(0) : start_time, !isLikeNone(end_time), isLikeNone(end_time) ? BigInt(0) : end_time);\n    return ret;\n  }\n}\nif (Symbol.dispose) Linter2.prototype[Symbol.dispose] = Linter2.prototype.free;\nclass OrganizedGroup2 {\n  static __wrap(ptr) {\n    const obj = Object.create(OrganizedGroup2.prototype);\n    obj.__wbg_ptr = ptr;\n    OrganizedGroupFinalization.register(obj, obj.__wbg_ptr, obj);\n    return obj;\n  }\n  __destroy_into_raw() {\n    const ptr = this.__wbg_ptr;\n    this.__wbg_ptr = 0;\n    OrganizedGroupFinalization.unregister(this);\n    return ptr;\n  }\n  free() {\n    const ptr = this.__destroy_into_raw();\n    wasm.__wbg_organizedgroup_free(ptr, 0);\n  }\n  /**\n   * @returns {string}\n   */\n  get group() {\n    let deferred1_0;\n    let deferred1_1;\n    try {\n      const ret = wasm.__wbg_get_organizedgroup_group(this.__wbg_ptr);\n      deferred1_0 = ret[0];\n      deferred1_1 = ret[1];\n      return getStringFromWasm0(ret[0], ret[1]);\n    } finally {\n      wasm.__wbindgen_free(deferred1_0, deferred1_1, 1);\n    }\n  }\n  /**\n   * @returns {Lint[]}\n   */\n  get lints() {\n    const ret = wasm.__wbg_get_organizedgroup_lints(this.__wbg_ptr);\n    var v1 = getArrayJsValueFromWasm0(ret[0], ret[1]);\n    wasm.__wbindgen_free(ret[0], ret[1] * 4, 4);\n    return v1;\n  }\n  /**\n   * @param {string} arg0\n   */\n  set group(arg0) {\n    const ptr0 = passStringToWasm0(arg0, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);\n    const len0 = WASM_VECTOR_LEN;\n    wasm.__wbg_set_organizedgroup_group(this.__wbg_ptr, ptr0, len0);\n  }\n  /**\n   * @param {Lint[]} arg0\n   */\n  set lints(arg0) {\n    const ptr0 = passArrayJsValueToWasm0(arg0, wasm.__wbindgen_malloc);\n    const len0 = WASM_VECTOR_LEN;\n    wasm.__wbg_set_organizedgroup_lints(this.__wbg_ptr, ptr0, len0);\n  }\n}\nif (Symbol.dispose) OrganizedGroup2.prototype[Symbol.dispose] = OrganizedGroup2.prototype.free;\nclass Span2 {\n  static __wrap(ptr) {\n    const obj = Object.create(Span2.prototype);\n    obj.__wbg_ptr = ptr;\n    SpanFinalization.register(obj, obj.__wbg_ptr, obj);\n    return obj;\n  }\n  __destroy_into_raw() {\n    const ptr = this.__wbg_ptr;\n    this.__wbg_ptr = 0;\n    SpanFinalization.unregister(this);\n    return ptr;\n  }\n  free() {\n    const ptr = this.__destroy_into_raw();\n    wasm.__wbg_span_free(ptr, 0);\n  }\n  /**\n   * @returns {number}\n   */\n  get end() {\n    const ret = wasm.__wbg_get_span_end(this.__wbg_ptr);\n    return ret >>> 0;\n  }\n  /**\n   * @returns {number}\n   */\n  get start() {\n    const ret = wasm.__wbg_get_span_start(this.__wbg_ptr);\n    return ret >>> 0;\n  }\n  /**\n   * @param {number} arg0\n   */\n  set end(arg0) {\n    wasm.__wbg_set_span_end(this.__wbg_ptr, arg0);\n  }\n  /**\n   * @param {number} arg0\n   */\n  set start(arg0) {\n    wasm.__wbg_set_span_start(this.__wbg_ptr, arg0);\n  }\n  /**\n   * @param {string} json\n   * @returns {Span}\n   */\n  static from_json(json) {\n    const ptr0 = passStringToWasm0(json, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);\n    const len0 = WASM_VECTOR_LEN;\n    const ret = wasm.span_from_json(ptr0, len0);\n    if (ret[2]) {\n      throw takeFromExternrefTable0(ret[1]);\n    }\n    return Span2.__wrap(ret[0]);\n  }\n  /**\n   * @returns {boolean}\n   */\n  is_empty() {\n    const ret = wasm.span_is_empty(this.__wbg_ptr);\n    return ret !== 0;\n  }\n  /**\n   * @returns {number}\n   */\n  len() {\n    const ret = wasm.span_len(this.__wbg_ptr);\n    return ret >>> 0;\n  }\n  /**\n   * @param {number} start\n   * @param {number} end\n   * @returns {Span}\n   */\n  static new(start, end) {\n    const ret = wasm.span_new(start, end);\n    return Span2.__wrap(ret);\n  }\n  /**\n   * @returns {string}\n   */\n  to_json() {\n    let deferred1_0;\n    let deferred1_1;\n    try {\n      const ret = wasm.span_to_json(this.__wbg_ptr);\n      deferred1_0 = ret[0];\n      deferred1_1 = ret[1];\n      return getStringFromWasm0(ret[0], ret[1]);\n    } finally {\n      wasm.__wbindgen_free(deferred1_0, deferred1_1, 1);\n    }\n  }\n}\nif (Symbol.dispose) Span2.prototype[Symbol.dispose] = Span2.prototype.free;\nclass Suggestion2 {\n  static __wrap(ptr) {\n    const obj = Object.create(Suggestion2.prototype);\n    obj.__wbg_ptr = ptr;\n    SuggestionFinalization.register(obj, obj.__wbg_ptr, obj);\n    return obj;\n  }\n  __destroy_into_raw() {\n    const ptr = this.__wbg_ptr;\n    this.__wbg_ptr = 0;\n    SuggestionFinalization.unregister(this);\n    return ptr;\n  }\n  free() {\n    const ptr = this.__destroy_into_raw();\n    wasm.__wbg_suggestion_free(ptr, 0);\n  }\n  /**\n   * @param {string} json\n   * @returns {Suggestion}\n   */\n  static from_json(json) {\n    const ptr0 = passStringToWasm0(json, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);\n    const len0 = WASM_VECTOR_LEN;\n    const ret = wasm.suggestion_from_json(ptr0, len0);\n    if (ret[2]) {\n      throw takeFromExternrefTable0(ret[1]);\n    }\n    return Suggestion2.__wrap(ret[0]);\n  }\n  /**\n   * Get the text that is going to replace the problematic section.\n   * If [`Self::kind`] is `SuggestionKind::Remove`, this will return an empty\n   * string.\n   * @returns {string}\n   */\n  get_replacement_text() {\n    let deferred1_0;\n    let deferred1_1;\n    try {\n      const ret = wasm.suggestion_get_replacement_text(this.__wbg_ptr);\n      deferred1_0 = ret[0];\n      deferred1_1 = ret[1];\n      return getStringFromWasm0(ret[0], ret[1]);\n    } finally {\n      wasm.__wbindgen_free(deferred1_0, deferred1_1, 1);\n    }\n  }\n  /**\n   * @returns {SuggestionKind}\n   */\n  kind() {\n    const ret = wasm.suggestion_kind(this.__wbg_ptr);\n    return ret;\n  }\n  /**\n   * @returns {string}\n   */\n  to_json() {\n    let deferred1_0;\n    let deferred1_1;\n    try {\n      const ret = wasm.suggestion_to_json(this.__wbg_ptr);\n      deferred1_0 = ret[0];\n      deferred1_1 = ret[1];\n      return getStringFromWasm0(ret[0], ret[1]);\n    } finally {\n      wasm.__wbindgen_free(deferred1_0, deferred1_1, 1);\n    }\n  }\n}\nif (Symbol.dispose) Suggestion2.prototype[Symbol.dispose] = Suggestion2.prototype.free;\nconst SuggestionKind = Object.freeze({\n  /**\n   * Replace the problematic text.\n   */\n  Replace: 0,\n  "0": "Replace",\n  /**\n   * Remove the problematic text.\n   */\n  Remove: 1,\n  "1": "Remove",\n  /**\n   * Insert additional text after the error.\n   */\n  InsertAfter: 2,\n  "2": "InsertAfter"\n});\nfunction get_default_lint_config() {\n  const ret = wasm.get_default_lint_config();\n  return ret;\n}\nfunction get_default_lint_config_as_json() {\n  let deferred1_0;\n  let deferred1_1;\n  try {\n    const ret = wasm.get_default_lint_config_as_json();\n    deferred1_0 = ret[0];\n    deferred1_1 = ret[1];\n    return getStringFromWasm0(ret[0], ret[1]);\n  } finally {\n    wasm.__wbindgen_free(deferred1_0, deferred1_1, 1);\n  }\n}\nfunction setup() {\n  wasm.setup();\n}\nfunction to_title_case(text) {\n  let deferred2_0;\n  let deferred2_1;\n  try {\n    const ptr0 = passStringToWasm0(text, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);\n    const len0 = WASM_VECTOR_LEN;\n    const ret = wasm.to_title_case(ptr0, len0);\n    deferred2_0 = ret[0];\n    deferred2_1 = ret[1];\n    return getStringFromWasm0(ret[0], ret[1]);\n  } finally {\n    wasm.__wbindgen_free(deferred2_0, deferred2_1, 1);\n  }\n}\nfunction __wbg_get_imports() {\n  const import0 = {\n    __proto__: null,\n    __wbg_Error_30c8987f7c2ed4e2: function(arg0, arg1) {\n      const ret = Error(getStringFromWasm0(arg0, arg1));\n      return ret;\n    },\n    __wbg_String_8564e559799eccda: function(arg0, arg1) {\n      const ret = String(arg1);\n      const ptr1 = passStringToWasm0(ret, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);\n      const len1 = WASM_VECTOR_LEN;\n      getDataViewMemory0().setInt32(arg0 + 4 * 1, len1, true);\n      getDataViewMemory0().setInt32(arg0 + 4 * 0, ptr1, true);\n    },\n    __wbg___wbindgen_boolean_get_5b446f51afd21013: function(arg0) {\n      const v = arg0;\n      const ret = typeof v === "boolean" ? v : void 0;\n      return isLikeNone(ret) ? 16777215 : ret ? 1 : 0;\n    },\n    __wbg___wbindgen_debug_string_4687d8d8c2017d52: function(arg0, arg1) {\n      const ret = debugString(arg1);\n      const ptr1 = passStringToWasm0(ret, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);\n      const len1 = WASM_VECTOR_LEN;\n      getDataViewMemory0().setInt32(arg0 + 4 * 1, len1, true);\n      getDataViewMemory0().setInt32(arg0 + 4 * 0, ptr1, true);\n    },\n    __wbg___wbindgen_is_function_1f9d30630b8b1d3d: function(arg0) {\n      const ret = typeof arg0 === "function";\n      return ret;\n    },\n    __wbg___wbindgen_is_object_3c45d4f2dde4e749: function(arg0) {\n      const val = arg0;\n      const ret = typeof val === "object" && val !== null;\n      return ret;\n    },\n    __wbg___wbindgen_is_string_90b56bc79aad6f6c: function(arg0) {\n      const ret = typeof arg0 === "string";\n      return ret;\n    },\n    __wbg___wbindgen_jsval_loose_eq_677f21e468d6b461: function(arg0, arg1) {\n      const ret = arg0 == arg1;\n      return ret;\n    },\n    __wbg___wbindgen_number_get_2e0e7dee9f701a71: function(arg0, arg1) {\n      const obj = arg1;\n      const ret = typeof obj === "number" ? obj : void 0;\n      getDataViewMemory0().setFloat64(arg0 + 8 * 1, isLikeNone(ret) ? 0 : ret, true);\n      getDataViewMemory0().setInt32(arg0 + 4 * 0, !isLikeNone(ret), true);\n    },\n    __wbg___wbindgen_string_get_0380ccaa2f57f0d9: function(arg0, arg1) {\n      const obj = arg1;\n      const ret = typeof obj === "string" ? obj : void 0;\n      var ptr1 = isLikeNone(ret) ? 0 : passStringToWasm0(ret, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);\n      var len1 = WASM_VECTOR_LEN;\n      getDataViewMemory0().setInt32(arg0 + 4 * 1, len1, true);\n      getDataViewMemory0().setInt32(arg0 + 4 * 0, ptr1, true);\n    },\n    __wbg___wbindgen_throw_41e9ee4f547fc59a: function(arg0, arg1) {\n      throw new Error(getStringFromWasm0(arg0, arg1));\n    },\n    __wbg_call_6137034ef55c9d0f: function() {\n      return handleError(function(arg0, arg1) {\n        const ret = arg0.call(arg1);\n        return ret;\n      }, arguments);\n    },\n    __wbg_done_b41a1d26cdb37fb6: function(arg0) {\n      const ret = arg0.done;\n      return ret;\n    },\n    __wbg_entries_fb6397112b1de25f: function(arg0) {\n      const ret = Object.entries(arg0);\n      return ret;\n    },\n    __wbg_error_757e9472f8410341: function(arg0, arg1) {\n      let deferred0_0;\n      let deferred0_1;\n      try {\n        deferred0_0 = arg0;\n        deferred0_1 = arg1;\n        console.error(getStringFromWasm0(arg0, arg1));\n      } finally {\n        wasm.__wbindgen_free(deferred0_0, deferred0_1, 1);\n      }\n    },\n    __wbg_getRandomValues_973dabfb0ad1769f: function() {\n      return handleError(function(arg0, arg1) {\n        globalThis.crypto.getRandomValues(getArrayU8FromWasm0(arg0, arg1));\n      }, arguments);\n    },\n    __wbg_getRandomValues_a608c4436c19407a: function() {\n      return handleError(function(arg0, arg1) {\n        globalThis.crypto.getRandomValues(getArrayU8FromWasm0(arg0, arg1));\n      }, arguments);\n    },\n    __wbg_getTime_f5a55efff2585d5d: function(arg0) {\n      const ret = arg0.getTime();\n      return ret;\n    },\n    __wbg_get_658f6698067d9515: function() {\n      return handleError(function(arg0, arg1) {\n        const ret = Reflect.get(arg0, arg1);\n        return ret;\n      }, arguments);\n    },\n    __wbg_get_6c896e0571ddae51: function(arg0, arg1) {\n      const ret = arg0[arg1 >>> 0];\n      return ret;\n    },\n    __wbg_get_unchecked_288889d017702237: function(arg0, arg1) {\n      const ret = arg0[arg1 >>> 0];\n      return ret;\n    },\n    __wbg_instanceof_ArrayBuffer_a99f175873e5d9b8: function(arg0) {\n      let result;\n      try {\n        result = arg0 instanceof ArrayBuffer;\n      } catch (_) {\n        result = false;\n      }\n      const ret = result;\n      return ret;\n    },\n    __wbg_instanceof_Uint8Array_828cef2aaacafc31: function(arg0) {\n      let result;\n      try {\n        result = arg0 instanceof Uint8Array;\n      } catch (_) {\n        result = false;\n      }\n      const ret = result;\n      return ret;\n    },\n    __wbg_iterator_e3c31c892080e444: function() {\n      const ret = Symbol.iterator;\n      return ret;\n    },\n    __wbg_length_7f3c00c40364105e: function(arg0) {\n      const ret = arg0.length;\n      return ret;\n    },\n    __wbg_length_d4bdea10311bd9cf: function(arg0) {\n      const ret = arg0.length;\n      return ret;\n    },\n    __wbg_lint_new: function(arg0) {\n      const ret = Lint2.__wrap(arg0);\n      return ret;\n    },\n    __wbg_lint_unwrap: function(arg0) {\n      const ret = Lint2.__unwrap(arg0);\n      return ret;\n    },\n    __wbg_log_1f8cbb01c83d06c2: function(arg0, arg1, arg2, arg3, arg4, arg5, arg6, arg7) {\n      let deferred0_0;\n      let deferred0_1;\n      try {\n        deferred0_0 = arg0;\n        deferred0_1 = arg1;\n        console.log(getStringFromWasm0(arg0, arg1), getStringFromWasm0(arg2, arg3), getStringFromWasm0(arg4, arg5), getStringFromWasm0(arg6, arg7));\n      } finally {\n        wasm.__wbindgen_free(deferred0_0, deferred0_1, 1);\n      }\n    },\n    __wbg_log_a54ca6b45e09078a: function(arg0, arg1) {\n      let deferred0_0;\n      let deferred0_1;\n      try {\n        deferred0_0 = arg0;\n        deferred0_1 = arg1;\n        console.log(getStringFromWasm0(arg0, arg1));\n      } finally {\n        wasm.__wbindgen_free(deferred0_0, deferred0_1, 1);\n      }\n    },\n    __wbg_mark_6b7f03786f5e4d61: function(arg0, arg1) {\n      performance.mark(getStringFromWasm0(arg0, arg1));\n    },\n    __wbg_measure_0e21b33a1c6e3a29: function() {\n      return handleError(function(arg0, arg1, arg2, arg3) {\n        let deferred0_0;\n        let deferred0_1;\n        let deferred1_0;\n        let deferred1_1;\n        try {\n          deferred0_0 = arg0;\n          deferred0_1 = arg1;\n          deferred1_0 = arg2;\n          deferred1_1 = arg3;\n          performance.measure(getStringFromWasm0(arg0, arg1), getStringFromWasm0(arg2, arg3));\n        } finally {\n          wasm.__wbindgen_free(deferred0_0, deferred0_1, 1);\n          wasm.__wbindgen_free(deferred1_0, deferred1_1, 1);\n        }\n      }, arguments);\n    },\n    __wbg_new_0_72d020f0c63443d4: function() {\n      const ret = /* @__PURE__ */ new Date();\n      return ret;\n    },\n    __wbg_new_1dbf7428bba60a42: function(arg0) {\n      const ret = new Uint8Array(arg0);\n      return ret;\n    },\n    __wbg_new_227d7c05414eb861: function() {\n      const ret = new Error();\n      return ret;\n    },\n    __wbg_new_28744009d011f847: function() {\n      const ret = /* @__PURE__ */ new Map();\n      return ret;\n    },\n    __wbg_new_617a8cdb8bb1130e: function() {\n      const ret = new Object();\n      return ret;\n    },\n    __wbg_new_ee2291f50781bf1d: function() {\n      const ret = new Array();\n      return ret;\n    },\n    __wbg_next_33784799010f1bbe: function(arg0) {\n      const ret = arg0.next;\n      return ret;\n    },\n    __wbg_next_f4aac29c42af995c: function() {\n      return handleError(function(arg0) {\n        const ret = arg0.next();\n        return ret;\n      }, arguments);\n    },\n    __wbg_organizedgroup_new: function(arg0) {\n      const ret = OrganizedGroup2.__wrap(arg0);\n      return ret;\n    },\n    __wbg_prototypesetcall_bc27214492979395: function(arg0, arg1, arg2) {\n      Uint8Array.prototype.set.call(getArrayU8FromWasm0(arg0, arg1), arg2);\n    },\n    __wbg_set_6ae97e73113c4f0b: function(arg0, arg1, arg2) {\n      const ret = arg0.set(arg1, arg2);\n      return ret;\n    },\n    __wbg_set_6be42768c690e380: function(arg0, arg1, arg2) {\n      arg0[arg1] = arg2;\n    },\n    __wbg_set_bea140a88be9b277: function(arg0, arg1, arg2) {\n      arg0[arg1 >>> 0] = arg2;\n    },\n    __wbg_stack_3b0d974bbf31e44f: function(arg0, arg1) {\n      const ret = arg1.stack;\n      const ptr1 = passStringToWasm0(ret, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);\n      const len1 = WASM_VECTOR_LEN;\n      getDataViewMemory0().setInt32(arg0 + 4 * 1, len1, true);\n      getDataViewMemory0().setInt32(arg0 + 4 * 0, ptr1, true);\n    },\n    __wbg_suggestion_new: function(arg0) {\n      const ret = Suggestion2.__wrap(arg0);\n      return ret;\n    },\n    __wbg_value_f3c585ee8f5ba40c: function(arg0) {\n      const ret = arg0.value;\n      return ret;\n    },\n    __wbindgen_generic_0000000000000001: function(arg0) {\n      const ret = arg0;\n      return ret;\n    },\n    __wbindgen_generic_0000000000000002: function(arg0, arg1) {\n      const ret = getStringFromWasm0(arg0, arg1);\n      return ret;\n    },\n    __wbindgen_init_externref_table: function() {\n      const table = wasm.__wbindgen_externrefs;\n      const offset = table.grow(4);\n      table.set(0, void 0);\n      table.set(offset + 0, void 0);\n      table.set(offset + 1, null);\n      table.set(offset + 2, true);\n      table.set(offset + 3, false);\n    }\n  };\n  return {\n    __proto__: null,\n    "./harper_wasm_bg.js": import0\n  };\n}\nconst LintFinalization = typeof FinalizationRegistry === "undefined" ? { register: () => {\n}, unregister: () => {\n} } : new FinalizationRegistry((ptr) => wasm.__wbg_lint_free(ptr, 1));\nconst LinterFinalization = typeof FinalizationRegistry === "undefined" ? { register: () => {\n}, unregister: () => {\n} } : new FinalizationRegistry((ptr) => wasm.__wbg_linter_free(ptr, 1));\nconst OrganizedGroupFinalization = typeof FinalizationRegistry === "undefined" ? { register: () => {\n}, unregister: () => {\n} } : new FinalizationRegistry((ptr) => wasm.__wbg_organizedgroup_free(ptr, 1));\nconst SpanFinalization = typeof FinalizationRegistry === "undefined" ? { register: () => {\n}, unregister: () => {\n} } : new FinalizationRegistry((ptr) => wasm.__wbg_span_free(ptr, 1));\nconst SuggestionFinalization = typeof FinalizationRegistry === "undefined" ? { register: () => {\n}, unregister: () => {\n} } : new FinalizationRegistry((ptr) => wasm.__wbg_suggestion_free(ptr, 1));\nfunction addToExternrefTable0(obj) {\n  const idx = wasm.__externref_table_alloc();\n  wasm.__wbindgen_externrefs.set(idx, obj);\n  return idx;\n}\nfunction _assertClass(instance, klass) {\n  if (!(instance instanceof klass)) {\n    throw new Error(`expected instance of ${klass.name}`);\n  }\n}\nfunction debugString(val) {\n  const type = typeof val;\n  if (type == "number" || type == "boolean" || val == null) {\n    return `${val}`;\n  }\n  if (type == "string") {\n    return `"${val}"`;\n  }\n  if (type == "symbol") {\n    const description = val.description;\n    if (description == null) {\n      return "Symbol";\n    } else {\n      return `Symbol(${description})`;\n    }\n  }\n  if (type == "function") {\n    const name = val.name;\n    if (typeof name == "string" && name.length > 0) {\n      return `Function(${name})`;\n    } else {\n      return "Function";\n    }\n  }\n  if (Array.isArray(val)) {\n    const length = val.length;\n    let debug = "[";\n    if (length > 0) {\n      debug += debugString(val[0]);\n    }\n    for (let i = 1; i < length; i++) {\n      debug += ", " + debugString(val[i]);\n    }\n    debug += "]";\n    return debug;\n  }\n  const builtInMatches = /\\[object ([^\\]]+)\\]/.exec(toString.call(val));\n  let className;\n  if (builtInMatches && builtInMatches.length > 1) {\n    className = builtInMatches[1];\n  } else {\n    return toString.call(val);\n  }\n  if (className == "Object") {\n    try {\n      return "Object(" + JSON.stringify(val) + ")";\n    } catch (_) {\n      return "Object";\n    }\n  }\n  if (val instanceof Error) {\n    return `${val.name}: ${val.message}\n${val.stack}`;\n  }\n  return className;\n}\nfunction getArrayJsValueFromWasm0(ptr, len) {\n  ptr = ptr >>> 0;\n  const mem = getDataViewMemory0();\n  const result = [];\n  for (let i = ptr; i < ptr + 4 * len; i += 4) {\n    result.push(wasm.__wbindgen_externrefs.get(mem.getUint32(i, true)));\n  }\n  wasm.__externref_drop_slice(ptr, len);\n  return result;\n}\nfunction getArrayU8FromWasm0(ptr, len) {\n  ptr = ptr >>> 0;\n  return getUint8ArrayMemory0().subarray(ptr / 1, ptr / 1 + len);\n}\nlet cachedBigUint64ArrayMemory0 = null;\nfunction getBigUint64ArrayMemory0() {\n  if (cachedBigUint64ArrayMemory0 === null || cachedBigUint64ArrayMemory0.byteLength === 0) {\n    cachedBigUint64ArrayMemory0 = new BigUint64Array(wasm.memory.buffer);\n  }\n  return cachedBigUint64ArrayMemory0;\n}\nlet cachedDataViewMemory0 = null;\nfunction getDataViewMemory0() {\n  if (cachedDataViewMemory0 === null || cachedDataViewMemory0.buffer.detached === true || cachedDataViewMemory0.buffer.detached === void 0 && cachedDataViewMemory0.buffer !== wasm.memory.buffer) {\n    cachedDataViewMemory0 = new DataView(wasm.memory.buffer);\n  }\n  return cachedDataViewMemory0;\n}\nfunction getStringFromWasm0(ptr, len) {\n  return decodeText(ptr >>> 0, len);\n}\nlet cachedUint8ArrayMemory0 = null;\nfunction getUint8ArrayMemory0() {\n  if (cachedUint8ArrayMemory0 === null || cachedUint8ArrayMemory0.byteLength === 0) {\n    cachedUint8ArrayMemory0 = new Uint8Array(wasm.memory.buffer);\n  }\n  return cachedUint8ArrayMemory0;\n}\nfunction handleError(f, args) {\n  try {\n    return f.apply(this, args);\n  } catch (e) {\n    const idx = addToExternrefTable0(e);\n    wasm.__wbindgen_exn_store(idx);\n  }\n}\nfunction isLikeNone(x) {\n  return x === void 0 || x === null;\n}\nfunction passArray64ToWasm0(arg, malloc) {\n  const ptr = malloc(arg.length * 8, 8) >>> 0;\n  getBigUint64ArrayMemory0().set(arg, ptr / 8);\n  WASM_VECTOR_LEN = arg.length;\n  return ptr;\n}\nfunction passArray8ToWasm0(arg, malloc) {\n  const ptr = malloc(arg.length * 1, 1) >>> 0;\n  getUint8ArrayMemory0().set(arg, ptr / 1);\n  WASM_VECTOR_LEN = arg.length;\n  return ptr;\n}\nfunction passArrayJsValueToWasm0(array, malloc) {\n  const ptr = malloc(array.length * 4, 4) >>> 0;\n  for (let i = 0; i < array.length; i++) {\n    const add = addToExternrefTable0(array[i]);\n    getDataViewMemory0().setUint32(ptr + 4 * i, add, true);\n  }\n  WASM_VECTOR_LEN = array.length;\n  return ptr;\n}\nfunction passStringToWasm0(arg, malloc, realloc) {\n  if (realloc === void 0) {\n    const buf = cachedTextEncoder.encode(arg);\n    const ptr2 = malloc(buf.length, 1) >>> 0;\n    getUint8ArrayMemory0().subarray(ptr2, ptr2 + buf.length).set(buf);\n    WASM_VECTOR_LEN = buf.length;\n    return ptr2;\n  }\n  let len = arg.length;\n  let ptr = malloc(len, 1) >>> 0;\n  const mem = getUint8ArrayMemory0();\n  let offset = 0;\n  for (; offset < len; offset++) {\n    const code = arg.charCodeAt(offset);\n    if (code > 127) break;\n    mem[ptr + offset] = code;\n  }\n  if (offset !== len) {\n    if (offset !== 0) {\n      arg = arg.slice(offset);\n    }\n    ptr = realloc(ptr, len, len = offset + arg.length * 3, 1) >>> 0;\n    const view = getUint8ArrayMemory0().subarray(ptr + offset, ptr + len);\n    const ret = cachedTextEncoder.encodeInto(arg, view);\n    offset += ret.written;\n    ptr = realloc(ptr, len, offset, 1) >>> 0;\n  }\n  WASM_VECTOR_LEN = offset;\n  return ptr;\n}\nfunction takeFromExternrefTable0(idx) {\n  const value = wasm.__wbindgen_externrefs.get(idx);\n  wasm.__externref_table_dealloc(idx);\n  return value;\n}\nlet cachedTextDecoder = new TextDecoder("utf-8", { ignoreBOM: true, fatal: true });\ncachedTextDecoder.decode();\nconst MAX_SAFARI_DECODE_BYTES = 2146435072;\nlet numBytesDecoded = 0;\nfunction decodeText(ptr, len) {\n  numBytesDecoded += len;\n  if (numBytesDecoded >= MAX_SAFARI_DECODE_BYTES) {\n    cachedTextDecoder = new TextDecoder("utf-8", { ignoreBOM: true, fatal: true });\n    cachedTextDecoder.decode();\n    numBytesDecoded = len;\n  }\n  return cachedTextDecoder.decode(getUint8ArrayMemory0().subarray(ptr, ptr + len));\n}\nconst cachedTextEncoder = new TextEncoder();\nif (!("encodeInto" in cachedTextEncoder)) {\n  cachedTextEncoder.encodeInto = function(arg, view) {\n    const buf = cachedTextEncoder.encode(arg);\n    view.set(buf);\n    return {\n      read: arg.length,\n      written: buf.length\n    };\n  };\n}\nlet WASM_VECTOR_LEN = 0;\nlet wasm;\nfunction __wbg_finalize_init(instance, module) {\n  wasm = instance.exports;\n  cachedBigUint64ArrayMemory0 = null;\n  cachedDataViewMemory0 = null;\n  cachedUint8ArrayMemory0 = null;\n  wasm.__wbindgen_start();\n  return wasm;\n}\nasync function __wbg_load(module, imports) {\n  if (typeof Response === "function" && module instanceof Response) {\n    if (!module.ok) {\n      throw new Error(`failed to fetch Wasm: ${module.status} ${module.statusText} fetching \'${module.url}\'`);\n    }\n    if (typeof WebAssembly.instantiateStreaming === "function") {\n      try {\n        return await WebAssembly.instantiateStreaming(module, imports);\n      } catch (e) {\n        const validResponse = expectedResponseType(module.type);\n        if (validResponse && module.headers.get("Content-Type") !== "application/wasm") {\n          console.warn("`WebAssembly.instantiateStreaming` failed because your server does not serve Wasm with `application/wasm` MIME type. Falling back to `WebAssembly.instantiate` which is slower. Original error:\\n", e);\n        } else {\n          throw e;\n        }\n      }\n    }\n    const bytes = await module.arrayBuffer();\n    return await WebAssembly.instantiate(bytes, imports);\n  } else {\n    const instance = await WebAssembly.instantiate(module, imports);\n    if (instance instanceof WebAssembly.Instance) {\n      return { instance, module };\n    } else {\n      return instance;\n    }\n  }\n  function expectedResponseType(type) {\n    switch (type) {\n      case "basic":\n      case "cors":\n      case "default":\n        return true;\n    }\n    return false;\n  }\n}\nfunction initSync(module) {\n  if (wasm !== void 0) return wasm;\n  if (module !== void 0) {\n    if (Object.getPrototypeOf(module) === Object.prototype) {\n      ({ module } = module);\n    } else {\n      console.warn("using deprecated parameters for `initSync()`; pass a single object instead");\n    }\n  }\n  const imports = __wbg_get_imports();\n  if (!(module instanceof WebAssembly.Module)) {\n    module = new WebAssembly.Module(module);\n  }\n  const instance = new WebAssembly.Instance(module, imports);\n  return __wbg_finalize_init(instance);\n}\nasync function __wbg_init(module_or_path) {\n  if (wasm !== void 0) return wasm;\n  if (module_or_path !== void 0) {\n    if (Object.getPrototypeOf(module_or_path) === Object.prototype) {\n      ({ module_or_path } = module_or_path);\n    } else {\n      console.warn("using deprecated parameters for the initialization function; pass a single object instead");\n    }\n  }\n  if (module_or_path === void 0) {\n    module_or_path = new URL();\n  }\n  const imports = __wbg_get_imports();\n  if (typeof module_or_path === "string" || typeof Request === "function" && module_or_path instanceof Request || typeof URL === "function" && module_or_path instanceof URL) {\n    module_or_path = fetch(module_or_path);\n  }\n  const { instance, module } = await __wbg_load(await module_or_path, imports);\n  return __wbg_finalize_init(instance);\n}\nvar fullGlue = /* @__PURE__ */ Object.freeze({\n  __proto__: null,\n  Dialect,\n  Language,\n  Lint: Lint2,\n  Linter: Linter2,\n  OrganizedGroup: OrganizedGroup2,\n  Span: Span2,\n  Suggestion: Suggestion2,\n  SuggestionKind,\n  default: __wbg_init,\n  get_default_lint_config,\n  get_default_lint_config_as_json,\n  initSync,\n  setup,\n  to_title_case\n});\nconst _PLazy = class _PLazy extends Promise {\n  constructor(executor) {\n    super((resolve) => {\n      resolve();\n    });\n    __privateAdd(this, _executor);\n    __privateAdd(this, _promise);\n    __privateSet(this, _executor, executor);\n  }\n  static from(function_) {\n    return new _PLazy((resolve) => {\n      resolve(function_());\n    });\n  }\n  static resolve(value) {\n    return new _PLazy((resolve) => {\n      resolve(value);\n    });\n  }\n  static reject(error) {\n    return new _PLazy((resolve, reject) => {\n      reject(error);\n    });\n  }\n  then(onFulfilled, onRejected) {\n    __privateGet(this, _promise) ?? __privateSet(this, _promise, new Promise(__privateGet(this, _executor)));\n    return __privateGet(this, _promise).then(onFulfilled, onRejected);\n  }\n  catch(onRejected) {\n    __privateGet(this, _promise) ?? __privateSet(this, _promise, new Promise(__privateGet(this, _executor)));\n    return __privateGet(this, _promise).catch(onRejected);\n  }\n  finally(onFinally) {\n    __privateGet(this, _promise) ?? __privateSet(this, _promise, new Promise(__privateGet(this, _executor)));\n    return __privateGet(this, _promise).finally(onFinally);\n  }\n};\n_executor = new WeakMap();\n_promise = new WeakMap();\nlet PLazy = _PLazy;\nconst copyProperty = (to, from, property, ignoreNonConfigurable) => {\n  if (property === "length" || property === "prototype") {\n    return;\n  }\n  if (property === "arguments" || property === "caller") {\n    return;\n  }\n  const toDescriptor = Object.getOwnPropertyDescriptor(to, property);\n  const fromDescriptor = Object.getOwnPropertyDescriptor(from, property);\n  if (!canCopyProperty(toDescriptor, fromDescriptor) && ignoreNonConfigurable) {\n    return;\n  }\n  Object.defineProperty(to, property, fromDescriptor);\n};\nconst canCopyProperty = function(toDescriptor, fromDescriptor) {\n  return toDescriptor === void 0 || toDescriptor.configurable || toDescriptor.writable === fromDescriptor.writable && toDescriptor.enumerable === fromDescriptor.enumerable && toDescriptor.configurable === fromDescriptor.configurable && (toDescriptor.writable || toDescriptor.value === fromDescriptor.value);\n};\nconst changePrototype = (to, from) => {\n  const fromPrototype = Object.getPrototypeOf(from);\n  if (fromPrototype === Object.getPrototypeOf(to)) {\n    return;\n  }\n  Object.setPrototypeOf(to, fromPrototype);\n};\nconst wrappedToString = (withName, fromBody) => `/* Wrapped ${withName}*/\n${fromBody}`;\nconst toStringDescriptor = Object.getOwnPropertyDescriptor(Function.prototype, "toString");\nconst toStringName = Object.getOwnPropertyDescriptor(Function.prototype.toString, "name");\nconst changeToString = (to, from, name) => {\n  const withName = name === "" ? "" : `with ${name.trim()}() `;\n  const newToString = wrappedToString.bind(null, withName, from.toString());\n  Object.defineProperty(newToString, "name", toStringName);\n  Object.defineProperty(to, "toString", { ...toStringDescriptor, value: newToString });\n};\nfunction mimicFunction(to, from, { ignoreNonConfigurable = false } = {}) {\n  const { name } = to;\n  for (const property of Reflect.ownKeys(from)) {\n    copyProperty(to, from, property, ignoreNonConfigurable);\n  }\n  changePrototype(to, from);\n  changeToString(to, from, name);\n  return to;\n}\nconst cacheStore = /* @__PURE__ */ new WeakMap();\nfunction pMemoize(fn, { cacheKey = ([firstArgument]) => firstArgument, cache = /* @__PURE__ */ new Map() } = {}) {\n  const promiseCache = /* @__PURE__ */ new Map();\n  const memoized = function(...arguments_) {\n    const key = cacheKey(arguments_);\n    if (promiseCache.has(key)) {\n      return promiseCache.get(key);\n    }\n    const promise = (async () => {\n      try {\n        if (cache && await cache.has(key)) {\n          return await cache.get(key);\n        }\n        const promise2 = fn.apply(this, arguments_);\n        const result = await promise2;\n        try {\n          return result;\n        } finally {\n          if (cache) {\n            await cache.set(key, result);\n          }\n        }\n      } finally {\n        promiseCache.delete(key);\n      }\n    })();\n    promiseCache.set(key, promise);\n    return promise;\n  };\n  mimicFunction(memoized, fn, {\n    ignoreNonConfigurable: true\n  });\n  cacheStore.set(memoized, cache);\n  return memoized;\n}\nfunction inferGlueFlavor(binary) {\n  return binary.includes("harper_wasm_slim") ? "slim" : "full";\n}\nfunction loadGlue(glueFlavor) {\n  if (glueFlavor === "slim") {\n    return defaultGlue;\n  }\n  return fullGlue;\n}\nfunction getDefaultGlueBinary(binary, glueFlavor) {\n  if (glueFlavor === "slim") {\n    return binary;\n  }\n  if (binary.includes("harper_wasm_bg.wasm")) {\n    return binary.replace("harper_wasm_bg.wasm", "harper_wasm_slim_bg.wasm");\n  }\n  return null;\n}\nfunction getInitInput(binary) {\n  if (typeof process !== "undefined" && binary.startsWith("file://")) {\n    return Promise.resolve().then(function() {\n      return __viteBrowserExternal$1;\n    }).then(\n      (fs) => new Promise((resolve, reject) => {\n        fs.readFile(new URL(binary).pathname, (err, data) => {\n          if (err) reject(err);\n          resolve(data);\n        });\n      })\n    );\n  }\n  return binary;\n}\nasync function loadBinaryUncached(binary, glueFlavor) {\n  const exports = loadGlue(glueFlavor);\n  const defaultGlueBinary = getDefaultGlueBinary(binary, glueFlavor);\n  if (defaultGlueBinary != null) {\n    try {\n      await __wbg_init$1({ module_or_path: getInitInput(defaultGlueBinary) });\n    } catch (err) {\n      if (glueFlavor === "slim") {\n        throw err;\n      }\n    }\n  }\n  await exports.default({ module_or_path: getInitInput(binary) });\n  return exports;\n}\nconst loadBinaryByFlavor = {\n  full: pMemoize((binary) => loadBinaryUncached(binary, "full")),\n  slim: pMemoize((binary) => loadBinaryUncached(binary, "slim"))\n};\nfunction loadBinary(binary, glueFlavor) {\n  return loadBinaryByFlavor[glueFlavor](binary);\n}\nclass BinaryModuleImpl {\n  constructor() {\n    __publicField(this, "url", "");\n    __publicField(this, "glueFlavor", "full");\n    __publicField(this, "inner", null);\n  }\n  /** Load a binary from a specified URL. This is the only recommended way to construct this type. */\n  static create(url, glueFlavor) {\n    const module = new SuperBinaryModule();\n    module.url = url;\n    module.glueFlavor = glueFlavor ?? inferGlueFlavor(typeof url === "string" ? url : url.href);\n    module.inner = PLazy.from(\n      () => loadBinary(typeof module.url === "string" ? module.url : module.url.href, module.glueFlavor)\n    );\n    return module;\n  }\n  async getDefaultLintConfigAsJSON() {\n    const exported = await this.inner;\n    return exported.get_default_lint_config_as_json();\n  }\n  async getDefaultLintConfig() {\n    const exported = await this.inner;\n    return exported.get_default_lint_config();\n  }\n  async toTitleCase(text) {\n    const exported = await this.inner;\n    return exported.to_title_case(text);\n  }\n  async setup() {\n    const exported = await this.inner;\n    exported.setup();\n  }\n}\nclass SuperBinaryModule extends BinaryModuleImpl {\n  async createLinter(dialect) {\n    const exported = await this.getBinaryModule();\n    return exported.Linter.new(dialect ?? Dialect$1.American);\n  }\n  async getBinaryModule() {\n    return await PLazy.from(\n      () => loadBinary(typeof this.url === "string" ? this.url : this.url.href, this.glueFlavor)\n    );\n  }\n}\nfunction toWasmLanguage(language) {\n  switch (language) {\n    case "plaintext":\n      return Language$1.Plain;\n    case "typst":\n      return Language$1.Typst;\n    case "markdown":\n    case void 0:\n      return Language$1.Markdown;\n    default:\n      console.warn(`Unknown Harper language \'${String(language)}\'; using markdown.`);\n      return Language$1.Markdown;\n  }\n}\nfunction toWasmLintArgs(text, options) {\n  return [\n    text,\n    toWasmLanguage(options == null ? void 0 : options.language),\n    (options == null ? void 0 : options.forceAllHeadings) ?? false,\n    options == null ? void 0 : options.regex_mask,\n    (options == null ? void 0 : options.dedup) ?? true,\n    (options == null ? void 0 : options.isolateEnglish) ?? false\n  ];\n}\nclass LocalLinter {\n  constructor(init) {\n    __publicField(this, "binary");\n    __publicField(this, "inner");\n    __publicField(this, "disposed", false);\n    this.binary = init.binary;\n    this.binary.setup();\n    this.inner = this.createInner(init.dialect);\n  }\n  createInner(dialect) {\n    return PLazy.from(async () => {\n      await this.binary.setup();\n      return this.binary.createLinter(dialect);\n    });\n  }\n  async setup() {\n    await this.lint("", { language: "plaintext" });\n    const exported = await this.exportIgnoredLints();\n    await this.importIgnoredLints(exported);\n  }\n  async lint(text, options) {\n    const inner = await this.inner;\n    return inner.lint(...toWasmLintArgs(text, options));\n  }\n  async organizedLints(text, options) {\n    const inner = await this.inner;\n    const lintGroups = inner.organized_lints(...toWasmLintArgs(text, options));\n    const output = {};\n    for (const group of lintGroups) {\n      output[group.group] = group.lints;\n      group.free();\n    }\n    return output;\n  }\n  async applySuggestion(text, lint, suggestion) {\n    const inner = await this.inner;\n    return inner.apply_suggestion(text, lint, suggestion);\n  }\n  async isLikelyEnglish(text) {\n    const inner = await this.inner;\n    return inner.is_likely_english(text);\n  }\n  async isolateEnglish(text) {\n    const inner = await this.inner;\n    return inner.isolate_english(text);\n  }\n  async getLintConfig() {\n    const inner = await this.inner;\n    return inner.get_lint_config_as_object();\n  }\n  async getDefaultLintConfigAsJSON() {\n    return await this.binary.getDefaultLintConfigAsJSON();\n  }\n  async getDefaultLintConfig() {\n    return await this.binary.getDefaultLintConfig();\n  }\n  async getStructuredLintConfig() {\n    const inner = await this.inner;\n    return inner.get_structured_lint_config_as_object();\n  }\n  async getStructuredLintConfigJSON() {\n    const inner = await this.inner;\n    return inner.get_structured_lint_config_as_json();\n  }\n  async setLintConfig(config) {\n    const inner = await this.inner;\n    inner.set_lint_config_from_object(config);\n  }\n  async getLintConfigAsJSON() {\n    const inner = await this.inner;\n    return inner.get_lint_config_as_json();\n  }\n  async setLintConfigWithJSON(config) {\n    const inner = await this.inner;\n    inner.set_lint_config_from_json(config);\n  }\n  async toTitleCase(text) {\n    return await this.binary.toTitleCase(text);\n  }\n  async getLintDescriptions() {\n    const inner = await this.inner;\n    return inner.get_lint_descriptions_as_object();\n  }\n  async getLintDescriptionsAsJSON() {\n    const inner = await this.inner;\n    return inner.get_lint_descriptions_as_json();\n  }\n  async getLintDescriptionsHTML() {\n    const inner = await this.inner;\n    return inner.get_lint_descriptions_html_as_object();\n  }\n  async getLintDescriptionsHTMLAsJSON() {\n    const inner = await this.inner;\n    return inner.get_lint_descriptions_html_as_json();\n  }\n  async ignoreLint(source, lint) {\n    return await this.ignoreLints(source, [lint]);\n  }\n  async ignoreLints(source, lints) {\n    const inner = await this.inner;\n    inner.ignore_lints(source, lints);\n  }\n  async ignoreLintHash(hash) {\n    const inner = await this.inner;\n    inner.ignore_hashes(new BigUint64Array([hash]));\n  }\n  async exportIgnoredLints() {\n    const inner = await this.inner;\n    return inner.export_ignored_lints();\n  }\n  async importIgnoredLints(json) {\n    const inner = await this.inner;\n    inner.import_ignored_lints(json);\n  }\n  async contextHash(source, lint) {\n    const inner = await this.inner;\n    return inner.context_hash(source, lint);\n  }\n  async clearIgnoredLints() {\n    const inner = await this.inner;\n    inner.clear_ignored_lints();\n  }\n  async clearWords() {\n    const inner = await this.inner;\n    return inner.clear_words();\n  }\n  async importWords(words) {\n    const inner = await this.inner;\n    return inner.import_words(words);\n  }\n  async exportWords() {\n    const inner = await this.inner;\n    return inner.export_words();\n  }\n  async getDialect() {\n    const inner = await this.inner;\n    return inner.get_dialect();\n  }\n  async setDialect(dialect) {\n    const inner = await this.inner;\n    if (inner.get_dialect() !== dialect) {\n      inner.free();\n      this.inner = this.createInner(dialect);\n    }\n    return Promise.resolve();\n  }\n  async summarizeStats(start, end) {\n    const inner = await this.inner;\n    return inner.summarize_stats(start, end);\n  }\n  async generateStatsFile() {\n    const inner = await this.inner;\n    return inner.generate_stats_file();\n  }\n  async importStatsFile(statsFile) {\n    const inner = await this.inner;\n    return inner.import_stats_file(statsFile);\n  }\n  /**\n   * Load a Weirpack from a Blob.\n   *\n   * Returns `undefined` if tests pass and rules are imported, otherwise returns\n   * the Weirpack test failures.\n   */\n  async loadWeirpackFromBlob(blob) {\n    const bytes = new Uint8Array(await blob.arrayBuffer());\n    return this.loadWeirpackFromBytes(bytes);\n  }\n  /**\n   * Load a Weirpack from a byte array.\n   *\n   * Returns `undefined` if tests pass and rules are imported, otherwise returns\n   * the Weirpack test failures.\n   */\n  async loadWeirpackFromBytes(bytes) {\n    const inner = await this.inner;\n    const data = bytes instanceof Uint8Array ? bytes : Uint8Array.from(bytes);\n    const result = inner.import_weirpack(data);\n    return result;\n  }\n  async dispose() {\n    if (this.disposed) {\n      return;\n    }\n    this.disposed = true;\n    const inner = await this.inner;\n    inner.free();\n  }\n}\nfunction assert(condition, message) {\n  if (!condition) {\n    throw new Error("Assertion failed");\n  }\n}\nfunction isSerializedRequest(v) {\n  return typeof v === "object" && v !== null && "procName" in v && "args" in v;\n}\nclass Serializer {\n  constructor(binary) {\n    __publicField(this, "binary");\n    this.binary = binary;\n    this.binary.setup();\n  }\n  async serializeArg(arg) {\n    var _a;\n    const { Lint: Lint3, Span: Span3, Suggestion: Suggestion3 } = await this.binary.getBinaryModule();\n    if (Array.isArray(arg)) {\n      return {\n        json: JSON.stringify(await Promise.all(arg.map((a) => this.serializeArg(a)))),\n        type: "Array"\n      };\n    }\n    const argType = typeof arg;\n    switch (argType) {\n      case "string":\n      case "number":\n      case "boolean":\n      case "undefined":\n        return { json: JSON.stringify(arg), type: argType };\n      case "bigint":\n        return { json: arg.toString(), type: argType };\n    }\n    if (arg.to_json !== void 0) {\n      const json = arg.to_json();\n      let type;\n      const constructorName = (_a = arg.constructor) == null ? void 0 : _a.name;\n      if (arg instanceof Lint3 || constructorName === "Lint") {\n        type = "Lint";\n      } else if (arg instanceof Suggestion3 || constructorName === "Suggestion") {\n        type = "Suggestion";\n      } else if (arg instanceof Span3 || constructorName === "Span") {\n        type = "Span";\n      }\n      if (type === void 0) {\n        throw new Error("Unhandled case: type undefined");\n      }\n      return { json, type };\n    }\n    if (argType == "object") {\n      return {\n        json: JSON.stringify(\n          await Promise.all(\n            Object.entries(arg).map(([key, value]) => this.serializeArg([key, value]))\n          )\n        ),\n        type: "object"\n      };\n    }\n    throw new Error(`Unhandled case: ${arg}`);\n  }\n  async serialize(req) {\n    return {\n      procName: req.procName,\n      args: await Promise.all(req.args.map((arg) => this.serializeArg(arg)))\n    };\n  }\n  async deserializeArg(requestArg) {\n    const { Lint: Lint3, Span: Span3, Suggestion: Suggestion3 } = await this.binary.getBinaryModule();\n    switch (requestArg.type) {\n      case "bigint":\n        return BigInt(requestArg.json);\n      case "undefined":\n        return void 0;\n      case "boolean":\n      case "number":\n      case "string":\n        return JSON.parse(requestArg.json);\n      case "Suggestion":\n        return Suggestion3.from_json(requestArg.json);\n      case "Lint":\n        return Lint3.from_json(requestArg.json);\n      case "Span":\n        return Span3.from_json(requestArg.json);\n      case "Array": {\n        const parsed = JSON.parse(requestArg.json);\n        assert(Array.isArray(parsed));\n        return await Promise.all(parsed.map((arg) => this.deserializeArg(arg)));\n      }\n      case "object": {\n        const parsed = JSON.parse(requestArg.json);\n        return Object.fromEntries(\n          await Promise.all(parsed.map((val) => this.deserializeArg(val)))\n        );\n      }\n      default:\n        throw new Error(`Unhandled case: ${requestArg.type}`);\n    }\n  }\n  async deserialize(request) {\n    return {\n      procName: request.procName,\n      args: await Promise.all(request.args.map((arg) => this.deserializeArg(arg)))\n    };\n  }\n}\nself.postMessage("ready");\nself.onmessage = (e) => {\n  const [binaryUrl, dialect, glueFlavor] = e.data;\n  if (typeof binaryUrl !== "string") {\n    throw new TypeError(`Expected binary to be a string of url but got ${typeof binaryUrl}.`);\n  }\n  if (glueFlavor !== void 0 && glueFlavor !== "full" && glueFlavor !== "slim") {\n    throw new TypeError(`Expected glue flavor to be "full" or "slim" but got ${glueFlavor}.`);\n  }\n  const binary = SuperBinaryModule.create(binaryUrl, glueFlavor);\n  const serializer = new Serializer(binary);\n  const linter = new LocalLinter({ binary, dialect });\n  async function processRequest(v) {\n    const { procName, args } = await serializer.deserialize(v);\n    if (procName in linter) {\n      const res = await linter[procName](...args);\n      postMessage(await serializer.serializeArg(res));\n    }\n  }\n  self.onmessage = (e2) => {\n    if (isSerializedRequest(e2.data)) {\n      processRequest(e2.data);\n    }\n  };\n};\nvar __viteBrowserExternal = {};\nvar __viteBrowserExternal$1 = /* @__PURE__ */ Object.freeze({\n  __proto__: null,\n  default: __viteBrowserExternal\n});\n';
var blob = typeof self !== "undefined" && self.Blob && new Blob(["URL.revokeObjectURL(import.meta.url);", jsContent], { type: "text/javascript;charset=utf-8" });
var u8 = Uint8Array;
var u16 = Uint16Array;
var i32 = Int32Array;
var fleb = new u8([
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  1,
  1,
  1,
  1,
  2,
  2,
  2,
  2,
  3,
  3,
  3,
  3,
  4,
  4,
  4,
  4,
  5,
  5,
  5,
  5,
  0,
  /* unused */
  0,
  0,
  /* impossible */
  0
]);
var fdeb = new u8([
  0,
  0,
  0,
  0,
  1,
  1,
  2,
  2,
  3,
  3,
  4,
  4,
  5,
  5,
  6,
  6,
  7,
  7,
  8,
  8,
  9,
  9,
  10,
  10,
  11,
  11,
  12,
  12,
  13,
  13,
  /* unused */
  0,
  0
]);
var clim = new u8([16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15]);
var freb = function(eb, start) {
  var b = new u16(31);
  for (var i2 = 0; i2 < 31; ++i2) {
    b[i2] = start += 1 << eb[i2 - 1];
  }
  var r = new i32(b[30]);
  for (var i2 = 1; i2 < 30; ++i2) {
    for (var j = b[i2]; j < b[i2 + 1]; ++j) {
      r[j] = j - b[i2] << 5 | i2;
    }
  }
  return { b, r };
};
var _a = freb(fleb, 2);
var fl = _a.b;
var revfl = _a.r;
fl[28] = 258, revfl[258] = 28;
var _b = freb(fdeb, 0);
var fd = _b.b;
var revfd = _b.r;
var rev = new u16(32768);
for (i = 0; i < 32768; ++i) {
  x = (i & 43690) >> 1 | (i & 21845) << 1;
  x = (x & 52428) >> 2 | (x & 13107) << 2;
  x = (x & 61680) >> 4 | (x & 3855) << 4;
  rev[i] = ((x & 65280) >> 8 | (x & 255) << 8) >> 1;
}
var x;
var i;
var flt = new u8(288);
for (i = 0; i < 144; ++i)
  flt[i] = 8;
var i;
for (i = 144; i < 256; ++i)
  flt[i] = 9;
var i;
for (i = 256; i < 280; ++i)
  flt[i] = 7;
var i;
for (i = 280; i < 288; ++i)
  flt[i] = 8;
var i;
var fdt = new u8(32);
for (i = 0; i < 32; ++i)
  fdt[i] = 5;
var i;
var et = /* @__PURE__ */ new u8(0);
var td = typeof TextDecoder != "undefined" && /* @__PURE__ */ new TextDecoder();
var tds = 0;
try {
  td.decode(et, { stream: true });
  tds = 1;
} catch (e) {
}

// src/proof.ts
var REPO = "uncle-jasper/tree-obsidian";
var ENGINE_FILE = "proof-engine-3.0.0.wasm.gz";
var DIALECTS = {
  american: "American",
  british: "British",
  canadian: "Canadian",
  australian: "Australian",
  indian: "Indian"
};
var DIALECT_ENUM = {
  american: Dialect$1.American,
  british: Dialect$1.British,
  canadian: Dialect$1.Canadian,
  australian: Dialect$1.Australian,
  indian: Dialect$1.Indian
};
var DROP_KINDS = /* @__PURE__ */ new Set(["Style", "Readability", "Enhancement", "Redundancy", "Regionalism"]);
var STYLE_RULES = [
  "LongSentences",
  "SplitWords",
  "MassNouns",
  "DayOneNames",
  "ClicheAccent",
  "OkToOkay",
  "DisjointPrefixes",
  "OxfordComma",
  "ExpandThough",
  "ExpandControl",
  "ExpandMemoryShorthands",
  "ExpandTimeShorthands",
  "AvoidCurses",
  "CompoundNouns",
  "PossessiveYour",
  "QuantifierNeedsOf",
  "Gonna",
  "Myself",
  "Therein",
  "DiscourseMarkers",
  "NumericRangeEnDash",
  "UseEllipsisCharacter",
  "UseTitleCase",
  "CondenseAllThe",
  "WillNonLemma",
  "SpelledNumbers"
];
var STYLE_WORDS = /style|concise|wordy|wordiness|redundan|more natural|natural phrasing|readab|clarity|initialism|expands? |preferred|prefer |recommend|consider|less idiomatic|more standard|formal|informal|cliché|cliche|jargon|filler|weasel|hedg|passive|adverb|vague|overused|simpler|plain/i;
var setLints = import_state.StateEffect.define();
var markSpell = import_view.Decoration.mark({ class: "tree-proof tree-proof-spell" });
var markGrammar = import_view.Decoration.mark({ class: "tree-proof tree-proof-grammar" });
function decorate(lints) {
  const b = new import_state.RangeSetBuilder();
  for (const l of lints) if (l.to > l.from) b.add(l.from, l.to, l.spelling ? markSpell : markGrammar);
  return b.finish();
}
var proofField = import_state.StateField.define({
  create: () => ({ lints: [], deco: import_view.Decoration.none }),
  update(value, tr) {
    for (const e of tr.effects) if (e.is(setLints)) return { lints: e.value, deco: decorate(e.value) };
    if (!tr.docChanged || !value.lints.length) return value;
    const lints = [];
    for (const l of value.lints) {
      const from = tr.changes.mapPos(l.from, 1), to = tr.changes.mapPos(l.to, -1);
      if (to > from && tr.changes.touchesRange(l.from, l.to) === false) lints.push({ ...l, from, to });
    }
    return { lints, deco: decorate(lints) };
  },
  provide: (f) => import_view.EditorView.decorations.from(f, (v) => v.deco)
});
var MASKS = [
  /^---\r?\n[\s\S]*?\r?\n---[ \t]*(?:\r?\n|$)/,
  /%%[\s\S]*?(?:%%|$)/g,
  /<!--[\s\S]*?(?:-->|$)/g,
  /^(```|~~~)[\s\S]*?^\1/gm,
  /`[^`\n]*`/g,
  /!?\[\[[^\]\n]*\]\]/g,
  /\]\([^)\n]*\)/g,
  /\bhttps?:\/\/\S+/g,
  /(^|\s)#[^\s#]+/g,
  /\[[A-Z][A-Z ]*:[^\]\n]*\]/g,
  /^\$\$[\s\S]*?\$\$/gm
];
function maskText(text) {
  let out = text;
  for (const re of MASKS) out = out.replace(re, (m) => m.replace(/[^\n]/g, " "));
  return out;
}
var Proof = class {
  constructor(plugin) {
    this.plugin = plugin;
    this.linter = null;
    this.loading = null;
    this.words = [];
    this.popover = null;
    this.outside = (e) => {
      if (this.popover && !this.popover.contains(e.target) && !e.target.closest(".tree-proof")) this.closePopover();
    };
    this.keys = (e) => {
      if (e.key !== "Escape" || !this.popover) return;
      e.preventDefault();
      e.stopPropagation();
      this.closePopover();
    };
  }
  get on() {
    return this.plugin.settings.proof;
  }
  register() {
    const plugin = this.plugin;
    plugin.addCommand({ id: "toggle-proof", name: "Toggle proof mode", callback: () => void this.toggle() });
    plugin.addCommand({ id: "proof-next", name: "Proof mode: go to the next mistake", callback: () => this.next() });
    plugin.registerEditorExtension([proofField, this.checker(), this.clicks()]);
    plugin.registerEvent(plugin.app.vault.on("modify", (file) => {
      if (file.path === this.dictionaryPath() && this.linter) void this.loadWords().then(() => this.recheckAll());
    }));
    plugin.register(() => this.closePopover());
  }
  dictionaryPath() {
    let p = (this.plugin.settings.proofDictionary || "Tree dictionary").trim();
    if (!p.endsWith(".md")) p += ".md";
    return (0, import_obsidian2.normalizePath)(p);
  }
  async toggle(on = !this.on) {
    if (on && this.plugin.justWrite.active) {
      this.plugin.status.typeMessage("not during just write.");
      return;
    }
    this.plugin.settings.proof = on;
    await this.plugin.saveSettings();
    this.plugin.status.typeMessage(on ? "proof mode on." : "proof mode off.");
  }
  // After any settings change: load the engine if proof mode is now on, clear the marks if it's off
  sync() {
    this.closePopover();
    if (this.on) void this.ensureEngine().then(async (l) => {
      if (l) {
        await this.loadWords();
        this.recheckAll();
      }
    });
    else this.clearAll();
    this.updateCount();
  }
  async setDialect() {
    if (!this.linter) return;
    await this.linter.setDialect(DIALECT_ENUM[this.plugin.settings.proofDialect] ?? Dialect$1.American);
    this.recheckAll();
  }
  ensureEngine() {
    if (this.linter) return Promise.resolve(this.linter);
    if (!this.loading) {
      this.loading = this.loadEngine().catch((err) => {
        console.error("Tree proof mode:", err);
        this.plugin.status.typeMessage(String(err?.message ?? err).startsWith("offline") ? "proof mode needs a connection the first time." : "the proof engine didn't load.", true);
        this.plugin.settings.proof = false;
        void this.plugin.saveSettings();
        return null;
      }).finally(() => {
        this.loading = null;
      });
    }
    return this.loading;
  }
  enginePath() {
    return (0, import_obsidian2.normalizePath)(this.plugin.manifest.dir + "/" + ENGINE_FILE);
  }
  engineDownloaded() {
    return this.plugin.app.vault.adapter.exists(this.enginePath());
  }
  async removeEngine() {
    const adapter = this.plugin.app.vault.adapter;
    if (await adapter.exists(this.enginePath())) await adapter.remove(this.enginePath());
  }
  async loadEngine() {
    const adapter = this.plugin.app.vault.adapter;
    const path = this.enginePath();
    let gz = await adapter.exists(path) ? await adapter.readBinary(path) : null;
    let wasm2 = gz ? await gunzip(gz).catch(() => null) : null;
    if (!wasm2 || await sha256(wasm2) !== "cb8aaa2a8618ffe770e4f1fb2a6b19f16c6c7ac7815dced8c2ff44cbfda48440") {
      this.plugin.status.typeMessage("fetching the proof engine. once only.", true);
      const url2 = "https://github.com/" + REPO + "/releases/download/" + this.plugin.manifest.version + "/" + ENGINE_FILE;
      let res;
      try {
        res = await (0, import_obsidian2.requestUrl)({ url: url2, throw: false });
      } catch {
        throw new Error("offline");
      }
      if (res.status !== 200) throw new Error("engine download failed: " + res.status);
      gz = res.arrayBuffer;
      wasm2 = await gunzip(gz);
      if (await sha256(wasm2) !== "cb8aaa2a8618ffe770e4f1fb2a6b19f16c6c7ac7815dced8c2ff44cbfda48440") throw new Error("engine download did not match");
      await adapter.writeBinary(path, gz);
    }
    const url = URL.createObjectURL(new Blob([wasm2], { type: "application/wasm" }));
    const linter = new LocalLinter({
      binary: createBinaryModuleFromUrl(url, "full"),
      dialect: DIALECT_ENUM[this.plugin.settings.proofDialect] ?? Dialect$1.American
    });
    await linter.setup();
    await linter.setLintConfig({ ...await linter.getDefaultLintConfig(), ...await styleRules(linter) });
    this.linter = linter;
    await this.loadWords();
    await linter.lint("Warming up the proof engine so the first real check is quick.");
    return linter;
  }
  async loadWords() {
    if (!this.linter) return;
    const file = this.plugin.app.vault.getAbstractFileByPath(this.dictionaryPath());
    const text = file instanceof import_obsidian2.TFile ? await this.plugin.app.vault.cachedRead(file) : "";
    this.words = parseDictionary(text);
    await this.linter.clearWords();
    await this.linter.importWords(this.words.flatMap((w) => [w, w + "'s", w + "\u2019s"]));
  }
  async addWord(word) {
    const vault = this.plugin.app.vault;
    const path = this.dictionaryPath();
    const file = vault.getAbstractFileByPath(path);
    if (file instanceof import_obsidian2.TFile) await vault.process(file, (t) => t.replace(/\n*$/, "\n") + word + "\n");
    else {
      const folder = path.includes("/") ? path.slice(0, path.lastIndexOf("/")) : "";
      if (folder && !vault.getAbstractFileByPath(folder)) await vault.createFolder(folder);
      await vault.create(path, "%% Words Tree's proof mode accepts as spelled. One per line. %%\n\n" + word + "\n");
    }
    this.plugin.status.typeMessage("added to dictionary.");
  }
  // Every open note's editor
  editors() {
    const views = [];
    this.plugin.app.workspace.iterateAllLeaves((leaf) => {
      const cm = leaf.view instanceof import_obsidian2.MarkdownView ? leaf.view.editor.cm : void 0;
      if (cm) views.push(cm);
    });
    return views;
  }
  recheckAll() {
    for (const view of this.editors()) void this.check(view);
  }
  clearAll() {
    for (const view of this.editors()) if (view.state.field(proofField, false)?.lints.length) view.dispatch({ effects: setLints.of([]) });
  }
  async check(view) {
    if (!this.on || !this.linter) return;
    const doc = view.state.doc;
    const source = doc.toString();
    let found;
    try {
      const byRule = await this.linter.organizedLints(maskText(source), { language: "markdown" });
      found = Object.entries(byRule).flatMap(([rule, list]) => list.map((l) => [rule, l]));
    } catch (e) {
      console.error("Tree proof mode:", e);
      return;
    }
    if (!this.on || view.state.doc !== doc || !view.dom.isConnected) return;
    const lints = [];
    for (const [rule, lint] of found) {
      if (DROP_KINDS.has(lint.lint_kind())) continue;
      const span = lint.span();
      lints.push({
        from: span.start,
        to: span.end,
        spelling: rule === "SpellCheck",
        word: lint.get_problem_text(),
        message: lint.message().replace(/`/g, '"'),
        fixes: lint.suggestions().slice(0, 3).map((s) => ({ text: s.get_replacement_text(), kind: s.kind() })),
        lint,
        source
      });
    }
    lints.sort((a, b) => a.from - b.from);
    view.dispatch({ effects: setLints.of(lints) });
    this.updateCount();
  }
  // Checks again a moment after you stop typing, while proof mode is on
  checker() {
    const proof = this;
    return import_view.ViewPlugin.fromClass(class {
      constructor(view) {
        this.view = view;
        this.timer = 0;
        if (proof.on && proof.linter) void proof.check(view);
      }
      update(u) {
        if (!proof.on) return;
        if (u.docChanged) {
          window.clearTimeout(this.timer);
          this.timer = window.setTimeout(() => void proof.check(this.view), 700);
          proof.closePopover();
        }
        if (u.docChanged || u.transactions.some((tr) => tr.effects.some((e) => e.is(setLints)))) proof.updateCount();
      }
      destroy() {
        window.clearTimeout(this.timer);
      }
    });
  }
  // A click on a mark opens its fixes
  clicks() {
    return import_view.EditorView.domEventHandlers({
      click: (e, view) => {
        if (!this.on) return false;
        const target = e.target.closest(".tree-proof");
        if (!target) return false;
        const pos = view.posAtCoords({ x: e.clientX, y: e.clientY });
        if (pos == null) return false;
        const lint = view.state.field(proofField).lints.find((l) => pos >= l.from && pos <= l.to);
        if (lint) this.openPopover(view, lint);
        return false;
      }
    });
  }
  currentView() {
    const ws = this.plugin.app.workspace;
    const view = ws.getActiveViewOfType(import_obsidian2.MarkdownView) ?? (ws.getMostRecentLeaf(ws.rootSplit)?.view instanceof import_obsidian2.MarkdownView ? ws.getMostRecentLeaf(ws.rootSplit).view : null);
    return view?.editor?.cm ?? null;
  }
  // The count on the status line: how many are left in the note you're with
  updateCount() {
    const view = this.on ? this.currentView() : null;
    const n = view ? view.state.field(proofField, false)?.lints.length ?? 0 : null;
    this.plugin.status.setProof(this.on && this.linter ? n ?? 0 : this.on ? -1 : null);
  }
  // Jump to the next mark after the cursor, round to the top at the end, and open its fixes
  next() {
    const view = this.currentView();
    if (!this.on || !view) return;
    const lints = view.state.field(proofField).lints;
    if (!lints.length) return;
    const head = view.state.selection.main.head;
    const lint = lints.find((l) => l.from > head) ?? lints[0];
    view.dispatch({ selection: { anchor: lint.from, head: lint.to }, scrollIntoView: true });
    view.focus();
    window.requestAnimationFrame(() => this.openPopover(view, lint));
  }
  closePopover() {
    if (!this.popover) return;
    this.popover.remove();
    this.popover = null;
    document.removeEventListener("pointerdown", this.outside, true);
    document.removeEventListener("keydown", this.keys, true);
  }
  // Small, in the Aa panel's style: what's wrong, the fixes, then ignore and add to dictionary
  openPopover(view, lint) {
    this.closePopover();
    const at = view.coordsAtPos(lint.from);
    if (!at) return;
    const doc = view.dom.ownerDocument;
    const el = doc.body.createDiv({ cls: "tree-proof-popover" });
    el.createDiv({ cls: "tree-proof-message", text: lint.message });
    const row = el.createDiv({ cls: "tree-proof-fixes" });
    for (const fix of lint.fixes) {
      const label = fix.kind === SuggestionKind$1.Remove ? 'remove "' + lint.word + '"' : fix.kind === SuggestionKind$1.InsertAfter ? 'add "' + fix.text + '"' : fix.text.trim() || "(space)";
      row.createEl("button", { cls: "tree-proof-fix", text: label }).onclick = () => {
        this.apply(view, lint, fix);
      };
    }
    const actions = el.createDiv({ cls: "tree-proof-actions" });
    actions.createEl("button", { text: "ignore" }).onclick = () => void this.ignore(view, lint);
    if (lint.spelling && /^[\p{L}\p{M}'’-]+$/u.test(lint.word)) {
      actions.createEl("button", { text: "add to dictionary" }).onclick = () => {
        this.closePopover();
        void this.addWord(lint.word);
      };
    }
    const rect = el.getBoundingClientRect();
    const win = doc.defaultView ?? window;
    el.style.left = Math.max(8, Math.min(at.left, win.innerWidth - rect.width - 8)) + "px";
    el.style.top = (at.bottom + rect.height + 12 > win.innerHeight ? at.top - rect.height - 6 : at.bottom + 6) + "px";
    this.popover = el;
    doc.addEventListener("pointerdown", this.outside, true);
    doc.addEventListener("keydown", this.keys, true);
  }
  apply(view, lint, fix) {
    this.closePopover();
    const changes = fix.kind === SuggestionKind$1.Remove ? { from: lint.from, to: lint.to, insert: "" } : fix.kind === SuggestionKind$1.InsertAfter ? { from: lint.to, insert: fix.text } : { from: lint.from, to: lint.to, insert: fix.text };
    view.dispatch({ changes, userEvent: "input.complete" });
    view.focus();
  }
  // Ignored for this session, in this spot (Harper remembers it by its surroundings)
  async ignore(view, lint) {
    this.closePopover();
    if (!this.linter) return;
    await this.linter.ignoreLint(maskText(lint.source), lint.lint);
    void this.check(view);
  }
};
function parseDictionary(text) {
  return maskText(text).split("\n").map((line) => line.replace(/^\s*[-*+]\s+/, "").trim()).filter((line) => line && !line.startsWith("#"));
}
async function styleRules(linter) {
  const descriptions = await linter.getLintDescriptions();
  const off = {};
  for (const name of Object.keys(await linter.getDefaultLintConfig())) {
    if (STYLE_RULES.includes(name) || STYLE_WORDS.test(descriptions[name] ?? "")) off[name] = false;
  }
  return off;
}
async function gunzip(gz) {
  const stream = new Blob([gz]).stream().pipeThrough(new DecompressionStream("gzip"));
  return new Response(stream).arrayBuffer();
}
async function sha256(buf) {
  const hash = await crypto.subtle.digest("SHA-256", buf);
  return Array.from(new Uint8Array(hash), (b) => b.toString(16).padStart(2, "0")).join("");
}

// src/settings.ts
var import_packs = __toESM(require_packs());
var DEFAULT_SETTINGS = {
  pack: "classic",
  theme: "parchment",
  font: "",
  fontSize: 0,
  statusLine: true,
  statusMessages: true,
  hideObsidianStatus: true,
  showChars: true,
  showReadTime: true,
  showCursor: true,
  lineLength: 68,
  // Tree's measure (max-width: 68ch)
  zen: false,
  zenGranularity: "sentence",
  typewriter: false,
  proof: false,
  proofDictionary: "Tree dictionary",
  proofDialect: "american",
  hideExtras: false,
  tabOut: true,
  justWrite: null,
  goal: null,
  timeGoal: null,
  wpUrl: "",
  wpUser: "",
  packLast: {},
  packSwitches: {},
  packRemembered: null,
  packSeen: {},
  packsMigrated: false,
  packNoted: {},
  screensaverMinutes: 5,
  custom: { bg: "#f5f0e8", text: "#2c2416", accent: "#8b6e4e" },
  // Tree's defaults
  custom2: { bg: "#f5f0e8", text: "#2c2416", accent: "#8b6e4e" },
  custom3: { bg: "#f5f0e8", text: "#2c2416", accent: "#8b6e4e" }
};
var NONE_THEME = {
  id: "",
  name: "none",
  light: true,
  effects: [],
  colors: { bg: "#ffffff", surface: "#ffffff", text: "#000000", accent: "#000000", muted: "#000000", border: "#000000" }
};
var themesOf = (pack) => pack.id === "classic" ? [NONE_THEME, ...pack.themes] : pack.themes;
var CUSTOM_LABELS = { custom: "custom", custom2: "custom 2", custom3: "custom 3" };
var switchKey = (s) => s.pack + "/" + s.theme;
var choicesOf = (s, theme) => theme ? import_packs.default.choicesFor(s.packSwitches, s.pack, theme) : s.packSwitches[switchKey(s)] ?? {};
function switchValue(s, theme, label) {
  const sw = import_packs.default.switchesOf(theme).find((x2) => x2.label === label);
  return sw ? import_packs.default.switchValue(sw, choicesOf(s, theme)) : false;
}
function switchOn(s, theme, label) {
  const v = switchValue(s, theme, label);
  return typeof v === "boolean" ? v : v !== "off";
}
var SAVER_MINUTES = [1, 2, 5, 10, 15];
var NEWER_NOTE = "This pack has effects from a newer version. Update to see them.";
var newerNote = (s, pack) => !!pack?.newerEffects && s.packNoted[pack.id] !== pack.version;
var customKey = (s) => s.pack === "classic" && isCustom(s.theme) ? s.theme : null;
var LOOKS = [
  "parchment",
  "paper",
  "ash",
  "sage",
  "dark",
  "moss",
  "slate",
  "custom",
  "custom2",
  "custom3",
  "gameboy",
  "moonwalker",
  "terminal",
  "terminal-crt",
  "amber-terminal",
  "amber-crt",
  "doogie-plain",
  "doogie-journal",
  "pack"
];
function lookOf(s) {
  if (s.pack === "classic") return s.theme;
  if (s.pack !== "retro") return "pack";
  const crt = switchOn(s, import_packs.default.findTheme(import_packs.default.BUILTIN[1], s.theme), "crt");
  if (s.theme === "terminal") return crt ? "terminal-crt" : "terminal";
  if (s.theme === "amber-crt") return crt ? "amber-crt" : "amber-terminal";
  if (s.theme === "doogie-journal") return crt ? "doogie-journal" : "doogie-plain";
  return s.theme;
}
var themeName = (s, packId, theme) => packId === "classic" && isCustom(theme.id) && s[theme.id].name ? s[theme.id].name + " (C" + (CUSTOM_KEYS.indexOf(theme.id) + 1) + ")" : theme.name;
var FONTS = {
  "": "Obsidian default",
  "'Tree iAWriterMonoS', monospace": "iA Writer Mono",
  "'Tree iAWriterDuoS', monospace": "iA Writer Duo",
  "'Tree iAWriterQuattroS', monospace": "iA Writer Quattro",
  "'Tree JetBrains Mono', monospace": "JetBrains Mono",
  "'Tree Inconsolata', monospace": "Inconsolata",
  "'Tree Geist Mono', monospace": "Geist Mono",
  "'Tree Source Code Pro', monospace": "Source Code Pro",
  "'Tree DejaVu Sans Mono', monospace": "DejaVu Sans Mono",
  "'Tree PerfectDOS437', monospace": "Perfect DOS VGA 437",
  "'Tree PrintChar21', monospace": "Print Char 21"
};
var SIZES = [0, 12, 14, 16, 18, 20, 22, 24, 26];
var TreeSettingTab = class extends import_obsidian3.PluginSettingTab {
  // the custom theme shown in settings
  constructor(app, plugin) {
    super(app, plugin);
    this.plugin = plugin;
    this.editing = "custom";
    this.noting = "";
  }
  // the pack whose newer-version note is showing: marked as shown when settings close
  hide() {
    const pack = this.noting ? this.plugin.packs.find(this.noting) : null;
    if (pack) {
      this.plugin.settings.packNoted[pack.id] = pack.version;
      void this.plugin.saveSettings();
    }
    this.noting = "";
  }
  display() {
    this.noting = "";
    const { containerEl } = this;
    const s = this.plugin.settings;
    const save = async () => {
      await this.plugin.saveSettings();
    };
    containerEl.empty();
    const locked = this.plugin.justWrite.active;
    new import_obsidian3.Setting(containerEl).setName("Appearance").setHeading();
    if (locked) containerEl.createEl("p", { cls: "setting-item-description", text: "Locked during Just Write. Write 500 words, or wait out the 30 minutes." });
    const store = this.plugin.packs;
    const pack = store.find(s.pack) ?? import_packs.default.BUILTIN[0];
    new import_obsidian3.Setting(containerEl).setName("Pack").setDesc("Classic and Retro are built in; more under Packs below.").addDropdown((d) => d.addOptions(Object.fromEntries(store.all().map((p) => [p.id, p.name]))).addOptions(store.find(s.pack) ? {} : { [s.pack]: s.packRemembered?.pack === s.pack ? s.pack + " (not installed)" : s.pack }).setValue(s.pack).setDisabled(locked).onChange(async (v) => {
      this.plugin.selectPack(v);
      await save();
      this.display();
    }));
    new import_obsidian3.Setting(containerEl).setName("Theme").setDesc(pack.id === "classic" ? "Works best with Obsidian's default theme underneath. None leaves Obsidian's theme alone." : "Works best with Obsidian's default theme underneath.").addDropdown((d) => d.addOptions(Object.fromEntries(themesOf(pack).map((t) => [t.id, themeName(s, pack.id, t)]))).setValue(s.theme).setDisabled(locked).onChange(async (v) => {
      this.plugin.selectTheme(pack.id, v);
      await save();
      this.display();
    }));
    const theme = import_packs.default.findTheme(pack, s.theme);
    for (const sw of import_packs.default.switchesOf(theme)) {
      const row = new import_obsidian3.Setting(containerEl).setName(sw.label[0].toUpperCase() + sw.label.slice(1));
      if (sw.choices) {
        row.addDropdown((d) => d.addOptions(Object.fromEntries([["off", "off"], ...sw.choices.map((c) => [c, c])])).setValue(String(switchValue(s, theme, sw.label))).setDisabled(locked).onChange(async (v) => {
          this.plugin.setSwitch(sw.label, v);
          await save();
        }));
      } else {
        row.addToggle((t) => t.setValue(switchOn(s, theme, sw.label)).setDisabled(locked).onChange(async (v) => {
          this.plugin.setSwitch(sw.label, v);
          await save();
          this.display();
        }));
      }
      if (sw.pack) row.setDesc("For every theme in this pack.");
      if (theme.effects.some((e) => e.type === "screensaver" && e.switch === sw.label)) {
        new import_obsidian3.Setting(containerEl).setName("Screensaver after").setDesc("With nothing typed, clicked or touched.").addDropdown((d) => d.addOptions(Object.fromEntries(SAVER_MINUTES.map((m) => [String(m), m + " min"]))).setValue(String(s.screensaverMinutes)).setDisabled(locked || !switchOn(s, theme, sw.label)).onChange(async (v) => {
          s.screensaverMinutes = +v;
          await save();
        }));
      }
    }
    if (newerNote(s, pack)) {
      containerEl.createEl("p", { cls: "setting-item-description tree-newer-note", text: NEWER_NOTE });
      this.noting = pack.id;
    }
    new import_obsidian3.Setting(containerEl).setName("Font").setDesc("Built in, so they work on iPad too.").addDropdown((d) => d.addOptions(FONTS).setValue(s.font).setDisabled(locked).onChange(async (v) => {
      s.font = v;
      await save();
    }));
    new import_obsidian3.Setting(containerEl).setName("Font size").addDropdown((d) => {
      SIZES.forEach((n) => d.addOption(String(n), n ? n + "px" : "Obsidian default"));
      d.setValue(String(s.fontSize)).setDisabled(locked).onChange(async (v) => {
        s.fontSize = Number(v);
        await save();
      });
    });
    new import_obsidian3.Setting(containerEl).setName("Line length").setDesc(`Characters per line; Tree uses 68. Applies with Obsidian's "Readable line length" on, and always in focus mode.`).addSlider((sl) => sl.setLimits(50, 90, 1).setValue(s.lineLength).setDynamicTooltip().setDisabled(locked).onChange(async (v) => {
      s.lineLength = v;
      await save();
    })).addExtraButton((b) => b.setIcon("rotate-ccw").setTooltip("Back to 68").setDisabled(locked).onClick(async () => {
      if (locked) return;
      s.lineLength = 68;
      await save();
      this.display();
    }));
    this.displayPacks(containerEl, locked);
    new import_obsidian3.Setting(containerEl).setName("Custom themes").setHeading();
    const inUse = customKey(s);
    if (inUse) this.editing = inUse;
    const key = this.editing;
    new import_obsidian3.Setting(containerEl).setName("Edit").setDesc("Three themes of your own, in Classic. The same theme file works in Tree and Ginkgo.").addDropdown((d) => d.addOptions(Object.fromEntries(CUSTOM_KEYS.map((k) => [k, s[k].name ? s[k].name + " (" + CUSTOM_LABELS[k] + ")" : CUSTOM_LABELS[k]]))).setValue(key).onChange((v) => {
      this.editing = v;
      this.display();
    }));
    {
      const colors = s[key];
      new import_obsidian3.Setting(containerEl).setName("Name").setDesc('Shown in place of "' + CUSTOM_LABELS[key] + '" wherever themes are listed.').addText((t) => t.setPlaceholder(CUSTOM_LABELS[key]).setValue(colors.name ?? "").setDisabled(locked).onChange(async (v) => {
        colors.name = v.trim().slice(0, 24);
        const option = containerEl.querySelector('option[value="' + key + '"]');
        if (option && s.pack === "classic") option.textContent = themeName(s, "classic", import_packs.default.findTheme(import_packs.default.BUILTIN[0], key));
        await save();
      }));
      const rows = {};
      let showReadable = () => {
      };
      for (const [part, label] of [["bg", "Background"], ["text", "Text"], ["accent", "Accent"]]) {
        rows[part] = new import_obsidian3.Setting(containerEl).setName(label).setDesc(part === "bg" ? "Surfaces, borders and muted text are worked out from these three, as in Tree." : "").addColorPicker((c) => {
          c.setValue(colors[part]).setDisabled(locked).onChange(async (v) => {
            colors[part] = v;
            this.plugin.pickingColor = true;
            showReadable();
            if (customKey(s) !== key) {
              this.plugin.selectTheme("classic", key);
              this.display();
            }
            await save();
          });
        });
      }
      const readableRow = new import_obsidian3.Setting(containerEl).setName("Readable colors").addToggle((t) => t.setValue(colors.readable !== false).setDisabled(locked).onChange(async (v) => {
        colors.readable = v;
        await save();
      }));
      showReadable = () => {
        readableRow.descEl.empty();
        if (!needsReadable(colors)) {
          readableRow.setDesc("Your colors already read well.");
          return;
        }
        const swatch = (color) => {
          readableRow.descEl.createSpan({ cls: "tree-readable-swatch" }).style.backgroundColor = color;
          readableRow.descEl.appendText(color);
        };
        readableRow.descEl.appendText("The accent is hard to read here. On: ");
        swatch(colors.accent);
        readableRow.descEl.appendText(" \u2192 ");
        swatch(linkColor(colors.bg, colors.accent));
        readableRow.descEl.appendText(" for links and the cursor. Off: your color, exactly.");
      };
      showReadable();
      for (const part of ["bg", "accent"])
        rows[part].controlEl.querySelector('input[type="color"]')?.addEventListener("change", () => {
          window.setTimeout(() => {
            this.plugin.pickingColor = false;
            this.plugin.askReadable();
          });
        });
      new import_obsidian3.Setting(containerEl).setName("Cursor").setDesc("Line is Tree's own. Block is tinted, so the letter under it stays readable.").addDropdown((d) => d.addOptions(Object.fromEntries(CURSOR_STYLES.map((c) => [c, c]))).setValue(colors.cursor ?? "line").setDisabled(locked).onChange(async (v) => {
        colors.cursor = v;
        await save();
      }));
      new import_obsidian3.Setting(containerEl).setName("Share").setDesc("Export saves this theme as a file; import loads one into this slot.").addButton((b) => b.setButtonText("Export").onClick(() => this.exportTheme(key))).addButton((b) => b.setButtonText("Import").setDisabled(locked).onClick(() => this.importTheme(key)));
    }
    new import_obsidian3.Setting(containerEl).setName("Writing").setHeading();
    new import_obsidian3.Setting(containerEl).setName("Zen mode").setDesc("Fades everything except what you're writing.").addDropdown((d) => d.addOptions({ off: "off", sentence: "sentence", paragraph: "paragraph" }).setValue(s.zen ? s.zenGranularity : "off").onChange(async (v) => {
      s.zen = v !== "off";
      if (v !== "off") s.zenGranularity = v;
      await save();
    }));
    new import_obsidian3.Setting(containerEl).setName("Typewriter mode").setDesc("Keeps the line you're typing in the middle of the screen.").addToggle((t) => t.setValue(s.typewriter).onChange(async (v) => {
      s.typewriter = v;
      await save();
    }));
    new import_obsidian3.Setting(containerEl).setName("Tab out of formatting").setDesc("Tab jumps past closing **, *, ~~, ==, ` or ]], as in Tree.").addToggle((t) => t.setValue(s.tabOut).onChange(async (v) => {
      s.tabOut = v;
      await save();
    }));
    new import_obsidian3.Setting(containerEl).setName("Focus mode").setDesc('The ribbon icon or the "Toggle focus mode" command. Escape or the corner mark leaves it.');
    new import_obsidian3.Setting(containerEl).setName("Status line").setHeading();
    new import_obsidian3.Setting(containerEl).setName("Show status line").setDesc("At the bottom of each note, on iPad too.").addToggle((t) => t.setValue(s.statusLine).onChange(async (v) => {
      s.statusLine = v;
      await save();
    }));
    new import_obsidian3.Setting(containerEl).setName("Hide Obsidian's status bar").setDesc("Hover the faint \u22EF at the end of Tree's line to bring it back.").addToggle((t) => t.setValue(s.hideObsidianStatus).onChange(async (v) => {
      s.hideObsidianStatus = v;
      await save();
    }));
    new import_obsidian3.Setting(containerEl).setName("Status messages").setDesc("Welcome and little typed-out notes.").addToggle((t) => t.setValue(s.statusMessages).onChange(async (v) => {
      s.statusMessages = v;
      await save();
    }));
    new import_obsidian3.Setting(containerEl).setName("Character count").addToggle((t) => t.setValue(s.showChars).onChange(async (v) => {
      s.showChars = v;
      await save();
    }));
    new import_obsidian3.Setting(containerEl).setName("Reading time").addToggle((t) => t.setValue(s.showReadTime).onChange(async (v) => {
      s.showReadTime = v;
      await save();
    }));
    new import_obsidian3.Setting(containerEl).setName("Cursor position").addToggle((t) => t.setValue(s.showCursor).onChange(async (v) => {
      s.showCursor = v;
      await save();
    }));
    new import_obsidian3.Setting(containerEl).setName("Proof mode").setHeading();
    containerEl.createEl("p", { cls: "setting-item-description", text: 'Spelling and plain grammar mistakes, checked on this device. Style is never flagged. Turn it on from the Aa panel or the "Toggle proof mode" command.' });
    new import_obsidian3.Setting(containerEl).setName("Spelling").addDropdown((d) => d.addOptions(DIALECTS).setValue(s.proofDialect).onChange(async (v) => {
      s.proofDialect = v;
      await save();
      await this.plugin.proof.setDialect();
    }));
    new import_obsidian3.Setting(containerEl).setName("Dictionary note").setDesc('Words proof mode accepts, one per line. "Add to dictionary" writes here, and you can edit it by hand. It syncs with your vault.').addText((t) => t.setPlaceholder("Tree dictionary").setValue(s.proofDictionary).onChange(async (v) => {
      s.proofDictionary = v.trim();
      await save();
    }));
    const engine = new import_obsidian3.Setting(containerEl).setName("Proof engine").setDesc("Downloaded from Tree's GitHub releases the first time proof mode is turned on (about 8 MB), then works offline.");
    void this.plugin.proof.engineDownloaded().then((has) => {
      if (!has) return;
      engine.setDesc("Downloaded to this device. Remove it to free the space; it comes back the next time proof mode is turned on.");
      engine.addButton((b) => b.setButtonText("Remove").onClick(async () => {
        await this.plugin.proof.toggle(false);
        await this.plugin.proof.removeEngine();
        this.display();
      }));
    });
    new import_obsidian3.Setting(containerEl).setName("WordPress").setHeading();
    containerEl.createEl("p", { cls: "setting-item-description", text: `For "Send to WordPress as draft" (command palette, or a note's \u2026 menu). Create an application password in WordPress under Users \u2192 Profile.` });
    new import_obsidian3.Setting(containerEl).setName("Site URL").addText((t) => t.setPlaceholder("https://yoursite.com").setValue(s.wpUrl).onChange(async (v) => {
      s.wpUrl = v.trim();
      await save();
    }));
    new import_obsidian3.Setting(containerEl).setName("Username").addText((t) => t.setValue(s.wpUser).onChange(async (v) => {
      s.wpUser = v.trim();
      await save();
    }));
    const hasPassword = !!this.app.secretStorage.getSecret(WP_SECRET_ID);
    new import_obsidian3.Setting(containerEl).setName("Application password").setDesc("Kept in your device's secure storage, not in your vault, so it doesn't sync. Enter it once on each device.").addText((t) => {
      t.inputEl.type = "password";
      t.setPlaceholder(hasPassword ? "saved" : "xxxx xxxx xxxx xxxx xxxx xxxx").onChange((v) => this.app.secretStorage.setSecret(WP_SECRET_ID, v.trim()));
    });
  }
  // Desktop hands you the file. Obsidian on iPad and iPhone can't, so there it goes into the vault.
  async exportTheme(key) {
    const theme = this.plugin.settings[key];
    const name = themeFileName(theme, CUSTOM_LABELS[key]);
    if (import_obsidian3.Platform.isMobile) {
      await this.app.vault.adapter.write(name, themeToFile(theme));
      new import_obsidian3.Notice("theme exported to your vault: " + name);
      return;
    }
    const url = URL.createObjectURL(new Blob([themeToFile(theme)], { type: "application/json" }));
    const a = document.body.createEl("a", { href: url, attr: { download: name } });
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1e3);
  }
  // Packs: what's installed (saved in the vault, so it syncs), what's on the shelf, and importing a file.
  // As in Tree's Packs screen; built-in packs can't be removed.
  displayPacks(containerEl, locked) {
    const store = this.plugin.packs;
    new import_obsidian3.Setting(containerEl).setName("Packs").setHeading();
    containerEl.createEl("p", {
      cls: "setting-item-description",
      text: 'Installed packs are kept in the "' + store.folder + '" folder of your vault, so they sync with your notes. Uninstalling one never touches your writing.'
    });
    const strip = (row, colors) => {
      const el = row.descEl.createDiv({ cls: "tree-pack-strip" });
      for (const c of colors) el.createSpan().style.backgroundColor = c;
    };
    const after = (msg) => {
      new import_obsidian3.Notice(msg);
      this.display();
    };
    new import_obsidian3.Setting(containerEl).setName("Classic, Retro").setDesc("Built in.");
    for (const p of store.installedList()) {
      const row = new import_obsidian3.Setting(containerEl).setName(p.name + "  " + p.version).setDesc(p.description);
      strip(row, p.themes.map((t) => t.colors.bg));
      const entry = store.shelfEntry(p.id);
      if (entry && import_packs.default.newer(p.version, entry.version))
        row.addButton((b) => b.setButtonText("Update").setCta().setDisabled(locked).onClick(async () => {
          b.setDisabled(true);
          after(await store.installFromShelf(entry, "updated"));
        }));
      else
        row.addButton((b) => b.setButtonText("Export").onClick(() => store.exportPack(p.id)));
      row.addButton((b) => b.setButtonText("Uninstall").setDisabled(locked).onClick(async () => after(await store.uninstall(p.id))));
    }
    if (store.shelfState === "ok") {
      const missing = (store.shelf ?? []).filter((e) => !store.installed[e.id]);
      for (const e of missing) {
        const row = new import_obsidian3.Setting(containerEl).setName(e.name + "  " + e.version).setDesc("On the shelf. " + e.description);
        strip(row, e.swatches);
        row.addButton((b) => b.setButtonText("Install").setCta().setDisabled(locked).onClick(async () => {
          b.setDisabled(true);
          after(await store.installFromShelf(e, "installed"));
        }));
      }
      if (!missing.length) containerEl.createEl("p", { cls: "setting-item-description", text: "You have every pack on the shelf." });
      store.markSeen();
    } else {
      containerEl.createEl("p", { cls: "setting-item-description", text: store.shelfState === "offline" ? "Shelf not reachable." : "Checking the shelf\u2026" });
      if (store.shelfState !== "checking") store.checkShelf(true).then(() => {
        if (containerEl.isConnected) this.display();
      });
    }
    new import_obsidian3.Setting(containerEl).setName("Import a pack file").setDesc("Installs a .tree-pack.json from your vault or computer.").addButton((b) => b.setButtonText("Import").setDisabled(locked).onClick(() => {
      const input = document.body.createEl("input", { type: "file", attr: { accept: ".json,application/json", style: "display: none" } });
      input.onchange = async () => {
        const file = input.files?.[0];
        input.remove();
        if (!file) return;
        const r = await store.install(await file.text());
        after(r.ok ? r.pack.name.toLowerCase() + " installed. it's in the pack list." : "not installed: " + r.error);
      };
      input.click();
    }));
  }
  importTheme(key) {
    const input = document.body.createEl("input", { type: "file", attr: { accept: ".json,application/json", style: "display: none" } });
    input.onchange = async () => {
      const file = input.files?.[0];
      input.remove();
      if (!file) return;
      const theme = themeFromFile(await file.text());
      if (!theme) {
        new import_obsidian3.Notice("not a theme file.");
        return;
      }
      this.plugin.settings[key] = theme;
      this.plugin.selectTheme("classic", key);
      await this.plugin.saveSettings();
      this.display();
      new import_obsidian3.Notice("theme imported.");
    };
    input.click();
  }
};

// src/main.ts
var import_packs5 = __toESM(require_packs());

// src/packstore.ts
var import_obsidian4 = require("obsidian");
var import_packs2 = __toESM(require_packs());
var SHELF_URL = "https://uncle-jasper.github.io/tree-packs/";
var ID = /^[a-z0-9][a-z0-9-]{0,30}[a-z0-9]$/;
var HEX = /^#[0-9a-f]{6}$/i;
var PackStore = class {
  constructor(plugin) {
    this.plugin = plugin;
    this.folder = "Tree packs";
    this.installed = {};
    this.shelf = null;
    this.shelfState = "unchecked";
    this.shelfRequest = null;
    this.reloadTimer = 0;
  }
  get adapter() {
    return this.plugin.app.vault.adapter;
  }
  path(id) {
    return (0, import_obsidian4.normalizePath)(this.folder + "/" + id + ".tree-pack.json");
  }
  all() {
    return [...import_packs2.default.BUILTIN, ...this.installedList()];
  }
  installedList() {
    return Object.values(this.installed).sort((a, b) => a.name.localeCompare(b.name));
  }
  find(id) {
    return this.all().find((p) => p.id === id) ?? null;
  }
  // Read every pack file in the folder. A file that fails the checks is skipped.
  async load() {
    const found = {};
    try {
      if (await this.adapter.exists(this.folder)) {
        for (const f of (await this.adapter.list(this.folder)).files) {
          if (!f.endsWith(".tree-pack.json")) continue;
          const r = import_packs2.default.check(await this.adapter.read(f));
          if (r.ok && !import_packs2.default.BUILTIN.some((b) => b.id === r.pack.id)) found[r.pack.id] = r.pack;
        }
      }
    } catch (e) {
      console.warn("Tree: could not read packs", e);
    }
    this.installed = found;
  }
  // Packs arriving by sync (or removed on another device) show up without a restart
  watch() {
    const mine = (f) => (0, import_obsidian4.normalizePath)(typeof f === "string" ? f : f.path).startsWith(this.folder + "/");
    const later = () => {
      window.clearTimeout(this.reloadTimer);
      this.reloadTimer = window.setTimeout(async () => {
        await this.load();
        this.plugin.applyAppearance();
      }, 500);
    };
    const vault = this.plugin.app.vault;
    for (const ev of ["create", "modify", "delete"])
      this.plugin.registerEvent(vault.on(ev, (f) => {
        if (mine(f)) later();
      }));
    this.plugin.registerEvent(vault.on("rename", (f, old) => {
      if (mine(f) || mine(old)) later();
    }));
  }
  async install(raw) {
    const r = import_packs2.default.check(raw);
    if (!r.ok) return r;
    if (import_packs2.default.BUILTIN.some((b) => b.id === r.pack.id)) return { ok: false, error: "That pack is built into Tree already." };
    if (!await this.adapter.exists(this.folder)) await this.adapter.mkdir(this.folder);
    const text = typeof raw === "string" ? raw : JSON.stringify(raw, null, 2) + "\n";
    await this.adapter.write(this.path(r.pack.id), text);
    this.installed[r.pack.id] = r.pack;
    this.refreshCurrent(r.pack.id);
    return r;
  }
  // Remove the pack and everything remembered about it. The pack in use falls back to Classic's dark.
  async uninstall(id) {
    const s = this.plugin.settings;
    const name = (this.installed[id]?.name ?? id).toLowerCase();
    if (await this.adapter.exists(this.path(id))) await this.adapter.remove(this.path(id));
    delete this.installed[id];
    delete s.packLast[id];
    delete s.packNoted[id];
    for (const key of Object.keys(s.packSwitches)) if (key.startsWith(id + "/")) delete s.packSwitches[key];
    let msg = name + " uninstalled.";
    if (s.pack === id) {
      this.plugin.selectTheme("classic", "dark");
      msg = name + " uninstalled. switched to dark.";
    }
    await this.plugin.saveSettings();
    return msg;
  }
  // After an install or update, the pack in use is shown again in case its themes changed
  refreshCurrent(id) {
    const s = this.plugin.settings;
    if (s.pack !== id) return;
    const pack = this.installed[id];
    this.plugin.selectTheme(id, import_packs2.default.findTheme(pack, s.theme)?.id ?? import_packs2.default.openingTheme(pack, s.packLast).id);
  }
  async exportPack(id) {
    const p = this.installed[id];
    if (!p) return;
    const kept = await this.adapter.exists(this.path(id)) ? await this.adapter.read(this.path(id)) : null;
    const name = id + ".tree-pack.json", text = kept ?? JSON.stringify(p, null, 2) + "\n";
    if (import_obsidian4.Platform.isMobile) {
      await this.adapter.write(name, text);
      new import_obsidian4.Notice("pack exported to your vault: " + name);
      return;
    }
    const url = URL.createObjectURL(new Blob([text], { type: "application/json" }));
    const a = document.body.createEl("a", { href: url, attr: { download: name } });
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1e3);
  }
  // ── The shelf ──
  checkShelf(force = false) {
    if (this.shelfRequest && !force) return this.shelfRequest;
    this.shelfState = "checking";
    this.shelfRequest = (0, import_obsidian4.requestUrl)({ url: SHELF_URL + "index.json", throw: false }).then((res) => {
      const idx = res.status === 200 ? res.json : null;
      if (!idx || idx.treePacks !== 1 || !Array.isArray(idx.packs)) throw new Error("shelf");
      const text = (v, max) => typeof v === "string" ? v.slice(0, max) : "";
      this.shelf = idx.packs.filter((e) => e && ID.test(e.id) && typeof e.file === "string" && /^packs\/[a-z0-9-]+\.tree-pack\.json$/.test(e.file)).map((e) => ({
        id: e.id,
        file: e.file,
        name: text(e.name, 24) || e.id,
        version: text(e.version, 20),
        description: text(e.description, 120),
        swatches: (Array.isArray(e.swatches) ? e.swatches : []).filter((c) => typeof c === "string" && HEX.test(c)).slice(0, 8)
      }));
      this.shelfState = "ok";
    }).catch(() => {
      this.shelfState = "offline";
      this.shelfRequest = null;
    });
    return this.shelfRequest;
  }
  shelfEntry(id) {
    return (this.shelf ?? []).find((e) => e.id === id) ?? null;
  }
  async installFromShelf(entry, done) {
    try {
      const res = await (0, import_obsidian4.requestUrl)({ url: SHELF_URL + entry.file, throw: false });
      if (res.status !== 200) throw new Error(String(res.status));
      const r = await this.install(res.text);
      if (!r.ok) return entry.id + ": " + r.error;
      await this.plugin.saveSettings();
      return r.pack.name.toLowerCase() + " " + done + ".";
    } catch (e) {
      return "couldn't reach the shelf. try again later.";
    }
  }
  // Shelf packs not installed and not yet seen in settings, plus updates
  news() {
    const seen = this.plugin.settings.packSeen;
    return (this.shelf ?? []).filter((e) => {
      const mine = this.installed[e.id];
      return mine ? import_packs2.default.newer(mine.version, e.version) : seen[e.id] !== e.version;
    }).length;
  }
  markSeen() {
    const seen = this.plugin.settings.packSeen;
    let changed = false;
    for (const e of this.shelf ?? []) if (!this.installed[e.id] && seen[e.id] !== e.version) {
      seen[e.id] = e.version;
      changed = true;
    }
    if (changed) void this.plugin.saveData(this.plugin.settings);
  }
};

// src/packlayers.ts
var import_packs3 = __toESM(require_packs());
var LAYER_EFFECTS = ["particles", "light", "overlay"];
var PackLayers = class {
  constructor(plugin) {
    this.plugin = plugin;
    this.stages = /* @__PURE__ */ new Map();
    this.theme = null;
    this.choices = {};
  }
  register() {
    this.plugin.register(() => this.clear());
  }
  // The theme in use (null: none from a pack) and its switch choices
  show(theme, choices) {
    this.theme = theme && !theme.native && theme.effects.some((e) => LAYER_EFFECTS.includes(e.type)) ? theme : null;
    this.choices = choices;
    this.sync();
  }
  // Called again whenever notes open or close (layout-change)
  sync() {
    const hosts = /* @__PURE__ */ new Set();
    if (this.theme) {
      for (const leaf of this.plugin.app.workspace.getLeavesOfType("markdown")) {
        const host = leaf.view.containerEl.querySelector(":scope > .view-content");
        if (host) hosts.add(host);
      }
    }
    for (const [host, s] of this.stages) {
      if (!hosts.has(host) || !host.isConnected) {
        s.stage.destroy();
        this.stages.delete(host);
      }
    }
    if (!this.theme) return;
    const key = this.theme.id + JSON.stringify(this.choices) + JSON.stringify(this.theme.effects);
    for (const host of hosts) {
      let s = this.stages.get(host);
      if (!s) {
        s = { stage: import_packs3.default.createStage({ root: host, layers: host, parts: ["layers"], contained: true, themeAttr: false, backdropClass: "tree-pack-backdrop" }), key: "" };
        this.stages.set(host, s);
      }
      if (s.key !== key) {
        s.stage.apply(this.theme, this.choices);
        s.key = key;
      }
    }
  }
  clear() {
    for (const s of this.stages.values()) s.stage.destroy();
    this.stages.clear();
  }
};

// src/rain-seed.json
var rain_seed_default = {
  treePack: 1,
  id: "rain",
  name: "Rain",
  version: "1.0.0",
  description: "From a grey afternoon to a neon night.",
  everyday: "rain",
  themes: [
    {
      id: "overcast",
      name: "overcast",
      light: true,
      colors: { bg: "#ccd4d6", surface: "#c1cacd", text: "#1f2b2f", accent: "#2b616d", muted: "#647579", border: "#adb9bc" },
      effects: [
        { type: "particles", switch: "falling rain", on: false, color: "#46646e", opacity: 1.6 }
      ]
    },
    {
      id: "rain",
      name: "rain",
      colors: { bg: "#192125", surface: "#1f282c", text: "#c3cfd1", accent: "#7fa6b0", muted: "#5b6f74", border: "#283438" },
      effects: [
        { type: "particles", switch: "falling rain", on: false, color: "#a5c3c8" }
      ]
    },
    {
      id: "downpour",
      name: "downpour",
      colors: { bg: "#0e1517", surface: "#131b1e", text: "#b0c3c5", accent: "#66a0a8", muted: "#42585c", border: "#1a2729" },
      effects: [
        { type: "particles", switch: "falling rain", on: true, color: "#91bec3" }
      ]
    },
    {
      id: "wet-street",
      name: "wet street",
      colors: { bg: "#141a1d", surface: "#1a2125", text: "#c6cdcf", accent: "#d4a15e", muted: "#5e6b70", border: "#242d32" },
      effects: [
        { type: "particles", switch: "falling rain", on: false, color: "#c8b996" }
      ]
    },
    {
      id: "wet-neon",
      name: "wet neon",
      colors: { bg: "#0b1115", surface: "#10181d", text: "#d0dadd", accent: "#ff5aac", muted: "#4f6168", border: "#1a252b" },
      effects: [
        {
          type: "light",
          flicker: true,
          pulse: true,
          spots: [
            { x: 0.14, y: 0, w: 0.34, h: 0.7, color: "#ff3ca5", strength: 0.22 },
            { x: 0.86, y: 0, w: 0.3, h: 0.6, color: "#32d7f0", strength: 0.18 },
            { x: 0.14, y: 1, w: 0.34, h: 0.6, color: "#32d7f0", strength: 0.14 },
            { x: 0.86, y: 1, w: 0.3, h: 0.55, color: "#ff3ca5", strength: 0.16 }
          ],
          streaks: [
            { x: 0.1, w: 0.09, h: 0.45, color: "#32d7f0", strength: 0.14 },
            { x: 0.19, w: 0.04, h: 0.36, color: "#32d7f0", strength: 0.08 },
            { x: 0.85, w: 0.08, h: 0.45, color: "#ff3ca5", strength: 0.15 },
            { x: 0.76, w: 0.04, h: 0.32, color: "#ff3ca5", strength: 0.08 }
          ]
        },
        {
          type: "particles",
          switch: "falling rain",
          on: true,
          color: "#bec8e1",
          opacity: 1.25,
          regions: [
            { x: 0, y: 0, w: 0.32, h: 0.5, color: "#ff5fb4", chance: 0.75 },
            { x: 0, y: 0.5, w: 0.32, h: 0.5, color: "#50e1f5", chance: 0.75 },
            { x: 0.7, y: 0, w: 0.3, h: 0.5, color: "#50e1f5", chance: 0.75 },
            { x: 0.7, y: 0.5, w: 0.3, h: 0.5, color: "#ff5fb4", chance: 0.75 }
          ]
        },
        { type: "glow", target: "links", strength: 0.35 }
      ]
    }
  ]
};

// src/status.ts
var welcomeMessages = [
  "good to see you.",
  "let's write something.",
  "the cursor is ready.",
  "tree is listening.",
  "begin anywhere.",
  "what's on your mind?",
  "a blank page is an invitation."
];
var milestoneMessages = {
  100: "one hundred words. a proper start.",
  250: "two hundred and fifty words. you're warming up.",
  500: "five hundred words. half a page. keep going.",
  1e3: "one thousand words. now we're getting somewhere.",
  2e3: "two thousand words. that's a short story.",
  5e3: "five thousand words. seriously, well done."
};
var milestones = [100, 250, 500, 1e3, 2e3, 5e3];
var idleMessages = [
  "still there?",
  "the words aren't going to write themselves.",
  "take your time.",
  "waiting patiently.",
  "no rush."
];
var IDLE_MS = 3 * 60 * 1e3;
var goalMessages = [
  "goal reached. well done.",
  "you hit your target.",
  "that's your word count. nice work.",
  "target reached. take a moment."
];
var fmtGoal = (n) => n >= 1e3 ? (n / 1e3).toFixed(n % 1e3 ? 1 : 0) + "k" : String(n);
var timeMessages = [
  "that's your time. well done.",
  "you stayed with it.",
  "time reached. take a moment.",
  "you showed up. that's the work."
];
function parseGoal(raw) {
  const s = raw.trim().toLowerCase().replace(/\s+/g, "");
  if (s === "" || /^0+$/.test(s)) return { clear: true };
  if (/^\d+$/.test(s)) return { words: Math.min(99999, Number(s)) };
  let m = s.match(/^(\d+):([0-5]\d)$/);
  if (m) return minutesOrNull(Number(m[1]) * 60 + Number(m[2]));
  m = s.match(/^(?:(\d+)h(?:ours?|rs?)?)?(?:(\d+)(?:m(?:in(?:ute)?s?)?)?)?$/);
  if (m && (m[1] || m[2])) return minutesOrNull(Number(m[1] ?? 0) * 60 + Number(m[2] ?? 0));
  return null;
}
var minutesOrNull = (n) => n > 0 ? { minutes: Math.min(5999, n) } : { clear: true };
function fmtMinutes(n) {
  const h = Math.floor(n / 60), m = n % 60;
  return [h ? plural(h, "hour") : "", m || !h ? plural(m, "minute") : ""].filter(Boolean).join(" ");
}
function fmtTimeGoal(spent, target) {
  if (target < 60) return spent + " / " + target + " min";
  const hm = (n) => [n >= 60 ? Math.floor(n / 60) + "h" : "", n % 60 || n < 60 ? n % 60 + "m" : ""].filter(Boolean).join(" ");
  return hm(spent) + " / " + hm(target);
}
var pick = (list) => list[Math.floor(Math.random() * list.length)];
var countWords = (s) => s.trim() === "" ? 0 : s.trim().split(/\s+/).filter(Boolean).length;
var FRONTMATTER = /^---\r?\n(?:[\s\S]*?\r?\n)?---[ \t]*(?:\r?\n|$)/;
function noteBody(text) {
  const fm = text.match(FRONTMATTER)?.[0] ?? "";
  return { body: text.slice(fm.length), lines: fm.split("\n").length - 1 };
}
var plural = (n, word) => n + " " + word + (n !== 1 ? "s" : "");
var StatusLine = class {
  constructor(getSettings, hooks) {
    this.getSettings = getSettings;
    this.hooks = hooks;
    this.busy = false;
    this.timers = [];
    // Milestones count per note, and only while you're writing (as Tree resets them per tab)
    this.notePath = null;
    this.lastWords = 0;
    this.reached = /* @__PURE__ */ new Set();
    this.idleTimer = 0;
    this.pending = null;
    this.editingGoal = false;
    this.action = null;
    // what a click on the message does, while it has one
    this.hovered = false;
    this.typing = false;
    this.holdTimer = 0;
    this.fadeTimer = 0;
    this.view = null;
    this.el = createDiv({ cls: "tree-status" });
    const left = this.el.createDiv({ cls: "tree-stat-left" });
    const quick = left.createSpan({ cls: "tree-quick-toggle", text: "Aa", attr: { "aria-label": "Theme and font" } });
    quick.onclick = () => {
      if (!document.body.hasClass("tree-just-write")) hooks.onQuick(this.el);
    };
    this.extras = left.createSpan({ cls: "tree-extras-toggle", text: "\xB6" });
    this.extras.onclick = () => hooks.onToggleExtras();
    this.centre = this.el.createDiv({ cls: "tree-stat-centre" });
    this.msg = this.el.createDiv({ cls: "tree-stat-msg" });
    this.msg.onmouseenter = () => {
      if (!this.action) return;
      this.hovered = true;
      clearTimeout(this.holdTimer);
      clearTimeout(this.fadeTimer);
      this.msg.style.opacity = "1";
    };
    this.msg.onmouseleave = () => {
      this.hovered = false;
      if (this.action && !this.typing) this.hold(600);
    };
    this.msg.onclick = () => {
      if (!this.action) return;
      const action = this.action;
      this.timers.forEach((t) => {
        clearTimeout(t);
        clearInterval(t);
      });
      this.timers = [];
      clearTimeout(this.holdTimer);
      this.typing = false;
      this.msg.style.opacity = "0";
      this.finish();
      action();
    };
    const right = this.el.createDiv({ cls: "tree-stat-right" });
    this.proof = right.createSpan({ cls: "tree-stat-proof", attr: { "aria-label": "Go to the next mistake" } });
    this.proof.onclick = () => hooks.onProofNext();
    this.proof.hide();
    this.words = right.createSpan({ cls: "tree-stat-words", attr: { "aria-label": "Set a word or time goal" } });
    this.words.onclick = () => this.editGoal();
    this.chars = right.createSpan();
    this.cursor = right.createSpan();
    const peek = right.createSpan({ cls: "tree-peek-toggle", text: "\u22EF", attr: { "aria-label": "Obsidian status bar" } });
    peek.onmouseenter = () => hooks.onPeekObsidian(true);
    peek.onmouseleave = () => hooks.onPeekObsidian(false);
    this.goalBar = this.el.createDiv({ cls: "tree-goal-bar" });
  }
  // Click the word count (or Ctrl+Shift+W): it turns into a box. 500 sets words, 25m sets time,
  // Enter sets, 0 clears, Escape cancels. suffix = typed after the cursor (the time goal command's "m").
  editGoal(suffix = "") {
    if (this.editingGoal || !this.el.isConnected) return;
    this.editingGoal = true;
    const { goal, timeGoal } = this.getSettings();
    this.words.empty();
    const input = this.words.createEl("input", {
      cls: "tree-goal-input",
      attr: { type: "text", placeholder: "500 or 25m", autocomplete: "off", autocapitalize: "off", spellcheck: "false" }
    });
    if (suffix) input.value = suffix;
    else if (timeGoal && timeGoal.path === this.notePath) input.value = timeGoal.minutes + "m";
    else if (goal && goal.path === this.notePath) input.value = String(goal.target);
    const done = (save) => {
      if (!this.editingGoal) return;
      let parsed = null;
      if (save && !(parsed = parseGoal(input.value))) {
        input.addClass("is-invalid");
        return;
      }
      this.editingGoal = false;
      if (parsed) this.hooks.onSetGoal(parsed);
      input.remove();
      this.refresh(this.view);
    };
    input.oninput = () => input.removeClass("is-invalid");
    input.onkeydown = (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        done(true);
      } else if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        done(false);
      }
    };
    input.onblur = () => done(false);
    input.onclick = (e) => e.stopPropagation();
    input.focus();
    input.setSelectionRange(0, suffix ? 0 : input.value.length);
  }
  attach(view) {
    if (!view || !this.getSettings().statusLine) {
      this.el.detach();
      return;
    }
    if (this.el.parentElement !== view.containerEl) view.containerEl.appendChild(this.el);
    this.refresh(view);
  }
  // edited = this refresh follows something you typed (not opening a note, sync, etc.)
  refresh(view, edited = false) {
    if (!view || this.el.parentElement !== view.containerEl) return;
    this.view = view;
    const s = this.getSettings();
    const editor = view.editor;
    const { body: text, lines: fmLines } = noteBody(editor.getValue());
    const words = countWords(text);
    const path = view.file?.path ?? null;
    if (path !== this.notePath) {
      this.notePath = path;
      this.reached = /* @__PURE__ */ new Set();
    } else if (edited) {
      this.checkGoal(words, this.lastWords);
      this.checkMilestone(words, this.lastWords);
      this.resetIdle();
    }
    this.lastWords = words;
    const sel = editor.getSelection();
    if (!this.editingGoal) this.words.setText(sel ? plural(countWords(sel), "word") + " selected" : plural(words, "word"));
    this.chars.toggle(s.showChars);
    this.chars.setText(plural(text.length, "char"));
    const goal = s.goal && s.goal.path === path ? s.goal : null;
    const timeGoal = s.timeGoal && s.timeGoal.path === path ? s.timeGoal : null;
    if (timeGoal) {
      this.centre.setText(fmtTimeGoal(Math.floor(timeGoal.spentMs / 6e4), timeGoal.minutes));
      this.goalBar.style.width = Math.min(100, timeGoal.spentMs / (timeGoal.minutes * 6e4) * 100) + "%";
    } else if (goal) {
      const session = Math.max(0, words - goal.baseline);
      this.centre.setText(session + " / " + fmtGoal(goal.target) + " words");
      this.goalBar.style.width = Math.min(100, session / goal.target * 100) + "%";
    } else {
      const mins = Math.ceil(words / 200);
      this.centre.setText(s.showReadTime && words > 50 ? mins + " min read" : "");
    }
    this.goalBar.toggleClass("is-active", !!(goal || timeGoal));
    const pos = editor.getCursor();
    const editing = view.getMode() === "source" && pos.line >= fmLines;
    this.cursor.toggle(s.showCursor && editing);
    if (editing) this.cursor.setText("ln " + (pos.line - fmLines + 1) + ", col " + (pos.ch + 1));
    this.extras.toggleClass("is-on", document.body.hasClass("tree-hide-extras"));
    this.extras.setAttr("aria-label", document.body.hasClass("tree-hide-extras") ? "Turn quiet mode off" : "Turn quiet mode on (hides properties and mentions)");
  }
  // Tree's updateGoalBar(): a message the moment you cross the target
  checkGoal(words, prev) {
    const goal = this.getSettings().goal;
    if (!goal || goal.path !== this.notePath) return;
    const now = words - goal.baseline, before = prev - goal.baseline;
    if (now >= goal.target && before < goal.target) this.typeMessage(pick(goalMessages));
  }
  // Tree's checkMilestone()
  checkMilestone(words, prev) {
    for (const m of milestones) {
      if (words >= m && prev < m && !this.reached.has(m)) {
        if (this.busy) return;
        this.reached.add(m);
        this.typeMessage(milestoneMessages[m]);
        return;
      }
    }
  }
  // Tree's resetIdle(): a nudge after 3 minutes without typing
  resetIdle() {
    clearTimeout(this.idleTimer);
    this.idleTimer = window.setTimeout(() => this.typeMessage(pick(idleMessages)), IDLE_MS);
  }
  // Word frequency: shown at once rather than typed, so it's quick to read
  showWordCount(word, count) {
    if (this.busy || !this.el.isConnected) return;
    this.busy = true;
    this.el.addClass("is-talking");
    this.centre.addClass("is-hidden");
    this.msg.setText(`"${word}" \xB7 ${count} time${count !== 1 ? "s" : ""}`);
    this.msg.style.opacity = "1";
    this.setAction(() => this.hooks.onFindWord(word));
    this.hold(2200);
  }
  setAction(action) {
    this.action = action;
    this.msg.toggleClass("is-action", !!action);
  }
  // Fade after ms, unless the mouse is resting on the message
  hold(ms) {
    clearTimeout(this.holdTimer);
    this.holdTimer = window.setTimeout(() => {
      if (!this.hovered) this.fadeOut();
    }, ms);
  }
  fadeOut() {
    this.msg.style.opacity = "0";
    clearTimeout(this.fadeTimer);
    this.fadeTimer = window.setTimeout(() => this.finish(), 500);
    this.timers.push(this.fadeTimer);
  }
  finish() {
    this.setAction(null);
    this.hovered = false;
    this.busy = false;
    this.el.removeClass("is-talking");
    this.centre.removeClass("is-hidden");
    if (this.pending) {
      const next = this.pending;
      this.pending = null;
      this.typeMessage(next, true);
    }
  }
  // Ported from Tree's typeStatusMessage(): type it out, hold, fade.
  // important = always shown (Just Write), even with status messages off, and queued if one is already playing.
  // action = what clicking the message does (only for messages that aren't important, so never queued)
  typeMessage(text, important = false, action = null) {
    if (!this.el.isConnected || !important && !this.getSettings().statusMessages) return;
    if (this.busy) {
      if (important) this.pending = text;
      return;
    }
    this.busy = true;
    this.el.addClass("is-talking");
    this.centre.addClass("is-hidden");
    this.setAction(action);
    this.typing = true;
    let i2 = 0;
    this.later(() => {
      this.msg.style.opacity = "1";
      this.msg.setText("");
      const t = window.setInterval(() => {
        this.msg.setText(text.substring(0, ++i2));
        if (i2 >= text.length) {
          clearInterval(t);
          this.typing = false;
          this.hold(1400);
        }
      }, 45);
      this.timers.push(t);
    }, 150);
  }
  // n: mistakes left in this note; 0 = none; -1 = the engine is still loading; null = proof mode is off
  setProof(n) {
    this.proof.toggle(n !== null);
    this.proof.toggleClass("is-clean", n === 0);
    this.proof.toggleClass("is-loading", n === -1);
    if (n !== null) this.proof.setText(n === -1 ? "proof\u2026" : n === 0 ? "clean." : n + " to check");
  }
  welcome() {
    this.typeMessage(pick(welcomeMessages));
  }
  later(fn, ms) {
    this.timers.push(window.setTimeout(fn, ms));
  }
  destroy() {
    clearTimeout(this.idleTimer);
    clearTimeout(this.holdTimer);
    this.timers.forEach((t) => {
      clearTimeout(t);
      clearInterval(t);
    });
    this.el.detach();
  }
};

// src/quick.ts
var import_packs4 = __toESM(require_packs());
var onOff = [{ key: "off", label: "off" }, { key: "on", label: "on" }];
var hasSaver = (theme) => !!theme?.effects.some((e) => e.type === "screensaver" && e.switch);
var switchRows = (theme) => import_packs4.default.switchesOf(theme).length + (hasSaver(theme) ? 1 : 0);
var fromRecord = (rec) => Object.entries(rec).map(([key, label]) => ({ key, label }));
var SETTINGS_ROWS = [
  {
    label: "font",
    options: fromRecord(FONTS),
    get: (s) => s.font,
    set: (s, k) => {
      s.font = k;
    }
  },
  {
    label: "size",
    options: SIZES.map((n) => ({ key: String(n), label: n ? n + "px" : "default" })),
    get: (s) => String(s.fontSize),
    set: (s, k) => {
      s.fontSize = Number(k);
    }
  },
  {
    label: "zen",
    options: ["off", "sentence", "paragraph"].map((k) => ({ key: k, label: k })),
    get: (s) => s.zen ? s.zenGranularity : "off",
    set: (s, k) => {
      s.zen = k !== "off";
      if (k !== "off") s.zenGranularity = k;
    }
  },
  {
    label: "typewriter",
    options: [{ key: "off", label: "off" }, { key: "on", label: "on" }],
    get: (s) => s.typewriter ? "on" : "off",
    set: (s, k) => {
      s.typewriter = k === "on";
    }
  },
  {
    label: "proof",
    options: [{ key: "off", label: "off" }, { key: "on", label: "on" }],
    get: (s) => s.proof ? "on" : "off",
    set: (s, k) => {
      s.proof = k === "on";
    }
  }
];
function themeRows(plugin) {
  const s = plugin.settings, store = plugin.packs;
  const pack = store.find(s.pack);
  const rows = [{
    label: "pack",
    options: [...store.all().map((p) => ({ key: p.id, label: p.name.toLowerCase() })), ...pack ? [] : [{ key: s.pack, label: s.pack }]],
    get: (s2) => s2.pack,
    set: (_s, k) => plugin.selectPack(k)
  }];
  if (!pack) return rows;
  rows.push({
    label: "theme",
    options: themesOf(pack).map((t) => ({ key: t.id, label: themeName(s, pack.id, t) })),
    get: (s2) => s2.theme,
    set: (_s, k) => plugin.selectTheme(pack.id, k)
  });
  const theme = import_packs4.default.findTheme(pack, s.theme);
  const switches = import_packs4.default.switchesOf(theme);
  for (const sw of switches) {
    if (sw.choices) rows.push({
      label: sw.label,
      options: [{ key: "off", label: "off" }, ...sw.choices.map((c) => ({ key: c, label: c }))],
      get: (s2) => String(switchValue(s2, theme, sw.label)),
      set: (_s, k) => plugin.setSwitch(sw.label, k)
    });
    else rows.push({
      label: sw.label,
      options: onOff,
      get: (s2) => switchOn(s2, theme, sw.label) ? "on" : "off",
      set: (_s, k) => plugin.setSwitch(sw.label, k === "on")
    });
    if (theme.effects.some((e) => e.type === "screensaver" && e.switch === sw.label)) rows.push({
      label: "after",
      options: SAVER_MINUTES.map((m) => ({ key: String(m), label: m + " min" })),
      get: (s2) => String(s2.screensaverMinutes),
      set: (s2, k) => {
        s2.screensaverMinutes = Number(k);
      }
    });
  }
  return rows;
}
var QuickPanel = class {
  constructor(plugin) {
    this.plugin = plugin;
    this.el = null;
    this.listOpen = null;
    // label of the row whose list is showing
    this.outside = (e) => {
      if (this.el && !this.el.contains(e.target) && !e.target.closest(".tree-quick-toggle")) this.close();
    };
    this.keys = (e) => {
      if (e.key !== "Escape") return;
      e.preventDefault();
      e.stopPropagation();
      if (this.listOpen) {
        this.listOpen = null;
        this.render();
      } else this.close();
    };
  }
  get isOpen() {
    return !!this.el;
  }
  toggle(anchor) {
    if (this.el) this.close();
    else this.open(anchor);
  }
  open(anchor) {
    this.el = anchor.createDiv({ cls: "tree-quick" });
    anchor.addClass("is-open");
    this.render();
    document.addEventListener("pointerdown", this.outside, true);
    document.addEventListener("keydown", this.keys, true);
  }
  close() {
    if (!this.el) return;
    const s = this.plugin.settings, pack = this.plugin.packs.find(s.pack);
    if (pack && this.el.querySelector(".tree-newer-note")) {
      s.packNoted[pack.id] = pack.version;
      void this.plugin.saveSettings();
    }
    this.el.parentElement?.removeClass("is-open");
    this.el.remove();
    this.el = null;
    this.listOpen = null;
    document.removeEventListener("pointerdown", this.outside, true);
    document.removeEventListener("keydown", this.keys, true);
  }
  async pick(choice, key) {
    choice.set(this.plugin.settings, key);
    await this.plugin.saveSettings();
    this.render();
  }
  render() {
    if (!this.el) return;
    const s = this.plugin.settings;
    this.el.empty();
    const rows = [...themeRows(this.plugin), ...SETTINGS_ROWS];
    const pack = this.plugin.packs.find(s.pack);
    const most = Math.max(0, ...(pack?.themes ?? []).map((t) => switchRows(t)));
    const has = switchRows(import_packs4.default.findTheme(pack, s.theme));
    if (newerNote(s, pack)) this.el.createDiv({ cls: "tree-newer-note", text: NEWER_NOTE });
    for (let n = has; n < most; n++) rows.push({ label: "", options: onOff, get: () => "off", set: () => {
    }, spacer: true });
    let place = null;
    for (const choice of rows) {
      const current = choice.get(s);
      const found = choice.options.findIndex((o) => o.key === current);
      const i2 = Math.max(0, found);
      const step = (dir) => choice.options[(i2 + dir + choice.options.length) % choice.options.length].key;
      const isOpen = this.listOpen === choice.label;
      const row = this.el.createDiv({ cls: "tree-quick-row" });
      if (choice.spacer) {
        row.addClass("is-spacer");
        row.setAttr("aria-hidden", "true");
      }
      row.createSpan({ cls: "tree-quick-label", text: choice.label });
      row.createEl("button", { cls: "tree-quick-arrow", text: "\u2039" }).onclick = () => this.pick(choice, step(-1));
      const value = row.createEl("button", { cls: "tree-quick-value" + (isOpen ? " is-active" : ""), text: found >= 0 ? choice.options[i2].label : current });
      row.createEl("button", { cls: "tree-quick-arrow", text: "\u203A" }).onclick = () => this.pick(choice, step(1));
      value.onclick = () => {
        if (choice.options.length <= 2) {
          this.pick(choice, step(1));
          return;
        }
        this.listOpen = isOpen ? null : choice.label;
        this.render();
      };
      if (isOpen) {
        const list = this.el.createDiv({ cls: "tree-quick-list" });
        for (const opt of choice.options) {
          const item = list.createEl("button", { cls: "tree-quick-item" + (opt.key === current ? " is-current" : ""), text: opt.label });
          item.onclick = () => {
            this.listOpen = null;
            this.pick(choice, opt.key);
          };
        }
        place = () => {
          list.style.left = value.offsetLeft + "px";
          list.style.minWidth = value.offsetWidth + "px";
          list.style.top = row.offsetTop + row.offsetHeight + "px";
          if (list.getBoundingClientRect().bottom > window.innerHeight - 4) list.style.top = row.offsetTop - list.offsetHeight + "px";
          const cur = list.querySelector(".is-current");
          if (cur) list.scrollTop = cur.offsetTop - (list.clientHeight - cur.offsetHeight) / 2;
        };
      }
    }
    place?.();
  }
};

// src/justwrite.ts
var import_obsidian5 = require("obsidian");
var JW_MINUTES = 30;
var JW_WORDS = 500;
var JustWrite = class {
  constructor(plugin) {
    this.plugin = plugin;
    this.locked = false;
  }
  get state() {
    return this.plugin.settings.justWrite;
  }
  get active() {
    return !!this.state && Date.now() < this.state.until;
  }
  // On load: pick up a session that was running when Obsidian closed, as Tree does after a reload
  resume() {
    if (this.state && !this.active) {
      this.plugin.settings.justWrite = null;
      void this.plugin.saveData(this.plugin.settings);
    }
    this.apply();
    this.plugin.registerInterval(window.setInterval(() => this.tick(), 2e3));
  }
  async start() {
    if (this.active) return;
    const view = this.plugin.app.workspace.getActiveViewOfType(import_obsidian5.MarkdownView);
    if (!view?.file) return;
    this.plugin.quick.close();
    this.plugin.settings.proof = false;
    this.plugin.settings.justWrite = {
      until: Date.now() + JW_MINUTES * 60 * 1e3,
      wordStart: countWords(noteBody(view.editor.getValue()).body),
      path: view.file.path
    };
    await this.plugin.saveSettings();
    this.apply();
    this.plugin.status.typeMessage("just write mode. 30 minutes. no escape.", true);
  }
  async end(msg) {
    if (!this.state) return;
    this.plugin.settings.justWrite = null;
    await this.plugin.saveSettings();
    this.apply();
    if (msg) this.plugin.status.typeMessage(msg, true);
  }
  // Timer, polled every 2s like Tree (survives sleep and throttled timers)
  tick() {
    if (this.state && Date.now() >= this.state.until) void this.end(null);
  }
  // Called after you type: 500 new words in the Just Write note releases you early
  checkRelease(view) {
    if (!this.active || !view?.file || view.file.path !== this.state.path) return;
    if (countWords(noteBody(view.editor.getValue()).body) - this.state.wordStart >= JW_WORDS) {
      void this.end("500 words. you have earned your freedom.");
    }
  }
  // Lock styling + italicize the Just Write note's tab, as Tree does
  apply() {
    const on = this.active;
    document.body.toggleClass("tree-just-write", on);
    this.plugin.app.workspace.iterateAllLeaves((leaf) => {
      const header = leaf.tabHeaderEl;
      const path = leaf.view instanceof import_obsidian5.MarkdownView ? leaf.view.file?.path : void 0;
      header?.toggleClass("tree-just-write-tab", on && path === this.state?.path);
    });
    if (this.locked !== on) {
      this.locked = on;
      if (this.plugin.settingTab?.containerEl.isConnected) this.plugin.settingTab.display();
    }
  }
};

// src/copy.ts
var import_obsidian6 = require("obsidian");
function cleanMarkdown(text) {
  return noteBody(text).body.replace(/%%[\s\S]*?(?:%%|$)/g, "").replace(/<!--[\s\S]*?(?:-->|$)/g, "").replace(/[ \t]+$/gm, (m) => m.length >= 2 ? m : "").replace(/\n{3,}/g, "\n\n").trim() + "\n";
}
var CopyClean = class {
  constructor(plugin) {
    this.plugin = plugin;
  }
  register() {
    this.plugin.addCommand({
      id: "copy-clean-markdown",
      name: "Copy clean Markdown (no properties or comments)",
      checkCallback: (checking) => {
        const view = this.plugin.app.workspace.getActiveViewOfType(import_obsidian6.MarkdownView);
        if (!view) return false;
        if (!checking) void this.copy(view.editor.getValue());
        return true;
      }
    });
    this.plugin.registerEvent(this.plugin.app.workspace.on("file-menu", (menu, file) => {
      if (!(file instanceof import_obsidian6.TFile) || file.extension !== "md") return;
      menu.addItem((item) => item.setTitle("Copy clean Markdown").setIcon("clipboard-copy").onClick(async () => this.copy(await this.plugin.app.vault.read(file))));
    }));
  }
  async copy(text) {
    await navigator.clipboard.writeText(cleanMarkdown(text));
    if (this.plugin.status.el.isConnected && this.plugin.settings.statusMessages) this.plugin.status.typeMessage("clean markdown copied.");
    else new import_obsidian6.Notice("clean markdown copied.");
  }
};

// src/editor.ts
var import_view2 = require("@codemirror/view");
var import_state2 = require("@codemirror/state");
var zenDimMark = import_view2.Decoration.mark({ class: "tree-zen-dim" });
var zenDimLine = import_view2.Decoration.line({ class: "tree-zen-dim-line" });
function isSentenceTerm(ch) {
  return ch === "." || ch === "!" || ch === "?";
}
function getZenSentenceRange(state) {
  const pos = state.selection.main.head;
  const doc = state.doc;
  const text = doc.toString();
  let paraStart = 0;
  for (let i2 = pos - 1; i2 >= 0; i2--) {
    if (text[i2] === "\n" && i2 > 0 && text[i2 - 1] === "\n") {
      paraStart = i2 + 1;
      break;
    }
  }
  let paraEnd = text.length;
  for (let i2 = pos; i2 < text.length; i2++) {
    if (text[i2] === "\n" && i2 + 1 < text.length && text[i2 + 1] === "\n") {
      paraEnd = i2;
      break;
    }
  }
  const para = text.slice(paraStart, paraEnd);
  const relPos = pos - paraStart;
  let sentStart = 0;
  let prevTermIdx = -1;
  for (let i2 = relPos - 1; i2 >= 0; i2--) {
    if (isSentenceTerm(para[i2])) {
      const next = para[i2 + 1];
      if (!next || /\s/.test(next)) {
        prevTermIdx = i2;
        let j = i2 + 1;
        while (j < relPos && /[ \t\n]/.test(para[j])) j++;
        sentStart = j;
        break;
      }
    }
  }
  if (sentStart >= relPos && prevTermIdx >= 0) {
    let completedStart = 0;
    for (let i2 = prevTermIdx - 1; i2 >= 0; i2--) {
      if (isSentenceTerm(para[i2])) {
        const next = para[i2 + 1];
        if (!next || /\s/.test(next)) {
          let j = i2 + 1;
          while (j < prevTermIdx && /[ \t\n]/.test(para[j])) j++;
          completedStart = j;
          break;
        }
      }
    }
    return { from: paraStart + completedStart, to: pos };
  }
  let sentEnd = para.length;
  for (let i2 = relPos; i2 < para.length; i2++) {
    if (isSentenceTerm(para[i2])) {
      sentEnd = i2 + 1;
      break;
    }
  }
  return { from: paraStart + sentStart, to: Math.min(paraStart + sentEnd, doc.length) };
}
function getZenParagraphLines(state) {
  const curLine = state.doc.lineAt(state.selection.main.head);
  if (curLine.text.trim() === "") return { fromLine: curLine.number, toLine: curLine.number };
  let e = curLine.number;
  while (e < state.doc.lines && state.doc.line(e + 1).text.trim() !== "") e++;
  return { fromLine: curLine.number, toLine: e };
}
function zenExtension(getSettings) {
  return import_view2.ViewPlugin.fromClass(class {
    constructor(view) {
      this.decorations = this.build(view);
    }
    update(u) {
      if (u.docChanged || u.selectionSet || u.viewportChanged || u.transactions.length) this.decorations = this.build(u.view);
    }
    build(view) {
      const s = getSettings();
      const builder = new import_state2.RangeSetBuilder();
      const { state } = view;
      if (!s.zen || s.proof || !state.doc.length) return builder.finish();
      if (s.zenGranularity === "sentence") {
        const { from, to } = getZenSentenceRange(state);
        if (from > 0) builder.add(0, from, zenDimMark);
        if (to < state.doc.length) builder.add(to, state.doc.length, zenDimMark);
      } else {
        const { fromLine, toLine } = getZenParagraphLines(state);
        let last = 0;
        for (const { from, to } of view.visibleRanges) {
          for (let pos = Math.max(from, last); pos <= to; ) {
            const line = state.doc.lineAt(pos);
            if (line.number < fromLine || line.number > toLine) builder.add(line.from, line.from, zenDimLine);
            last = pos = line.to + 1;
          }
        }
      }
      return builder.finish();
    }
  }, { decorations: (v) => v.decorations });
}
function typewriterExtension(getSettings) {
  const centerOnInput = import_state2.EditorState.transactionExtender.of((tr) => {
    if (!getSettings().typewriter || getSettings().proof || !(tr.docChanged || tr.selection)) return null;
    if (tr.annotation(import_state2.Transaction.userEvent) === void 0 || tr.isUserEvent("select.pointer")) return null;
    return { effects: import_view2.EditorView.scrollIntoView(tr.newSelection.main.head, { y: "center" }) };
  });
  const centerOnToggle = import_view2.ViewPlugin.fromClass(class {
    update(u) {
      if (!getSettings().typewriter || getSettings().proof || !u.transactions.some((tr) => tr.reconfigured)) return;
      const view = u.view;
      window.setTimeout(() => {
        if (!getSettings().typewriter || getSettings().proof || !view.dom.isConnected) return;
        view.dispatch({ effects: import_view2.EditorView.scrollIntoView(view.state.selection.main.head, { y: "center" }) });
      }, 0);
    }
  });
  return [centerOnInput, centerOnToggle];
}
function bottomScrollMargin() {
  return import_view2.EditorView.scrollMargins.of(() => document.body.hasClass("tree-typewriter") ? null : { bottom: 80 });
}
var TAB_OUT_MARKS = ["***", "**", "~~", "==", "]]", "*", "`"];
function tabOutExtension(getSettings) {
  return import_state2.Prec.highest(import_view2.keymap.of([{
    key: "Tab",
    run: (view) => {
      if (!getSettings().tabOut) return false;
      const { state } = view;
      const { from, to } = state.selection.main;
      if (from !== to || state.selection.ranges.length > 1) return false;
      const before = state.sliceDoc(Math.max(0, from - 1), from);
      if (before === "" || /\s/.test(before)) return false;
      const ahead = state.sliceDoc(from, Math.min(state.doc.length, from + 3));
      const mark = TAB_OUT_MARKS.find((m) => ahead.startsWith(m));
      if (!mark) return false;
      const skip = mark.length;
      view.dispatch({ selection: import_state2.EditorSelection.cursor(from + skip), userEvent: "select" });
      return true;
    }
  }]));
}
function autoPairExtension() {
  return import_state2.Prec.highest(import_view2.EditorView.inputHandler.of((view, from, to, text) => {
    if (text !== "*" && text !== "~" || from !== to || view.state.selection.ranges.length > 1) return false;
    const { state } = view;
    if (text === "~") {
      if (state.sliceDoc(Math.max(0, from - 1), from) === "~") return false;
      view.dispatch({ changes: { from, insert: "~~~~" }, selection: import_state2.EditorSelection.cursor(from + 2), userEvent: "input.type" });
      return true;
    }
    const b2 = state.sliceDoc(Math.max(0, from - 2), from);
    const a2 = state.sliceDoc(from, Math.min(state.doc.length, from + 2));
    const width = b2 === "**" && a2 === "**" ? 2 : b2.endsWith("*") && a2.startsWith("*") ? 1 : 0;
    if (!width) return false;
    view.dispatch({
      changes: [{ from: from - width, insert: "*" }, { from: from + width, insert: "*" }],
      selection: import_state2.EditorSelection.cursor(from + 1),
      userEvent: "input.type"
    });
    return true;
  }));
}
function shapeCursorExtension(getStyle) {
  return (0, import_view2.layer)({
    above: true,
    class: "tree-cursor-layer",
    update(u, dom) {
      if (u.docChanged || u.selectionSet) dom.style.animationName = dom.style.animationName === "tree-blink" ? "tree-blink2" : "tree-blink";
      return u.docChanged || u.selectionSet || u.geometryChanged || u.viewportChanged || u.focusChanged || u.transactions.some((tr) => tr.reconfigured);
    },
    markers(view) {
      const style = getStyle();
      if (style === "line") return [];
      const box = view.scrollDOM.getBoundingClientRect();
      const baseLeft = box.left - view.scrollDOM.scrollLeft, baseTop = box.top - view.scrollDOM.scrollTop;
      const marks = [];
      for (const range of view.state.selection.ranges) {
        if (!range.empty) continue;
        const at = view.coordsAtPos(range.head, 1);
        if (!at) continue;
        let width = view.defaultCharacterWidth;
        const line = view.state.doc.lineAt(range.head);
        if (range.head < line.to) {
          const next = view.coordsAtPos(line.from + (0, import_state2.findClusterBreak)(line.text, range.head - line.from), -1);
          if (next && Math.abs(next.top - at.top) < 2 && next.left - at.left > 1) width = next.left - at.left;
        }
        const height = at.bottom - at.top;
        const thick = Math.max(2, Math.round(height * 0.09));
        marks.push(style === "block" ? new import_view2.RectangleMarker("tree-cursor-shape", at.left - baseLeft, at.top - baseTop, width, height) : new import_view2.RectangleMarker("tree-cursor-shape", at.left - baseLeft, at.bottom - baseTop - thick, width, thick));
      }
      return marks;
    }
  });
}

// src/main.ts
var ReadableModal = class extends import_obsidian7.Modal {
  constructor(app, onAnswer, onDone) {
    super(app);
    this.onAnswer = onAnswer;
    this.onDone = onDone;
    this.answered = false;
  }
  onOpen() {
    this.contentEl.addClass("tree-wp-confirm");
    this.contentEl.createEl("p", { text: "adjust theme colors for readability?" });
    const answer = (readable) => {
      this.answered = true;
      this.close();
      this.onAnswer(readable);
    };
    new import_obsidian7.Setting(this.contentEl).addButton((b) => b.setButtonText("ignore").onClick(() => answer(false))).addButton((b) => b.setButtonText("yes").setCta().onClick(() => answer(true)));
  }
  onClose() {
    this.contentEl.empty();
    this.onDone(this.answered);
  }
};
var TreePlugin = class extends import_obsidian7.Plugin {
  constructor() {
    super(...arguments);
    this.focusActive = false;
    this.focusHidExtras = false;
    // focus mode hid properties and mentions, so leaving it shows them again
    this.exitEl = null;
    this.focusTabsEl = null;
    // the pane focus mode keeps on screen
    this.refreshQueued = false;
    this.pickingColor = false;
    // a color picker is open in settings: wait until it closes before asking about readability
    this.readableAsking = false;
    this.readableSkipped = /* @__PURE__ */ new Set();
    // closed without an answer: asked again next time Obsidian starts
    this.editQueued = false;
    this.oldData = null;
    // Time goal: every 5s, add the time since the last tick, but only while the goal's note is the one you're with (currentNote)
    // and its Obsidian window (the main one or a popout) is in front. Locking the screen takes focus away;
    // sleep leaves a gap, which is dropped.
    this.lastTick = 0;
    // Obsidian's status bar shows while the mouse is on Tree's ⋯ or on the bar itself
    this.peekTimer = 0;
  }
  async onload() {
    this.packs = new PackStore(this);
    await this.loadSettings();
    await this.packs.load();
    await this.movePacksOver();
    this.colorStage = import_packs5.default.createStage({
      parts: ["colors", "css", "chrome", "screensaver"],
      varPrefix: "--tree-",
      themeAttr: false,
      idleMinutes: this.settings.screensaverMinutes,
      selectors: {
        // Bevels and the title bar are drawn on each note only (plugin.css); so are the chunky scrollbars
        scrollers: '.workspace-leaf-content[data-type="markdown"] :is(.cm-scroller, .markdown-preview-view), .workspace-split.mod-sidedock .workspace-leaf-content > *',
        text: ".markdown-source-view.mod-cm6 .cm-content, .markdown-rendered",
        links: ".markdown-source-view.mod-cm6 .cm-link, .markdown-source-view.mod-cm6 .cm-url, .markdown-source-view.mod-cm6 .cm-hmd-internal-link, .markdown-rendered a",
        cursor: ".cm-cursor",
        headings: ".markdown-source-view.mod-cm6 .HyperMD-header, .markdown-rendered :is(h1, h2, h3, h4, h5, h6)"
      }
    });
    this.register(() => this.colorStage?.destroy());
    this.layers = new PackLayers(this);
    this.layers.register();
    this.packs.watch();
    this.applyAppearance();
    this.quick = new QuickPanel(this);
    this.justWrite = new JustWrite(this);
    new WordPress(this).register();
    new CopyClean(this).register();
    this.proof = new Proof(this);
    this.app.workspace.onLayoutReady(() => this.layers?.sync());
    this.status = new StatusLine(() => this.settings, {
      onQuick: (anchor) => this.quick.toggle(anchor),
      onSetGoal: (goal) => this.setGoal(goal),
      onPeekObsidian: (on) => this.peekObsidian(on),
      onToggleExtras: () => this.toggleExtras(),
      onFindWord: (word) => this.findWord(word),
      onProofNext: () => this.proof.next()
    });
    this.proof.register();
    this.settingTab = new TreeSettingTab(this.app, this);
    this.addSettingTab(this.settingTab);
    this.registerEvent(this.app.workspace.on("active-leaf-change", () => {
      this.attachStatus();
      this.markFocusTabs();
    }));
    this.registerEvent(this.app.workspace.on("layout-change", () => {
      this.attachStatus();
      this.justWrite.apply();
      this.markFocusTabs();
      this.layers?.sync();
    }));
    this.registerEditorExtension((0, import_view3.drawSelection)({ cursorBlinkRate: 1e3 }));
    this.registerEditorExtension([zenExtension(() => this.settings), typewriterExtension(() => this.settings), tabOutExtension(() => this.settings), autoPairExtension(), bottomScrollMargin(), shapeCursorExtension(() => this.cursorStyle())]);
    this.registerEditorExtension(import_view3.EditorView.updateListener.of((u) => {
      if (!(u.docChanged || u.selectionSet)) return;
      if (u.docChanged && u.transactions.some((tr) => tr.annotation(import_state3.Transaction.userEvent) !== void 0)) this.editQueued = true;
      this.queueRefresh();
    }));
    this.registerDomEvent(document, "dblclick", (e) => {
      const view = this.app.workspace.getActiveViewOfType(import_obsidian7.MarkdownView);
      if (!view || !e.target.closest(".markdown-source-view")) return;
      const sel = view.editor.getSelection().trim().toLowerCase();
      if (!sel || /\s/.test(sel)) return;
      const escaped = sel.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const count = (noteBody(view.editor.getValue()).body.toLowerCase().match(new RegExp("\\b" + escaped + "\\b", "g")) || []).length;
      if (count > 0) this.status.showWordCount(sel, count);
    });
    this.app.workspace.onLayoutReady(() => {
      const bar = document.querySelector(".status-bar");
      if (bar) {
        this.registerDomEvent(bar, "mouseenter", () => this.peekObsidian(true));
        this.registerDomEvent(bar, "mouseleave", () => this.peekObsidian(false));
      }
      this.attachStatus();
      this.justWrite.resume();
      this.lastTick = Date.now();
      this.registerInterval(window.setInterval(() => this.tickTimeGoal(), 5e3));
      window.setTimeout(() => this.status.welcome(), 800);
      this.askReadable();
    });
    this.addCommand({ id: "toggle-focus", name: "Toggle focus mode", callback: () => this.toggleFocus() });
    this.addCommand({ id: "quick-style", name: "Change theme and font", callback: () => {
      if (this.justWrite.active) return;
      this.quick.toggle(this.status.el.isConnected ? this.status.el : document.body);
    } });
    this.addCommand({
      id: "word-goal",
      name: "Set word or time goal for this note",
      hotkeys: import_obsidian7.Platform.isMacOS ? [{ modifiers: ["Ctrl", "Shift"], key: "W" }] : [],
      callback: () => this.status.editGoal()
    });
    this.addCommand({ id: "time-goal", name: "Set time goal for this note", callback: () => this.status.editGoal("m") });
    this.registerEvent(this.app.vault.on("rename", (file, oldPath) => {
      const { goal, timeGoal, justWrite } = this.settings;
      if (goal?.path !== oldPath && timeGoal?.path !== oldPath && justWrite?.path !== oldPath) return;
      if (goal?.path === oldPath) goal.path = file.path;
      if (timeGoal?.path === oldPath) timeGoal.path = file.path;
      if (justWrite?.path === oldPath) {
        justWrite.path = file.path;
        this.justWrite.apply();
      }
      void this.saveData(this.settings);
    }));
    this.addCommand({
      id: "just-write",
      name: "Just Write (30 minutes or 500 words)",
      hotkeys: [{ modifiers: ["Mod", "Shift"], key: "J" }],
      callback: () => this.justWrite.start()
    });
    this.addCommand({ id: "toggle-zen", name: "Toggle zen mode", callback: () => this.toggleZen() });
    this.addCommand({ id: "cycle-zen", name: "Switch zen mode between sentence and paragraph", callback: () => this.cycleZenGranularity() });
    this.addCommand({ id: "toggle-typewriter", name: "Toggle typewriter mode", callback: () => this.toggleTypewriter() });
    this.addCommand({
      id: "toggle-extras",
      name: "Toggle quiet mode (hide properties and mentions)",
      hotkeys: import_obsidian7.Platform.isMacOS || import_obsidian7.Platform.isIosApp ? [{ modifiers: ["Ctrl", "Shift"], key: "H" }] : [],
      callback: () => this.toggleExtras()
    });
    this.addRibbonIcon("maximize-2", "Tree: focus mode", () => this.toggleFocus());
    this.exitEl = document.body.createDiv({ cls: "tree-focus-exit", attr: { "aria-label": "Leave focus mode" } });
    (0, import_obsidian7.setIcon)(this.exitEl, "minimize-2");
    this.registerDomEvent(this.exitEl, "click", () => this.setFocus(false));
    this.registerDomEvent(document, "keydown", (e) => {
      if (!this.focusActive || e.key !== "Escape") return;
      if (this.quick.isOpen || document.activeElement?.closest(".tree-status") || document.querySelector(".modal-container, .menu, .suggestion-container, .prompt, .tree-proof-popover")) return;
      if (this.app.vault.getConfig?.("vimMode")) return;
      e.preventDefault();
      this.setFocus(false);
    }, true);
  }
  onunload() {
    this.quick.close();
    this.status.destroy();
    this.exitEl?.remove();
    this.focusTabsEl?.removeClass("tree-focus-tabs");
    document.body.removeClass("tree-focus", "tree-extras-by-focus", "tree-typewriter", "tree-just-write", "tree-hide-obsidian-status", "tree-hide-extras", "tree-obsidian-peek", "tree-font-on", "tree-size-on", "tree-cursor-block", "tree-cursor-underline", ...this.themeClasses());
    document.body.style.removeProperty("--tree-font");
    document.body.style.removeProperty("--tree-font-size");
    document.body.style.removeProperty("--tree-line-length");
    CUSTOM_VARS.forEach((v) => document.body.style.removeProperty(v));
  }
  async loadSettings() {
    const data = await this.loadData();
    this.settings = Object.assign({}, DEFAULT_SETTINGS, data);
    for (const key of CUSTOM_KEYS) this.settings[key] = Object.assign({}, DEFAULT_SETTINGS[key], data?.[key]);
    for (const key of ["packLast", "packSwitches", "packSeen", "packNoted"]) this.settings[key] = Object.assign({}, data?.[key]);
    if (!SAVER_MINUTES.includes(this.settings.screensaverMinutes)) this.settings.screensaverMinutes = 5;
    delete this.settings.focusWidth;
    this.oldData = data;
    this.settings.proof = false;
  }
  async saveSettings() {
    await this.saveData(this.settings);
    this.applyAppearance();
    this.attachStatus();
  }
  // 2.0: themes came in packs. Settings saved by 0.18 or earlier move over, as in Tree and Ginkgo
  // (PACKS-PLAN.md, "Moving today's settings over"). Anyone who used rain gets the Rain pack.
  async movePacksOver() {
    const s = this.settings, d = this.oldData;
    if (s.packsMigrated) return;
    const old = d && typeof d.theme === "string" ? d.theme : "parchment";
    const crt = d && typeof d.crt === "boolean" ? d.crt : old === "terminal-crt" || d?.secretReturn === "terminal-crt";
    const classic = ["", ...import_packs5.default.BUILTIN[0].themes.map((t) => t.id)];
    if (classic.includes(old)) {
      s.pack = "classic";
      s.theme = old;
    } else if (["gameboy", "moonwalker", "amber-crt", "doogie-journal"].includes(old)) {
      s.pack = "retro";
      s.theme = old;
    } else if (old === "terminal" || old === "terminal-crt") {
      s.pack = "retro";
      s.theme = "terminal";
      s.packSwitches["retro/terminal"] = { crt };
    } else if (old === "rain" || old === "downpour") {
      const downpour = old === "downpour" || !!d?.downpour;
      if (!this.packs.installed.rain) await this.packs.install(rain_seed_default);
      s.pack = "rain";
      s.theme = downpour ? "downpour" : "rain";
      s.packSwitches["rain/" + s.theme] = { "falling rain": downpour ? d?.fallingRain !== false : false };
    } else {
      s.pack = "classic";
      s.theme = "parchment";
    }
    this.selectTheme(s.pack, s.theme);
    for (const k of ["crt", "downpour", "fallingRain", "secretReturn"]) delete s[k];
    s.packsMigrated = true;
    await this.saveData(s);
  }
  // The pack and theme in use. A shelf pack that isn't here (not synced yet, or removed) shows its remembered
  // colors until it's back; failing that, parchment. The setting itself is kept, so it comes back by itself.
  currentTheme() {
    const s = this.settings;
    const pack = this.packs.find(s.pack);
    const theme = pack && (s.theme === "" && pack.id === "classic" ? null : import_packs5.default.findTheme(pack, s.theme));
    if (pack && (theme || s.theme === "")) return { pack, theme };
    const mem = s.packRemembered?.pack === s.pack && s.packRemembered.theme === s.theme ? import_packs5.default.fromMemory(s.packRemembered) : null;
    return { pack: null, theme: mem ?? import_packs5.default.findTheme(import_packs5.default.BUILTIN[0], "parchment") };
  }
  // Choosing: the pack row opens a pack on the theme last used in it, the everyday one the first time
  selectPack(id) {
    const pack = this.packs.find(id);
    if (!pack) return;
    if (id === "classic" && this.settings.packLast.classic === "") {
      this.selectTheme("classic", "");
      return;
    }
    this.selectTheme(id, import_packs5.default.openingTheme(pack, this.settings.packLast).id);
  }
  selectTheme(packId, themeId) {
    const s = this.settings, pack = this.packs.find(packId);
    if (!pack) return;
    const theme = import_packs5.default.findTheme(pack, themeId);
    s.pack = packId;
    s.theme = theme ? theme.id : packId === "classic" && themeId === "" ? "" : import_packs5.default.openingTheme(pack, s.packLast).id;
    s.packLast[packId] = s.theme;
    s.packRemembered = theme && !theme.native ? import_packs5.default.remember(pack, theme) : null;
  }
  // On or off, or for a choice switch its choice. The screensaver's switch is kept for the whole pack.
  setSwitch(label, value) {
    const s = this.settings, { theme } = this.currentTheme();
    if (theme && this.packs.find(s.pack)) {
      import_packs5.default.setChoice(s.packSwitches, s.pack, theme, label, value);
      return;
    }
    const key = s.pack + "/" + s.theme;
    s.packSwitches[key] = Object.assign({}, s.packSwitches[key], { [label]: value });
  }
  themeClasses() {
    return LOOKS.map((t) => "tree-theme-" + t);
  }
  // A custom theme picks its cursor. The CRT themes have their block and Doogie Journal (crt on) its underline;
  // the rest use the line.
  cursorStyle() {
    const s = this.settings;
    const look = this.currentTheme().pack ? lookOf(s) : "pack";
    if (look === "terminal-crt" || look === "amber-crt") return "block";
    if (look === "doogie-journal") return "underline";
    const key = customKey(s);
    return key && s[key].cursor || "line";
  }
  applyAppearance() {
    const s = this.settings;
    const body = document.body;
    body.removeClass(...this.themeClasses());
    const { pack, theme } = this.currentTheme();
    const look = pack ? lookOf(s) : "pack";
    if (look) body.addClass("tree-theme-" + (look === "pack" && theme?.native ? theme.id : look));
    CUSTOM_VARS.forEach((v) => body.style.removeProperty(v));
    const key = customKey(s);
    if (key && pack) {
      for (const [v, val] of Object.entries(customPalette(s[key]))) body.style.setProperty(v, val);
    }
    const fromPack = !!theme && !theme.native;
    if (fromPack) {
      this.colorStage?.setIdleMinutes(s.screensaverMinutes);
      this.colorStage?.apply(theme, choicesOf(s, theme));
      body.style.setProperty("--tree-on-accent", theme.colors.bg);
    } else {
      this.colorStage?.clear();
      body.style.removeProperty("--tree-on-accent");
    }
    this.layers?.show(fromPack && pack ? theme : null, choicesOf(s, theme));
    body.toggleClass("tree-cursor-block", this.cursorStyle() === "block");
    body.toggleClass("tree-cursor-underline", this.cursorStyle() === "underline");
    body.toggleClass("tree-font-on", !!s.font);
    body.style.setProperty("--tree-font", s.font);
    body.toggleClass("tree-size-on", s.fontSize > 0);
    body.style.setProperty("--tree-font-size", s.fontSize + "px");
    body.style.setProperty("--tree-line-length", s.lineLength + "ch");
    body.toggleClass("tree-typewriter", s.typewriter && !s.proof);
    body.toggleClass("tree-hide-obsidian-status", s.statusLine && s.hideObsidianStatus);
    body.toggleClass("tree-hide-extras", s.hideExtras || this.focusHidExtras);
    body.toggleClass("tree-extras-by-focus", this.focusHidExtras);
    this.app.workspace.updateOptions();
    this.proof?.sync();
    this.askReadable();
  }
  // A custom theme too faint to read asks, once, whether to adjust it: on starting up, choosing or importing it, or
  // closing the color picker. The answer is saved with the theme and can be changed with its Readable colors switch.
  askReadable() {
    const s = this.settings, key = customKey(s);
    if (!key || this.readableAsking || this.pickingColor || !this.app.workspace.layoutReady) return;
    if (s[key].readable !== void 0 || !needsReadable(s[key]) || this.readableSkipped.has(key)) return;
    this.readableAsking = true;
    new ReadableModal(this.app, async (readable) => {
      s[key].readable = readable;
      await this.saveSettings();
      if (this.settingTab.containerEl.isConnected) this.settingTab.display();
    }, (answered) => {
      this.readableAsking = false;
      if (!answered) this.readableSkipped.add(key);
    }).open();
  }
  // The note you're with: the active one, or while a sidebar (files, search, outline) has the focus, the main
  // area's most recent pane if that's a note. So a click into the file explorer doesn't take the status line away.
  // Obsidian's own find and replace (plain find where replace isn't offered), with the word in the box
  findWord(word) {
    const view = this.currentNote();
    if (!view || view.getMode() !== "source") return;
    view.editor.focus();
    const commands = this.app.commands;
    if (!commands.executeCommandById("editor:open-search-replace")) commands.executeCommandById("editor:open-search");
    window.requestAnimationFrame(() => {
      const input = view.containerEl.querySelector(".document-search-input");
      if (!input) return;
      input.value = word;
      input.dispatchEvent(new Event("input", { bubbles: true }));
      input.focus();
      input.select();
    });
  }
  currentNote() {
    const ws = this.app.workspace;
    const active = ws.getActiveViewOfType(import_obsidian7.MarkdownView);
    if (active) return active;
    const view = ws.getMostRecentLeaf(ws.rootSplit)?.view;
    return view instanceof import_obsidian7.MarkdownView ? view : null;
  }
  attachStatus() {
    this.status.attach(this.currentNote());
    this.proof.updateCount();
  }
  queueRefresh() {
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
  setFocus(on) {
    if (on === this.focusActive) return;
    this.focusActive = on;
    document.body.toggleClass("tree-focus", on);
    this.focusHidExtras = on && !this.settings.hideExtras;
    this.applyAppearance();
    this.markFocusTabs();
    this.attachStatus();
    if (on) {
      this.app.workspace.getActiveViewOfType(import_obsidian7.MarkdownView)?.editor.focus();
      this.status.typeMessage("focus mode.");
    }
  }
  // Focus mode shows one pane: the main window's most recent, even while the active note is in another window.
  markFocusTabs() {
    const ws = this.app.workspace;
    const leaf = this.focusActive ? ws.getMostRecentLeaf(ws.rootSplit) : null;
    const el = leaf?.view.containerEl.closest(".workspace-tabs") ?? null;
    if (el === this.focusTabsEl) return;
    this.focusTabsEl?.removeClass("tree-focus-tabs");
    el?.addClass("tree-focus-tabs");
    this.focusTabsEl = el;
  }
  async toggleZen() {
    this.settings.zen = !this.settings.zen;
    await this.saveSettings();
    this.status.typeMessage(this.settings.zen ? "zen mode on." : "zen mode off.");
  }
  async cycleZenGranularity() {
    this.settings.zenGranularity = this.settings.zenGranularity === "sentence" ? "paragraph" : "sentence";
    this.settings.zen = true;
    await this.saveSettings();
    this.status.typeMessage("zen: " + this.settings.zenGranularity + ".");
  }
  // The ¶ (or Ctrl+Shift+H). Pressing it in focus mode is your call, so leaving focus mode won't undo it.
  async toggleExtras() {
    const hide = !document.body.hasClass("tree-hide-extras");
    this.focusHidExtras = false;
    this.settings.hideExtras = hide;
    await this.saveSettings();
    this.status.typeMessage(hide ? "quiet mode on." : "quiet mode off.");
  }
  async toggleTypewriter() {
    this.settings.typewriter = !this.settings.typewriter;
    await this.saveSettings();
    this.status.typeMessage(this.settings.typewriter ? "typewriter on." : "typewriter off.");
  }
  // Word goal (Tree's setGoal): counts from now, in this note only. A time goal works the same way,
  // and a note has one or the other.
  async setGoal(input) {
    const view = this.currentNote();
    if (!view?.file) return;
    const path = view.file.path;
    const before = { goal: this.settings.goal, timeGoal: this.settings.timeGoal };
    this.settings.goal = "words" in input ? { target: input.words, baseline: countWords(noteBody(view.editor.getValue()).body), path } : null;
    this.settings.timeGoal = "minutes" in input ? { minutes: input.minutes, spentMs: 0, path } : null;
    this.lastTick = Date.now();
    await this.saveSettings();
    if ("words" in input) this.status.typeMessage("word goal: " + input.words + ".");
    else if ("minutes" in input) this.status.typeMessage("time goal: " + fmtMinutes(input.minutes) + ".");
    else {
      const had = !!(before.goal || before.timeGoal);
      this.status.typeMessage("goal cleared.", false, had ? () => void this.restoreGoal(before) : null);
    }
  }
  async restoreGoal(before) {
    if (this.settings.goal || this.settings.timeGoal) return;
    this.settings.goal = before.goal;
    this.settings.timeGoal = before.timeGoal;
    this.lastTick = Date.now();
    await this.saveSettings();
    this.status.typeMessage("goal restored.");
  }
  tickTimeGoal() {
    const now = Date.now(), gap = now - this.lastTick;
    this.lastTick = now;
    const g = this.settings.timeGoal;
    if (!g || gap > 1e4) return;
    const view = this.currentNote();
    if (view?.file?.path !== g.path) return;
    const doc = view.containerEl.ownerDocument;
    if (doc.visibilityState !== "visible" || !doc.hasFocus()) return;
    const target = g.minutes * 6e4, before = g.spentMs;
    g.spentMs += gap;
    if (before < target && g.spentMs >= target) this.status.typeMessage(pick(timeMessages));
    if (Math.floor(before / 6e4) !== Math.floor(g.spentMs / 6e4)) {
      this.status.refresh(view);
      void this.saveData(this.settings);
    }
  }
  peekObsidian(on) {
    clearTimeout(this.peekTimer);
    if (on) {
      document.body.addClass("tree-obsidian-peek");
      return;
    }
    this.peekTimer = window.setTimeout(() => {
      if (!document.querySelector(".status-bar:hover")) document.body.removeClass("tree-obsidian-peek");
    }, 250);
  }
};
