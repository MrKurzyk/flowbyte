/* FlowByte: Automatic challenge checking: runs a flowchart in virtual time and checks each challenge. */

/* ---- automatic challenge checking: run the flowchart in "virtual time" ---- */
function virtualRun(evts, dur, opt) {
  opt = opt || {};
  const d = MIMICS[flow.m],
    sv = {
      out: liveOutputs,
      inp: liveInputs,
      vals: varValues,
      simT: simTimer,
      pos: d && d.pos,
      uns: d && d.unsafe,
    },
    BLK = 0.26;
  evts = (evts || []).slice().sort((a, b) => a[0] - b[0]);
  liveOutputs = {};
  liveInputs = {};
  varValues = {};
  simTimer = {};
  flow.vars.forEach((v) => (varValues[v.k] = v.v));
  flow.mm.inps.forEach((i) => {
    if (i.an) liveInputs[i.k] = i.v;
  });
  if (d && d.init) d.init();
  const tr = [],
    snap = () =>
      tr.push({
        t: Math.round(t * 1000) / 1000,
        o: { ...liveOutputs },
        i: { ...liveInputs },
        p: d && d.pos !== undefined ? d.pos : 0,
        u: !!(d && d.unsafe),
      });
  let t = 0,
    ei = 0,
    nsim = 0.25,
    err = null,
    ended = false,
    stack = [],
    ch = "Main",
    cur = null,
    steps = 0;
  const apply = () => {
    while (ei < evts.length && evts[ei][0] <= t + 1e-9) {
      Object.assign(liveInputs, evts[ei][1]);
      ei++;
    }
  };
  const adv = (dt) => {
    const end = t + dt;
    while (t < end - 1e-9) {
      const nx = Math.min(end, nsim, ei < evts.length ? Math.max(t, evts[ei][0]) : Infinity);
      t = nx;
      apply();
      if (t >= nsim - 1e-9) {
        if (d && d.sim && !ended) {
          try {
            const keep = opt.nosim
              ? Object.fromEntries(opt.nosim.map((k) => [k, liveInputs[k]]))
              : null;
            d.sim(0.25, 0.25);
            if (keep) Object.assign(liveInputs, keep);
          } catch (e) {}
        }
        nsim += 0.25;
      }
      snap();
    }
  };
  const setO = (k, v) => {
    liveOutputs[k] = v;
    const l = currentMimic().latch[k];
    if (v && l) liveInputs[l] = false;
  };
  try {
    const s0 = chartOf("Main");
    if (!s0) throw Error("There is no Start block.");
    cur = s0.st.id;
    apply();
    snap();
    while (t < dur && steps < 20000) {
      steps++;
      const n = nodeById(cur);
      if (!n) throw Error("A block is missing.");
      let p = "next";
      if (n.t == "wait") {
        doCalc(n);
        adv(Math.max(0, +n.s || 0));
      } else if (n.t == "out") {
        (n.o || []).forEach((x) => setO(x.a, x.v));
        snap();
      } else if (n.t == "end") {
        if (!stack.length) {
          ended = true;
          adv(Math.max(0, dur - t));
          break;
        }
        const fr = stack.pop();
        ch = fr.ch;
        const r = flow.e.find((e) => e.f == fr.ret && e.p == "next");
        if (!r) throw Error("No arrow leaves the subprogram block.");
        cur = r.t;
        adv(BLK);
        continue;
      } else if (n.t == "sub") {
        const c = chartOf(n.c);
        if (!c) throw Error("There’s no subprogram called “" + n.c + "”.");
        if (stack.length > 20) throw Error("Too many subprograms inside each other.");
        stack.push({ ch, ret: n.id });
        ch = n.c;
        cur = c.st.id;
        adv(BLK);
        continue;
      } else if (n.t == "dec") {
        const tv =
          n.m == "c"
            ? evalExpr(n.q || "0")
            : n.m == "k"
              ? evalExpr(compareExpr(n))
              : (liveInputs[n.i] ? 1 : 0) ^ (n.off ? 1 : 0);
        p = tv ? "yes" : "no";
      }
      const e = flow.e.find((e) => e.f == n.id && e.p == p);
      if (!e)
        throw Error(
          "No arrow leaves “" + label(n) + "”" + (n.t == "dec" ? " (" + p + ")" : "") + ".",
        );
      cur = e.t;
      adv(BLK);
    }
  } catch (x) {
    err = x.message || String(x);
  }
  const R = {
    tr,
    err,
    ended,
    at: (tt) => {
      let r = tr[0];
      for (const s of tr) {
        if (s.t <= tt + 1e-9) r = s;
        else break;
      }
      return r;
    },
    on: (k, tt) => !!R.at(tt).o[k],
    inp: (k, tt) => R.at(tt).i[k],
    span: (k, a, b, v) => {
      v = v === undefined ? true : v;
      return (
        tr.filter((s) => s.t >= a && s.t <= b).every((s) => !!s.o[k] === v) && !!R.at(a).o[k] === v
      );
    },
    dur: (k, a, b) => {
      let x = 0;
      for (let j = 0; j < tr.length; j++) {
        const s = tr[j],
          nt = j + 1 < tr.length ? tr[j + 1].t : b;
        const lo = Math.max(a, s.t),
          hi = Math.min(b, nt);
        if (hi > lo && s.o[k]) x += hi - lo;
      }
      return x;
    },
    rises: (k, a, b) => {
      let c = 0,
        pv = !!R.at(a).o[k];
      for (const s of tr) {
        if (s.t <= a || s.t > b) continue;
        const v = !!s.o[k];
        if (v && !pv) c++;
        pv = v;
      }
      return c;
    },
    first: (k, a, b, v) => {
      v = v === undefined ? true : v;
      if (!!R.at(a).o[k] === v) return a;
      for (const s of tr) {
        if (s.t > a && s.t <= b && !!s.o[k] === v) return s.t;
      }
      return null;
    },
    firstI: (k, a, b) => {
      for (const s of tr) {
        if (s.t >= a && s.t <= b && s.i[k]) return s.t;
      }
      return null;
    },
    periods: (k, a, b) => {
      const r = [];
      let st = null;
      for (let j = 0; j < tr.length; j++) {
        const s = tr[j];
        if (s.t < a || s.t > b) continue;
        const v = !!s.o[k];
        if (v && st === null) st = s.t;
        if (!v && st !== null) {
          r.push(s.t - st);
          st = null;
        }
      }
      return r;
    },
    ever: (f, a, b) => tr.some((s) => s.t >= a && s.t <= b && f(s)),
  };
  liveOutputs = sv.out;
  liveInputs = sv.inp;
  varValues = sv.vals;
  simTimer = sv.simT;
  if (d && "pos" in d) d.pos = sv.pos;
  if (d && "unsafe" in d) d.unsafe = sv.uns;
  return R;
}
const usesSub = (nm) =>
  chartList().some((c) => c.name == nm) && flow.n.some((n) => n.t == "sub" && n.c == nm);
const subIn = (outer, inner) => {
  const c = chartList().find((c) => c.name == outer);
  return !!c && connectedBlocks(c.st.id).some((n) => n.t == "sub" && n.c == inner);
};
const passCheck = () => ({ ok: true }),
  failCheck = (m) => ({ ok: false, m });
const needAll = (...a) => {
  for (const [c, m] of a) if (!c) return failCheck(m);
  return passCheck();
};
const unlessError = (R, f) => (R.err ? failCheck("Your flowchart stopped: " + R.err) : f());
const fastEnough = (R, k, a, b, max) => {
  const f = R.first(k, a, b);
  return f !== null && f - a <= max;
};
const MAIN_CHECKS = {
  light: [
    () => {
      const R = virtualRun([], 4);
      return unlessError(R, () =>
        needAll(
          [R.on("Lamp", 2), "The Lamp isn’t switched ON."],
          [R.ended, "Add an End block after switching the Lamp ON."],
        ),
      );
    },
    () => {
      const R = virtualRun([[0, { NightSensor: true }]], 12);
      return unlessError(R, () => {
        const p = R.periods("Lamp", 0, 12);
        return needAll(
          [R.rises("Lamp", 0, 12) >= 4, "The lamp should keep flashing on and off."],
          [
            p.length && p.every((x) => x > 0.7 && x < 1.6),
            "Each flash should last about 1 second.",
          ],
          [!R.ended, "The flashing should go on forever, with no End block."],
        );
      });
    },
    () => {
      const R = virtualRun(
        [
          [6, { NightSensor: true }],
          [16, { NightSensor: false }],
        ],
        24,
      );
      return unlessError(R, () =>
        needAll(
          [R.dur("Lamp", 0, 6) < 0.3, "The lamp should stay off during the day."],
          [R.rises("Lamp", 6, 16) >= 3, "The lamp should flash when NightSensor is ON."],
          [R.dur("Lamp", 18.5, 24) < 0.3, "The lamp should stop flashing when day comes."],
        ),
      );
    },
    () => {
      const R = virtualRun([[0, { NightSensor: true }]], 30);
      return unlessError(R, () => {
        const f = R.first("Foghorn", 0, 30);
        const p = R.periods("Foghorn", 0, 30);
        return needAll(
          [f !== null, "The Foghorn never comes on."],
          [
            f === null ||
              R.rises("Lamp", 0, f) == 3 ||
              (R.on("Lamp", 0) && R.rises("Lamp", 0, f) == 2),
            "There should be 3 flashes before the foghorn.",
          ],
          [
            p.length && p.every((x) => x > 1.6 && x < 2.8),
            "The foghorn should sound for about 2 seconds.",
          ],
          [R.rises("Foghorn", 0, 30) >= 2, "The pattern should repeat."],
        );
      });
    },
    () => {
      const R = virtualRun([[0, { NightSensor: true }]], 30);
      return unlessError(R, () => {
        const p = R.periods("Lamp", 0, 30);
        let gap = 0,
          last = null;
        R.tr.forEach((s) => {
          if (s.o.Lamp) {
            if (last !== null) gap = Math.max(gap, s.t - last);
            last = null;
          } else if (last === null) last = s.t;
        });
        return needAll(
          [
            p.filter((x) => x < 1.1).length >= 4,
            "Make quick flashes (shorter than the normal 1 second flash).",
          ],
          [gap >= 2.5, "Leave a gap of about 3 seconds between groups of flashes."],
          [R.rises("Foghorn", 0, 30) >= 1, "Sound the Foghorn as part of the pattern."],
        );
      });
    },
  ],
  cross: [
    () => {
      const R = virtualRun([], 3);
      return unlessError(R, () =>
        needAll(
          [R.on("GreenLight", 2), "The cars should see a green light."],
          [R.on("RedMan", 2), "The people should see the red man."],
        ),
      );
    },
    () => {
      const R = virtualRun(
        [
          [1, { CrossButton: true }],
          [20, { CrossButton: true }],
        ],
        30,
      );
      return unlessError(R, () => {
        const ta = R.first("AmberLight", 0, 30),
          tr_ = ta === null ? null : R.first("RedLight", ta, 30),
          tg = tr_ === null ? null : R.first("GreenLight", tr_, 30);
        return needAll(
          [ta !== null && R.ever((s) => s.o.GreenLight, 0, ta), "Go from green to amber."],
          [tr_ !== null, "After amber, show red."],
          [tg !== null, "After red, go back to green."],
          [R.dur("AmberLight", 0, 30) >= 1.4, "Wait about 2 seconds on each colour."],
        );
      });
    },
    () => {
      const R = virtualRun([[8, { CrossButton: true }]], 16);
      return unlessError(R, () =>
        needAll(
          [R.span("GreenLight", 1, 8), "Keep the cars on green until the button is pressed."],
          [R.dur("AmberLight", 0, 8) == 0, "Don’t change the lights before the button is pressed."],
          [
            fastEnough(R, "AmberLight", 8, 16, 4),
            "When the button is pressed, the lights should change.",
          ],
        ),
      );
    },
    () => {
      const R = virtualRun([[3, { CrossButton: true }]], 30);
      return unlessError(R, () => {
        const gm = R.first("GreenMan", 3, 30),
          bad = R.ever((s) => s.o.GreenMan && (s.o.GreenLight || s.o.AmberLight), 0, 30),
          ra = gm === null ? false : R.ever((s) => s.o.RedLight && s.o.AmberLight, gm, 30),
          p = R.periods("GreenMan", 0, 30);
        return needAll(
          [gm !== null, "Show the green man after the cars stop."],
          [!bad, "Danger! The green man must only show when the cars are on red."],
          [p.length && Math.max(...p) >= 4, "Show the green man for about 5 seconds."],
          [gm === null || R.first("RedMan", gm, 30) !== null, "Bring the red man back afterwards."],
          [ra, "Show red and amber together before green."],
          [gm === null || R.first("GreenLight", gm, 30) !== null, "Go back to green at the end."],
        );
      });
    },
    () => {
      const R = virtualRun([[3, { CrossButton: true }]], 32);
      return unlessError(R, () => {
        const gm = R.first("GreenMan", 3, 32);
        return needAll(
          [gm !== null, "Show the green man after the cars stop."],
          [
            !R.ever((s) => s.o.GreenMan && (s.o.GreenLight || s.o.AmberLight), 0, 32),
            "Danger! The green man must only show when the cars are on red.",
          ],
          [
            gm !== null && R.rises("GreenMan", gm - 0.01, 32) >= 5,
            "Flash the green man on and off 4 times before the red man comes back.",
          ],
        );
      });
    },
  ],
  green: [
    () => {
      const R = virtualRun(
        [
          [0, { Temperature: 10, SoilMoisture: 60 }],
          [4, { Temperature: 25 }],
        ],
        7,
      );
      return unlessError(R, () =>
        needAll(
          [fastEnough(R, "Heater", 0, 4, 2), "Switch the Heater ON when it is below 18 °C."],
          [
            R.first("Heater", 4, 7, false) !== null && !R.on("Heater", 6.5),
            "Switch the Heater OFF when it is warm enough.",
          ],
        ),
      );
    },
    () => {
      const R = virtualRun(
        [
          [0, { Temperature: 30, SoilMoisture: 60 }],
          [4, { Temperature: 22 }],
          [8, { Temperature: 10 }],
        ],
        12,
      );
      return unlessError(R, () =>
        needAll(
          [fastEnough(R, "Fan", 0, 4, 2), "Switch the Fan ON when it is above 26 °C."],
          [!R.on("Fan", 7.5), "Switch the Fan OFF when it cools down."],
          [
            R.on("Heater", 11.5) && !R.on("Fan", 11.5),
            "When it is cold, the heater should be on and the fan off.",
          ],
        ),
      );
    },
    () => {
      const R = virtualRun([[0, { Temperature: 22, SoilMoisture: 20 }]], 6);
      return unlessError(R, () =>
        needAll([
          fastEnough(R, "Sprinkler", 0, 6, 3),
          "Switch the Sprinkler ON when the soil moisture is below 40%.",
        ]),
      );
    },
    () => {
      const ev_ = [];
      for (let x = 0; x < 25; x += 0.5) ev_.push([x, { SoilMoisture: 10, Temperature: 22 }]);
      const R = virtualRun(ev_, 25);
      return unlessError(R, () => {
        const p = R.periods("Sprinkler", 0, 25);
        let gaps = [],
          last = null;
        R.tr.forEach((s) => {
          if (!s.o.Sprinkler) {
            if (last === null) last = s.t;
          } else if (last !== null) {
            if (last > 0.5) gaps.push(s.t - last);
            last = null;
          }
        });
        return needAll(
          [p.length >= 2, "Keep watering in bursts while the soil is dry."],
          [p.every((x) => x > 2.4 && x < 3.8), "Water for about 3 seconds at a time."],
          [gaps.length && gaps.every((x) => x >= 4.4), "Wait about 5 seconds between waterings."],
        );
      });
    },
    () => {
      const ev_ = [];
      for (let x = 0; x < 20; x += 0.5) ev_.push([x, { SoilMoisture: 60, Temperature: 35 }]);
      const R = virtualRun(ev_, 20);
      return unlessError(R, () => {
        const p = R.periods("Sprinkler", 0, 20);
        return needAll(
          [R.dur("Fan", 0, 20) > 15, "Keep the Fan ON in a heatwave."],
          [p.length >= 1, "Water the plants as well when it is above 30 °C."],
          [p.every((x) => x > 1.4 && x < 2.9), "Water for about 2 seconds."],
        );
      });
    },
  ],
  carpark: [
    () => {
      const R = virtualRun([], 3);
      return unlessError(R, () =>
        needAll(
          [R.on("RedLight", 2), "Switch the RedLight ON."],
          [!R.on("BarrierUp", 2), "Keep the barrier down."],
          [!R.on("FullSign", 2), "Keep the FULL sign off."],
        ),
      );
    },
    () => {
      const R = virtualRun(
        [
          [3, { CarSensor: true }],
          [3.5, { TicketButton: true }],
        ],
        16,
      );
      return unlessError(R, () => {
        const u = R.first("BarrierUp", 0, 16);
        return needAll(
          [R.dur("BarrierUp", 0, 3) == 0, "Keep the barrier down until a car arrives."],
          [u !== null && u <= 6, "Lift the barrier when a car arrives."],
          [
            !R.ever((s) => s.o.BarrierUp && !s.o.GreenLight, 0, 16),
            "Show green while the barrier is up.",
          ],
          [
            u !== null && R.first("BarrierUp", u, 16, false) !== null,
            "Lower the barrier again afterwards.",
          ],
          [
            R.on("RedLight", 15.5) && !R.on("BarrierUp", 15.5),
            "Go back to red with the barrier down.",
          ],
        );
      });
    },
    () => {
      const R = virtualRun(
        [
          [1, { CarSensor: true }],
          [5, { TicketButton: true }],
        ],
        9,
      );
      return unlessError(R, () =>
        needAll(
          [
            R.dur("BarrierUp", 0, 5) == 0,
            "Don’t lift the barrier until the ticket button is pressed.",
          ],
          [
            fastEnough(R, "BarrierUp", 5, 9, 2.5),
            "Lift the barrier once the ticket button is pressed.",
          ],
        ),
      );
    },
    () => {
      const R = virtualRun(
        [
          [1, { CarSensor: true }],
          [1.5, { TicketButton: true }],
          [8, { CarSensor: false }],
        ],
        13,
        { nosim: ["CarSensor"] },
      );
      return unlessError(R, () => {
        const u = R.first("BarrierUp", 1, 5);
        return needAll(
          [u !== null, "Lift the barrier for the car."],
          [
            u !== null && R.span("BarrierUp", u + 0.3, 8),
            "Keep the barrier up while the car is still there.",
          ],
          [!R.on("BarrierUp", 12.5), "Lower the barrier about 1 second after the car has gone."],
        );
      });
    },
    () => {
      const R = virtualRun(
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
      return unlessError(R, () =>
        needAll(
          [
            fastEnough(R, "FullSign", 0, 7, 2),
            "Switch the FULL sign ON when the car park is full.",
          ],
          [R.dur("BarrierUp", 0, 7) == 0, "Don’t let cars in when the car park is full."],
          [!R.on("FullSign", 9.5), "Switch the FULL sign OFF when there is space."],
          [R.first("BarrierUp", 7, 13) !== null, "Let cars in again when there is space."],
        ),
      );
    },
  ],
  doors: [
    () => {
      const R = virtualRun([[1, { OutsideSensor: true }]], 10);
      return unlessError(R, () => {
        const o = R.first("DoorMotor", 1, 10),
          p = R.periods("DoorMotor", 0, 10);
        return needAll(
          [o !== null && o <= 3, "Open the doors when someone is outside."],
          [p.length && p[0] >= 2.4, "Keep the doors open for about 3 seconds."],
          [!R.on("DoorMotor", 9.8), "Close the doors afterwards."],
        );
      });
    },
    () => {
      const R = virtualRun([[1, { InsideSensor: true }]], 10);
      return unlessError(R, () =>
        needAll(
          [fastEnough(R, "DoorMotor", 1, 10, 2), "Open the doors for people inside the shop too."],
          [!R.on("DoorMotor", 9.8), "Close the doors afterwards."],
        ),
      );
    },
    () => {
      const R = virtualRun(
        [
          [1, { OutsideSensor: true }],
          [12, { InsideSensor: true }],
        ],
        22,
      );
      return unlessError(R, () => {
        const bad = R.tr.filter((s) => !!s.o.DoorMotor !== !!s.o.WarningLight).length;
        return needAll(
          [
            R.dur("WarningLight", 0, 22) > 1,
            "Switch the WarningLight ON while the doors are open.",
          ],
          [R.dur("DoorMotor", 0, 22) > 1, "Open the doors when someone arrives."],
          [bad <= 2, "The WarningLight should be ON exactly when the doors are open."],
        );
      });
    },
    () => {
      const R = virtualRun(
        [
          [1, { OutsideSensor: true }],
          [7, { OutsideSensor: false }],
        ],
        12,
        { nosim: ["OutsideSensor", "InsideSensor"] },
      );
      return unlessError(R, () =>
        needAll(
          [R.span("DoorMotor", 3, 7), "Keep the doors open while someone is still there."],
          [R.on("DoorMotor", 8.4), "Wait about 2 seconds after everyone has gone before closing."],
          [!R.on("DoorMotor", 11.8), "Close the doors once everyone has gone."],
        ),
      );
    },
    () => {
      const R = virtualRun(
        [
          [1, { OutsideSensor: true }],
          [7, { OutsideSensor: false }],
        ],
        12,
        { nosim: ["OutsideSensor", "InsideSensor"] },
      );
      return unlessError(R, () =>
        needAll(
          [R.span("DoorMotor", 3, 7), "Keep the doors open while someone is still there."],
          [
            R.rises("WarningLight", 2, 7.5) >= 2,
            "Flash the WarningLight every half a second while the doors are open.",
          ],
          [!R.on("DoorMotor", 11.8), "Close the doors once everyone has gone."],
        ),
      );
    },
  ],
  alarm: [
    () => {
      const R = virtualRun(
        [
          [1, { AlarmSet: true }],
          [5, { AlarmSet: false }],
        ],
        8,
      );
      return unlessError(R, () =>
        needAll(
          [fastEnough(R, "ArmedLight", 1, 5, 2), "Switch the ArmedLight ON when the alarm is set."],
          [!R.on("ArmedLight", 7.5), "Switch the ArmedLight OFF when the alarm is not set."],
        ),
      );
    },
    () => {
      const A = virtualRun([[1, { DoorSensor: true }]], 6),
        B = virtualRun(
          [
            [1, { AlarmSet: true }],
            [3, { DoorSensor: true }],
          ],
          18,
        );
      return unlessError(A, () =>
        unlessError(B, () =>
          needAll(
            [A.dur("Siren", 0, 6) == 0, "Don’t sound the siren when the alarm isn’t set."],
            [
              B.first("Siren", 3, 18) !== null,
              "Switch the Siren ON when the door opens while the alarm is set.",
            ],
          ),
        ),
      );
    },
    () => {
      const R = virtualRun(
        [
          [1, { AlarmSet: true }],
          [3, { MotionSensor: true }],
        ],
        18,
      );
      return unlessError(R, () =>
        needAll(
          [R.first("Siren", 3, 18) !== null, "Switch the Siren ON when someone moves inside."],
          [R.dur("Siren", 0, 3) == 0, "Don’t sound the siren before anything happens."],
        ),
      );
    },
    () => {
      const R = virtualRun(
        [
          [1, { AlarmSet: true }],
          [2, { DoorSensor: true }],
          [24, { AlarmSet: false }],
        ],
        30,
      );
      return unlessError(R, () => {
        const f = R.first("Siren", 2, 24);
        return needAll(
          [f !== null, "Sound the siren when someone breaks in."],
          [f !== null && R.rises("Siren", f - 0.01, 24) >= 3, "Make the siren flash on and off."],
          [f !== null && R.on("Lights", f + 0.5), "Switch the Lights ON as well."],
          [
            R.dur("Siren", 26, 30) == 0 && !R.on("Lights", 29.5),
            "Switch everything OFF when the alarm is unset.",
          ],
        );
      });
    },
    () => {
      const A = virtualRun(
          [
            [1, { AlarmSet: true }],
            [2, { DoorSensor: true }],
          ],
          18,
        ),
        B = virtualRun(
          [
            [1, { AlarmSet: true }],
            [2, { DoorSensor: true }],
            [6, { AlarmSet: false }],
          ],
          18,
        );
      return unlessError(A, () =>
        unlessError(B, () =>
          needAll(
            [A.dur("Siren", 0, 11) == 0, "Wait about 10 seconds before sounding the siren."],
            [
              A.first("Siren", 11, 18) !== null,
              "Sound the siren if the alarm is still set after the wait.",
            ],
            [B.dur("Siren", 0, 18) == 0, "Don’t sound the siren if the alarm was unset in time."],
          ),
        ),
      );
    },
  ],
  wash: [
    () => {
      const A = virtualRun(
          [
            [1, { StartButton: true }],
            [3, { DoorClosed: true }],
          ],
          6,
        ),
        B = virtualRun([[0, { DoorClosed: true }]], 4);
      return unlessError(A, () =>
        unlessError(B, () =>
          needAll(
            [A.dur("DoorLock", 0, 3) == 0, "Don’t lock the door while it is open."],
            [
              A.first("DoorLock", 3, 6) !== null,
              "Lock the door when it is shut and Start has been pressed.",
            ],
            [B.dur("DoorLock", 0, 4) == 0, "Wait for the Start button before locking."],
          ),
        ),
      );
    },
    () => {
      const R = virtualRun(
        [
          [0, { DoorClosed: true }],
          [0.5, { StartButton: true }],
        ],
        20,
      );
      return unlessError(R, () => {
        const f = R.first("WaterValve", 0, 20),
          hi = R.tr.find((s) => s.i.WaterLevel >= 80);
        return needAll(
          [f !== null, "Switch the WaterValve ON to fill the drum."],
          [
            hi && !R.on("WaterValve", hi.t + 1.2),
            "Switch the WaterValve OFF when the water reaches 80%.",
          ],
          [!R.ever((s) => s.i.WaterLevel >= 95, 0, 20), "Don’t overfill the drum."],
        );
      });
    },
    () => {
      const R = virtualRun(
        [
          [0, { DoorClosed: true }],
          [0.5, { StartButton: true }],
        ],
        40,
      );
      return unlessError(R, () => {
        const h = R.first("Heater", 0, 40),
          hot = R.tr.find((s) => s.i.Temperature >= 40);
        return needAll(
          [h !== null, "Switch the Heater ON to warm the water."],
          [hot, "Heat the water to 40 °C."],
          [hot && !R.on("Heater", hot.t + 1.2), "Switch the Heater OFF at 40 °C."],
          [
            !R.ever((s) => s.o.Heater && s.o.WaterValve, 0, 40),
            "Fill the drum before you start heating.",
          ],
        );
      });
    },
    () => {
      const R = virtualRun(
        [
          [0, { DoorClosed: true }],
          [0.5, { StartButton: true }],
        ],
        60,
      );
      return unlessError(R, () => {
        const m = R.periods("DrumMotor", 0, 60),
          pm = R.first("DrainPump", 0, 60);
        return needAll(
          [
            m.length >= 1 && m[0] >= 4.4 && m[0] <= 6.5,
            "Spin the drum (DrumMotor) for about 5 seconds.",
          ],
          [pm !== null, "Switch the DrainPump ON to drain the water."],
          [R.at(59).i.WaterLevel <= 5, "Drain the water until it is 5% or less."],
          [
            !R.on("DrainPump", 59.5) && !R.on("DoorLock", 59.5),
            "Then switch the pump OFF and unlock the door.",
          ],
        );
      });
    },
    () => {
      const R = virtualRun(
        [
          [0, { DoorClosed: true }],
          [0.5, { StartButton: true }],
        ],
        100,
      );
      return unlessError(R, () =>
        needAll(
          [R.rises("WaterValve", 0, 100) >= 2, "Fill the drum a second time for the rinse."],
          [R.rises("DrumMotor", 0, 100) >= 2, "Spin a second time."],
          [R.rises("DrainPump", 0, 100) >= 2, "Drain a second time."],
          [R.rises("Heater", 0, 100) == 1, "Only heat the water once; the rinse uses cold water."],
          [!R.on("DoorLock", 99.5), "Unlock the door at the end."],
        ),
      );
    },
  ],
  lift: [
    () => {
      const R = virtualRun([], 6);
      return unlessError(R, () => {
        const p = R.periods("Doors", 0, 6);
        return needAll(
          [R.first("Doors", 0, 6) !== null, "Open the doors (Doors ON)."],
          [
            p.length && p[0] >= 1.5 && p[0] <= 3,
            "Keep them open for about 2 seconds, then close them.",
          ],
        );
      });
    },
    () => {
      const R = virtualRun([[1, { Call2: true }]], 22);
      return unlessError(R, () => {
        const a = R.tr.find((s) => s.i.LiftAt2 && s.t > 1);
        return needAll(
          [a, "Go up to floor 2 when someone calls from there."],
          [a && !R.on("MotorUp", a.t + 1.2), "Stop the motor when the lift reaches floor 2."],
          [a && R.first("Doors", a.t, a.t + 4) !== null, "Open the doors when the lift arrives."],
        );
      });
    },
    () => {
      const R = virtualRun(
        [
          [1, { Call2: true }],
          [20, { CallG: true }],
        ],
        42,
      );
      return unlessError(R, () => {
        const a = R.tr.find((s) => s.i.LiftAtG && s.t > 20 && !s.o.MotorDown);
        return needAll(
          [R.ever((s) => s.p > 1.5, 0, 20), "First make the lift go up to floor 2 (challenge 2)."],
          [a, "Come back down to G when someone calls from there."],
          [a && R.first("Doors", a.t, a.t + 4) !== null, "Open the doors when the lift arrives."],
        );
      });
    },
    () => {
      const R = virtualRun(
        [
          [1, { Call1: true }],
          [16, { Call2: true }],
          [32, { Call1: true }],
        ],
        48,
      );
      return unlessError(R, () => {
        const a = R.tr.find(
            (s) => s.i.LiftAt1 && s.t > 1 && s.t < 16 && !s.o.MotorUp && !s.o.MotorDown,
          ),
          b = R.tr.find((s) => s.i.LiftAt1 && s.t > 32 && !s.o.MotorUp && !s.o.MotorDown);
        return needAll(
          [a, "Go up from G and stop at floor 1."],
          [a && R.first("Doors", a.t, a.t + 4) !== null, "Open the doors at floor 1."],
          [b, "From floor 2, come down and stop at floor 1."],
        );
      });
    },
    () => {
      const R = virtualRun(
        [
          [1, { Call2: true }],
          [18, { CallG: true }],
          [36, { Call1: true }],
          [50, { Call2: true }],
          [66, { Call1: true }],
        ],
        82,
      );
      return unlessError(R, () => {
        const stop = (k, a, b) => R.tr.find((s) => s.i[k] && s.t > a && s.t < b && s.o.Doors);
        return needAll(
          [stop("LiftAt2", 1, 18), "Answer the call from floor 2."],
          [stop("LiftAtG", 18, 36), "Answer the call from G."],
          [stop("LiftAt1", 36, 50), "Answer the call from floor 1 (going up)."],
          [stop("LiftAt2", 50, 66), "Answer the call from floor 2 again."],
          [stop("LiftAt1", 66, 82), "Answer the call from floor 1 (going down)."],
          [
            !R.ever((s) => s.o.Doors && (s.o.MotorUp || s.o.MotorDown), 0, 82),
            "Danger! The lift must never move with the doors open.",
          ],
        );
      });
    },
  ],
  rail: [
    () => {
      const R = virtualRun([], 3);
      return unlessError(R, () =>
        needAll(
          [!R.on("BarrierDown", 2), "Keep the barrier up when no train is coming."],
          [
            !R.on("Amber", 2) && !R.on("RedLeft", 2) && !R.on("RedRight", 2),
            "Keep all the lights off when no train is coming.",
          ],
        ),
      );
    },
    () => {
      const R = virtualRun([[1, { SendTrain: true }]], 30);
      return unlessError(R, () =>
        needAll(
          [
            R.first("BarrierDown", 0, 30) !== null,
            "Lower the barrier when a train is on the line.",
          ],
          [
            !R.ever((s) => s.u, 0, 30),
            "Danger! The barrier must be down before the train reaches the road.",
          ],
          [!R.on("BarrierDown", 29.5), "Raise the barrier again once the train has gone."],
        ),
      );
    },
    () => {
      const R = virtualRun([[1, { SendTrain: true }]], 30);
      return unlessError(R, () => {
        const bd = R.first("BarrierDown", 0, 30),
          a = R.first("Amber", 0, 30);
        return needAll(
          [a !== null, "Show the Amber light first."],
          [
            bd !== null && a !== null && R.dur("Amber", a, bd) >= 2.4,
            "Keep the Amber light on for about 3 seconds before the barrier comes down.",
          ],
          [
            !R.ever((s) => s.u, 0, 30),
            "Danger! The barrier must be down before the train reaches the road.",
          ],
        );
      });
    },
    () => {
      const R = virtualRun([[1, { SendTrain: true }]], 30);
      return unlessError(R, () => {
        const bd = R.first("BarrierDown", 0, 30) || 0,
          up = bd ? R.first("BarrierDown", bd, 30, false) || 30 : 30;
        return needAll(
          [bd > 0, "Lower the barrier when a train is coming."],
          [
            !R.ever((s) => s.o.RedLeft && s.o.RedRight, 0, 30),
            "Flash the lights one after the other, not both at once.",
          ],
          [
            R.rises("RedLeft", bd, up) >= 4 && R.rises("RedRight", bd, up) >= 4,
            "Keep flashing RedLeft and RedRight while the barrier is down.",
          ],
          [
            !R.ever((s) => s.u, 0, 30),
            "Danger! The barrier must be down before the train reaches the road.",
          ],
        );
      });
    },
    () => {
      const R = virtualRun(
        [
          [1, { SendTrain: true }],
          [32, { SendTrain: true }],
        ],
        62,
      );
      return unlessError(R, () =>
        needAll(
          [
            !R.ever((s) => s.u, 0, 62),
            "Danger! The barrier must be down before each train reaches the road.",
          ],
          [
            !R.on("BarrierDown", 30) && !R.on("RedLeft", 30) && !R.on("RedRight", 30),
            "After the first train, raise the barrier and switch the red lights off.",
          ],
          [
            R.first("BarrierDown", 31, 62) !== null,
            "Lower the barrier again for the second train.",
          ],
          [
            !R.on("BarrierDown", 61.5) && !R.on("RedLeft", 61.5) && !R.on("RedRight", 61.5),
            "After the second train, open the crossing again.",
          ],
        ),
      );
    },
  ],
};
const BONUS_CHECKS = {
  light: [
    () => needAll([usesSub("Flash"), "Make a subprogram called Flash and use it."]),
    () =>
      needAll(
        [usesSub("Flash"), "Use your Flash subprogram."],
        [usesSub("SoundFoghorn"), "Make a subprogram called SoundFoghorn and use it."],
      ),
  ],
  cross: [
    () => needAll([usesSub("FlashGreenMan"), "Make a subprogram called FlashGreenMan and use it."]),
    () =>
      needAll(
        [usesSub("StopCars"), "Make a subprogram called StopCars and use it."],
        [usesSub("StartCars"), "Make a subprogram called StartCars and use it."],
      ),
  ],
  green: [
    () => needAll([usesSub("Heating"), "Make a subprogram called Heating and use it."]),
    () =>
      needAll([
        usesSub("Heating") && usesSub("Watering"),
        "Use both Heating and Watering subprograms.",
      ]),
  ],
  carpark: [
    () => needAll([usesSub("LetCarIn"), "Make a subprogram called LetCarIn and use it."]),
    () => {
      const R = virtualRun(
        [
          [1, { CarSensor: true }],
          [1.5, { TicketButton: true }],
        ],
        14,
      );
      return needAll(
        [subIn("LetCarIn", "FlashGreen"), "Use FlashGreen inside LetCarIn."],
        [R.rises("GreenLight", 0, 14) >= 3, "FlashGreen should flash the GreenLight 3 times."],
      );
    },
  ],
  doors: [() => needAll([usesSub("OpenDoors"), "Make a subprogram called OpenDoors and use it."])],
  alarm: [
    () => needAll([usesSub("SoundAlarm"), "Make a subprogram called SoundAlarm and use it."]),
    () =>
      needAll(
        [usesSub("EntryDelay"), "Make a subprogram called EntryDelay and use it."],
        [usesSub("SoundAlarm"), "Use SoundAlarm after EntryDelay."],
      ),
  ],
  wash: [
    () =>
      needAll(
        [usesSub("Fill"), "Make a subprogram called Fill and use it."],
        [usesSub("Spin"), "Make a subprogram called Spin and use it."],
        [usesSub("Drain"), "Make a subprogram called Drain and use it."],
      ),
    () => {
      const c = (k) => flow.n.filter((n) => n.t == "sub" && n.c == k).length;
      return needAll(
        [
          usesSub("Fill") && usesSub("Spin") && usesSub("Drain"),
          "Use your Fill, Spin and Drain subprograms.",
        ],
        [
          c("Fill") >= 2 || c("Drain") >= 2,
          "Use the subprograms twice: once to wash and once to rinse.",
        ],
      );
    },
  ],
  lift: [
    () =>
      needAll(
        [usesSub("GoToG"), "Make a subprogram called GoToG and use it."],
        [usesSub("GoTo2"), "Make a subprogram called GoTo2 and use it."],
      ),
    () => needAll([usesSub("GoTo1"), "Make a subprogram called GoTo1 and use it."]),
  ],
  rail: [
    () => needAll([usesSub("FlashReds"), "Make a subprogram called FlashReds and use it."]),
    () =>
      needAll(
        [usesSub("CloseCrossing"), "Make a subprogram called CloseCrossing and use it."],
        [usesSub("OpenCrossing"), "Make a subprogram called OpenCrossing and use it."],
      ),
  ],
};
/* bonus challenges also need the matching main behaviour to still work */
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
function checkChallenge(gi) {
  const L = MAIN_CHALLENGES[flow.m] || [],
    n = L.length;
  try {
    if (flow.n.length < 2) return failCheck("Build your flowchart first, then check it.");
    const nn = n + (BONUS_CHALLENGES[flow.m] || []).length;
    if (gi >= nn) {
      const g = (BUG_CHALLENGES[flow.m] || [])[gi - nn];
      if (!g) return failCheck("This can’t be checked automatically.");
      if (g.chk == "liftSafe") {
        const R = virtualRun(
          [
            [1, { Call2: true }],
            [20, { CallG: true }],
          ],
          40,
        );
        return unlessError(R, () =>
          needAll(
            [
              !R.ever((s) => s.o.Doors && (s.o.MotorUp || s.o.MotorDown), 0, 40),
              "The lift still moves with its doors open.",
            ],
            [
              R.ever((s) => s.p > 1.5, 0, 20),
              "The lift should still go up to floor 2 when called.",
            ],
          ),
        );
      }
      const r = MAIN_CHECKS[flow.m][g.chk]();
      return r.ok ? r : failCheck(r.m);
    }
    if (gi < n) {
      const f = (MAIN_CHECKS[flow.m] || [])[gi];
      return f ? f() : failCheck("This challenge can’t be checked automatically.");
    }
    const b = gi - n,
      f = (BONUS_CHECKS[flow.m] || [])[b];
    if (!f) return failCheck("This challenge can’t be checked automatically.");
    const r = f();
    if (!r.ok) return r;
    const also = (BONUS_ALSO[flow.m] || [])[b];
    if (also != null) {
      const r2 = MAIN_CHECKS[flow.m][also]();
      if (!r2.ok)
        return failCheck(
          "Your subprograms are there, but the mimic doesn’t work properly yet: " + r2.m,
        );
    }
    return passCheck();
  } catch (e) {
    return failCheck("Something went wrong while checking: " + e.message);
  }
}
