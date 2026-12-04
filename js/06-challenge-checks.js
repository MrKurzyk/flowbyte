/* FlowByte: Automatic challenge checking: runs a flowchart in virtual time and checks each challenge. */

/* ---- automatic challenge checking: run the flowchart in "virtual time" ---- */
/** Runs the KS3 flowchart in "virtual time" (no waiting) for a number of seconds, with input changes at given times. Returns a record of every output and input over time, plus helper functions to ask questions about it. */
function virtualRun(events, seconds, options) {
  options = options || {};
  const mimic = MIMICS[flow.m],
    saved = {
      out: liveOutputs,
      inp: liveInputs,
      vals: varValues,
      simT: mimicTimers,
      pos: mimic && mimic.pos,
      uns: mimic && mimic.unsafe,
    },
    BLOCK_SECONDS = 0.26;
  events = (events || []).slice().sort((first, second) => first[0] - second[0]);
  liveOutputs = {};
  liveInputs = {};
  varValues = {};
  mimicTimers = {};
  flow.vars.forEach((variable) => (varValues[variable.k] = variable.v));
  flow.mm.inps.forEach((input) => {
    if (input.an) liveInputs[input.k] = input.v;
  });
  if (mimic && mimic.init) mimic.init();
  const trace = [],
    /** Records the outputs and inputs at this moment. */
    takeSnapshot = () =>
      trace.push({
        t: Math.round(time * 1000) / 1000,
        o: { ...liveOutputs },
        i: { ...liveInputs },
        p: mimic && mimic.pos !== undefined ? mimic.pos : 0,
        u: !!(mimic && mimic.unsafe),
      });
  let time = 0,
    nextEvent = 0,
    nextSim = 0.25,
    error = null,
    ended = false,
    stack = [],
    chartName = "Main",
    cur = null,
    steps = 0;
  /* Which blocks ran during the test, so a failed challenge can point at the right place. */
  const visited = new Set();
  /** Applies any input changes that are due. */
  const applyEvents = () => {
    while (nextEvent < events.length && events[nextEvent][0] <= time + 1e-9) {
      Object.assign(liveInputs, events[nextEvent][1]);
      nextEvent++;
    }
  };
  /** Moves virtual time forward, running the mimic simulation every 0.25 s. */
  const advance = (seconds) => {
    const until = time + seconds;
    while (time < until - 1e-9) {
      const nextTime = Math.min(
        until,
        nextSim,
        nextEvent < events.length ? Math.max(time, events[nextEvent][0]) : Infinity,
      );
      time = nextTime;
      applyEvents();
      if (time >= nextSim - 1e-9) {
        if (mimic && mimic.sim && !ended) {
          try {
            const keep = options.nosim
              ? Object.fromEntries(options.nosim.map((name) => [name, liveInputs[name]]))
              : null;
            mimic.sim(0.25);
            if (keep) Object.assign(liveInputs, keep);
          } catch {}
        }
        nextSim += 0.25;
      }
      takeSnapshot();
    }
  };
  /** Switches an output on or off, releasing a latched input if needed. */
  const setOutput = (name, on) => {
    liveOutputs[name] = on;
    const latchedInput = currentMimic().latch[name];
    if (on && latchedInput) liveInputs[latchedInput] = false;
  };
  try {
    const mainChart = chartOf("Main");
    if (!mainChart) throw Error("There is no Start block.");
    cur = mainChart.st.id;
    applyEvents();
    takeSnapshot();
    while (time < seconds && steps < 20000) {
      steps++;
      const block = nodeById(cur);
      if (!block) throw Error("A block is missing.");
      visited.add(block.id);
      let port = "next";
      if (block.t == "wait") {
        runCalculation(block);
        advance(Math.max(0, +block.s || 0));
      } else if (block.t == "out") {
        (block.o || []).forEach((value) => setOutput(value.a, value.v));
        takeSnapshot();
      } else if (block.t == "end") {
        if (!stack.length) {
          ended = true;
          advance(Math.max(0, seconds - time));
          break;
        }
        const frame = stack.pop();
        chartName = frame.ch;
        const returnArrow = flow.e.find((edge) => edge.f == frame.ret && edge.p == "next");
        if (!returnArrow) throw Error("No arrow leaves the subprogram block.");
        cur = returnArrow.t;
        advance(BLOCK_SECONDS);
        continue;
      } else if (block.t == "sub") {
        const subChart = chartOf(block.c);
        if (!subChart) throw Error("There’s no subprogram called “" + block.c + "”.");
        if (stack.length > 20) throw Error("Too many subprograms inside each other.");
        stack.push({ ch: chartName, ret: block.id });
        chartName = block.c;
        cur = subChart.st.id;
        advance(BLOCK_SECONDS);
        continue;
      } else if (block.t == "dec") {
        const decision =
          block.m == "c"
            ? evalExpr(block.q || "0")
            : block.m == "k"
              ? evalExpr(compareExpr(block))
              : (liveInputs[block.i] ? 1 : 0) ^ (block.off ? 1 : 0);
        port = decision ? "yes" : "no";
      }
      const nextArrow = flow.e.find((edge) => edge.f == block.id && edge.p == port);
      if (!nextArrow)
        throw Error(
          "No arrow leaves “" +
            blockLabel(block) +
            "”" +
            (block.t == "dec" ? " (" + port + ")" : "") +
            ".",
        );
      cur = nextArrow.t;
      advance(BLOCK_SECONDS);
    }
  } catch (runError) {
    error = runError.message || String(runError);
  }
  const run = {
    tr: trace,
    err: error,
    errId: error ? cur : null,
    visited,
    ended,
    /** The snapshot in force at a given time. */
    at: (time) => {
      let latest = trace[0];
      for (const snap of trace) {
        if (snap.t <= time + 1e-9) latest = snap;
        else break;
      }
      return latest;
    },
    on: (output, time) => !!run.at(time).o[output],
    inp: (input, time) => run.at(time).i[input],
    span: (output, from, to, state) => {
      state = state === undefined ? true : state;
      return (
        trace
          .filter((snap) => snap.t >= from && snap.t <= to)
          .every((snap) => !!snap.o[output] === state) && !!run.at(from).o[output] === state
      );
    },
    dur: (output, from, to) => {
      let value = 0;
      for (let index = 0; index < trace.length; index++) {
        const snap = trace[index],
          nextTime = index + 1 < trace.length ? trace[index + 1].t : to;
        const start = Math.max(from, snap.t),
          stop = Math.min(to, nextTime);
        if (stop > start && snap.o[output]) value += stop - start;
      }
      return value;
    },
    rises: (output, from, to) => {
      let count = 0,
        previous = !!run.at(from).o[output];
      for (const snap of trace) {
        if (snap.t <= from || snap.t > to) continue;
        const isOn = !!snap.o[output];
        if (isOn && !previous) count++;
        previous = isOn;
      }
      return count;
    },
    first: (output, from, to, state) => {
      state = state === undefined ? true : state;
      if (!!run.at(from).o[output] === state) return from;
      for (const snap of trace) {
        if (snap.t > from && snap.t <= to && !!snap.o[output] === state) return snap.t;
      }
      return null;
    },
    firstI: (input, from, to) => {
      for (const snap of trace) {
        if (snap.t >= from && snap.t <= to && snap.i[input]) return snap.t;
      }
      return null;
    },
    periods: (output, from, to) => {
      const lengths = [];
      let onSince = null;
      for (let index = 0; index < trace.length; index++) {
        const snap = trace[index];
        if (snap.t < from || snap.t > to) continue;
        const isOn = !!snap.o[output];
        if (isOn && onSince === null) onSince = snap.t;
        if (!isOn && onSince !== null) {
          lengths.push(snap.t - onSince);
          onSince = null;
        }
      }
      return lengths;
    },
    ever: (firstAt, from, to) =>
      trace.some((snap) => snap.t >= from && snap.t <= to && firstAt(snap)),
  };
  liveOutputs = saved.out;
  liveInputs = saved.inp;
  varValues = saved.vals;
  mimicTimers = saved.simT;
  if (mimic && "pos" in mimic) mimic.pos = saved.pos;
  if (mimic && "unsafe" in mimic) mimic.unsafe = saved.uns;
  lastVirtualRun = run;
  return run;
}
/** The most recent test run, used to point at the block where a challenge went wrong. */
let lastVirtualRun = null;
/** True if the flowchart has a subprogram with this name and uses it. */
const usesSubprogram = (subName) =>
  chartList().some((chart) => chart.name == subName) &&
  flow.n.some((block) => block.t == "sub" && block.c == subName);
/** True if the subprogram "outer" uses the subprogram "inner". */
const subprogramUses = (outerName, innerName) => {
  const chart = chartList().find((candidate) => candidate.name == outerName);
  return (
    !!chart &&
    connectedBlocks(chart.st.id).some((block) => block.t == "sub" && block.c == innerName)
  );
};
/** A passed check. */
const passCheck = () => ({ ok: true }),
  /** A failed check with a message for the student. */
  failCheck = (message) => ({ ok: false, m: message });
/** Takes [condition, message] pairs and fails with the first message whose condition is false. */
const needAll = (...requirements) => {
  for (const [ok, message] of requirements) if (!ok) return failCheck(message);
  return passCheck();
};
/** Fails if the flowchart stopped with an error, otherwise runs the check. */
const unlessError = (result, check) =>
  result.err ? failCheck("Your flowchart stopped: " + result.err) : check();
/** True if the output comes on within maxDelay seconds of the start time. */
const fastEnough = (result, output, from, to, maxDelay) => {
  const firstOn = result.first(output, from, to);
  return firstOn !== null && firstOn - from <= maxDelay;
};
/** The checks for each mimic's Main challenges, in order. Each runs the flowchart in virtual time and tests what happened. */
const MAIN_CHECKS = {
  light: [
    () => {
      const run = virtualRun([], 4);
      return unlessError(run, () =>
        needAll(
          [run.on("Lamp", 2), "The Lamp isn’t switched ON."],
          [run.ended, "Add an End block after switching the Lamp ON."],
        ),
      );
    },
    () => {
      const run = virtualRun([[0, { NightSensor: true }]], 12);
      return unlessError(run, () => {
        const periods = run.periods("Lamp", 0, 12);
        return needAll(
          [run.rises("Lamp", 0, 12) >= 4, "The lamp should keep flashing on and off."],
          [
            /* Each block takes 0.26 s to run as well, so allow for a couple of extra blocks (a
               1 s wait gives about 1.5 s; a 2 s wait, about 2.5 s, is still too long). */
            periods.length && periods.every((value) => value > 0.7 && value < 2.2),
            "Each flash should last about 1 second.",
          ],
          [!run.ended, "The flashing should go on forever, with no End block."],
        );
      });
    },
    () => {
      const run = virtualRun(
        [
          [6, { NightSensor: true }],
          [16, { NightSensor: false }],
        ],
        24,
      );
      return unlessError(run, () =>
        needAll(
          [run.dur("Lamp", 0, 6) < 0.3, "The lamp should stay off during the day."],
          [run.rises("Lamp", 6, 16) >= 3, "The lamp should flash when NightSensor is ON."],
          [run.dur("Lamp", 18.5, 24) < 0.3, "The lamp should stop flashing when day comes."],
        ),
      );
    },
    () => {
      const run = virtualRun([[0, { NightSensor: true }]], 30);
      return unlessError(run, () => {
        const firstAt = run.first("Foghorn", 0, 30);
        const periods = run.periods("Foghorn", 0, 30);
        return needAll(
          [firstAt !== null, "The Foghorn never comes on."],
          [
            firstAt === null ||
              run.rises("Lamp", 0, firstAt) == 3 ||
              (run.on("Lamp", 0) && run.rises("Lamp", 0, firstAt) == 2),
            "There should be 3 flashes before the foghorn.",
          ],
          [
            periods.length && periods.every((value) => value > 1.6 && value < 2.8),
            "The foghorn should sound for about 2 seconds.",
          ],
          [run.rises("Foghorn", 0, 30) >= 2, "The pattern should repeat."],
        );
      });
    },
    () => {
      const run = virtualRun([[0, { NightSensor: true }]], 30);
      return unlessError(run, () => {
        const periods = run.periods("Lamp", 0, 30);
        let gap = 0,
          last = null;
        run.tr.forEach((snap) => {
          if (snap.o.Lamp) {
            if (last !== null) gap = Math.max(gap, snap.t - last);
            last = null;
          } else if (last === null) last = snap.t;
        });
        return needAll(
          [
            periods.filter((value) => value < 1.1).length >= 4,
            "Make quick flashes (shorter than the normal 1 second flash).",
          ],
          [gap >= 2.5, "Leave a gap of about 3 seconds between groups of flashes."],
          [run.rises("Foghorn", 0, 30) >= 1, "Sound the Foghorn as part of the pattern."],
        );
      });
    },
  ],
  cross: [
    () => {
      const run = virtualRun([], 3);
      return unlessError(run, () =>
        needAll(
          [run.on("GreenLight", 2), "The cars should see a green light."],
          [run.on("RedMan", 2), "The people should see the red man."],
        ),
      );
    },
    () => {
      const run = virtualRun(
        [
          [1, { CrossButton: true }],
          [20, { CrossButton: true }],
        ],
        30,
      );
      return unlessError(run, () => {
        const amberAt = run.first("AmberLight", 0, 30),
          redAt = amberAt === null ? null : run.first("RedLight", amberAt, 30),
          greenAt = redAt === null ? null : run.first("GreenLight", redAt, 30);
        return needAll(
          [
            amberAt !== null && run.ever((snap) => snap.o.GreenLight, 0, amberAt),
            "Go from green to amber.",
          ],
          [redAt !== null, "After amber, show red."],
          [greenAt !== null, "After red, go back to green."],
          [run.dur("AmberLight", 0, 30) >= 1.4, "Wait about 2 seconds on each colour."],
        );
      });
    },
    () => {
      const run = virtualRun([[8, { CrossButton: true }]], 16);
      return unlessError(run, () =>
        needAll(
          [run.span("GreenLight", 1, 8), "Keep the cars on green until the button is pressed."],
          [
            run.dur("AmberLight", 0, 8) == 0,
            "Don’t change the lights before the button is pressed.",
          ],
          [
            fastEnough(run, "AmberLight", 8, 16, 4),
            "When the button is pressed, the lights should change.",
          ],
        ),
      );
    },
    () => {
      const run = virtualRun([[3, { CrossButton: true }]], 30);
      return unlessError(run, () => {
        const greenManAt = run.first("GreenMan", 3, 30),
          unsafe = run.ever(
            (snap) => snap.o.GreenMan && (snap.o.GreenLight || snap.o.AmberLight),
            0,
            30,
          ),
          redAfter =
            greenManAt === null
              ? false
              : run.ever((snap) => snap.o.RedLight && snap.o.AmberLight, greenManAt, 30),
          periods = run.periods("GreenMan", 0, 30);
        return needAll(
          [greenManAt !== null, "Show the green man after the cars stop."],
          [!unsafe, "Danger! The green man must only show when the cars are on red."],
          [periods.length && Math.max(...periods) >= 4, "Show the green man for about 5 seconds."],
          [
            greenManAt === null || run.first("RedMan", greenManAt, 30) !== null,
            "Bring the red man back afterwards.",
          ],
          [redAfter, "Show red and amber together before green."],
          [
            greenManAt === null || run.first("GreenLight", greenManAt, 30) !== null,
            "Go back to green at the end.",
          ],
        );
      });
    },
    () => {
      const run = virtualRun([[3, { CrossButton: true }]], 32);
      return unlessError(run, () => {
        const greenManAt = run.first("GreenMan", 3, 32);
        return needAll(
          [greenManAt !== null, "Show the green man after the cars stop."],
          [
            !run.ever((snap) => snap.o.GreenMan && (snap.o.GreenLight || snap.o.AmberLight), 0, 32),
            "Danger! The green man must only show when the cars are on red.",
          ],
          [
            greenManAt !== null && run.rises("GreenMan", greenManAt - 0.01, 32) >= 5,
            "Flash the green man on and off 4 times before the red man comes back.",
          ],
        );
      });
    },
  ],
  green: [
    () => {
      const run = virtualRun(
        [
          [0, { Temperature: 10, SoilMoisture: 60 }],
          [4, { Temperature: 25 }],
        ],
        7,
      );
      return unlessError(run, () =>
        needAll(
          [fastEnough(run, "Heater", 0, 4, 2), "Switch the Heater ON when it is below 18 °C."],
          [
            run.first("Heater", 4, 7, false) !== null && !run.on("Heater", 6.5),
            "Switch the Heater OFF when it is warm enough.",
          ],
        ),
      );
    },
    () => {
      const run = virtualRun(
        [
          [0, { Temperature: 30, SoilMoisture: 60 }],
          [4, { Temperature: 22 }],
          [8, { Temperature: 10 }],
        ],
        12,
      );
      return unlessError(run, () =>
        needAll(
          [fastEnough(run, "Fan", 0, 4, 2), "Switch the Fan ON when it is above 26 °C."],
          [!run.on("Fan", 7.5), "Switch the Fan OFF when it cools down."],
          [
            run.on("Heater", 11.5) && !run.on("Fan", 11.5),
            "When it is cold, the heater should be on and the fan off.",
          ],
        ),
      );
    },
    () => {
      const run = virtualRun([[0, { Temperature: 22, SoilMoisture: 20 }]], 6);
      return unlessError(run, () =>
        needAll([
          fastEnough(run, "Sprinkler", 0, 6, 3),
          "Switch the Sprinkler ON when the soil moisture is below 40%.",
        ]),
      );
    },
    () => {
      const events = [];
      for (let time = 0; time < 25; time += 0.5)
        events.push([time, { SoilMoisture: 10, Temperature: 22 }]);
      const run = virtualRun(events, 25);
      return unlessError(run, () => {
        const periods = run.periods("Sprinkler", 0, 25);
        let gaps = [],
          last = null;
        run.tr.forEach((snap) => {
          if (!snap.o.Sprinkler) {
            if (last === null) last = snap.t;
          } else if (last !== null) {
            if (last > 0.5) gaps.push(snap.t - last);
            last = null;
          }
        });
        return needAll(
          [periods.length >= 2, "Keep watering in bursts while the soil is dry."],
          [
            periods.every((value) => value > 2.4 && value < 3.8),
            "Water for about 3 seconds at a time.",
          ],
          [
            gaps.length && gaps.every((value) => value >= 4.4),
            "Wait about 5 seconds between waterings.",
          ],
        );
      });
    },
    () => {
      const events = [];
      for (let time = 0; time < 20; time += 0.5)
        events.push([time, { SoilMoisture: 60, Temperature: 35 }]);
      const run = virtualRun(events, 20);
      return unlessError(run, () => {
        const periods = run.periods("Sprinkler", 0, 20);
        return needAll(
          [run.dur("Fan", 0, 20) > 15, "Keep the Fan ON in a heatwave."],
          [periods.length >= 1, "Water the plants as well when it is above 30 °C."],
          [periods.every((value) => value > 1.4 && value < 2.9), "Water for about 2 seconds."],
        );
      });
    },
  ],
  carpark: [
    () => {
      const run = virtualRun([], 3);
      return unlessError(run, () =>
        needAll(
          [run.on("RedLight", 2), "Switch the RedLight ON."],
          [!run.on("BarrierUp", 2), "Keep the barrier down."],
          [!run.on("FullSign", 2), "Keep the FULL sign off."],
        ),
      );
    },
    () => {
      const run = virtualRun(
        [
          [3, { CarSensor: true }],
          [3.5, { TicketButton: true }],
        ],
        16,
      );
      return unlessError(run, () => {
        const upAt = run.first("BarrierUp", 0, 16);
        return needAll(
          [run.dur("BarrierUp", 0, 3) == 0, "Keep the barrier down until a car arrives."],
          [upAt !== null && upAt <= 6, "Lift the barrier when a car arrives."],
          [
            !run.ever((snap) => snap.o.BarrierUp && !snap.o.GreenLight, 0, 16),
            "Show green while the barrier is up.",
          ],
          [
            upAt !== null && run.first("BarrierUp", upAt, 16, false) !== null,
            "Lower the barrier again afterwards.",
          ],
          [
            run.on("RedLight", 15.5) && !run.on("BarrierUp", 15.5),
            "Go back to red with the barrier down.",
          ],
        );
      });
    },
    () => {
      const run = virtualRun(
        [
          [1, { CarSensor: true }],
          [5, { TicketButton: true }],
        ],
        9,
      );
      return unlessError(run, () =>
        needAll(
          [
            run.dur("BarrierUp", 0, 5) == 0,
            "Don’t lift the barrier until the ticket button is pressed.",
          ],
          [
            fastEnough(run, "BarrierUp", 5, 9, 2.5),
            "Lift the barrier once the ticket button is pressed.",
          ],
        ),
      );
    },
    () => {
      const run = virtualRun(
        [
          [1, { CarSensor: true }],
          [1.5, { TicketButton: true }],
          [8, { CarSensor: false }],
        ],
        13,
        { nosim: ["CarSensor"] },
      );
      return unlessError(run, () => {
        const upAt = run.first("BarrierUp", 1, 5);
        return needAll(
          [upAt !== null, "Lift the barrier for the car."],
          [
            upAt !== null && run.span("BarrierUp", upAt + 0.3, 8),
            "Keep the barrier up while the car is still there.",
          ],
          [!run.on("BarrierUp", 12.5), "Lower the barrier about 1 second after the car has gone."],
        );
      });
    },
    () => {
      const run = virtualRun(
        [
          [0, { FullSensor: true }],
          [1, { CarSensor: true }],
          [1.5, { TicketButton: true }],
          [7, { FullSensor: false }],
          [7.5, { TicketButton: true }],
        ],
        13,
        { nosim: ["CarSensor"] },
      );
      return unlessError(run, () =>
        needAll(
          [
            fastEnough(run, "FullSign", 0, 7, 2),
            "Switch the FULL sign ON when the car park is full.",
          ],
          [run.dur("BarrierUp", 0, 7) == 0, "Don’t let cars in when the car park is full."],
          [!run.on("FullSign", 9.5), "Switch the FULL sign OFF when there is space."],
          [run.first("BarrierUp", 7, 13) !== null, "Let cars in again when there is space."],
        ),
      );
    },
  ],
  doors: [
    () => {
      const run = virtualRun([[1, { OutsideSensor: true }]], 10);
      return unlessError(run, () => {
        const openAt = run.first("DoorMotor", 1, 10),
          openings = run.periods("DoorMotor", 0, 10);
        return needAll(
          [openAt !== null && openAt <= 3, "Open the doors when someone is outside."],
          [openings.length && openings[0] >= 2.4, "Keep the doors open for about 3 seconds."],
          [!run.on("DoorMotor", 9.8), "Close the doors afterwards."],
        );
      });
    },
    () => {
      const run = virtualRun([[1, { InsideSensor: true }]], 10);
      return unlessError(run, () =>
        needAll(
          [
            fastEnough(run, "DoorMotor", 1, 10, 2),
            "Open the doors for people inside the shop too.",
          ],
          [!run.on("DoorMotor", 9.8), "Close the doors afterwards."],
        ),
      );
    },
    () => {
      const run = virtualRun(
        [
          [1, { OutsideSensor: true }],
          [12, { InsideSensor: true }],
        ],
        22,
      );
      return unlessError(run, () => {
        const mismatches = run.tr.filter(
          (snap) => !!snap.o.DoorMotor !== !!snap.o.WarningLight,
        ).length;
        return needAll(
          [
            run.dur("WarningLight", 0, 22) > 1,
            "Switch the WarningLight ON while the doors are open.",
          ],
          [run.dur("DoorMotor", 0, 22) > 1, "Open the doors when someone arrives."],
          [mismatches <= 2, "The WarningLight should be ON exactly when the doors are open."],
        );
      });
    },
    () => {
      const run = virtualRun(
        [
          [1, { OutsideSensor: true }],
          [7, { OutsideSensor: false }],
        ],
        12,
        { nosim: ["OutsideSensor", "InsideSensor"] },
      );
      return unlessError(run, () =>
        needAll(
          [run.span("DoorMotor", 3, 7), "Keep the doors open while someone is still there."],
          [
            run.on("DoorMotor", 8.4),
            "Wait about 2 seconds after everyone has gone before closing.",
          ],
          [!run.on("DoorMotor", 11.8), "Close the doors once everyone has gone."],
        ),
      );
    },
    () => {
      const run = virtualRun(
        [
          [1, { OutsideSensor: true }],
          [7, { OutsideSensor: false }],
        ],
        12,
        { nosim: ["OutsideSensor", "InsideSensor"] },
      );
      return unlessError(run, () =>
        needAll(
          [run.span("DoorMotor", 3, 7), "Keep the doors open while someone is still there."],
          [
            run.rises("WarningLight", 2, 7.5) >= 2,
            "Flash the WarningLight every half a second while the doors are open.",
          ],
          [!run.on("DoorMotor", 11.8), "Close the doors once everyone has gone."],
        ),
      );
    },
  ],
  alarm: [
    () => {
      const run = virtualRun(
        [
          [1, { AlarmSet: true }],
          [5, { AlarmSet: false }],
        ],
        8,
      );
      return unlessError(run, () =>
        needAll(
          [
            fastEnough(run, "ArmedLight", 1, 5, 2),
            "Switch the ArmedLight ON when the alarm is set.",
          ],
          [!run.on("ArmedLight", 7.5), "Switch the ArmedLight OFF when the alarm is not set."],
        ),
      );
    },
    () => {
      const unsetRun = virtualRun([[1, { DoorSensor: true }]], 6),
        setRun = virtualRun(
          [
            [1, { AlarmSet: true }],
            [3, { DoorSensor: true }],
          ],
          18,
        );
      return unlessError(unsetRun, () =>
        unlessError(setRun, () =>
          needAll(
            [unsetRun.dur("Siren", 0, 6) == 0, "Don’t sound the siren when the alarm isn’t set."],
            [
              setRun.first("Siren", 3, 18) !== null,
              "Switch the Siren ON when the door opens while the alarm is set.",
            ],
          ),
        ),
      );
    },
    () => {
      const run = virtualRun(
        [
          [1, { AlarmSet: true }],
          [3, { MotionSensor: true }],
        ],
        18,
      );
      return unlessError(run, () =>
        needAll(
          [run.first("Siren", 3, 18) !== null, "Switch the Siren ON when someone moves inside."],
          [run.dur("Siren", 0, 3) == 0, "Don’t sound the siren before anything happens."],
        ),
      );
    },
    () => {
      const run = virtualRun(
        [
          [1, { AlarmSet: true }],
          [2, { DoorSensor: true }],
          [24, { AlarmSet: false }],
        ],
        30,
      );
      return unlessError(run, () => {
        const sirenAt = run.first("Siren", 2, 24);
        return needAll(
          [sirenAt !== null, "Sound the siren when someone breaks in."],
          [
            sirenAt !== null && run.rises("Siren", sirenAt - 0.01, 24) >= 3,
            "Make the siren flash on and off.",
          ],
          [sirenAt !== null && run.on("Lights", sirenAt + 0.5), "Switch the Lights ON as well."],
          [
            run.dur("Siren", 26, 30) == 0 && !run.on("Lights", 29.5),
            "Switch everything OFF when the alarm is unset.",
          ],
        );
      });
    },
    () => {
      const firstRun = virtualRun(
          [
            [1, { AlarmSet: true }],
            [2, { DoorSensor: true }],
          ],
          18,
        ),
        secondRun = virtualRun(
          [
            [1, { AlarmSet: true }],
            [2, { DoorSensor: true }],
            [6, { AlarmSet: false }],
          ],
          18,
        );
      return unlessError(firstRun, () =>
        unlessError(secondRun, () =>
          needAll(
            [firstRun.dur("Siren", 0, 11) == 0, "Wait about 10 seconds before sounding the siren."],
            [
              firstRun.first("Siren", 11, 18) !== null,
              "Sound the siren if the alarm is still set after the wait.",
            ],
            [
              secondRun.dur("Siren", 0, 18) == 0,
              "Don’t sound the siren if the alarm was unset in time.",
            ],
          ),
        ),
      );
    },
  ],
  wash: [
    () => {
      const startedRun = virtualRun(
          [
            [1, { StartButton: true }],
            [3, { DoorClosed: true }],
          ],
          6,
        ),
        notStartedRun = virtualRun([[0, { DoorClosed: true }]], 4);
      return unlessError(startedRun, () =>
        unlessError(notStartedRun, () =>
          needAll(
            [startedRun.dur("DoorLock", 0, 3) == 0, "Don’t lock the door while it is open."],
            [
              startedRun.first("DoorLock", 3, 6) !== null,
              "Lock the door when it is shut and Start has been pressed.",
            ],
            [notStartedRun.dur("DoorLock", 0, 4) == 0, "Wait for the Start button before locking."],
          ),
        ),
      );
    },
    () => {
      const run = virtualRun(
        [
          [0, { DoorClosed: true }],
          [0.5, { StartButton: true }],
        ],
        20,
      );
      return unlessError(run, () => {
        const valveAt = run.first("WaterValve", 0, 20),
          fullAt = run.tr.find((snap) => snap.i.WaterLevel >= 80);
        return needAll(
          [valveAt !== null, "Switch the WaterValve ON to fill the drum."],
          [
            fullAt && !run.on("WaterValve", fullAt.t + 1.2),
            "Switch the WaterValve OFF when the water reaches 80%.",
          ],
          [!run.ever((snap) => snap.i.WaterLevel >= 95, 0, 20), "Don’t overfill the drum."],
        );
      });
    },
    () => {
      const run = virtualRun(
        [
          [0, { DoorClosed: true }],
          [0.5, { StartButton: true }],
        ],
        40,
      );
      return unlessError(run, () => {
        const heaterAt = run.first("Heater", 0, 40),
          hotAt = run.tr.find((snap) => snap.i.Temperature >= 40);
        return needAll(
          [heaterAt !== null, "Switch the Heater ON to warm the water."],
          [hotAt, "Heat the water to 40 °C."],
          [hotAt && !run.on("Heater", hotAt.t + 1.2), "Switch the Heater OFF at 40 °C."],
          [
            !run.ever((snap) => snap.o.Heater && snap.o.WaterValve, 0, 40),
            "Fill the drum before you start heating.",
          ],
        );
      });
    },
    () => {
      const run = virtualRun(
        [
          [0, { DoorClosed: true }],
          [0.5, { StartButton: true }],
        ],
        60,
      );
      return unlessError(run, () => {
        const spins = run.periods("DrumMotor", 0, 60),
          pumpAt = run.first("DrainPump", 0, 60);
        return needAll(
          [
            spins.length >= 1 && spins[0] >= 4.4 && spins[0] <= 6.5,
            "Spin the drum (DrumMotor) for about 5 seconds.",
          ],
          [pumpAt !== null, "Switch the DrainPump ON to drain the water."],
          [run.at(59).i.WaterLevel <= 5, "Drain the water until it is 5% or less."],
          [
            !run.on("DrainPump", 59.5) && !run.on("DoorLock", 59.5),
            "Then switch the pump OFF and unlock the door.",
          ],
        );
      });
    },
    () => {
      const run = virtualRun(
        [
          [0, { DoorClosed: true }],
          [0.5, { StartButton: true }],
        ],
        100,
      );
      return unlessError(run, () =>
        needAll(
          [run.rises("WaterValve", 0, 100) >= 2, "Fill the drum a second time for the rinse."],
          [run.rises("DrumMotor", 0, 100) >= 2, "Spin a second time."],
          [run.rises("DrainPump", 0, 100) >= 2, "Drain a second time."],
          [
            run.rises("Heater", 0, 100) == 1,
            "Only heat the water once; the rinse uses cold water.",
          ],
          [!run.on("DoorLock", 99.5), "Unlock the door at the end."],
        ),
      );
    },
  ],
  lift: [
    () => {
      const run = virtualRun([], 6);
      return unlessError(run, () => {
        const openings = run.periods("Doors", 0, 6);
        return needAll(
          [run.first("Doors", 0, 6) !== null, "Open the doors (Doors ON)."],
          [
            openings.length && openings[0] >= 1.5 && openings[0] <= 3,
            "Keep them open for about 2 seconds, then close them.",
          ],
        );
      });
    },
    () => {
      const run = virtualRun([[1, { Call2: true }]], 22);
      return unlessError(run, () => {
        const at2 = run.tr.find((snap) => snap.i.LiftAt2 && snap.t > 1);
        return needAll(
          [at2, "Go up to floor 2 when someone calls from there."],
          [at2 && !run.on("MotorUp", at2.t + 1.2), "Stop the motor when the lift reaches floor 2."],
          [
            at2 && run.first("Doors", at2.t, at2.t + 4) !== null,
            "Open the doors when the lift arrives.",
          ],
        );
      });
    },
    () => {
      const run = virtualRun(
        [
          [1, { Call2: true }],
          [20, { CallG: true }],
        ],
        42,
      );
      return unlessError(run, () => {
        const atG = run.tr.find((snap) => snap.i.LiftAtG && snap.t > 20 && !snap.o.MotorDown);
        return needAll(
          [
            run.ever((snap) => snap.p > 1.5, 0, 20),
            "First make the lift go up to floor 2 (challenge 2).",
          ],
          [atG, "Come back down to G when someone calls from there."],
          [
            atG && run.first("Doors", atG.t, atG.t + 4) !== null,
            "Open the doors when the lift arrives.",
          ],
        );
      });
    },
    () => {
      const run = virtualRun(
        [
          [1, { Call1: true }],
          [16, { Call2: true }],
          [32, { Call1: true }],
        ],
        48,
      );
      return unlessError(run, () => {
        const at1First = run.tr.find(
            (snap) =>
              snap.i.LiftAt1 && snap.t > 1 && snap.t < 16 && !snap.o.MotorUp && !snap.o.MotorDown,
          ),
          at1Second = run.tr.find(
            (snap) => snap.i.LiftAt1 && snap.t > 32 && !snap.o.MotorUp && !snap.o.MotorDown,
          );
        return needAll(
          [at1First, "Go up from G and stop at floor 1."],
          [
            at1First && run.first("Doors", at1First.t, at1First.t + 4) !== null,
            "Open the doors at floor 1.",
          ],
          [at1Second, "From floor 2, come down and stop at floor 1."],
        );
      });
    },
    () => {
      const run = virtualRun(
        [
          [1, { Call2: true }],
          [18, { CallG: true }],
          [36, { Call1: true }],
          [50, { Call2: true }],
          [66, { Call1: true }],
        ],
        82,
      );
      return unlessError(run, () => {
        const stoppedAt = (sensor, from, to) =>
          run.tr.find((snap) => snap.i[sensor] && snap.t > from && snap.t < to && snap.o.Doors);
        return needAll(
          [stoppedAt("LiftAt2", 1, 18), "Answer the call from floor 2."],
          [stoppedAt("LiftAtG", 18, 36), "Answer the call from G."],
          [stoppedAt("LiftAt1", 36, 50), "Answer the call from floor 1 (going up)."],
          [stoppedAt("LiftAt2", 50, 66), "Answer the call from floor 2 again."],
          [stoppedAt("LiftAt1", 66, 82), "Answer the call from floor 1 (going down)."],
          [
            !run.ever((snap) => snap.o.Doors && (snap.o.MotorUp || snap.o.MotorDown), 0, 82),
            "Danger! The lift must never move with the doors open.",
          ],
        );
      });
    },
  ],
  rail: [
    () => {
      const run = virtualRun([], 3);
      return unlessError(run, () =>
        needAll(
          [!run.on("BarrierDown", 2), "Keep the barrier up when no train is coming."],
          [
            !run.on("Amber", 2) && !run.on("RedLeft", 2) && !run.on("RedRight", 2),
            "Keep all the lights off when no train is coming.",
          ],
        ),
      );
    },
    () => {
      const run = virtualRun([[1, { SendTrain: true }]], 30);
      return unlessError(run, () =>
        needAll(
          [
            run.first("BarrierDown", 0, 30) !== null,
            "Lower the barrier when a train is on the line.",
          ],
          [
            !run.ever((snap) => snap.u, 0, 30),
            "Danger! The barrier must be down before the train reaches the road.",
          ],
          [!run.on("BarrierDown", 29.5), "Raise the barrier again once the train has gone."],
        ),
      );
    },
    () => {
      const run = virtualRun([[1, { SendTrain: true }]], 30);
      return unlessError(run, () => {
        const downAt = run.first("BarrierDown", 0, 30),
          amberAt = run.first("Amber", 0, 30);
        return needAll(
          [amberAt !== null, "Show the Amber light first."],
          [
            downAt !== null && amberAt !== null && run.dur("Amber", amberAt, downAt) >= 2.4,
            "Keep the Amber light on for about 3 seconds before the barrier comes down.",
          ],
          [
            !run.ever((snap) => snap.u, 0, 30),
            "Danger! The barrier must be down before the train reaches the road.",
          ],
        );
      });
    },
    () => {
      const run = virtualRun([[1, { SendTrain: true }]], 30);
      return unlessError(run, () => {
        const downAt = run.first("BarrierDown", 0, 30) || 0,
          upAt = downAt ? run.first("BarrierDown", downAt, 30, false) || 30 : 30;
        return needAll(
          [downAt > 0, "Lower the barrier when a train is coming."],
          [
            !run.ever((snap) => snap.o.RedLeft && snap.o.RedRight, 0, 30),
            "Flash the lights one after the other, not both at once.",
          ],
          [
            run.rises("RedLeft", downAt, upAt) >= 4 && run.rises("RedRight", downAt, upAt) >= 4,
            "Keep flashing RedLeft and RedRight while the barrier is down.",
          ],
          [
            !run.ever((snap) => snap.u, 0, 30),
            "Danger! The barrier must be down before the train reaches the road.",
          ],
        );
      });
    },
    () => {
      const run = virtualRun(
        [
          [1, { SendTrain: true }],
          [32, { SendTrain: true }],
        ],
        62,
      );
      return unlessError(run, () =>
        needAll(
          [
            !run.ever((snap) => snap.u, 0, 62),
            "Danger! The barrier must be down before each train reaches the road.",
          ],
          [
            !run.on("BarrierDown", 30) && !run.on("RedLeft", 30) && !run.on("RedRight", 30),
            "After the first train, raise the barrier and switch the red lights off.",
          ],
          [
            run.first("BarrierDown", 31, 62) !== null,
            "Lower the barrier again for the second train.",
          ],
          [
            !run.on("BarrierDown", 61.5) && !run.on("RedLeft", 61.5) && !run.on("RedRight", 61.5),
            "After the second train, open the crossing again.",
          ],
        ),
      );
    },
  ],
};
/** The checks for each mimic's Bonus challenges (subprograms). */
const BONUS_CHECKS = {
  light: [
    () => needAll([usesSubprogram("Flash"), "Make a subprogram called Flash and use it."]),
    () =>
      needAll(
        [usesSubprogram("Flash"), "Use your Flash subprogram."],
        [usesSubprogram("SoundFoghorn"), "Make a subprogram called SoundFoghorn and use it."],
      ),
  ],
  cross: [
    () =>
      needAll([
        usesSubprogram("FlashGreenMan"),
        "Make a subprogram called FlashGreenMan and use it.",
      ]),
    () =>
      needAll(
        [usesSubprogram("StopCars"), "Make a subprogram called StopCars and use it."],
        [usesSubprogram("StartCars"), "Make a subprogram called StartCars and use it."],
      ),
  ],
  green: [
    () => needAll([usesSubprogram("Heating"), "Make a subprogram called Heating and use it."]),
    () =>
      needAll([
        usesSubprogram("Heating") && usesSubprogram("Watering"),
        "Use both Heating and Watering subprograms.",
      ]),
  ],
  carpark: [
    () => needAll([usesSubprogram("LetCarIn"), "Make a subprogram called LetCarIn and use it."]),
    () => {
      const run = virtualRun(
        [
          [1, { CarSensor: true }],
          [1.5, { TicketButton: true }],
        ],
        14,
      );
      return needAll(
        [subprogramUses("LetCarIn", "FlashGreen"), "Use FlashGreen inside LetCarIn."],
        [run.rises("GreenLight", 0, 14) >= 3, "FlashGreen should flash the GreenLight 3 times."],
      );
    },
  ],
  doors: [
    () => needAll([usesSubprogram("OpenDoors"), "Make a subprogram called OpenDoors and use it."]),
  ],
  alarm: [
    () =>
      needAll([usesSubprogram("SoundAlarm"), "Make a subprogram called SoundAlarm and use it."]),
    () =>
      needAll(
        [usesSubprogram("EntryDelay"), "Make a subprogram called EntryDelay and use it."],
        [usesSubprogram("SoundAlarm"), "Use SoundAlarm after EntryDelay."],
      ),
  ],
  wash: [
    () =>
      needAll(
        [usesSubprogram("Fill"), "Make a subprogram called Fill and use it."],
        [usesSubprogram("Spin"), "Make a subprogram called Spin and use it."],
        [usesSubprogram("Drain"), "Make a subprogram called Drain and use it."],
      ),
    () => {
      const countUses = (subName) =>
        flow.n.filter((block) => block.t == "sub" && block.c == subName).length;
      return needAll(
        [
          usesSubprogram("Fill") && usesSubprogram("Spin") && usesSubprogram("Drain"),
          "Use your Fill, Spin and Drain subprograms.",
        ],
        [
          countUses("Fill") >= 2 || countUses("Drain") >= 2,
          "Use the subprograms twice: once to wash and once to rinse.",
        ],
      );
    },
  ],
  lift: [
    () =>
      needAll(
        [usesSubprogram("GoToG"), "Make a subprogram called GoToG and use it."],
        [usesSubprogram("GoTo2"), "Make a subprogram called GoTo2 and use it."],
      ),
    () => needAll([usesSubprogram("GoTo1"), "Make a subprogram called GoTo1 and use it."]),
  ],
  rail: [
    () => needAll([usesSubprogram("FlashReds"), "Make a subprogram called FlashReds and use it."]),
    () =>
      needAll(
        [usesSubprogram("CloseCrossing"), "Make a subprogram called CloseCrossing and use it."],
        [usesSubprogram("OpenCrossing"), "Make a subprogram called OpenCrossing and use it."],
      ),
  ],
};
/* bonus challenges also need the matching main behaviour to still work */
/** For each Bonus challenge, which Main challenge must still pass, so the subprograms really work. */
const BONUS_ALSO = {
  light: [4, 3],
  cross: [4, 3],
  green: [1, 2],
  carpark: [3, 3],
  doors: [3],
  alarm: [3, 4],
  wash: [0, 4],
  lift: [2, 3],
  rail: [3, 4],
};
/** Checks a challenge (Main, Bonus or Bug) and returns { ok } or { ok: false, m: message }. */
function checkChallenge(globalIndex) {
  const mainList = MAIN_CHALLENGES[flow.m] || [],
    mainCount = mainList.length;
  try {
    if (flow.n.length < 2) return failCheck("Build your flowchart first, then check it.");
    const mainAndBonus = mainCount + (BONUS_CHALLENGES[flow.m] || []).length;
    if (globalIndex >= mainAndBonus) {
      const bug = (BUG_CHALLENGES[flow.m] || [])[globalIndex - mainAndBonus];
      if (!bug) return failCheck("This can’t be checked automatically.");
      if (bug.chk == "liftSafe") {
        const run = virtualRun(
          [
            [1, { Call2: true }],
            [20, { CallG: true }],
          ],
          40,
        );
        return unlessError(run, () =>
          needAll(
            [
              !run.ever((snap) => snap.o.Doors && (snap.o.MotorUp || snap.o.MotorDown), 0, 40),
              "The lift still moves with its doors open.",
            ],
            [
              run.ever((snap) => snap.p > 1.5, 0, 20),
              "The lift should still go up to floor 2 when called.",
            ],
          ),
        );
      }
      const result = MAIN_CHECKS[flow.m][bug.chk]();
      return result.ok ? result : failCheck(result.m);
    }
    if (globalIndex < mainCount) {
      const check = (MAIN_CHECKS[flow.m] || [])[globalIndex];
      return check ? check() : failCheck("This challenge can’t be checked automatically.");
    }
    const bonusIndex = globalIndex - mainCount,
      firstAt = (BONUS_CHECKS[flow.m] || [])[bonusIndex];
    if (!firstAt) return failCheck("This challenge can’t be checked automatically.");
    const bonusResult = firstAt();
    if (!bonusResult.ok) return bonusResult;
    const also = (BONUS_ALSO[flow.m] || [])[bonusIndex];
    if (also != null) {
      const mainResult = MAIN_CHECKS[flow.m][also]();
      if (!mainResult.ok)
        return failCheck(
          "Your subprograms are there, but the mimic doesn’t work properly yet: " + mainResult.m,
        );
    }
    return passCheck();
  } catch (error) {
    return failCheck("Something went wrong while checking: " + error.message);
  }
}
