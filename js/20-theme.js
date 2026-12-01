/* FlowByte: Light and dark mode. */

/* ---- light / dark mode ---- */
const curTheme = () =>
  document.documentElement.dataset.theme ||
  (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
function themeBtns() {
  const t = curTheme();
  document.querySelectorAll(".thb").forEach((b) => {
    b.textContent = t == "dark" ? "☀" : "☾";
    b.title = t == "dark" ? "Switch to light mode" : "Switch to dark mode";
    b.setAttribute("aria-label", b.title);
  });
}
function setTheme(t) {
  document.documentElement.dataset.theme = t;
  themeBtns();
  if (flow && !document.body.classList.contains("home")) draw();
}
document.documentElement.dataset.theme = "dark";
themeBtns();
document
  .querySelectorAll(".thb")
  .forEach((b) => (b.onclick = () => setTheme(curTheme() == "dark" ? "light" : "dark")));
try {
  matchMedia("(prefers-color-scheme: dark)").addEventListener("change", themeBtns);
} catch (e) {}
