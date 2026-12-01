/* FlowByte: KS3 mimic panel (drawing, pop out, labels, paint) and the KS3 run engine (step, run, stop). */

/* mimic */
function mimicDraw() {
  histSched();
  const m = S.mm,
    L =
      m.lamps
        .map((l, i) =>
          l.ic && ICN[l.ic]
            ? lampIcon(l, i)
            : `<circle class="ls" data-o="${l.o}" data-li="${i}" cx="${l.x}" cy="${l.y}" r="${l.r}" fill="${l.c}"${cm && sl == i ? ' stroke="var(--acc)" stroke-width="2.5"' : ""}/>`,
        )
        .join("") +
      m.inps
        .map((i, ix) =>
          i.bg
            ? ""
            : `<circle class="inp" data-i="${i.k}" data-ii="${ix}" cx="${i.x ?? 20 + ix * 30}" cy="${i.y ?? 196}" r="${i.r ?? 7}" stroke="#fff" stroke-width="1.5"/>`,
        )
        .join(""),
    T = lblOn
      ? m.lamps
          .map(
            (l) =>
              `<text class="lt" data-o="${l.o}" data-lc="${l.c}" x="${l.x + ((l.sd ? l.sd == "l" : l.x > 130) ? -1 : 1) * (l.r + 3)}" y="${l.y + 3}" text-anchor="${(l.sd ? l.sd == "l" : l.x > 130) ? "end" : "start"}">${esc(l.lb || l.o)}</text>`,
          )
          .join("") +
        m.inps
          .map((i, ix) => {
            const x = i.x ?? 20 + ix * 30,
              y = i.y ?? 196,
              r = i.r ?? 7,
              Ls = i.sd ? i.sd == "l" : x > 130;
            return `<text class="lt" data-i="${i.k}" x="${x + (Ls ? -1 : 1) * (r + 3)}" y="${y + 3}" text-anchor="${Ls ? "end" : "start"}">${esc(i.k)}</text>`;
          })
          .join("")
      : "";
  $("#mimic").innerHTML =
    `<svg viewBox="0 0 260 210" role="img" aria-label="${esc(m.name)} mimic"${cm ? ' class="cm"' : ""}>${bgOf(S.m)}${m.img ? `<image href="${m.img}" width="260" height="210" preserveAspectRatio="xMidYMid slice"/>` : ""}${L}${T}</svg>`;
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
  $("#mm").value = S.m;
  if ($("#mm").selectedOptions[0]) $("#mm").selectedOptions[0].textContent = S.mm.name;
  $("#mt").textContent = S.mm.name;
  mimicDraw();
  S.mm.inps.forEach((i) => {
    if (i.an && typeof inp[i.k] != "number") inp[i.k] = i.v;
  });
  $("#ins").innerHTML = S.mm.inps
    .filter((i) => !i.auto)
    .map((i) =>
      i.an
        ? `<label class="anl">${esc(i.l)}<input type="range" data-an="${esc(i.k)}" min="${i.min}" max="${i.max}" step="${i.max - i.min > 20 ? 1 : 0.1}" value="${inp[i.k]}" aria-label="${esc(i.l)}"><b data-rv="${esc(i.k)}"></b></label>`
        : `<button data-in="${esc(i.k)}">${esc(i.l)}</button>`,
    )
    .join("");
  document.querySelectorAll("#ins [data-an]").forEach(
    (r) =>
      (r.oninput = () => {
        inp[r.dataset.an] = +r.value;
        paint();
      }),
  );
  {
    const dd = D[S.m];
    if (dd && dd.init) dd.init();
  }
  document.querySelectorAll("[data-in]").forEach(
    (b) =>
      (b.onclick = () => {
        const k = b.dataset.in;
        inp[k] = M().mom.includes(k) ? true : !inp[k];
        paint();
      }),
  );
  paint();
  chRender();
}
function horn() {}
$("#lbl").onchange = (e) => {
  lblOn = e.target.checked;
  $("#lgd").classList.toggle("on", lblOn);
  mimicDraw();
};
let fl = false,
  fd = null,
  rd = null,
  gd = false;
const cl = (v, a, b) => Math.max(a, Math.min(b, v));
function popToggle() {
  const b = $("#mbox");
  if (!fl) {
    const r = b.getBoundingClientRect();
    b.style.left = cl(r.left, 8, innerWidth - 260) + "px";
    b.style.top = cl(r.top, 8, innerHeight - 120) + "px";
    b.style.setProperty("--fw", cl(r.width, 240, innerWidth - 16) + "px");
  } else {
    b.style.left = b.style.top = "";
    b.style.removeProperty("--fw");
  }
  fl = !fl;
  b.classList.toggle("float", fl);
  $("#rz").hidden = !fl;
  $("#rzl").hidden = !fl;
  $("#pop").textContent = fl ? "Dock" : "Pop out";
  mimicDraw();
  layoutAside();
}
$("#pop").onclick = popToggle;
$("#mbox").addEventListener("pointerdown", (ev) => {
  if (!fl) return;
  const b = $("#mbox");
  if (ev.target.closest("#rz")) {
    rd = { x: ev.clientX, w: b.offsetWidth };
    ev.preventDefault();
  } else if (ev.target.closest("#rzl")) {
    rl = { x: ev.clientX, w: b.offsetWidth, l: b.offsetLeft };
    ev.preventDefault();
  } else if (ev.target.closest(".mh") && !ev.target.closest("button")) {
    const r = b.getBoundingClientRect();
    fd = { dx: ev.clientX - r.left, dy: ev.clientY - r.top };
    ev.preventDefault();
  }
});
$("#gut").addEventListener("pointerdown", (ev) => {
  gd = true;
  ev.preventDefault();
});
$("#gut").addEventListener("keydown", (ev) => {
  if (ev.key == "ArrowLeft" || ev.key == "ArrowRight") {
    $("main").style.setProperty(
      "--aw",
      cl(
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
  if (fd) {
    b.style.left = cl(ev.clientX - fd.dx, 0, innerWidth - 80) + "px";
    b.style.top = cl(ev.clientY - fd.dy, 0, innerHeight - 40) + "px";
  }
  if (rd)
    b.style.setProperty(
      "--fw",
      cl(rd.w + ev.clientX - rd.x, 240, innerWidth - b.offsetLeft - 4) + "px",
    );
  if (rl) {
    const w = cl(rl.w - (ev.clientX - rl.x), 240, rl.l + rl.w);
    b.style.setProperty("--fw", w + "px");
    b.style.left = rl.l + rl.w - w + "px";
  }
  if (gd)
    $("main").style.setProperty(
      "--aw",
      cl(innerWidth - 12 - ev.clientX - 5, 240, Math.min(760, innerWidth * 0.7)) + "px",
    );
});
let rl = null;
addEventListener("pointerup", () => {
  fd = rd = rl = null;
  gd = false;
});
$("#mimic").addEventListener("pointerdown", (ev) => {
  const q = ev.target.closest("circle[data-i]");
  if (q && !S.mm.inps.some((i) => i.k == q.dataset.i && (i.an || i.auto))) {
    const k = q.dataset.i;
    inp[k] = M().mom.includes(k) ? true : !inp[k];
    paint();
  }
});
let ss = null,
  sdrag = null,
  di = null;
const col = (c, d) => (/^#[0-9a-fA-F]{3,8}$/.test(c || "") ? c : d),
  num = (v, d) => (v !== "" && v != null && isFinite(+v) ? +v : d),
  nm = (v) =>
    String(v || "")
      .replace(/\W/g, "")
      .slice(0, 24);
function cleanMM(mm, base) {
  const f = mmOf(base);
  if (!mm || typeof mm != "object") return f;
  return {
    ver: num(mm.ver, 0),
    name: String(mm.name || f.name).slice(0, 60),
    lamps: (Array.isArray(mm.lamps) ? mm.lamps : f.lamps)
      .filter((l) => l && nm(l.o))
      .slice(0, 60)
      .map((l) => ({
        o: nm(l.o),
        x: num(l.x, 130),
        y: num(l.y, 100),
        r: cl(num(l.r, 9), 2, 30),
        c: col(l.c, "#30c46b"),
        lb: String(l.lb || "").slice(0, 40),
        ic: ICN[l.ic] ? l.ic : "",
        sd: l.sd == "l" || l.sd == "r" ? l.sd : "",
      })),
    inps: (Array.isArray(mm.inps) ? mm.inps : f.inps)
      .filter((i) => i && nm(i.k))
      .slice(0, 30)
      .map((i) => ({
        k: nm(i.k),
        l: String(i.l || i.k).slice(0, 40),
        mom: !!i.mom,
        ...(i.x != null ? { x: num(i.x, 20), y: num(i.y, 196), r: cl(num(i.r, 7), 2, 30) } : {}),
        ...(i.bg ? { bg: 1 } : {}),
        ...(i.sd == "l" || i.sd == "r" ? { sd: i.sd } : {}),
        ...(i.auto ? { auto: 1 } : {}),
        ...(i.an
          ? (() => {
              const mn = num(i.min, 0),
                mx = Math.max(mn + 1, num(i.max, 100));
              return {
                an: 1,
                min: mn,
                max: mx,
                v: cl(num(i.v, mn), mn, mx),
                u: String(i.u || "").slice(0, 6),
              };
            })()
          : {}),
      })),
    latch: Object.fromEntries(
      Object.entries(mm.latch && typeof mm.latch == "object" ? mm.latch : {})
        .map(([a, b]) => [nm(a), nm(b)])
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
const DLP = Promise.resolve(null);
function paint() {
  horn();
  const AN = new Set(S.mm.inps.filter((i) => i.an).map((i) => i.k));
  document
    .querySelectorAll("#mimic [data-o]")
    .forEach((e) => e.classList.toggle("on", !!out[e.dataset.o]));
  document.querySelectorAll("#mimic [data-i],#ins [data-in]").forEach((e) => {
    const k = e.dataset.i || e.dataset.in;
    e.classList.toggle("on", !AN.has(k) && !!inp[k]);
  });
  document
    .querySelectorAll(
      "#mimic [data-lv],#mimic [data-op],#mimic [data-rd],#ins [data-an],#ins [data-rv]",
    )
    .forEach((e) => {
      const k = e.dataset.lv || e.dataset.op || e.dataset.rd || e.dataset.an || e.dataset.rv,
        i = S.mm.inps.find((q) => q.k == k);
      if (!i || !i.an) return;
      const v = +(inp[k] ?? i.v),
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
      v = ev(e.dataset.ex);
    } catch (x) {}
    e.classList.toggle("on", !!v);
  });
  const dp = D[S.m] && D[S.m].paint;
  if (dp)
    try {
      dp();
    } catch (x) {}
}
function setOut(k, v) {
  out[k] = v;
  const l = M().latch[k];
  if (v && l) inp[l] = false;
  paint();
}
/* engine */
const spd = () => +$("#spd").value;
function halt(m) {
  clearTimeout(run && run.timer);
  run = null;
  st(m || "");
  draw();
}
function stepOnce(force) {
  const C = chartOf(run.ch),
    n = C.n.find((x) => x.id == run.cur);
  if (!n) return halt("A block is missing.");
  if (n.t == "wait") {
    if (!run.until) {
      try {
        doCalc(n);
      } catch (er) {
        return halt(er.message);
      }
      run.until = Date.now() + (n.s * 1000) / spd();
    }
    if (!force && Date.now() < run.until) return;
    run.until = 0;
  } else if (n.t == "out") n.o.forEach((x) => setOut(x.a, x.v));
  else if (n.t == "end") {
    if (!run.stack.length) return halt("Finished.");
    const fr = run.stack.pop();
    run.ch = fr.ch;
    const r = chartOf(fr.ch).e.find((e) => e.f == fr.ret && e.p == "next");
    if (!r) return halt("Stopped: no arrow leaves the subprogram block.");
    run.cur = r.t;
    view();
    draw();
    return;
  } else if (n.t == "sub") {
    const c = chartOf(n.c),
      s0 = c && c.st;
    if (!s0) return halt("Subprogram “" + n.c + "” needs a Start block.");
    if (run.stack.length > 20) return halt("Too many subprograms inside each other.");
    run.stack.push({ ch: run.ch, ret: n.id });
    run.ch = n.c;
    run.cur = s0.id;
    view();
    draw();
    return;
  }
  let tv = 0;
  if (n.t == "dec") {
    try {
      tv =
        n.m == "c" ? ev(n.q || "0") : n.m == "k" ? ev(kq(n)) : (inp[n.i] ? 1 : 0) ^ (n.off ? 1 : 0);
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
  run.cur = e.t;
  draw();
}
function start() {
  const s = S.n.find((n) => n.t == "start" && !n.nm);
  if (!s) return st("Add a Start block first.");
  halt();
  out = {};
  paint();
  vals = {};
  S.vars.forEach((v) => (vals[v.k] = v.v));
  run = { cur: s.id, ch: "Main", stack: [], until: 0 };
  varLive();
  st("Running…");
  draw();
}
function loop() {
  if (!run) return;
  stepOnce();
  if (run) run.timer = setTimeout(loop, 260 / spd());
}
$("#run").onclick = () => {
  start();
  if (run) loop();
};
$("#step").onclick = () => {
  if (!run) {
    start();
    return;
  }
  clearTimeout(run.timer);
  stepOnce(true);
};
$("#stop").onclick = () => {
  halt("Stopped.");
  out = {};
  paint();
};
