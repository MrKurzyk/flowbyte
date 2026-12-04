/* FlowByte: Home screen, entering a mode, and starting the app. Loaded last. */

/* ---- home screen ---- */
/* The About button on the home screen and in the top bar both open the guide. */
$("#hinfo").onclick = $("#ainfo").onclick = () => $("#infod").showModal();
/* Close the guide with its ✕ or by clicking outside it. */
$("#infox").onclick = () => $("#infod").close();
$("#infod").addEventListener("click", (event) => {
  if (event.target === $("#infod")) $("#infod").close();
});
/** Goes back to the home screen. */
function goHome() {
  hidePicker();
  $("#gpick").hidden = true;
  stopRun();
  gcseStop();
  document.body.classList.add("home");
  setTimeout(() => $("#goK3").focus(), 0);
}
/** Opens KS3 mode (gcse = false) or GCSE mode (gcse = true) from the home screen. */
function enterMode(gcse) {
  document.body.classList.remove("home");
  if (
    !gcse &&
    ks3Flow &&
    (ks3Flow.n.some((node) => node.t == "sub" || node.nm) || (ks3Flow.vars || []).length)
  )
    setAdvancedOpen(true);
  if (gcse !== isGcse) setMode(gcse);
  else {
    routeCache.k = "";
    draw();
    showInspector();
    if (gcse) editorSync();
  }
  updateUndoButtons();
}
/* The FlowByte logo goes back to the home screen. */
$("#hm").onclick = goHome;
/** The order the mimics appear in the picker and the dropdown. */
const MIMIC_ORDER = [
  "light",
  "cross",
  "green",
  "carpark",
  "doors",
  "alarm",
  "wash",
  "lift",
  "rail",
];
/** The one-line description under each mimic in the picker. */
const MIMIC_DESCRIPTIONS = {
  cross: "Traffic lights and a push-button crossing.",
  light: "Flash the light at night and sound the foghorn.",
  green: "Keep the plants alive with a heater, fan and sprinkler.",
  carpark: "Lift the barrier when a car has a ticket.",
  doors: "Open the doors when someone comes up to them.",
  alarm: "Sound the alarm if someone breaks in while it is set.",
  wash: "Run a wash: fill, heat, spin, then drain.",
  lift: "Take people to the floor they called from.",
  rail: "Stop the traffic safely when a train is coming.",
};
/** Shows the grid of mimics to choose from, with a Carry on button if there is already a flowchart. */
function showPicker() {
  const ks3Program = isGcse ? ks3Flow : flow,
    canContinue = ks3Program && ks3Program.n && ks3Program.n.length > 1;
  const continueButton = $("#mcont");
  continueButton.hidden = !canContinue;
  if (canContinue) {
    continueButton.textContent =
      "↩ Carry on with " + ((ks3Program.mm && ks3Program.mm.name) || "your mimic");
    continueButton.onclick = () => pickMimic("__cont");
  }
  $("#mgrid").innerHTML = MIMIC_ORDER.filter((key) => MIMICS[key])
    .map(
      (key) =>
        `<button class="mcard" data-mk="${key}"><svg class="mth" viewBox="0 0 260 210" aria-hidden="true">${MIMICS[key].svg}</svg><span class="mtx"><b>${escapeHtml(MIMICS[key].name)}</b><span class="cd">${escapeHtml(MIMIC_DESCRIPTIONS[key] || "")}</span></span></button>`,
    )
    .join("");
  $("#hmain").hidden = true;
  $("#mpick").hidden = false;
  document
    .querySelectorAll("#mgrid [data-mk]")
    .forEach((button) => (button.onclick = () => pickMimic(button.dataset.mk)));
  const firstCard = $("#mgrid button");
  if (firstCard) firstCard.focus();
}
/** Hides the mimic picker. */
function hidePicker() {
  $("#mpick").hidden = true;
  $("#hmain").hidden = false;
  $("#mgrid").innerHTML = "";
}
/** Chooses a mimic: loads its blank flowchart, shows it, and updates the link and challenges. */
function pickMimic(key) {
  hidePicker();
  if (key == "__cont") {
    enterMode(false);
    return;
  }
  document.body.classList.remove("home");
  if (isGcse) setMode(false);
  $("#mm").value = key;
  $("#mm").onchange();
  setAdvancedOpen(flow.n.some((node) => node.t == "sub" || node.nm) || flow.vars.length > 0);
  updateUndoButtons();
  setStatus("Mimic ready. Build a flowchart to control it, then try the challenges.");
}
/* Home screen buttons: KS3 opens the mimic picker, Back closes it, GCSE opens GCSE mode. */
$("#goK3").onclick = showPicker;
$("#mpb").onclick = () => {
  hidePicker();
  $("#goK3").focus();
};
/* The GCSE card asks which kind of GCSE work: flowcharts and Python, or Paper 2 practice. */
$("#goGC").onclick = () => {
  $("#hmain").hidden = true;
  $("#gpick").hidden = false;
  $("#goGCF").focus();
};
$("#gpb").onclick = () => {
  $("#gpick").hidden = true;
  $("#hmain").hidden = false;
  $("#goGC").focus();
};
$("#goGCF").onclick = () => {
  $("#gpick").hidden = true;
  $("#hmain").hidden = false;
  enterMode(true);
};
$("#goP2").onclick = () => {
  $("#gpick").hidden = true;
  $("#hmain").hidden = false;
  openPaper2();
};

/* Fill the mimic dropdown in the top bar. */
$("#mm").innerHTML = MIMIC_ORDER.filter((key) => MIMICS[key])
  .map((key) => [key, MIMICS[key]])
  .map(([key, mimic]) => `<option value="${key}">${mimic.name}</option>`)
  .join("");
/* Choosing a different mimic from the dropdown starts a fresh flowchart for it. */
$("#mm").onchange = () => {
  const key = $("#mm").value;
  try {
    history.replaceState(null, "", location.href.split("#")[0]);
  } catch {}
  flow = buildExample(key);
  resetFlowchart();
};
/** Start the app: open a save link from the address bar if there is one, otherwise show the home screen. */
flow = buildExample("cross");
resetFlowchart();
{
  const startHash = location.hash.slice(1);
  let opened = false;
  if (startHash.length > 20) {
    /* A compressed link opens a moment later; if it turns out to be broken, go to the home screen. */
    opened = loadFromLink(startHash, false, goHome);
    if (opened) resetHistory();
  }
  if (!opened) goHome();
}
