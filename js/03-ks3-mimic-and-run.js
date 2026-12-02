/* FlowByte: KS3 mimic panel (drawing, pop out, labels, paint) and the KS3 run engine (step, run, stop). */

/* ---- the mimic panel ---- */
/** Draws the mimic picture with its lamps, sensors and (if Show labels is on) their name labels. */
function drawMimic() {
  scheduleHistory();
  const model = flow.mm,
    lampsAndSensors =
      model.lamps
        .map((lamp) =>
          lamp.ic && LAMP_ICONS[lamp.ic]
            ? lampIcon(lamp)
            : `<circle class="ls" data-o="${lamp.o}" cx="${lamp.x}" cy="${lamp.y}" r="${lamp.r}" fill="${lamp.c}"/>`,
        )
        .join("") +
      model.inps
        .map((input, index) =>
          input.bg
            ? ""
            : `<circle class="inp" data-i="${input.k}" data-ii="${index}" cx="${input.x ?? 20 + index * 30}" cy="${input.y ?? 196}" r="${input.r ?? 7}" stroke="#fff" stroke-width="1.5"/>`,
        )
        .join(""),
    labels = showLabels
      ? model.lamps
          .map(
            (lamp) =>
              `<text class="lt" data-o="${lamp.o}" data-lc="${lamp.c}" x="${lamp.x + ((lamp.sd ? lamp.sd == "l" : lamp.x > 130) ? -1 : 1) * (lamp.r + 3)}" y="${lamp.y + 3}" text-anchor="${(lamp.sd ? lamp.sd == "l" : lamp.x > 130) ? "end" : "start"}">${escapeHtml(lamp.lb || lamp.o)}</text>`,
          )
          .join("") +
        model.inps
          .map((input, index) => {
            const labelX = input.x ?? 20 + index * 30,
              labelY = input.y ?? 196,
              radius = input.r ?? 7,
              onLeft = input.sd ? input.sd == "l" : labelX > 130;
            return `<text class="lt" data-i="${input.k}" x="${labelX + (onLeft ? -1 : 1) * (radius + 3)}" y="${labelY + 3}" text-anchor="${onLeft ? "end" : "start"}">${escapeHtml(input.k)}</text>`;
          })
          .join("")
      : "";
  $("#mimic").innerHTML =
    `<svg viewBox="0 0 260 210" role="img" aria-label="${escapeHtml(model.name)} mimic">${mimicBackground(flow.m)}${lampsAndSensors}${labels}</svg>`;
  $("#mimic")
    .querySelectorAll("text.lt")
    .forEach((text) => {
      const box = text.getBBox(),
        background = document.createElementNS("http://www.w3.org/2000/svg", "rect");
      background.setAttribute("class", text.dataset.i ? "lb in" : "lb");
      if (text.dataset.o) background.setAttribute("data-o", text.dataset.o);
      if (text.dataset.i) background.setAttribute("data-i", text.dataset.i);
      background.setAttribute("x", box.x - 3.5);
      background.setAttribute("y", box.y - 2);
      background.setAttribute("width", box.width + 7);
      background.setAttribute("height", box.height + 4);
      background.setAttribute("rx", text.dataset.i ? (box.height + 4) / 2 : 2);
      if (text.dataset.lc) background.style.stroke = text.dataset.lc;
      text.before(background);
    });
  paintMimic();
  fitAside();
}
/** Sets up the mimic panel for the current mimic: picture, input buttons and sliders. */
function setUpMimic() {
  $("#mm").value = flow.m;
  if ($("#mm").selectedOptions[0]) $("#mm").selectedOptions[0].textContent = flow.mm.name;
  $("#mt").textContent = flow.mm.name;
  drawMimic();
  flow.mm.inps.forEach((input) => {
    if (input.an && typeof liveInputs[input.k] != "number") liveInputs[input.k] = input.v;
  });
  $("#ins").innerHTML = flow.mm.inps
    .filter((input) => !input.auto)
    .map((input) =>
      input.an
        ? `<label class="anl">${escapeHtml(input.l)}<input type="range" data-an="${escapeHtml(input.k)}" min="${input.min}" max="${input.max}" step="${input.max - input.min > 20 ? 1 : 0.1}" value="${liveInputs[input.k]}" aria-label="${escapeHtml(input.l)}"><b data-rv="${escapeHtml(input.k)}"></b></label>`
        : `<button data-in="${escapeHtml(input.k)}">${escapeHtml(input.l)}</button>`,
    )
    .join("");
  document.querySelectorAll("#ins [data-an]").forEach(
    (slider) =>
      (slider.oninput = () => {
        liveInputs[slider.dataset.an] = +slider.value;
        paintMimic();
      }),
  );
  {
    const mimic = MIMICS[flow.m];
    if (mimic && mimic.init) mimic.init();
  }
  /* Each input button switches its input on, and pressing it again switches it off. */
  document.querySelectorAll("[data-in]").forEach(
    (button) =>
      (button.onclick = () => {
        const name = button.dataset.in;
        if (inputBlocked(name)) return;
        liveInputs[name] = !liveInputs[name];
        paintMimic();
      }),
  );
  paintMimic();
  renderChallenges();
}
/** True (and explains why) if the mimic won't let this input change right now, e.g. opening a locked washing machine door. */
function inputBlocked(name) {
  const mimic = MIMICS[flow.m],
    reason = mimic && mimic.blocked ? mimic.blocked(name) : "";
  if (reason) setStatus(reason);
  return !!reason;
}
/** Kept empty on purpose: the app never makes sound, the foghorn is shown visually. */
function soundHorn() {}
/* "Show labels" tick box under the mimic. */
$("#lbl").onchange = (event) => {
  showLabels = event.target.checked;
  $("#lgd").classList.toggle("on", showLabels);
  drawMimic();
};
/** Whether the mimic is popped out, and the drags that move or resize it or the side panel. */
let mimicFloating = false,
  floatDrag = null,
  resizeRight = null,
  gripDragging = false;
/** Keeps a value between min and max. */
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
/** Pops the mimic out into a floating window, or docks it back in the side panel. */
/** The widest the side panel can be dragged: wider in GCSE mode so Python and ERL fit side by side. */
const maxAsideWidth = () =>
  isGcse ? Math.max(480, innerWidth - 380) : Math.max(480, innerWidth - 520);
/** Pops the mimic out into a floating window, or docks it back in the side panel. */
function toggleMimicPopOut() {
  const panel = $("#mbox");
  if (!mimicFloating) {
    /* It floats over the top-right corner of the flowchart, so the challenges stay in view. */
    const rect = panel.getBoundingClientRect(),
      canvasRect = $("#cv").getBoundingClientRect(),
      width = clamp(rect.width, 240, Math.min(420, innerWidth - 16));
    panel.style.left = clamp(canvasRect.right - width - 16, 8, innerWidth - width - 8) + "px";
    panel.style.top = clamp(canvasRect.top + 12, 8, innerHeight - 120) + "px";
    panel.style.setProperty("--fw", width + "px");
  } else {
    panel.style.left = panel.style.top = "";
    panel.style.removeProperty("--fw");
  }
  mimicFloating = !mimicFloating;
  panel.classList.toggle("float", mimicFloating);
  $("#rz").hidden = !mimicFloating;
  $("#rzl").hidden = !mimicFloating;
  $("#pop").textContent = mimicFloating ? "Dock" : "Pop out";
  drawMimic();
  layoutAside();
}
/* Pop out / Dock button. */
$("#pop").onclick = toggleMimicPopOut;
/* Starts moving or resizing the floating mimic window. */
$("#mbox").addEventListener("pointerdown", (event) => {
  if (!mimicFloating) return;
  const panel = $("#mbox");
  if (event.target.closest("#rz")) {
    resizeRight = { x: event.clientX, w: panel.offsetWidth };
    event.preventDefault();
  } else if (event.target.closest("#rzl")) {
    resizeLeft = { x: event.clientX, w: panel.offsetWidth, l: panel.offsetLeft };
    event.preventDefault();
  } else if (event.target.closest(".mh") && !event.target.closest("button")) {
    const rect = panel.getBoundingClientRect();
    floatDrag = { dx: event.clientX - rect.left, dy: event.clientY - rect.top };
    event.preventDefault();
  }
});
/* The grip between the canvas and the side panel: drag it to change the panel width. */
$("#gut").addEventListener("pointerdown", (event) => {
  gripDragging = true;
  event.preventDefault();
});
/* The grip can also be moved with the left and right arrow keys. */
$("#gut").addEventListener("keydown", (event) => {
  if (event.key == "ArrowLeft" || event.key == "ArrowRight") {
    $("main").style.setProperty(
      "--aw",
      clamp($("aside").offsetWidth + (event.key == "ArrowLeft" ? 20 : -20), 240, maxAsideWidth()) +
        "px",
    );
    fitAside();
    event.preventDefault();
  }
});
/* Moves or resizes the floating mimic, or the side panel, while dragging. */
addEventListener("pointermove", (event) => {
  const panel = $("#mbox");
  if (floatDrag) {
    panel.style.left = clamp(event.clientX - floatDrag.dx, 0, innerWidth - 80) + "px";
    panel.style.top = clamp(event.clientY - floatDrag.dy, 0, innerHeight - 40) + "px";
  }
  if (resizeRight)
    panel.style.setProperty(
      "--fw",
      clamp(resizeRight.w + event.clientX - resizeRight.x, 240, innerWidth - panel.offsetLeft - 4) +
        "px",
    );
  if (resizeLeft) {
    const width = clamp(
      resizeLeft.w - (event.clientX - resizeLeft.x),
      240,
      resizeLeft.l + resizeLeft.w,
    );
    panel.style.setProperty("--fw", width + "px");
    panel.style.left = resizeLeft.l + resizeLeft.w - width + "px";
  }
  if (gripDragging) {
    $("main").style.setProperty(
      "--aw",
      clamp(innerWidth - 12 - event.clientX - 5, 240, maxAsideWidth()) + "px",
    );
    /* Resize the mimic as the panel changes, once per frame. */
    if (!fitFramePending) {
      fitFramePending = true;
      requestAnimationFrame(() => {
        fitFramePending = false;
        fitAside();
      });
    }
  }
});
/** A left-edge resize of the floating mimic, and whether a refit is waiting for the next frame. */
let resizeLeft = null,
  fitFramePending = false;
/* Ends any mimic or panel drag. */
addEventListener("pointerup", () => {
  floatDrag = resizeRight = resizeLeft = null;
  gripDragging = false;
});
/* Clicking a sensor on the mimic picture switches that input on or off. */
$("#mimic").addEventListener("pointerdown", (event) => {
  const sensor = event.target.closest("circle[data-i]");
  if (
    sensor &&
    !flow.mm.inps.some((input) => input.k == sensor.dataset.i && (input.an || input.auto))
  ) {
    const name = sensor.dataset.i;
    if (inputBlocked(name)) return;
    liveInputs[name] = !liveInputs[name];
    paintMimic();
  }
});
/** Returns the value as a number, or the fallback if it is not a number. */
const safeNumber = (value, fallback) =>
  value !== "" && value != null && isFinite(+value) ? +value : fallback;
/** Updates the mimic picture to match the current outputs and inputs (lamps on/off, sliders, readouts). */
function paintMimic() {
  /* Moving parts (barriers, doors) animate faster when the run speed is turned up, so they keep up with the flowchart. */
  $("#mimic").style.setProperty("--anim", ks3Run ? 1 / runSpeed() : 1);
  soundHorn();
  const analogNames = new Set(flow.mm.inps.filter((input) => input.an).map((input) => input.k));
  document
    .querySelectorAll("#mimic [data-o]")
    .forEach((element) => element.classList.toggle("on", !!liveOutputs[element.dataset.o]));
  document.querySelectorAll("#mimic [data-i],#ins [data-in]").forEach((element) => {
    const name = element.dataset.i || element.dataset.in;
    element.classList.toggle("on", !analogNames.has(name) && !!liveInputs[name]);
  });
  document
    .querySelectorAll(
      "#mimic [data-lv],#mimic [data-op],#mimic [data-rd],#ins [data-an],#ins [data-rv]",
    )
    .forEach((element) => {
      const name =
          element.dataset.lv ||
          element.dataset.op ||
          element.dataset.rd ||
          element.dataset.an ||
          element.dataset.rv,
        input = flow.mm.inps.find((candidate) => candidate.k == name);
      if (!input || !input.an) return;
      const value = +(liveInputs[name] ?? input.v),
        fraction = Math.max(0, Math.min(1, (value - input.min) / (input.max - input.min || 1)));
      if (element.dataset.lv) {
        const bottom = +element.dataset.b,
          top = +element.dataset.t;
        element.setAttribute("y", bottom - (bottom - top) * fraction);
        element.setAttribute("height", (bottom - top) * fraction);
      } else if (element.dataset.op) element.setAttribute("opacity", fraction);
      else if (element.dataset.an) {
        if (document.activeElement !== element) element.value = value;
      } else element.textContent = Math.round(value) + (input.u || "");
    });
  document.querySelectorAll("#mimic [data-ex]").forEach((element) => {
    let visible = 0;
    try {
      visible = evalExpr(element.dataset.ex);
    } catch {}
    element.classList.toggle("on", !!visible);
  });
  const drawExtra = MIMICS[flow.m] && MIMICS[flow.m].paint;
  if (drawExtra)
    try {
      drawExtra();
    } catch {}
}
/** Switches an output on or off. Outputs that release a latched input (like the crossing button) reset it. */
function setOutput(name, on) {
  liveOutputs[name] = on;
  const latchedInput = currentMimic().latch[name];
  if (on && latchedInput) liveInputs[latchedInput] = false;
  paintMimic();
}
/* ---- running a KS3 flowchart ---- */
/** The run speed chosen on the Speed slider. */
const runSpeed = () => +$("#spd").value;
/** Stops the KS3 flowchart that is running, with an optional message. */
function stopRun(message) {
  clearTimeout(ks3Run && ks3Run.timer);
  ks3Run = null;
  setStatus(message || "");
  draw();
}
/** Runs the current block of the KS3 flowchart and moves to the next one. force = true skips the rest of a wait. */
function runOneBlock(force) {
  const chart = chartOf(ks3Run.ch),
    block = chart.n.find((candidate) => candidate.id == ks3Run.cur);
  if (!block) return stopRun("A block is missing.");
  if (block.t == "wait") {
    if (!ks3Run.until) {
      try {
        runCalculation(block);
      } catch (error) {
        return stopRun(error.message);
      }
      ks3Run.until = Date.now() + (block.s * 1000) / runSpeed();
    }
    if (!force && Date.now() < ks3Run.until) return;
    ks3Run.until = 0;
  } else if (block.t == "out") block.o.forEach((output) => setOutput(output.a, output.v));
  else if (block.t == "end") {
    if (!ks3Run.stack.length) return stopRun("Finished.");
    const frame = ks3Run.stack.pop();
    ks3Run.ch = frame.ch;
    const returnArrow = chartOf(frame.ch).e.find((edge) => edge.f == frame.ret && edge.p == "next");
    if (!returnArrow) return stopRun("Stopped: no arrow leaves the subprogram block.");
    ks3Run.cur = returnArrow.t;
    draw();
    return;
  } else if (block.t == "sub") {
    const subChart = chartOf(block.c),
      subStart = subChart && subChart.st;
    if (!subStart) return stopRun("Subprogram “" + block.c + "” needs a Start block.");
    if (ks3Run.stack.length > 20) return stopRun("Too many subprograms inside each other.");
    ks3Run.stack.push({ ch: ks3Run.ch, ret: block.id });
    ks3Run.ch = block.c;
    ks3Run.cur = subStart.id;
    draw();
    return;
  }
  let decision = 0;
  if (block.t == "dec") {
    try {
      decision =
        block.m == "c"
          ? evalExpr(block.q || "0")
          : block.m == "k"
            ? evalExpr(compareExpr(block))
            : (liveInputs[block.i] ? 1 : 0) ^ (block.off ? 1 : 0);
    } catch (decisionError) {
      return stopRun(decisionError.message);
    }
  }
  const port = block.t == "dec" ? (decision ? "yes" : "no") : "next",
    nextArrow = chart.e.find((edge) => edge.f == block.id && edge.p == port);
  if (!nextArrow && block.t == "start" && chart.n.length == 1)
    return stopRun("Add some blocks under Start and join them with arrows, then press Run.");
  if (!nextArrow)
    return stopRun(
      "Stopped: no arrow leaves “" +
        blockLabel(block) +
        "”" +
        (block.t == "dec" ? " (" + port + ")" : "") +
        ".",
    );
  ks3Run.cur = nextArrow.t;
  draw();
}
/** Starts running the KS3 flowchart from its Start block. */
function startRun() {
  const startBlock = flow.n.find((block) => block.t == "start" && !block.nm);
  if (!startBlock) return setStatus("Add a Start block first.");
  stopRun();
  liveOutputs = {};
  paintMimic();
  varValues = {};
  flow.vars.forEach((variable) => (varValues[variable.k] = variable.v));
  ks3Run = { cur: startBlock.id, ch: "Main", stack: [], until: 0 };
  showVariableValues();
  setStatus("Running…");
  draw();
}
/** Called repeatedly while a KS3 flowchart runs: moves the mimic simulation on and runs the next block. */
function runLoop() {
  if (!ks3Run) return;
  runOneBlock();
  if (ks3Run) ks3Run.timer = setTimeout(runLoop, 260 / runSpeed());
}
/* Run button. */
$("#run").onclick = () => {
  startRun();
  if (ks3Run) runLoop();
};
/* Step button: runs one block at a time. */
$("#step").onclick = () => {
  if (!ks3Run) {
    startRun();
    return;
  }
  clearTimeout(ks3Run.timer);
  runOneBlock(true);
};
/* Stop button: stops the run and switches every output off. */
/** Puts the mimic back to how it starts: every output off, every input at its starting value (sliders back to their defaults, switches off) and any moving parts back in place. */
function resetMimic() {
  liveOutputs = {};
  liveInputs = {};
  flow.mm.inps.forEach((input) => {
    if (input.an) liveInputs[input.k] = input.v;
  });
  mimicTimers = {};
  const mimic = MIMICS[flow.m];
  if (mimic && mimic.init) mimic.init();
  paintMimic();
}
/* Stop button: stops the run and resets the mimic (for example the water level back to 0, or back to daytime). */
$("#stop").onclick = () => {
  stopRun("Stopped.");
  resetMimic();
};

/** Hides the side panel to the right (true) or brings it back (false). The flowchart gets the space. */
function setSidePanelHidden(hidden) {
  document.body.classList.toggle("asideoff", hidden);
  const button = $("#asidet");
  button.textContent = hidden ? "‹" : "›";
  button.title = hidden ? "Show the side panel" : "Hide the side panel";
  button.setAttribute("aria-label", button.title);
  button.setAttribute("aria-expanded", !hidden);
  if (!hidden) fitAside();
  routeCache.k = "";
  draw();
}
/* The › / ‹ tab on the divider. */
$("#asidet").onclick = () => setSidePanelHidden(!document.body.classList.contains("asideoff"));
