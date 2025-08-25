/**
 * Splitter Script
 * - Normalizes Jon Suh Hamburger Animations
 * - Makes each animation standalone (e.g., slider.css)
 * - Updates selectors for Squarespace 7.1 markup
 * - Adds default thickness, color, and speed variables
 * - Hides Squarespace's native buns & replaces with pseudo-elements
 * - Writes output CSS files under src/
 */

const fs = require("fs");
const path = require("path");

// Correct paths
const inputPath = path.join(__dirname, "..", "src", "hamburgers.css");
const outputDir = path.join(__dirname, "..", "src");

// Check input exists
if (!fs.existsSync(inputPath)) {
  console.error("❌ hamburgers.css not found in src/");
  process.exit(1);
}

// Read full CSS
const inputCss = fs.readFileSync(inputPath, "utf8");

// Split by animation headers (each block starts with /* ... */)
const animations = inputCss.split("/*").slice(1);

animations.forEach((block) => {
  // Extract animation name (e.g., hamburger--slider)
  const match = block.match(/hamburger--([a-z0-9\-]+)/);
  if (!match) return;
  const animName = match[1];

  // Clean CSS: wrap block comment back
  let css = "/* " + block.trim();

  // Normalize selectors:
  // 1. Replace .hamburger with .header-burger-btn
  // 2. Replace .hamburger-inner with .burger-inner
  // 3. Replace .is-active with .burger--active
  css = css
    .replace(/\.hamburger/g, `.header-burger-btn`)
    .replace(/\.header-burger-btn-inner/g, `.burger-inner`)
    .replace(/\.hamburger-inner/g, `.burger-inner`)
    .replace(/\.is-active/g, `.burger--active`);

  // Comment banner
  const banner = `/*!
 * Hamburgers
 * @description CSS-animated hamburgers for Squarespace website
 * @author @Squarewebsites
 * @site https://www.squarewebsites.org/
 * @link https://www.squarewebsites.org/
 * @origin https://jonsuh.com/hamburgers/
 */
`;

  // Default Squarespace-friendly variables & base button styles
  const defaultVars = `
/* Default Hamburger Variables */
.header-burger-btn {
  --b-hamburger-layer-height: 2px;       /* thickness */
  --b-hamburger-color: var(--navigationLinkColor, #000);  /* bar color */
  --b-hamburger-speed: 0.35s;            /* animation speed */
}

/* Hide Squarespace’s built-in buns (top, patty, bottom) */
.burger-inner .top-bun,
.burger-inner .patty,
.burger-inner .bottom-bun {
  opacity: 0 !important;
}

/* Base burger button + box styles */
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

.burger-inner,
.burger-inner::before,
.burger-inner::after {
  position: absolute;
  width: 35px;
  height: var(--b-hamburger-layer-height, 3px);
  background-color: var(--b-hamburger-color);
  transition: transform var(--b-hamburger-speed) ease,
              opacity var(--b-hamburger-speed) ease;
  content: "";
}

.burger-inner {
  top: 50%;
  margin-top: calc(var(--b-hamburger-layer-height) / -2);
}
.burger-inner::before {
  top: -9px;
}
.burger-inner::after {
  bottom: -9px;
}
`;

  // Hover/active states
  const extraStates = `
/* Hover & Active States */
.header-burger-btn.hamburger--${animName}.burger--active:hover,
.header-burger-btn.hamburger--${animName}:hover {
  opacity: 0.7;
}
.header-burger-btn.hamburger--${animName}.burger--active:active {
  opacity: 0.7;
}
`;

  // Combine everything
  const outputCss = banner + defaultVars + "\n" + css + "\n" + extraStates;

  // Write output file under src/
  const outputPath = path.join(outputDir, `${animName}.css`);
  fs.writeFileSync(outputPath, outputCss, "utf8");
  console.log(`✅ Generated: ${animName}.css`);
});

console.log("✨ All animations split successfully into src/ folder with Squarespace-friendly updates!");