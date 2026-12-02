/* FlowByte: The Files box (kept in memory only) and teacher task links. */

/* ---- offline copy ---- */

/* ---- Files box (kept in memory only) ---- */
/** Draws the Files box: one editable text area per file in FILES, with rename and delete buttons. */
function renderFilesBox() {
  const list = $("#flist");
  if (!list || !FILES) return;
  const names = Object.keys(FILES);
  if (
    document.activeElement &&
    list.contains(document.activeElement) &&
    document.activeElement.tagName == "TEXTAREA"
  ) {
    const focused = document.activeElement;
    if (FILES[focused.dataset.f] !== undefined && focused.value !== FILES[focused.dataset.f])
      focused.value = FILES[focused.dataset.f];
    return;
  }
  list.innerHTML = names.length
    ? names
        .map(
          (name) =>
            `<div class="fi"><div class="fh"><input class="fn" data-f="${escapeHtml(name)}" value="${escapeHtml(name)}" aria-label="File name" spellcheck="false"><button class="fx" data-f="${escapeHtml(name)}" title="Delete this file" aria-label="Delete ${escapeHtml(name)}">✕</button></div><textarea data-f="${escapeHtml(name)}" rows="${Math.min(8, Math.max(2, (FILES[name].match(/\n/g) || []).length + 1))}" spellcheck="false" aria-label="Contents of ${escapeHtml(name)}">${escapeHtml(FILES[name])}</textarea></div>`,
        )
        .join("")
    : `<p class="mut" style="margin:0;padding:8px 10px;font-size:12.5px">No files yet. Programs that use <code>open()</code> read and write files here. Nothing is saved to your device.</p>`;
  list.querySelectorAll("textarea").forEach(
    (box) =>
      (box.oninput = () => {
        FILES[box.dataset.f] = box.value;
      }),
  );
  list.querySelectorAll(".fx").forEach(
    (button) =>
      (button.onclick = () => {
        delete FILES[button.dataset.f];
        renderFilesBox();
      }),
  );
  list.querySelectorAll(".fn").forEach(
    (input) =>
      (input.onchange = () => {
        const oldName = input.dataset.f,
          newName = input.value.trim().replace(/[\\/:*?"<>|]/g, "");
        if (!newName || newName == oldName || newName in FILES) {
          input.value = oldName;
          return;
        }
        const renamed = {};
        for (const name in FILES) renamed[name == oldName ? newName : name] = FILES[name];
        FILES = renamed;
        renderFilesBox();
      }),
  );
}
/* New file button in the Files box. */
$("#fnew").onclick = () => {
  let number = 1;
  while ("file" + number + ".txt" in FILES) number++;
  FILES["file" + number + ".txt"] = "";
  renderFilesBox();
  const box = $("#flist").querySelector(`textarea[data-f="file${number}.txt"]`);
  if (box) box.focus();
};
/* Show the Files box when the app starts. */
renderFilesBox();
/* ---- teacher task links ---- */
let currentTask = null;
/** Teacher tasks opened from task links, by mimic. */
const TASKS = {};
/** Returns the teacher task for a mimic, if a task link was opened. */
function taskLoad(mimic) {
  currentTask = TASKS[mimic] || null;
}
/** Fills in the teacher "make a task link" form with the current mimic's challenges. */
function renderTaskMaker() {
  const mainList = MAIN_CHALLENGES[flow.m] || [],
    bonusList = BONUS_CHALLENGES[flow.m] || [];
  $("#tch").innerHTML =
    `<option value="-1">Any (no challenge)</option>` +
    mainList
      .map(
        (challenge, index) =>
          `<option value="${index}">${index + 1}. ${escapeHtml(challenge.t)}</option>`,
      )
      .join("") +
    bonusList
      .map(
        (challenge, index) =>
          `<option value="${mainList.length + index}">Bonus ${index + 1}. ${escapeHtml(challenge.t)}</option>`,
      )
      .join("");
}
/* The save panel also shows the teacher task maker in KS3. */
$("#save").addEventListener("click", () => {
  if (!isGcse) renderTaskMaker();
});
/* Make task link button: builds a link that opens this mimic with a chosen challenge and message. */
$("#tmk").onclick = async () => {
  const challengeIndex = +$("#tch").value,
    message = $("#tmsg").value.trim().slice(0, 200),
    startEmpty = $("#temp").checked;
  const task = {
    m: flow.m,
    n: startEmpty ? [{ id: "s", t: "start", x: 60, y: 40 }] : flow.n,
    e: startEmpty ? [] : flow.e,
    act: flow.act,
    cs: startEmpty ? {} : flow.cs,
    vars: flow.vars,
    task: { gi: challengeIndex, msg: message },
  };
  const code = await compressSave(task);
  $("#lk").value = location.href.split("#")[0] + "#" + code;
  $("#lk").select();
  setStatus("Task link made. Copy it and share it with your class.");
};
/** Opens a teacher task from a link: picks the challenge, shows the teacher's message and optionally starts from an empty flowchart. */
function taskApply(task) {
  if (!task || typeof task != "object") return;
  const challengeIndex = Math.max(-1, Math.min(40, Math.floor(+task.gi) || 0)),
    message = String(task.msg || "").slice(0, 200);
  currentTask = { gi: challengeIndex, msg: message };
  TASKS[flow.m] = currentTask;
  const mainCount = (MAIN_CHALLENGES[flow.m] || []).length;
  challengeMimic = flow.m;
  if (challengeIndex >= 0) {
    challengeTab = challengeIndex >= mainCount ? 1 : 0;
    challengeSelected = challengeIndex >= mainCount ? challengeIndex - mainCount : challengeIndex;
  }
  renderChallenges();
  setStatus(message ? "Your teacher set this task: " + message : "Your teacher set this task.");
}
