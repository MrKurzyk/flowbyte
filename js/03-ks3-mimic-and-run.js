/* FlowByte: KS3 mimic panel (drawing, pop out, labels, paint) and the KS3 run engine (step, run, stop). */

/* mimic */
function mimicDraw() {
  histSched();
  const m = flow.mm,
    L =
      m.lamps
        .map((l, i) =>
          l.ic && LAMP_ICONS[l.ic]
            ? lampIcon(l, i)
            : `<circle class="ls" data-o="${l.o}" data-li="${i}" cx="${l.x}" cy="${l.y}" r="${l.r}" fill="${l.c}"${customiseMode && selectedLamp == i ? ' stroke="var(--acc)" stroke-width="2.5"' : ""}/>`,
        )
        .join("") +
      m.inps
        .map((i, ix) =>
          i.bg
            ? ""
            : `<circle class="inp" data-i="${i.k}" data-ii="${ix}" cx="${i.x ?? 20 + ix * 30}" cy="${i.y ?? 196}" r="${i.r ?? 7}" stroke="#fff" stroke-width="1.5"/>`,
        )
        .join(""),
    T = showLabels
      ? m.lamps
          .map(
            (l) =>
              `<text class="lt" data-o="${l.o}" data-lc="${l.c}" x="${l.x + ((l.sd ? l.sd == "l" : l.x > 130) ? -1 : 1) * (l.r + 3)}" y="${l.y + 3}" text-anchor="${(l.sd ? l.sd == "l" : l.x > 130) ? "end" : "start"}">${escapeHtml(l.lb || l.o)}</text>`,
          )
          .join("") +
        m.inps
          .map((i, ix) => {
            const x = i.x ?? 20 + ix * 30,
              y = i.y ?? 196,
              r = i.r ?? 7,
              Ls = i.sd ? i.sd == "l" : x > 130;
            return `<text class="lt" data-i="${i.k}" x="${x + (Ls ? -1 : 1) * (r + 3)}" y="${y + 3}" text-anchor="${Ls ? "end" : "start"}">${escapeHtml(i.k)}</text>`;
          })
          .join("")
      : "";
  $("#mimic").innerHTML =
    `<svg viewBox="0 0 260 210" role="img" aria-label="${escapeHtml(m.name)} mimic"${customiseMode ? ' class="cm"' : ""}>${mimicBackground(flow.m)}${m.img ? `<image href="${m.img}" width="260" height="210" preserveAspectRatio="xMidYMid slice"/>` : ""}${L}${T}</svg>`;
  $("#mimic")
    .querySelectorAll("text.lt")
    .forEach((t) => {
      const b = t.getBBox(),
        r = document.createElementNS("http://www.w3.org/2000/svg", "rect");
      r.setAttribute("class", t.dataset.i ? "lb in" : "lb");
      if (t.dataset.o) r.setAttribute("data-o", t.dataset.o);
      if (t.dataset.i) r.setAttribute("data-i", t.dataset.i);
      r.setAttribute("x", b.x - 3.5);
      r.setAttribute("y", b.y - 2);
      r.setAttribute("width", b.width + 7);
      r.setAttribute("height", b.height + 4);
      r.setAttribute("rx", t.dataset.i ? (b.height + 4) / 2 : 2);
      if (t.dataset.lc) r.style.stroke = t.dataset.lc;
      t.before(r);
    });
  paint();
  fitAside();
}
function mimicSetup() {
  $("#mm").value = flow.m;
  if ($("#mm").selectedOptions[0]) $("#mm").selectedOptions[0].textContent = flow.mm.name;
  $("#mt").textContent = flow.mm.name;
  mimicDraw();
  flow.mm.inps.forEach((i) => {
    if (i.an && typeof liveInputs[i.k] != "number") liveInputs[i.k] = i.v;
  });
  $("#ins").innerHTML = flow.mm.inps
    .filter((i) => !i.auto)
    .map((i) =>
      i.an
        ? `<label class="anl">${escapeHtml(i.l)}<input type="range" data-an="${escapeHtml(i.k)}" min="${i.min}" max="${i.max}" step="${i.max - i.min > 20 ? 1 : 0.1}" value="${liveInputs[i.k]}" aria-label="${escapeHtml(i.l)}"><b data-rv="${escapeHtml(i.k)}"></b></label>`
        : `<button data-in="${escapeHtml(i.k)}">${escapeHtml(i.l)}</button>`,
    )
    .join("");
  document.querySelectorAll("#ins [data-an]").forEach(
    (r) =>
      (r.oninput = () => {
        liveInputs[r.dataset.an] = +r.value;
        paint();
      }),
  );
  {
    const dd = MIMICS[flow.m];
    if (dd && dd.init) dd.init();
  }
  document.querySelectorAll("[data-in]").forEach(
    (b) =>
      (b.onclick = () => {
        const k = b.dataset.in;
        liveInputs[k] = currentMimic().mom.includes(k) ? true : !liveInputs[k];
        paint();
      }),
  );
  paint();
  renderChallenges();
}
function horn() {}
$("#lbl").onchange = (e) => {
  showLabels = e.target.checked;
  $("#lgd").classList.toggle("on", showLabels);
  mimicDraw();
};
let mimicFloating = false,
  floatDrag = null,
  resizeRight = null,
  gripDragging = false;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
function popToggle() {
  const b = $("#mbox");
  if (!mimicFloating) {
    const r = b.getBoundingClientRect();
    b.style.left = clamp(r.left, 8, innerWidth - 260) + "px";
    b.style.top = clamp(r.top, 8, innerHeight - 120) + "px";
    b.style.setProperty("--fw", clamp(r.width, 240, innerWidth - 16) + "px");
  } else {
    b.style.left = b.style.top = "";
    b.style.removeProperty("--fw");
  }
  mimicFloating = !mimicFloating;
  b.classList.toggle("float", mimicFloating);
  $("#rz").hidden = !mimicFloating;
  $("#rzl").hidden = !mimicFloating;
  $("#pop").textContent = mimicFloating ? "Dock" : "Pop out";
  mimicDraw();
  layoutAside();
}
$("#pop").onclick = popToggle;
$("#mbox").addEventListener("pointerdown", (ev) => {
  if (!mimicFloating) return;
  const b = $("#mbox");
  if (ev.target.closest("#rz")) {
    resizeRight = { x: ev.clientX, w: b.offsetWidth };
    ev.preventDefault();
  } else if (ev.target.closest("#rzl")) {
    resizeLeft = { x: ev.clientX, w: b.offsetWidth, l: b.offsetLeft };
    ev.preventDefault();
  } else if (ev.target.closest(".mh") && !ev.target.closest("button")) {
    const r = b.getBoundingClientRect();
    floatDrag = { dx: ev.clientX - r.left, dy: ev.clientY - r.top };
    ev.preventDefault();
  }
});
$("#gut").addEventListener("pointerdown", (ev) => {
  gripDragging = true;
  ev.preventDefault();
});
$("#gut").addEventListener("keydown", (ev) => {
  if (ev.key == "ArrowLeft" || ev.key == "ArrowRight") {
    $("main").style.setProperty(
      "--aw",
      clamp(
        $("aside").offsetWidth + (ev.key == "ArrowLeft" ? 20 : -20),
        240,
        Math.min(760, innerWidth * 0.7),
      ) + "px",
    );
    ev.preventDefault();
  }
});
addEventListener("pointermove", (ev) => {
  const b = $("#mbox");
  if (floatDrag) {
    b.style.left = clamp(ev.clientX - floatDrag.dx, 0, innerWidth - 80) + "px";
    b.style.top = clamp(ev.clientY - floatDrag.dy, 0, innerHeight - 40) + "px";
  }
  if (resizeRight)
    b.style.setProperty(
      "--fw",
      clamp(resizeRight.w + ev.clientX - resizeRight.x, 240, innerWidth - b.offsetLeft - 4) + "px",
    );
  if (resizeLeft) {
    const w = clamp(resizeLeft.w - (ev.clientX - resizeLeft.x), 240, resizeLeft.l + resizeLeft.w);
    b.style.setProperty("--fw", w + "px");
    b.style.left = resizeLeft.l + resizeLeft.w - w + "px";
  }
  if (gripDragging)
    $("main").style.setProperty(
      "--aw",
      clamp(innerWidth - 12 - ev.clientX - 5, 240, Math.min(760, innerWidth * 0.7)) + "px",
    );
});
let resizeLeft = null;
addEventListener("pointerup", () => {
  floatDrag = resizeRight = resizeLeft = null;
  gripDragging = false;
});
$("#mimic").addEventListener("pointerdown", (ev) => {
  const q = ev.target.closest("circle[data-i]");
  if (q && !flow.mm.inps.some((i) => i.k == q.dataset.i && (i.an || i.auto))) {
    const k = q.dataset.i;
    liveInputs[k] = currentMimic().mom.includes(k) ? true : !liveInputs[k];
    paint();
  }
});
let lampSnapshot = null,
  sensorDrag = null,
  dragInputIndex = null;
const safeColour = (c, d) => (/^#[0-9a-fA-F]{3,8}$/.test(c || "") ? c : d),
  safeNumber = (v, d) => (v !== "" && v != null && isFinite(+v) ? +v : d),
  safeName = (v) =>
    String(v || "")
      .replace(/\W/g, "")
      .slice(0, 24);
function cleanMM(mm, base) {
  const f = mimicModel(base);
  if (!mm || typeof mm != "object") return f;
  return {
    ver: safeNumber(mm.ver, 0),
    name: String(mm.name || f.name).slice(0, 60),
    lamps: (Array.isArray(mm.lamps) ? mm.lamps : f.lamps)
      .filter((l) => l && safeName(l.o))
      .slice(0, 60)
      .map((l) => ({
        o: safeName(l.o),
        x: safeNumber(l.x, 130),
        y: safeNumber(l.y, 100),
        r: clamp(safeNumber(l.r, 9), 2, 30),
        c: safeColour(l.c, "#30c46b"),
        lb: String(l.lb || "").slice(0, 40),
        ic: LAMP_ICONS[l.ic] ? l.ic : "",
        sd: l.sd == "l" || l.sd == "r" ? l.sd : "",
      })),
    inps: (Array.isArray(mm.inps) ? mm.inps : f.inps)
      .filter((i) => i && safeName(i.k))
      .slice(0, 30)
      .map((i) => ({
        k: safeName(i.k),
        l: String(i.l || i.k).slice(0, 40),
        mom: !!i.mom,
        ...(i.x != null
          ? { x: safeNumber(i.x, 20), y: safeNumber(i.y, 196), r: clamp(safeNumber(i.r, 7), 2, 30) }
          : {}),
        ...(i.bg ? { bg: 1 } : {}),
        ...(i.sd == "l" || i.sd == "r" ? { sd: i.sd } : {}),
        ...(i.auto ? { auto: 1 } : {}),
        ...(i.an
          ? (() => {
              const mn = safeNumber(i.min, 0),
                mx = Math.max(mn + 1, safeNumber(i.max, 100));
              return {
                an: 1,
                min: mn,
                max: mx,
                v: clamp(safeNumber(i.v, mn), mn, mx),
                u: String(i.u || "").slice(0, 6),
              };
            })()
          : {}),
      })),
    latch: Object.fromEntries(
      Object.entries(mm.latch && typeof mm.latch == "object" ? mm.latch : {})
        .map(([a, b]) => [safeName(a), safeName(b)])
        .filter(([a, b]) => a && b),
    ),
    sh: [],
    img:
      typeof mm.img == "string" &&
      /^data:image\/(png|jpeg|webp|gif);base64,[A-Za-z0-9+\/=]+$/.test(mm.img)
        ? mm.img
        : "",
  };
}
const DONE_PROMISE = Promise.resolve(null);
function paint() {
  horn();
  const AN = new Set(flow.mm.inps.filter((i) => i.an).map((i) => i.k));
  document
    .querySelectorAll("#mimic [data-o]")
    .forEach((e) => e.classList.toggle("on", !!liveOutputs[e.dataset.o]));
  document.querySelectorAll("#mimic [data-i],#ins [data-in]").forEach((e) => {
    const k = e.dataset.i || e.dataset.in;
    e.classList.toggle("on", !AN.has(k) && !!liveInputs[k]);
  });
  document
    .querySelectorAll(
      "#mimic [data-lv],#mimic [data-op],#mimic [data-rd],#ins [data-an],#ins [data-rv]",
    )
    .forEach((e) => {
      const k = e.dataset.lv || e.dataset.op || e.dataset.rd || e.dataset.an || e.dataset.rv,
        i = flow.mm.inps.find((q) => q.k == k);
      if (!i || !i.an) return;
      const v = +(liveInputs[k] ?? i.v),
        f = Math.max(0, Math.min(1, (v - i.min) / (i.max - i.min || 1)));
      if (e.dataset.lv) {
        const b = +e.dataset.b,
          t = +e.dataset.t;
        e.setAttribute("y", b - (b - t) * f);
        e.setAttribute("height", (b - t) * f);
      } else if (e.dataset.op) e.setAttribute("opacity", f);
      else if (e.dataset.an) {
        if (document.activeElement !== e) e.value = v;
      } else e.textContent = Math.round(v) + (i.u || "");
    });
  document.querySelectorAll("#mimic [data-ex]").forEach((e) => {
    let v = 0;
    try {
      v = evalExpr(e.dataset.ex);
    } catch (x) {}
    e.classList.toggle("on", !!v);
  });
  const dp = MIMICS[flow.m] && MIMICS[flow.m].paint;
  if (dp)
    try {
      dp();
    } catch (x) {}
}
function setOut(k, v) {
  liveOutputs[k] = v;
  const l = currentMimic().latch[k];
  if (v && l) liveInputs[l] = false;
  paint();
}
/* engine */
const spd = () => +$("#spd").value;
function halt(m) {
  clearTimeout(ks3Run && ks3Run.timer);
  ks3Run = null;
  setStatus(m || "");
  draw();
}
function stepOnce(force) {
  const C = chartOf(ks3Run.ch),
    n = C.n.find((x) => x.id == ks3Run.cur);
  if (!n) return halt("A block is missing.");
  if (n.t == "wait") {
    if (!ks3Run.until) {
      try {
        doCalc(n);
      } catch (er) {
        return halt(er.message);
      }
      ks3Run.until = Date.now() + (n.s * 1000) / spd();
    }
    if (!force && Date.now() < ks3Run.until) return;
    ks3Run.until = 0;
  } else if (n.t == "out") n.o.forEach((x) => setOut(x.a, x.v));
  else if (n.t == "end") {
    if (!ks3Run.stack.length) return halt("Finished.");
    const fr = ks3Run.stack.pop();
    ks3Run.ch = fr.ch;
    const r = chartOf(fr.ch).e.find((e) => e.f == fr.ret && e.p == "next");
    if (!r) return halt("Stopped: no arrow leaves the subprogram block.");
    ks3Run.cur = r.t;
    showCurrentChart();
    draw();
    return;
  } else if (n.t == "sub") {
    const c = chartOf(n.c),
      s0 = c && c.st;
    if (!s0) return halt("Subprogram “" + n.c + "” needs a Start block.");
    if (ks3Run.stack.length > 20) return halt("Too many subprograms inside each other.");
    ks3Run.stack.push({ ch: ks3Run.ch, ret: n.id });
    ks3Run.ch = n.c;
    ks3Run.cur = s0.id;
    showCurrentChart();
    draw();
    return;
  }
  let tv = 0;
  if (n.t == "dec") {
    try {
      tv =
        n.m == "c"
          ? evalExpr(n.q || "0")
          : n.m == "k"
            ? evalExpr(compareExpr(n))
            : (liveInputs[n.i] ? 1 : 0) ^ (n.off ? 1 : 0);
    } catch (er) {
      return halt(er.message);
    }
  }
  const p = n.t == "dec" ? (tv ? "yes" : "no") : "next",
    e = C.e.find((e) => e.f == n.id && e.p == p);
  if (!e)
    return halt(
      "Stopped: no arrow leaves “" + label(n) + "”" + (n.t == "dec" ? " (" + p + ")" : "") + ".",
    );
  ks3Run.cur = e.t;
  draw();
}
function start() {
  const s = flow.n.find((n) => n.t == "start" && !n.nm);
  if (!s) return setStatus("Add a Start block first.");
  halt();
  liveOutputs = {};
  paint();
  varValues = {};
  flow.vars.forEach((v) => (varValues[v.k] = v.v));
  ks3Run = { cur: s.id, ch: "Main", stack: [], until: 0 };
  varLive();
  setStatus("Running…");
  draw();
}
function loop() {
  if (!ks3Run) return;
  stepOnce();
  if (ks3Run) ks3Run.timer = setTimeout(loop, 260 / spd());
}
$("#run").onclick = () => {
  start();
  if (ks3Run) loop();
};
$("#step").onclick = () => {
  if (!ks3Run) {
    start();
    return;
  }
  clearTimeout(ks3Run.timer);
  stepOnce(true);
};
$("#stop").onclick = () => {
  halt("Stopped.");
  liveOutputs = {};
  paint();
};
