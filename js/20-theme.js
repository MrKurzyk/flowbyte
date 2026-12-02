/* FlowByte: Light and dark mode. */

/* ---- light / dark mode ---- */
/** Returns "dark" or "light": the theme the page is showing right now. */
const currentTheme = () =>
  document.documentElement.dataset.theme ||
  (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
/** Updates the sun/moon theme buttons so they show the theme you would switch to. */
function updateThemeButtons() {
  const theme = currentTheme();
  document.querySelectorAll(".thb").forEach((button) => {
    button.textContent = theme == "dark" ? "☀" : "☾";
    button.title = theme == "dark" ? "Switch to light mode" : "Switch to dark mode";
    button.setAttribute("aria-label", button.title);
  });
}
/** Switches the page to the given theme ("dark" or "light") and redraws the flowchart. */
function setTheme(theme) {
  document.documentElement.dataset.theme = theme;
  updateThemeButtons();
  if (flow && !document.body.classList.contains("home")) draw();
}
/* Dark mode is the default. */
document.documentElement.dataset.theme = "dark";
updateThemeButtons();
document
  .querySelectorAll(".thb")
  .forEach(
    (button) => (button.onclick = () => setTheme(currentTheme() == "dark" ? "light" : "dark")),
  );
try {
  matchMedia("(prefers-color-scheme: dark)").addEventListener("change", updateThemeButtons);
} catch {}

/* ---- bigger text (for accessibility) ---- */
/** Turns bigger text on or off, then lets the layout catch up. */
function setBigText(on) {
  document.documentElement.classList.toggle("bigtext", on);
  document.querySelectorAll(".fsb").forEach((button) => {
    button.setAttribute("aria-pressed", on);
    button.classList.toggle("on", on);
    button.title = on ? "Normal text size" : "Bigger text";
    button.setAttribute("aria-label", button.title);
  });
  if (typeof fitAside == "function") fitAside();
  if (flow && !document.body.classList.contains("home") && typeof draw == "function") draw();
}
/* The Aa buttons (home screen, top bar and Paper 2) switch bigger text on and off. */
document
  .querySelectorAll(".fsb")
  .forEach(
    (button) =>
      (button.onclick = () => setBigText(!document.documentElement.classList.contains("bigtext"))),
  );
