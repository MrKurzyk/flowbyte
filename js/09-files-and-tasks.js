/* FlowByte: The Files box (kept in memory only) and teacher task links. */

/* ---- offline copy ---- */

/* ---- Files box (kept in memory only) ---- */
function filesUI() {
  const el = $("#flist");
  if (!el || !FILES) return;
  const ks = Object.keys(FILES);
  if (
    document.activeElement &&
    el.contains(document.activeElement) &&
    document.activeElement.tagName == "TEXTAREA"
  ) {
    const t = document.activeElement;
    if (FILES[t.dataset.f] !== undefined && t.value !== FILES[t.dataset.f])
      t.value = FILES[t.dataset.f];
    return;
  }
  el.innerHTML = ks.length
    ? ks
        .map(
          (k) =>
            `<div class="fi"><div class="fh"><input class="fn" data-f="${escapeHtml(k)}" value="${escapeHtml(k)}" aria-label="File name" spellcheck="false"><button class="fx" data-f="${escapeHtml(k)}" title="Delete this file" aria-label="Delete ${escapeHtml(k)}">✕</button></div><textarea data-f="${escapeHtml(k)}" rows="${Math.min(8, Math.max(2, (FILES[k].match(/\n/g) || []).length + 1))}" spellcheck="false" aria-label="Contents of ${escapeHtml(k)}">${escapeHtml(FILES[k])}</textarea></div>`,
        )
        .join("")
    : `<p class="mut" style="margin:0;padding:8px 10px;font-size:12.5px">No files yet. Programs that use <code>open()</code> read and write files here. Nothing is saved to your device.</p>`;
  el.querySelectorAll("textarea").forEach(
    (t) =>
      (t.oninput = () => {
        FILES[t.dataset.f] = t.value;
      }),
  );
  el.querySelectorAll(".fx").forEach(
    (b) =>
      (b.onclick = () => {
        delete FILES[b.dataset.f];
        filesUI();
      }),
  );
  el.querySelectorAll(".fn").forEach(
    (i) =>
      (i.onchange = () => {
        const o = i.dataset.f,
          n = i.value.trim().replace(/[\\/:*?"<>|]/g, "");
        if (!n || n == o || n in FILES) {
          i.value = o;
          return;
        }
        const t = {};
        for (const k in FILES) t[k == o ? n : k] = FILES[k];
        FILES = t;
        filesUI();
      }),
  );
}
$("#fnew").onclick = () => {
  let k = 1;
  while ("file" + k + ".txt" in FILES) k++;
  FILES["file" + k + ".txt"] = "";
  filesUI();
  const t = $("#flist").querySelector(`textarea[data-f="file${k}.txt"]`);
  if (t) t.focus();
};
filesUI();
/* ---- teacher task links ---- */
let currentTask = null;
const taskKey = (m) => "flowbyte-task-" + m;
const TASKS = {};
function taskLoad(m) {
  currentTask = TASKS[m] || null;
}
function taskUI() {
  const L = MAIN_CHALLENGES[flow.m] || [],
    B = BONUS_CHALLENGES[flow.m] || [];
  $("#tch").innerHTML =
    `<option value="-1">Any (no challenge)</option>` +
    L.map((c, i) => `<option value="${i}">${i + 1}. ${escapeHtml(c.t)}</option>`).join("") +
    B.map(
      (c, i) => `<option value="${L.length + i}">Bonus ${i + 1}. ${escapeHtml(c.t)}</option>`,
    ).join("");
}
$("#save").addEventListener("click", () => {
  if (!isGcse) taskUI();
});
$("#tmk").onclick = async () => {
  const gi = +$("#tch").value,
    msg = $("#tmsg").value.trim().slice(0, 200),
    empty = $("#temp").checked;
  const o = {
    m: flow.m,
    n: empty ? [{ id: "s", t: "start", x: 60, y: 40 }] : flow.n,
    e: empty ? [] : flow.e,
    act: flow.act,
    cs: empty ? {} : flow.cs,
    vars: flow.vars,
    task: { gi, msg },
  };
  const c = await compressSave(o);
  $("#lk").value = location.href.split("#")[0] + "#" + c;
  $("#lk").select();
  setStatus("Task link made. Copy it and share it with your class.");
};
function taskApply(t) {
  if (!t || typeof t != "object") return;
  const gi = Math.max(-1, Math.min(40, Math.floor(+t.gi) || 0)),
    msg = String(t.msg || "").slice(0, 200);
  currentTask = { gi, msg };
  TASKS[flow.m] = currentTask;
  const n = (MAIN_CHALLENGES[flow.m] || []).length;
  challengeMimic = flow.m;
  if (gi >= 0) {
    challengeTab = gi >= n ? 1 : 0;
    challengeSelected = gi >= n ? gi - n : gi;
  }
  renderChallenges();
  setStatus(msg ? "Your teacher set this task: " + msg : "Your teacher set this task.");
}
