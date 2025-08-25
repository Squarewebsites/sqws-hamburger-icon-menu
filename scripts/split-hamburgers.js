/**
 * Splitter Script
 * - Normalizes Jon Suh Hamburger Animations
 * - Makes each animation standalone (e.g., slider.css)
 * - Updates selectors for Squarespace 7.1 markup
 * - Strips `.header-burger-btn--<anim>` gates (Squarespace doesn't add them)
 * - Adds default thickness, color, and speed variables
 * - Hides Squarespace's native buns & uses pseudo-elements
 * - Writes output CSS files under src/
 */

const fs = require("fs");
const path = require("path");

// Paths
const inputPath = path.join(__dirname, "..", "src", "hamburgers.css");
const outputDir = path.join(__dirname, "..", "src");

// Guard
if (!fs.existsSync(inputPath)) {
  console.error("❌ hamburgers.css not found in src/");
  process.exit(1);
}

// Read source
const inputCss = fs.readFileSync(inputPath, "utf8");

// Split by animation blocks (each starts with /* ... */)
const animations = inputCss.split("/*").slice(1);

animations.forEach((block) => {
  // Find animation name (e.g., hamburger--slider)
  const match = block.match(/hamburger--([a-z0-9\-]+)/);
  if (!match) return;
  const animName = match[1];

  // Rewrap comment so the block is valid CSS again
  let css = "/* " + block.trim();

  // ===== Selector normalization =====
  // Map Jon Suh classes to Squarespace DOM
  css = css
    .replace(/\.hamburger/g, ".header-burger-btn")
    .replace(/\.header-burger-btn-inner/g, ".burger-inner")
    .replace(/\.hamburger-inner/g, ".burger-inner")
    .replace(/\.is-active/g, ".burger--active");

  // 🔴 CRITICAL FIX:
  // Remove animation-gating modifiers like `.header-burger-btn--slider`
  // so the rules apply to the native Squarespace header burger.
  css = css
    .replace(/\.header-burger-btn--[a-z0-9\-]+/g, ".header-burger-btn")
    .replace(/\.header-burger-btn\.header-burger-btn/g, ".header-burger-btn"); // de-dupe

  // ===== File banner =====
  const banner = `/*!
 * Hamburgers
 * @description CSS-animated hamburgers for Squarespace website
 * @author @Squarewebsites
 * @site https://www.squarewebsites.org/
 * @link https://www.squarewebsites.org/
 * @origin https://jonsuh.com/hamburgers/
 */
`;

  // ===== Base variables + base styles (work across all animations) =====
  const base = `
/* Default Hamburger Variables */
.header-burger-btn {
  --b-hamburger-layer-height: 2px;                       /* thickness */
  --b-hamburger-color: var(--navigationLinkColor, #000); /* bar color */
  --b-hamburger-speed: 0.35s;                            /* animation speed */
}

/* Hide Squarespace’s built-in buns (top, patty, bottom) */
.burger-inner .top-bun,
.burger-inner .patty,
.burger-inner .bottom-bun {
  opacity: 0 !important;
}

/* Base burger button + box styles (Squarespace DOM) */
.header-burger-btn {
  font: inherit;
  display: flex;
  justify-content: center;
  align-items: center;
  width: 35px;
  height: 35px;
  margin: 0;
  padding: 1px 6px;
  cursor: pointer;
  background-color: transparent;
  border: 0;
  transition: opacity 0.15s linear;
}

.burger-box {
  position: relative;
  display: inline-block;
  width: 35px;
  height: 21px;
}

/* We draw the lines via pseudo-elements */
.burger-inner,
.burger-inner::before,
.burger-inner::after {
  position: absolute;
  width: 35px;
  height: var(--b-hamburger-layer-height, 3px);
  background-color: var(--b-hamburger-color);
  transition:
    transform var(--b-hamburger-speed) ease,
    opacity var(--b-hamburger-speed) ease;
  content: "";
}

.burger-inner {
  top: 50%;
  margin-top: calc(var(--b-hamburger-layer-height) / -2);
}
.burger-inner::before { top: -9px; }
.burger-inner::after  { bottom: -9px; }

/* Optional: when the menu overlay is open, follow overlay link color */
.header--menu-open .header-burger-btn .burger-inner,
.header--menu-open .header-burger-btn .burger-inner::before,
.header--menu-open .header-burger-btn .burger-inner::after {
  background-color: var(--menuOverlayNavigationLinkColor, var(--b-hamburger-color));
}

/* Hover & Active States */
.header-burger-btn:hover,
.header-burger-btn.burger--active:hover,
.header-burger-btn.burger--active:active {
  opacity: 0.7;
}
`;

  // ===== Combine banner + base + normalized block =====
  const outputCss = banner + base + "\n" + css;

  // Write to src/<anim>.css
  const outPath = path.join(outputDir, `${animName}.css`);
  fs.writeFileSync(outPath, outputCss, "utf8");
  console.log(`✅ Generated: ${animName}.css (Squarespace-compatible, no --${animName} gate)`);
});

console.log("✨ All animations split with Squarespace-friendly selectors and no modifier gates.");