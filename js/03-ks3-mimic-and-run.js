/* FlowByte: KS3 mimic panel (drawing, pop out, labels, paint) and the KS3 run engine (step, run, stop). */

/* mimic */
/** Draws the mimic picture with its lamps, sensors and (if Show labels is on) their name labels. */
function drawMimic() {
  scheduleHistory();
  const model = flow.mm,
    lampsAndSensors =
      model.lamps
        .map((lamp, index) =>
          lamp.ic && LAMP_ICONS[lamp.ic]
            ? lampIcon(lamp, index)
            : `<circle class="ls" data-o="${lamp.o}" data-li="${index}" cx="${lamp.x}" cy="${lamp.y}" r="${lamp.r}" fill="${lamp.c}"${customiseMode && selectedLamp == index ? ' stroke="var(--acc)" stroke-width="2.5"' : ""}/>`,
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
    `<svg viewBox="0 0 260 210" role="img" aria-label="${escapeHtml(model.name)} mimic"${customiseMode ? ' class="cm"' : ""}>${mimicBackground(flow.m)}${model.img ? `<image href="${model.img}" width="260" height="210" preserveAspectRatio="xMidYMid slice"/>` : ""}${lampsAndSensors}${labels}</svg>`;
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
  document.querySelectorAll("[data-in]").forEach(
    (button) =>
      (button.onclick = () => {
        const name = button.dataset.in;
        liveInputs[name] = currentMimic().mom.includes(name) ? true : !liveInputs[name];
        paintMimic();
      }),
  );
  paintMimic();
  renderChallenges();
}
/** Kept empty on purpose: the app never makes sound, the foghorn is shown visually. */
function soundHorn() {}
$("#lbl").onchange = (event) => {
  showLabels = event.target.checked;
  $("#lgd").classList.toggle("on", showLabels);
  drawMimic();
};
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
function toggleMimicPopOut() {
  const panel = $("#mbox");
  if (!mimicFloating) {
    const rect = panel.getBoundingClientRect();
    panel.style.left = clamp(rect.left, 8, innerWidth - 260) + "px";
    panel.style.top = clamp(rect.top, 8, innerHeight - 120) + "px";
    panel.style.setProperty("--fw", clamp(rect.width, 240, innerWidth - 16) + "px");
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
$("#pop").onclick = toggleMimicPopOut;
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
$("#gut").addEventListener("pointerdown", (event) => {
  gripDragging = true;
  event.preventDefault();
});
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
let resizeLeft = null,
  fitFramePending = false;
addEventListener("pointerup", () => {
  floatDrag = resizeRight = resizeLeft = null;
  gripDragging = false;
});
$("#mimic").addEventListener("pointerdown", (event) => {
  const sensor = event.target.closest("circle[data-i]");
  if (
    sensor &&
    !flow.mm.inps.some((input) => input.k == sensor.dataset.i && (input.an || input.auto))
  ) {
    const name = sensor.dataset.i;
    liveInputs[name] = currentMimic().mom.includes(name) ? true : !liveInputs[name];
    paintMimic();
  }
});
let lampSnapshot = null,
  sensorDrag = null,
  dragInputIndex = null;
/** Returns the colour if it is a valid hex colour, otherwise the fallback. */
const safeColour = (colour, fallback) =>
    /^#[0-9a-fA-F]{3,8}$/.test(colour || "") ? colour : fallback,
  /** Returns the value as a number, or the fallback if it is not a number. */
  safeNumber = (value, fallback) =>
    value !== "" && value != null && isFinite(+value) ? +value : fallback,
  /** Keeps only letters, digits and underscores, up to 24 characters. */
  safeName = (value) =>
    String(value || "")
      .replace(/\W/g, "")
      .slice(0, 24);
/** Checks a mimic model from a save link and fills any gaps from the built-in mimic. */
function cleanMimicModel(saved, mimicKey) {
  const fresh = mimicModel(mimicKey);
  if (!saved || typeof saved != "object") return fresh;
  return {
    ver: safeNumber(saved.ver, 0),
    name: String(saved.name || fresh.name).slice(0, 60),
    lamps: (Array.isArray(saved.lamps) ? saved.lamps : fresh.lamps)
      .filter((lamp) => lamp && safeName(lamp.o))
      .slice(0, 60)
      .map((lamp) => ({
        o: safeName(lamp.o),
        x: safeNumber(lamp.x, 130),
        y: safeNumber(lamp.y, 100),
        r: clamp(safeNumber(lamp.r, 9), 2, 30),
        c: safeColour(lamp.c, "#30c46b"),
        lb: String(lamp.lb || "").slice(0, 40),
        ic: LAMP_ICONS[lamp.ic] ? lamp.ic : "",
        sd: lamp.sd == "l" || lamp.sd == "r" ? lamp.sd : "",
      })),
    inps: (Array.isArray(saved.inps) ? saved.inps : fresh.inps)
      .filter((input) => input && safeName(input.k))
      .slice(0, 30)
      .map((input) => ({
        k: safeName(input.k),
        l: String(input.l || input.k).slice(0, 40),
        mom: !!input.mom,
        ...(input.x != null
          ? {
              x: safeNumber(input.x, 20),
              y: safeNumber(input.y, 196),
              r: clamp(safeNumber(input.r, 7), 2, 30),
            }
          : {}),
        ...(input.bg ? { bg: 1 } : {}),
        ...(input.sd == "l" || input.sd == "r" ? { sd: input.sd } : {}),
        ...(input.auto ? { auto: 1 } : {}),
        ...(input.an
          ? (() => {
              const min = safeNumber(input.min, 0),
                max = Math.max(min + 1, safeNumber(input.max, 100));
              return {
                an: 1,
                min: min,
                max: max,
                v: clamp(safeNumber(input.v, min), min, max),
                u: String(input.u || "").slice(0, 6),
              };
            })()
          : {}),
      })),
    latch: Object.fromEntries(
      Object.entries(saved.latch && typeof saved.latch == "object" ? saved.latch : {})
        .map(([output, input]) => [safeName(output), safeName(input)])
        .filter(([output, input]) => output && input),
    ),
    sh: [],
    img:
      typeof saved.img == "string" &&
      /^data:image\/(png|jpeg|webp|gif);base64,[A-Za-z0-9+\/=]+$/.test(saved.img)
        ? saved.img
        : "",
  };
}
const DONE_PROMISE = Promise.resolve(null);
/** Updates the mimic picture to match the current outputs and inputs (lamps on/off, sliders, readouts). */
function paintMimic() {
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
    } catch (ignored) {}
    element.classList.toggle("on", !!visible);
  });
  const drawExtra = MIMICS[flow.m] && MIMICS[flow.m].paint;
  if (drawExtra)
    try {
      drawExtra();
    } catch (paintError) {}
}
/** Switches an output on or off. Outputs that release a latched input (like the crossing button) reset it. */
function setOutput(name, on) {
  liveOutputs[name] = on;
  const latchedInput = currentMimic().latch[name];
  if (on && latchedInput) liveInputs[latchedInput] = false;
  paintMimic();
}
/* engine */
/** The run speed chosen on the Speed slider. */
const speed = () => +$("#spd").value;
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
        doCalc(block);
      } catch (error) {
        return stopRun(error.message);
      }
      ks3Run.until = Date.now() + (block.s * 1000) / speed();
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
    showCurrentChart();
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
    showCurrentChart();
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
  if (!nextArrow)
    return stopRun(
      "Stopped: no arrow leaves “" +
        label(block) +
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
  if (ks3Run) ks3Run.timer = setTimeout(runLoop, 260 / speed());
}
$("#run").onclick = () => {
  startRun();
  if (ks3Run) runLoop();
};
$("#step").onclick = () => {
  if (!ks3Run) {
    startRun();
    return;
  }
  clearTimeout(ks3Run.timer);
  runOneBlock(true);
};
$("#stop").onclick = () => {
  stopRun("Stopped.");
  liveOutputs = {};
  paintMimic();
};
