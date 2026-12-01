/* FlowByte: Check my flowchart: structure checks, a quick test run, safety rules and GCSE runtime errors. */

/* ---- Check my flowchart ---- */
/* ---- Check: a quick test run that presses every button, to find logic mistakes ---- */
const SAFETY_RULES = {
  cross: [
    [
      (snapshot) => snapshot.o.GreenMan && (snapshot.o.GreenLight || snapshot.o.AmberLight),
      "Danger: the green man shows while the cars have a green or amber light.",
      "warn",
    ],
    [
      (snapshot) => snapshot.o.GreenMan && snapshot.o.RedMan,
      "The green man and red man are on at the same time.",
      "tip",
    ],
    [
      (snapshot) => snapshot.o.GreenLight && snapshot.o.RedLight,
      "The cars see green and red at the same time.",
      "tip",
    ],
  ],
  lift: [
    [
      (snapshot) => snapshot.o.Doors && (snapshot.o.MotorUp || snapshot.o.MotorDown),
      "Danger: the lift moves while its doors are open.",
      "warn",
    ],
    [
      (snapshot) => snapshot.o.MotorUp && snapshot.o.MotorDown,
      "MotorUp and MotorDown are on at the same time.",
      "warn",
    ],
  ],
  wash: [
    [
      (snapshot) => snapshot.i.WaterLevel >= 95,
      "The drum is overfilling. Turn the WaterValve OFF sooner.",
      "warn",
    ],
    [
      (snapshot) => snapshot.o.Heater && snapshot.i.WaterLevel < 20,
      "The Heater is on with almost no water in the drum.",
      "warn",
    ],
    [
      (snapshot) => !snapshot.o.DoorLock && (snapshot.o.DrumMotor || snapshot.o.WaterValve),
      "The drum fills or spins while the door is unlocked.",
      "warn",
    ],
  ],
  rail: [
    [
      (snapshot) => snapshot.u,
      "Danger: a train reached the road before the barrier was down.",
      "warn",
    ],
    [
      (snapshot) => snapshot.o.RedLeft && snapshot.o.RedRight,
      "Both red lights are on together. They should flash one after the other.",
      "tip",
    ],
  ],
  green: [
    [
      (snapshot) => snapshot.o.Heater && snapshot.o.Fan,
      "The Heater and Fan are on at the same time, working against each other.",
      "tip",
    ],
  ],
  carpark: [
    [
      (snapshot) => snapshot.o.BarrierUp && snapshot.o.RedLight,
      "The barrier is up while the light is red.",
      "tip",
    ],
    [
      (snapshot) => snapshot.o.GreenLight && snapshot.o.RedLight,
      "The green and red lights are on together.",
      "tip",
    ],
  ],
  alarm: [
    [
      (snapshot) => snapshot.o.Siren && !snapshot.i.AlarmSet,
      "The siren keeps going after the alarm is unset.",
      "warn",
      2,
    ],
  ],
  light: [],
};
/** The Check test run: presses every input in turn in virtual time, then reports outputs that never go off, safety problems, and inputs the flowchart never checks. */
function testRunIssues(add, quoteBlock, neverOff) {
  if (isGcse || !flow.mm || !flow.n.some((block) => block.t != "start")) return;
  const inputs = flow.mm.inps.filter((input) => !input.auto),
    events = [];
  let time = 2;
  const pressedInputs = [];
  inputs.forEach((input) => {
    if (input.an) {
      events.push(
        [time, { [input.k]: input.min + (input.max - input.min) * 0.1 }],
        [time + 9, { [input.k]: input.min + (input.max - input.min) * 0.9 }],
      );
    } else if (input.mom) {
      events.push([time, { [input.k]: true }], [time + 30, { [input.k]: true }]);
      pressedInputs.push([time, input]);
    } else {
      events.push([time, { [input.k]: true }], [time + 12, { [input.k]: false }]);
      pressedInputs.push([time, input]);
    }
    time += 8;
  });
  const testSeconds = Math.max((MIMICS[flow.m] && MIMICS[flow.m].testDur) || 40, time + 24),
    result = virtualRun(events, testSeconds),
    runName = `a ${testSeconds}-second test run`;
  if (result.err) {
    add("err", null, "In " + runName + ", your flowchart stopped: " + result.err);
    return;
  }
  const used = new Set();
  flow.n.forEach((block) => {
    if (block.t == "dec") {
      if (block.m == "k") used.add(block.cv);
      else if (block.m == "c")
        (String(block.q || "").match(/\w+/g) || []).forEach((word) => used.add(word));
      else used.add(block.i);
    }
  });
  const end = result.tr.length ? result.tr[result.tr.length - 1].t : 0;
  const outputsUsed = new Set(result.tr.flatMap((snapshot) => Object.keys(snapshot.o)));
  outputsUsed.forEach((output) => {
    if (neverOff.has(output)) return;
    const firstOn = result.tr.findIndex((snapshot) => snapshot.o[output]);
    if (firstOn < 0) return;
    if (
      result.tr.slice(firstOn).every((snapshot) => snapshot.o[output]) &&
      end - result.tr[firstOn].t > 12
    ) {
      const offBlock = flow.n.find(
        (block) =>
          block.t == "out" && (block.o || []).some((setting) => setting.a == output && !setting.v),
      );
      add(
        "warn",
        offBlock && offBlock.id,
        `In ${runName}, ${output} came ON after ${Math.round(result.tr[firstOn].t)} s and never went OFF again.` +
          (offBlock ? " The block that switches it OFF is never reached." : ""),
      );
    }
  });
  (SAFETY_RULES[flow.m] || []).forEach(([rule, message, level, minSeconds]) => {
    if (!message) return;
    let seconds = 0;
    for (let index = 0; index < result.tr.length - 1; index++)
      if (rule(result.tr[index])) seconds += result.tr[index + 1].t - result.tr[index].t;
    const firstHit = result.tr.find(rule);
    if (firstHit && seconds >= (minSeconds || 0.01))
      add(level, null, `In ${runName}: ${message} (first at ${Math.round(firstHit.t)} s)`);
  });
  /** True if two snapshots have exactly the same outputs on. */
  const sameOutputs = (first, second) =>
    Object.keys({ ...first.o, ...second.o }).every(
      (output) => !!first.o[output] == !!second.o[output],
    );
  inputs.forEach((input) => {
    if ((MIMICS[flow.m].noCheck || []).includes(input.k)) return;
    if (!used.has(input.k) && flow.n.some((block) => block.t == "dec"))
      add(
        "tip",
        null,
        `Your flowchart never checks ${input.k}. If the mimic should react to “${input.l}”, add a Decision for it.`,
      );
  });
  if (
    result.ended &&
    flow.mm.inps.length &&
    !flow.n.some((block) => block.t == "dec") &&
    result.tr.length
  )
    add(
      "tip",
      null,
      "Your flowchart doesn’t react to any inputs. Control systems usually keep checking their sensors in a loop.",
    );
}

var checkBadIds = new Set(),
  checkKey = "";
/** Finds problems in the flowchart: missing arrows, unjoined blocks, empty decisions, fast flashing loops, plus the test run. Returns a list sorted errors first. */
function checkIssues() {
  const issues = [],
    /** Adds a problem to the list: level is "err", "warn" or "tip". */
    addIssue = (level, blockId, message) => issues.push({ l: level, id: blockId, m: message }),
    charts = chartList(),
    /** The text of a block in quotes, for messages. */
    quoteBlock = (block) =>
      "“" +
      ((isGcse ? gcseBlockLines(block).join(" ") : label(block)) || "this block")
        .replace(/\s+/g, " ")
        .slice(0, 40) +
      "”";
  /** Whether a block ends a chart, and whether it is a decision. */
  const isEnd = (block) => block.t == "end" || (block.t == "gT" && block.e),
    isDec = (block) => block.t == "dec" || block.t == "gD",
    /** True if the block has an arrow leaving from the given port that leads to a real block. */
    hasArrow = (blockId, port) =>
      flow.e.some((edge) => edge.f == blockId && edge.p == port && nodeById(edge.t));
  if (!charts.some((chart) => chart.name == "Main"))
    addIssue(
      "err",
      null,
      isGcse
        ? "There’s no Start block for the main program."
        : "Add a Start block so the flowchart knows where to begin.",
    );
  const reach = new Set();
  charts.forEach((chart) => connectedBlocks(chart.st.id).forEach((block) => reach.add(block.id)));
  flow.n.forEach((block) => {
    if (!reach.has(block.id) && !isGcse)
      addIssue(
        "warn",
        block.id,
        quoteBlock(block) + " isn’t joined to a Start block, so it will never run.",
      );
    if (isEnd(block)) return;
    if (isDec(block)) {
      if (!hasArrow(block.id, "yes"))
        addIssue("err", block.id, "The decision " + quoteBlock(block) + " has no Yes arrow.");
      if (!hasArrow(block.id, "no"))
        addIssue("err", block.id, "The decision " + quoteBlock(block) + " has no No arrow.");
    } else if (!hasArrow(block.id, "next"))
      addIssue(
        "err",
        block.id,
        "No arrow comes out of " +
          quoteBlock(block) +
          ", so the flowchart stops there. Join it to the next block or to an End block.",
      );
    if (block.t == "dec") {
      const mode = block.m || "i";
      if (
        (mode == "i" && !block.i) ||
        (mode == "k" && !block.cv) ||
        (mode == "c" && !String(block.q || "").trim())
      )
        addIssue(
          "err",
          block.id,
          "This decision doesn’t say what to check yet. Click it and choose an input.",
        );
      else if (mode == "c")
        try {
          tokenizeExpr(block.q);
        } catch (error) {
          addIssue(
            "err",
            block.id,
            "The condition in " + quoteBlock(block) + " can’t be read: " + error.message,
          );
        }
    }
    if (block.t == "out" && !(block.o || []).length)
      addIssue("warn", block.id, "This Output block doesn’t switch anything.");
    if (block.t == "sub" && !charts.some((chart) => chart.name == block.c))
      addIssue("err", block.id, "There’s no subprogram called “" + (block.c || "?") + "”.");
    if (isGcse && /^g(P|IO|D)$/.test(block.t) && !String(block.tx || "").trim())
      addIssue("err", block.id, "This block is empty.");
  });
  if (!isGcse) {
    /* loops that switch outputs but never wait */
    const blockIds = flow.n.map((block) => block.id),
      nextBlocks = new Map(
        blockIds.map((id) => [
          id,
          flow.e.filter((edge) => edge.f == id && nodeById(edge.t)).map((target) => target.t),
        ]),
      );
    let counter = 0;
    const indexOf = new Map(),
      lowLink = new Map(),
      onStack = new Set(),
      stack = [],
      loops = [];
    /** Finds loops in the flowchart (Tarjan's algorithm for strongly connected components). */
    const visit = (id) => {
      indexOf.set(id, counter);
      lowLink.set(id, counter);
      counter++;
      stack.push(id);
      onStack.add(id);
      for (const next of nextBlocks.get(id)) {
        if (!indexOf.has(next)) {
          visit(next);
          lowLink.set(id, Math.min(lowLink.get(id), lowLink.get(next)));
        } else if (onStack.has(next)) lowLink.set(id, Math.min(lowLink.get(id), indexOf.get(next)));
      }
      if (lowLink.get(id) == indexOf.get(id)) {
        const loop = [];
        let member;
        do {
          member = stack.pop();
          onStack.delete(member);
          loop.push(member);
        } while (member !== id);
        loops.push(loop);
      }
    };
    try {
      blockIds.forEach((id) => {
        if (!indexOf.has(id)) visit(id);
      });
    } catch (loopError) {}
    loops.forEach((loop) => {
      const blocks = loop.map(nodeById);
      if (loop.length < 2 && !nextBlocks.get(loop[0]).includes(loop[0])) return;
      if (blocks.some((block) => block.t == "wait" || block.t == "sub" || block.t == "dec")) return;
      const outputBlocks = blocks.filter((block) => block.t == "out"),
        flashing = outputBlocks
          .flatMap((block) => block.o || [])
          .map((setting) => setting.a)
          .find(
            (output) =>
              outputBlocks.some((block) =>
                block.o.some((setting) => setting.a == output && setting.v),
              ) &&
              outputBlocks.some((block) =>
                block.o.some((setting) => setting.a == output && !setting.v),
              ),
          ),
        flashBlock =
          flashing &&
          outputBlocks.find((block) => block.o.some((setting) => setting.a == flashing));
      if (flashBlock)
        addIssue(
          "warn",
          flashBlock.id,
          "The loop with " +
            quoteBlock(flashBlock) +
            " switches " +
            flashing +
            " ON and OFF without waiting, so it will flash too fast to see. Add a Process block to wait.",
        );
    });
    const switchedOn = new Set(),
      switchedOff = new Set();
    flow.n.forEach((block) => {
      if (block.t == "out")
        (block.o || []).forEach((setting) => (setting.v ? switchedOn : switchedOff).add(setting.a));
    });
    [...switchedOn]
      .filter((output) => !switchedOff.has(output))
      .forEach((output) =>
        addIssue(
          "tip",
          (
            flow.n.find(
              (block) =>
                block.t == "out" && block.o.some((setting) => setting.a == output && setting.v),
            ) || {}
          ).id,
          "You switch " + output + " ON but never switch it OFF. Is that what you meant?",
        ),
      );
    try {
      testRunIssues(
        addIssue,
        quoteBlock,
        new Set([...switchedOn].filter((output) => !switchedOff.has(output))),
      );
    } catch (testRunError) {}
  } else if (!issues.length && charts.some((chart) => chart.name == "Main"))
    try {
      gcseTestRun(addIssue);
    } catch (gcseRunError) {}
  const rank = { err: 0, warn: 1, tip: 2 };
  return issues.sort((first, second) => rank[first.l] - rank[second.l]);
}
/* GCSE: run the flowchart quietly (every input answered "5") and report a runtime error */
/** GCSE Check: runs the flowchart quietly, answering every input with "5", and reports the first runtime error or a loop that never ends. */
function gcseTestRun(add) {
  const savedEnv = pyEnv,
    savedTrace = traceTable,
    savedRun = gcseRun,
    savedFiles = FILES;
  FILES = JSON.parse(JSON.stringify(savedFiles || {}));
  traceTable = { cols: [], rows: [] };
  try {
    makePyEnv(allCharts(), "chart");
    pyEnv.out = () => {};
    gcseRun = { ln: 0 };
    const stepper = runChart("Main", []);
    let answer,
      steps = 0,
      asks = 0;
    try {
      for (;;) {
        const step = stepper.next(answer);
        answer = undefined;
        if (step.done) return;
        if (step.value.input !== undefined) {
          if (++asks > 40) return;
          answer = "5";
          continue;
        }
        if (++steps > 100000) {
          const where = pyEnv.where;
          add(
            "err",
            where && where.n.id,
            "In a test run the flowchart never finished" +
              (asks ? " (every input was answered 5)" : "") +
              ". Is there a loop that never ends?",
          );
          return;
        }
      }
    } catch (error) {
      const failedAt = pyEnv.where,
        errorType = error instanceof PyError ? error.t : "Error",
        errorName = ERROR_NAMES[errorType] || errorType;
      add(
        "err",
        failedAt && failedAt.n && failedAt.n.id,
        "In a test run" +
          (asks ? " (every input was answered 5)" : "") +
          ", the flowchart stopped with " +
          (/^[AEIOU]/.test(errorName) ? "an " : "a ") +
          errorName +
          (failedAt && failedAt.n
            ? " in the block “" +
              gcseBlockLines(failedAt.n).join(" ").slice(0, 50) +
              "”" +
              (failedAt.ch != "Main" ? " of " + failedAt.ch : "")
            : "") +
          ": " +
          error.message,
      );
    }
  } finally {
    pyEnv = savedEnv;
    traceTable = savedTrace;
    gcseRun = savedRun;
    FILES = savedFiles;
  }
}
/** Shows the Check panel with the list of problems, and lets you click one to jump to its block. */
function showCheck() {
  $("#chksk").textContent = isGcse
    ? "Finds anything that would stop your flowchart running, then does a quick test run."
    : "Looks at your blocks, then does a quick test run that presses every button.";
  const issues = checkIssues(),
    ICONS = { err: "⛔", warn: "⚠️", tip: "💡" };
  checkBadIds = new Set(
    issues.filter((issue) => issue.id && issue.l != "tip").map((problem) => problem.id),
  );
  $("#chkl").innerHTML = issues.length
    ? issues
        .map(
          (issue) =>
            `<li class="${issue.l}"${issue.id ? ` data-id="${escapeHtml(issue.id)}"` : ""}><i aria-hidden="true">${ICONS[issue.l]}</i><span>${escapeHtml(issue.m)}${issue.id ? "<small>Show me</small>" : ""}</span></li>`,
        )
        .join("")
    : `<li class="ok"><i aria-hidden="true">✅</i><span>${isGcse ? "No errors found. Logic is up to you: run it and check the output." : "No problems found. Press Run to test it with the mimic."}</span></li>`;
  $("#chk").hidden = false;
  draw();
  $("#chkl")
    .querySelectorAll("[data-id]")
    .forEach(
      (item) =>
        (item.onclick = () => {
          const block = nodeById(item.dataset.id);
          if (!block) return;
          selectedId = block.id;
          selectedIds = new Set([block.id]);
          draw();
          showInspector();
          const canvas = $("#cv");
          canvas.scrollTo({
            left: Math.max(0, block.x * zoom - 120),
            top: Math.max(0, block.y * zoom - 120),
            behavior: "smooth",
          });
        }),
    );
  setStatus(
    issues.length
      ? issues.filter((issue) => issue.l != "tip").length +
          " thing" +
          (issues.filter((issue) => issue.l != "tip").length == 1 ? "" : "s") +
          " to look at."
      : "Looks good!",
  );
}
/** Hides the Check panel. */
function hideCheck() {
  if ($("#chk").hidden) return;
  $("#chk").hidden = true;
  checkBadIds = new Set();
  draw();
}
$("#chkb").onclick = () => ($("#chk").hidden ? showCheck() : hideCheck());
$("#chkx").onclick = hideCheck;
