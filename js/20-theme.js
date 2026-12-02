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
/** The text size bigger text mode aims for, in pixels. */
const BIG_TEXT_PX = 38;
/** The zoom and side panel width from before bigger text was switched on, to put back afterwards. */
let normalView = null;
/**
 * Turns bigger text on or off. The shapes menu and challenges grow through CSS; the flowchart is
 * zoomed so its block text shows at BIG_TEXT_PX, and in KS3 the side panel widens for the challenges.
 */
function setBigText(on) {
  document.documentElement.classList.toggle("bigtext", on);
  const main = $("main");
  if (on) {
    normalView = { zoom, width: main.style.getPropertyValue("--aw") };
    const blockText = document.querySelector("#svg .nd text"),
      textSize = blockText ? parseFloat(getComputedStyle(blockText).fontSize) : 13;
    setZoom(BIG_TEXT_PX / textSize, 0, 0);
    if (!isGcse)
      main.style.setProperty(
        "--aw",
        Math.min(maxAsideWidth(), Math.max(560, $("aside").offsetWidth)) + "px",
      );
  } else if (normalView) {
    setMimicMinimised(false);
    setZoom(normalView.zoom, 0, 0);
    if (!isGcse && normalView.width) main.style.setProperty("--aw", normalView.width);
    else if (!isGcse) main.style.removeProperty("--aw");
    normalView = null;
  }
  if (typeof fitAside == "function") fitAside();
  if (flow && !document.body.classList.contains("home") && typeof draw == "function") draw();
}
/** Turns the dyslexia-friendly look on or off: a clearer font, more spacing and softer colours. */
function setDyslexiaFriendly(on) {
  document.documentElement.classList.toggle("dys", on);
  if (flow && !document.body.classList.contains("home") && typeof draw == "function") draw();
}
/** Turns high contrast on or off: stronger colours and outlines, and colour-blind-safe Yes/No colours. */
function setHighContrast(on) {
  document.documentElement.classList.toggle("hc", on);
  if (flow && !document.body.classList.contains("home") && typeof draw == "function") draw();
}
/** Marks the accessibility buttons as "on" while any display option is switched on. */
function updateDisplayButtons() {
  const anyOn = ["bigtext", "dys", "hc"].some((name) =>
    document.documentElement.classList.contains(name),
  );
  document.querySelectorAll(".fsb").forEach((button) => button.classList.toggle("on", anyOn));
}
/** Opens the Display options menu under the accessibility button that was pressed. */
function openDisplayMenu(button) {
  const menu = $("#dispm"),
    rect = button.getBoundingClientRect();
  $("#optBig").checked = document.documentElement.classList.contains("bigtext");
  $("#optDys").checked = document.documentElement.classList.contains("dys");
  $("#optHc").checked = document.documentElement.classList.contains("hc");
  menu.hidden = false;
  menu.style.top = rect.bottom + 6 + "px";
  menu.style.left =
    Math.max(8, Math.min(innerWidth - menu.offsetWidth - 8, rect.right - menu.offsetWidth)) + "px";
  button.setAttribute("aria-expanded", "true");
  menu.opener = button;
  $("#optBig").focus();
}
/** Closes the Display options menu. */
function closeDisplayMenu() {
  const menu = $("#dispm");
  if (menu.hidden) return;
  menu.hidden = true;
  if (menu.opener) {
    menu.opener.setAttribute("aria-expanded", "false");
    menu.opener.focus();
  }
}
/* The accessibility buttons (home screen, top bar and Paper 2) open the Display options menu. */
document.querySelectorAll(".fsb").forEach(
  (button) =>
    (button.onclick = (event) => {
      event.stopPropagation();
      $("#dispm").hidden ? openDisplayMenu(button) : closeDisplayMenu();
    }),
);
$("#optBig").onchange = () => {
  setBigText($("#optBig").checked);
  updateDisplayButtons();
};
$("#optDys").onchange = () => {
  setDyslexiaFriendly($("#optDys").checked);
  updateDisplayButtons();
};
$("#optHc").onchange = () => {
  setHighContrast($("#optHc").checked);
  updateDisplayButtons();
};
/* Clicking elsewhere or pressing Esc closes the menu. */
addEventListener("pointerdown", (event) => {
  if (!event.target.closest("#dispm, .fsb")) closeDisplayMenu();
});
addEventListener("keydown", (event) => {
  if (event.key == "Escape") closeDisplayMenu();
});
/** Hides the mimic picture (true) or shows it again (false). Used in bigger text mode to make room for the challenges. */
function setMimicMinimised(minimised) {
  $("#mbox").classList.toggle("mini", minimised);
  $("#mmin").textContent = minimised ? "Show picture" : "Hide picture";
  $("#mmin").setAttribute("aria-expanded", !minimised);
  if (typeof fitAside == "function") fitAside();
}
/* Hide picture / Show picture button on the mimic (bigger text mode only). */
$("#mmin").onclick = () => setMimicMinimised(!$("#mbox").classList.contains("mini"));
