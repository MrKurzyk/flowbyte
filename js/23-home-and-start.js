/* FlowByte: Home screen, entering a mode, and starting the app. Loaded last. */

/* ---- home screen ---- */
function goHome() {
  hidePicker();
  halt();
  gStop();
  document.body.classList.add("home");
  setTimeout(() => $("#goK3").focus(), 0);
}
function enterMode(g) {
  document.body.classList.remove("home");
  if (!g && KS && (KS.n.some((n) => n.t == "sub" || n.nm) || (KS.vars || []).length)) advOpen(true);
  if (g !== GC) setMode(g);
  else {
    rc.k = "";
    draw();
    insp();
    if (g) edSync();
  }
  histBtns();
}
$("#hm").onclick = goHome;
const MORDER = ["light", "cross", "green", "carpark", "doors", "alarm", "wash", "lift", "rail"];
const MDESC = {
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
function showPicker() {
  const ks = GC ? KS : S,
    cont = ks && ks.n && ks.n.length > 1;
  const mc = $("#mcont");
  mc.hidden = !cont;
  if (cont) {
    mc.textContent = "↩ Carry on with " + ((ks.mm && ks.mm.name) || "your mimic");
    mc.onclick = () => pickMimic("__cont");
  }
  $("#mgrid").innerHTML = MORDER.filter((k) => D[k])
    .map(
      (k) =>
        `<button class="mcard" data-mk="${k}"><svg class="mth" viewBox="0 0 260 210" aria-hidden="true">${D[k].svg}</svg><span class="mtx"><b>${esc(D[k].name)}</b><span class="cd">${esc(MDESC[k] || "")}</span></span></button>`,
    )
    .join("");
  $("#hmain").hidden = true;
  $("#mpick").hidden = false;
  document
    .querySelectorAll("#mgrid [data-mk]")
    .forEach((b) => (b.onclick = () => pickMimic(b.dataset.mk)));
  const f = $("#mgrid button");
  if (f) f.focus();
}
function hidePicker() {
  $("#mpick").hidden = true;
  $("#hmain").hidden = false;
  $("#mgrid").innerHTML = "";
}
function pickMimic(k) {
  hidePicker();
  if (k == "__cont") {
    enterMode(false);
    return;
  }
  document.body.classList.remove("home");
  if (GC) setMode(false);
  $("#mm").value = k;
  $("#mm").onchange();
  advOpen(S.n.some((n) => n.t == "sub" || n.nm) || S.vars.length > 0);
  histBtns();
  st("Mimic ready. Build a flowchart to control it, then try the challenges.");
}
$("#goK3").onclick = showPicker;
$("#mpb").onclick = () => {
  hidePicker();
  $("#goK3").focus();
};
$("#goGC").onclick = () => enterMode(true);

$("#mm").innerHTML = MORDER.filter((k) => D[k])
  .map((k) => [k, D[k]])
  .map(([k, v]) => `<option value="${k}">${v.name}</option>`)
  .join("");
$("#mm").onchange = () => {
  const k = $("#mm").value;
  try {
    history.replaceState(null, "", location.href.split("#")[0]);
  } catch (e) {}
  S = build(k);
  reset();
};
S = build("cross");
reset();
{
  const h0 = location.hash.slice(1);
  let opened = false;
  if (h0.length > 20) {
    opened = loadCode(h0);
    if (opened) histReset();
  }
  if (!opened) goHome();
}
