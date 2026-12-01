/* FlowByte: KS3 flowchart editor: drawing blocks and arrows, arrow routing, tidy up, variables, the block edit pop-up, selecting, dragging and joining. */

const LAMP =
  /<circle class="ls" data-o="(\w+)" cx="([\d.]+)" cy="([\d.]+)" r="([\d.]+)" fill="(#\w+)"\/>/g;
const IPOS = (s) => {
  const o = {};
  for (const m of s.matchAll(/data-i="(\w+)" cx="([\d.]+)" cy="([\d.]+)" r="([\d.]+)"/g))
    o[m[1]] = [+m[2], +m[3], +m[4]];
  return o;
};
function mmOf(k) {
  const d = D[k];
  return {
    ver: 3,
    name: d.name,
    lamps: [...d.svg.matchAll(LAMP)].map((m) => ({
      o: m[1],
      x: +m[2],
      y: +m[3],
      r: +m[4],
      c: m[5],
      lb: "",
      ic: (d.icons || {})[m[1]] || "",
      sd: (d.lside || {})[m[1]] || "",
    })),
    inps: Object.entries(d.inp).map(([q, l], ix) => {
      const p = IPOS(d.svg)[q];
      return {
        k: q,
        l,
        mom: d.mom.includes(q),
        ...(p ? { x: p[0], y: p[1], r: p[2], bg: 1 } : { x: 20 + ix * 30, y: 196, r: 7 }),
        ...(d.ana && d.ana[q] ? { an: 1, ...d.ana[q] } : {}),
        ...(d.iside && d.iside[q] ? { sd: d.iside[q] } : {}),
        ...(d.auto && d.auto.includes(q) ? { auto: 1 } : {}),
      };
    }),
    latch: { ...d.latch },
    sh: [],
    img: "",
  };
}
const bgOf = (k) => D[k].svg.replace(LAMP, "");
const ICN = {
  stand: `<circle cy="-6.5" r="2.4"/><path d="M-2.8-3.6h5.6v6.4h-1.2v6.4h-1.4v-5h-.4v5h-1.4v-6.4h-1.2z"/>`,
  walk: `<circle cx="1" cy="-6.8" r="2.4"/><path d="M.6-3.4L-.4 2.6L-3 8.6M-.4 2.6L2.6 8.6M.4-2.6L-3.2.4M.4-2.6L3.8.2" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`,
  horn: `<path d="M-6-2.5h3l4.5-4v13l-4.5-4h-3z"/><path d="M3.5-3a4 4 0 0 1 0 6M5.5-5.5a7.5 7.5 0 0 1 0 11" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>`,
  gear: `<g class="gs"><circle r="5.4" fill="none" stroke="currentColor" stroke-width="3.4" stroke-dasharray="2.1 2"/><circle r="2.2"/></g>`,
};
function lampIcon(l, i) {
  return `<g data-o="${l.o}" data-li="${i}" transform="translate(${l.x} ${l.y}) scale(${l.r / 9})"><rect x="-9" y="-11" width="18" height="22" rx="3" fill="#15181d"${cm && sl == i ? ' stroke="var(--acc)" stroke-width="2.5"' : ""}/><g class="ls" data-o="${l.o}" fill="currentColor" style="color:${l.c}">${ICN[l.ic]}</g></g>`;
}
const byId = (i) => S.n.find((n) => n.id == i),
  M = () => {
    const m = S.mm;
    return {
      name: m.name,
      out: [...new Set(m.lamps.map((l) => l.o))],
      inp: Object.fromEntries(m.inps.map((i) => [i.k, i.l])),
      mom: m.inps.filter((i) => i.mom).map((i) => i.k),
      latch: m.latch || {},
    };
  },
  esc = (s) =>
    String(s).replace(
      /[&<>"]/g,
      (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c],
    );
const label = (n) =>
  n.t == "start"
    ? n.nm || "Start"
    : n.t == "end"
      ? "End"
      : n.t == "out"
        ? n.o.map((x) => x.a + " " + (x.v ? "ON" : "OFF")).join(", ")
        : n.t == "wait"
          ? lines(n).join("; ")
          : n.t == "sub"
            ? n.c
            : decText(n);
const OPS = { "<": "<", ">": ">", "=": "=", "!=": "≠", "<=": "≤", ">=": "≥" },
  kq = (n) => `${n.cv} ${n.co == "=" ? "==" : n.co || "<"} ${+n.cx || 0}`,
  decText = (n) =>
    n.m == "k"
      ? `Is ${n.cv} ${OPS[n.co] || n.co} ${+n.cx || 0}?`
      : n.m == "c"
        ? `Is ${n.q || "…"}?`
        : `Is ${n.i} ${n.off ? "OFF" : "ON"}?`,
  wrap2 = (t) => {
    if (t.length <= 13) return [t];
    const md = t.length / 2;
    let i = -1,
      b = 1e9;
    for (let k = 0; k < t.length; k++)
      if (t[k] == " " && Math.abs(k - md) < b) {
        b = Math.abs(k - md);
        i = k;
      }
    return i < 0 ? [t] : [t.slice(0, i), t.slice(i + 1)];
  };
const st = (m) => ($("#st").textContent = m);
const hh = (n) =>
    n.t == "dec" || n.t == "gD"
      ? Math.ceil(Math.max(60, 24 + 18 * lines(n).length) / 10) * 10
      : n.t == "out" || n.t == "wait" || n.t == "gP" || n.t == "gIO" || n.t == "gS" || n.t == "gF"
        ? Math.max(H, Math.ceil((18 + 14 * lines(n).length) / 10) * 10)
        : H,
  lines = (n) =>
    n.t && n.t[0] == "g"
      ? gLines(n)
      : n.t == "out" || n.t == "wait"
        ? wrapL(lines0(n), 17, 8)
        : lines0(n),
  lines0 = (n) =>
    n.t == "out"
      ? n.o.map((x) => x.a + " " + (x.v ? "ON" : "OFF"))
      : n.t == "wait"
        ? [
            ...(n.calc || []).map((c) => c.v + " = " + c.x),
            ...(n.s > 0 || !(n.calc || []).length ? ["Wait " + n.s + " s"] : []),
          ]
        : n.t == "dec"
          ? wrap2(label(n))
          : [label(n)];
function build(k, ex) {
  const d = D[k],
    B = ex ? d : { n: ["s start @0,0"], e: [] };
  return {
    m: k,
    act: "Main",
    cs: {},
    vars: [],
    mm: mmOf(k),
    n: B.n.map((s) => {
      const p = s.split(" "),
        [c, r] = p.pop().slice(1).split(",").map(Number),
        [id, t, a, b] = p,
        o = { id, t, x: 60 + c * G, y: 40 + r * R };
      if (t == "out") {
        o.o = [];
        for (let i = 2; i < p.length; i += 2) o.o.push({ a: p[i], v: p[i + 1] == "1" });
      }
      if (t == "wait") o.s = +a;
      if (t == "dec") o.i = a;
      if (t == "cond") {
        o.t = "dec";
        const mt = a.match(/^(\w+)(<=|>=|!=|<|>|=)(-?[\d.]+)$/);
        if (mt) {
          o.m = "k";
          o.cv = mt[1];
          o.co = mt[2];
          o.cx = +mt[3];
        } else {
          o.m = "c";
          o.q = a;
        }
      }
      return o;
    }),
    e: B.e.map((s) => {
      const [l, t] = s.split(">"),
        [f, p] = l.split(".");
      return { f, p: { y: "yes", n: "no" }[p] || "next", t };
    }),
  };
}
const bez = (a, c, d, b) => `M${a}C${c} ${d} ${b}`;
const rc = { k: "", v: [] };
function routes() {
  const ck =
    W +
    "|" +
    S.n.map((n) => n.id + "," + n.x + "," + n.y + "," + hh(n) + (n.fl ? "f" : "")).join(";") +
    "|" +
    S.e.map((e) => e.f + "." + e.p + ">" + e.t).join(";");
  if (ck == rc.k) return rc.v;
  const key = (x, y) => x * 4096 + y,
    blk = new Set(),
    near = new Set();
  let mx = 0,
    my = 0;
  S.n.forEach((n) => {
    const h = hh(n);
    mx = Math.max(mx, n.x + W);
    my = Math.max(my, n.y + h);
    for (let x = Math.floor((n.x - 5) / 10) + 1; x * 10 < n.x + W + 5; x++)
      for (let y = Math.floor((n.y - 5) / 10) + 1; y * 10 < n.y + h + 5; y++) blk.add(key(x, y));
  });
  blk.forEach((k) => {
    const x = Math.floor(k / 4096),
      y = k % 4096;
    for (const [dx, dy] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ]) {
      const q = key(x + dx, y + dy);
      if (!blk.has(q)) near.add(q);
    }
  });
  const NX = Math.ceil(mx / 10) + 12,
    NY = Math.ceil(my / 10) + 12,
    dist = new Float64Array(NX * NY * 4),
    prev = new Int32Array(NX * NY * 4),
    stamp = new Int32Array(NX * NY * 4);
  let gen = 0;
  const uh = new Map(),
    uv = new Map(),
    uhN = new Set(),
    uvN = new Set(),
    res = new Array(S.e.length).fill(""),
    DX = [0, 1, 0, -1],
    DY = [-1, 0, 1, 0],
    hp = [];
  const push = (it) => {
      hp.push(it);
      let k = hp.length - 1;
      while (k > 0) {
        const p = (k - 1) >> 1;
        if (hp[p][0] <= hp[k][0]) break;
        [hp[p], hp[k]] = [hp[k], hp[p]];
        k = p;
      }
    },
    pop = () => {
      const top = hp[0],
        last = hp.pop();
      if (hp.length) {
        hp[0] = last;
        let k = 0;
        for (;;) {
          const l = 2 * k + 1,
            r = l + 1;
          let m = k;
          if (l < hp.length && hp[l][0] < hp[m][0]) m = l;
          if (r < hp.length && hp[r][0] < hp[m][0]) m = r;
          if (m == k) break;
          [hp[m], hp[k]] = [hp[k], hp[m]];
          k = m;
        }
      }
      return top;
    };
  const score = (i) => {
    const e = S.e[i],
      f = byId(e.f),
      t = byId(e.t);
    if (!f || !t) return 1e9;
    const back = t.y <= f.y;
    return (
      (back ? 1e5 : 0) + (e.p == "next" ? 0 : 200) + Math.abs(t.x - f.x) + Math.abs(t.y - f.y) / 4
    );
  };
  const order = S.e.map((e, i) => i).sort((a, b) => score(a) - score(b));
  const inc = {},
    gOff = new Array(S.e.length).fill(0);
  S.e.forEach((e, i) => {
    (inc[e.t] = inc[e.t] || []).push(i);
  });
  if (0)
    for (const tid in inc) {
      const L = inc[tid],
        tn = byId(tid);
      if (L.length < 2 || !tn) continue;
      const kx = (i) => {
        const e = S.e[i],
          f = byId(e.f);
        if (!f) return 0;
        const px = e.p != "next" && (e.p == "no") != !!f.fl ? f.x + W : f.x + W / 2;
        return tn.y <= f.y ? -1e6 + px : px;
      };
      L.sort((a, b) => kx(a) - kx(b));
      const room = tn.t == "dec" || tn.t == "gD" ? W * 0.45 : W - 30,
        sp = Math.max(10, Math.min(20, Math.floor(room / (L.length - 1) / 10) * 10));
      L.forEach((ei, k) => (gOff[ei] = Math.round(((k - (L.length - 1) / 2) * sp) / 10) * 10));
      const st0 = L.find((i) => {
        const e = S.e[i],
          f = byId(e.f);
        return f && f.y < tn.y && e.p == "next" && f.x == tn.x;
      });
      if (st0 !== undefined) {
        const c = L.reduce((a, b) => (Math.abs(gOff[b]) < Math.abs(gOff[a]) ? b : a));
        [gOff[st0], gOff[c]] = [gOff[c], gOff[st0]];
      }
    }
  const mark = (m, k, t) => {
    let s = m.get(k);
    if (!s) m.set(k, (s = new Set()));
    s.add(t);
  };
  for (const ei of order) {
    const e = S.e[ei],
      f = byId(e.f),
      t = byId(e.t);
    if (!f || !t) continue;
    let sd = 2,
      P = [f.x + W / 2, f.y + hh(f)];
    if (e.p != "next" && (e.p == "no") != !!f.fl) {
      sd = 1;
      P = [f.x + W, f.y + hh(f) / 2];
    }
    const s = [Math.round(P[0] / 10) + DX[sd], Math.round(P[1] / 10) + DY[sd]],
      off = gOff[ei],
      g = [Math.round((t.x + W / 2 + off) / 10), Math.round(t.y / 10) - 1],
      T = [
        t.x + W / 2 + off,
        t.y + (t.t == "dec" || t.t == "gD" ? ((Math.abs(off) / (W / 2)) * hh(t)) / 2 : 0),
      ],
      sk = key(s[0], s[1]),
      gk = key(g[0], g[1]),
      back = t.y <= f.y,
      ok = (x, y) =>
        x >= 1 &&
        y >= 1 &&
        x < NX &&
        y < NY &&
        x >= bx0 &&
        x <= bx1 &&
        y >= by0 &&
        y <= by1 &&
        (!blk.has(key(x, y)) || key(x, y) == sk || key(x, y) == gk);
    gen++;
    hp.length = 0;
    const bx0 = Math.min(s[0], g[0]) - 30,
      bx1 = Math.max(s[0], g[0]) + 30,
      by0 = Math.min(s[1], g[1]) - 30,
      by1 = Math.max(s[1], g[1]) + 30;
    const i0 = (s[1] * NX + s[0]) * 4 + sd;
    dist[i0] = 0;
    stamp[i0] = gen;
    prev[i0] = -1;
    push([Math.abs(s[0] - g[0]) + Math.abs(s[1] - g[1]), i0, 0]);
    let fin = -1;
    while (hp.length) {
      const [, i, gc] = pop();
      if (gc > dist[i]) continue;
      const d = i & 3,
        c = i >> 2,
        x = c % NX,
        y = (c / NX) | 0;
      if (x == g[0] && y == g[1]) {
        fin = i;
        break;
      }
      for (let nd = 0; nd < 4; nd++) {
        if (nd == (d + 2) % 4) continue;
        const nx = x + DX[nd],
          ny = y + DY[nd];
        if (!(nx >= bx0 && nx <= bx1 && ny >= by0 && ny <= by1) || !ok(nx, ny)) continue;
        const k = key(nx, ny),
          hz = nd % 2 == 1;
        let c2 = gc + 1 + (nd != d ? 4 : 0);
        const same = (hz ? uh : uv).get(k),
          cross = (hz ? uv : uh).get(k),
          mine = same && same.size == 1 && same.has(e.t);
        if (same && !mine) c2 += 9;
        else if (cross && !mine) c2 += 1.5;
        if (!mine && (hz ? uhN : uvN).has(k)) c2 += 2.5;
        if (near.has(k) && k != gk && k != sk) c2 += 3;
        if (back && nx * 10 > T[0] + 10) c2 += 1.2;
        const j = (ny * NX + nx) * 4 + nd;
        if (stamp[j] != gen || c2 < dist[j]) {
          stamp[j] = gen;
          dist[j] = c2;
          prev[j] = i;
          push([c2 + Math.abs(nx - g[0]) + Math.abs(ny - g[1]), j, c2]);
        }
      }
    }
    if (fin < 0) {
      res[ei] = "M" + P.join(",") + "L" + T.join(",");
      continue;
    }
    const cells = [];
    for (let i = fin, gd = 0; i >= 0 && gd < 20000; i = prev[i], gd++) {
      const c = i >> 2;
      cells.push([c % NX, (c / NX) | 0]);
    }
    cells.reverse();
    for (let i = 1; i < cells.length; i++) {
      const a = cells[i - 1],
        b = cells[i],
        hz = a[1] == b[1];
      for (const q of [a, b]) {
        mark(hz ? uh : uv, key(q[0], q[1]), e.t);
        if (hz) {
          uhN.add(key(q[0], q[1] - 1));
          uhN.add(key(q[0], q[1] + 1));
        } else {
          uvN.add(key(q[0] - 1, q[1]));
          uvN.add(key(q[0] + 1, q[1]));
        }
      }
    }
    const pts = [P, ...cells.map((c) => [c[0] * 10, c[1] * 10]), T].filter(
      (p, i, a) =>
        !(
          i &&
          i < a.length - 1 &&
          ((a[i - 1][0] == p[0] && p[0] == a[i + 1][0]) ||
            (a[i - 1][1] == p[1] && p[1] == a[i + 1][1]))
        ),
    );
    res[ei] = "M" + pts.map((p) => p.join(",")).join("L");
  }
  rc.k = ck;
  rc.v = res;
  return res;
}
function tidy() {
  const ch = chartList().sort((a, b) => (b.name == "Main") - (a.name == "Main"));
  if (!ch.length && S.n.length) ch.push({ name: "", st: S.n[0] });
  const pos = {},
    seen = new Set();
  let cb = 0;
  for (const c of ch) {
    if (seen.has(c.st.id)) continue;
    const used = new Set();
    let mc = 0;
    const Q = [[c.st.id, 0, 0]];
    seen.add(c.st.id);
    let qi = 0;
    const place = (id, cc, r) => {
      while (used.has(cc + "," + r)) cc++;
      pos[id] = [cb + cc, r];
      used.add(cc + "," + r);
      mc = Math.max(mc, cc);
      return cc;
    };
    while (qi < Q.length) {
      const [id, c0, r] = Q[qi++],
        cc = place(id, c0, r);
      const nf = byId(id).fl,
        rt = (e) => e.p != "next" && (e.p == "no") != !!nf;
      S.e
        .filter((e) => e.f == id)
        .sort((a, b) => rt(a) - rt(b))
        .forEach((e) => {
          if (!seen.has(e.t) && byId(e.t)) {
            seen.add(e.t);
            Q.push([e.t, rt(e) ? cc + 1 : cc, r + 1]);
          }
        });
    }
    cb += mc + 2;
  }
  let k = 0;
  S.n
    .filter((n) => !seen.has(n.id))
    .forEach((n) => {
      pos[n.id] = [cb + (k % 3), Math.floor(k / 3)];
      k++;
    });
  const rh = [];
  S.n.forEach((n) => {
    const r = pos[n.id][1];
    rh[r] = Math.max(rh[r] || 0, hh(n));
  });
  const ry = [];
  let y = 40;
  for (let i = 0; i < rh.length; i++) {
    ry[i] = y;
    y += Math.max(rh[i] || H, H) + 50;
  }
  S.n.forEach((n) => {
    const p = pos[n.id];
    n.x = (GC ? 70 : 60) + p[0] * G;
    n.y = ry[p[1]];
  });
  draw();
}
$("#tidy").onclick = tidy;
$("#clr").onclick = () => {
  halt();
  if (GC) {
    gStop();
    S.n = [{ id: "s", t: "gT", tx: "Start", x: 30, y: 40 }];
    S.e = [];
    S.cs = {};
    $("#code").value = "";
    edSync();
  } else {
    S.n = [{ id: "s", t: "start", x: 60, y: 40 }];
    S.e = [];
    S.cs = {};
  }
  sel = null;
  ms = new Set();
  pend = null;
  rc.k = "";
  draw();
  insp();
  st("Cleared. Press Undo if you didn’t mean to.");
};
let simT = {};
setInterval(() => {
  if (!run) {
    simT = {};
    return;
  }
  const f = D[S.m] && D[S.m].sim;
  if (f) {
    f(0.25 * spd(), 0.25);
    paint();
  }
}, 250);
if ($("#ex")) $("#ex").onclick = () => {
  if (GC) {
    gExample();
    return;
  }
  if (S.act != "Main") goChart("Main");
  halt();
  out = {};
  paint();
  const b = build(S.m, true);
  S.n = b.n;
  S.e = b.e;
  sel = null;
  ms = new Set();
  pend = null;
  draw();
  insp();
  tabs();
  st("Example loaded. Press Run to try it.");
};
const fnName = (c) => (c == "Main" ? "run" : "sub_" + c),
  chartNames = () => chartList().map((c) => c.name),
  chartOf = (nm) => {
    const c = chartList().find((c) => c.name == nm);
    return c ? { n: S.n, e: S.e, st: c.st } : undefined;
  };
function goChart(nm) {
  return;
  S.cs[S.act] = { n: S.n, e: S.e };
  const c = S.cs[nm];
  delete S.cs[nm];
  S.act = nm;
  S.n = c.n;
  S.e = c.e;
  sel = null;
  ms = new Set();
  pend = null;
  box = null;
  draw();
  insp();
  tabs();
}
function view() {
  if (run) goChart(run.ch);
}
let vals = {};
const RES = ["and", "or", "not", "true", "false", "min", "max", "abs", "round", "int", "rand"];
function tok(s) {
  const t = [],
    re = /\s*(?:(\d+\.?\d*|\.\d+)|([A-Za-z_]\w*)|(==|!=|<=|>=|&&|\|\||[-+*\/%(),<>!=]))/y;
  let m,
    i = 0;
  s = String(s);
  while (i < s.length) {
    re.lastIndex = i;
    m = re.exec(s);
    if (!m) {
      if (/^\s*$/.test(s.slice(i))) break;
      throw Error("Can’t read “" + s.slice(i).trim().slice(0, 12) + "” in “" + s + "”");
    }
    i = re.lastIndex;
    t.push(m[1] !== undefined ? { n: +m[1] } : m[2] ? { id: m[2] } : { o: m[3] });
  }
  return t;
}
function ev(s) {
  const T = tok(s),
    V =
      Object.keys(vals).length || !S.vars.length
        ? vals
        : Object.fromEntries(S.vars.map((v) => [v.k, v.v]));
  let p = 0;
  const nx = () => T[p++],
    isO = (...a) => T[p] && T[p].o && a.includes(T[p].o),
    isW = (w) => T[p] && T[p].id == w,
    F = {
      min: Math.min,
      max: Math.max,
      abs: Math.abs,
      round: Math.round,
      int: Math.trunc,
      rand: (a, b) => Math.floor(Math.random() * (b - a + 1)) + a,
    };
  function or() {
    let a = and();
    while (isW("or") || isO("||")) {
      nx();
      const b = and();
      a = a || b ? 1 : 0;
    }
    return a;
  }
  function and() {
    let a = not();
    while (isW("and") || isO("&&")) {
      nx();
      const b = not();
      a = a && b ? 1 : 0;
    }
    return a;
  }
  function not() {
    if (isW("not") || isO("!")) {
      nx();
      return not() ? 0 : 1;
    }
    return cmp();
  }
  function cmp() {
    let a = add();
    while (isO("==", "=", "!=", "<", "<=", ">", ">=")) {
      const o = nx().o,
        b = add();
      a = (
        o == "=" || o == "=="
          ? a == b
          : o == "!="
            ? a != b
            : o == "<"
              ? a < b
              : o == "<="
                ? a <= b
                : o == ">"
                  ? a > b
                  : a >= b
      )
        ? 1
        : 0;
    }
    return a;
  }
  function add() {
    let a = mul();
    while (isO("+", "-")) {
      const o = nx().o,
        b = mul();
      a = o == "+" ? a + b : a - b;
    }
    return a;
  }
  function mul() {
    let a = un();
    while (isO("*", "/", "%")) {
      const o = nx().o,
        b = un();
      if ((o == "/" || o == "%") && b == 0) throw Error("Can’t divide by zero in “" + s + "”");
      a = o == "*" ? a * b : o == "/" ? a / b : a % b;
    }
    return a;
  }
  function un() {
    if (isO("-")) {
      nx();
      return -un();
    }
    if (isO("+")) {
      nx();
      return un();
    }
    return pr();
  }
  function pr() {
    const t = nx();
    if (!t) throw Error("“" + s + "” ends too soon");
    if (t.n !== undefined) return t.n;
    if (t.o == "(") {
      const v = or();
      if (!isO(")")) throw Error("Missing ) in “" + s + "”");
      nx();
      return v;
    }
    if (t.id) {
      if (isO("(")) {
        nx();
        const a = [];
        if (!isO(")")) {
          for (;;) {
            a.push(or());
            if (isO(",")) nx();
            else break;
          }
        }
        if (!isO(")")) throw Error("Missing ) in “" + s + "”");
        nx();
        if (!F[t.id]) throw Error("Unknown function “" + t.id + "”");
        return F[t.id](...a);
      }
      if (t.id in V) return V[t.id];
      if (t.id == "true") return 1;
      if (t.id == "false") return 0;
      {
        const ii = S.mm.inps.find((q) => q.k == t.id);
        if (ii) return ii.an ? +(inp[t.id] ?? ii.v) : inp[t.id] ? 1 : 0;
      }
      if (M().out.includes(t.id)) return out[t.id] ? 1 : 0;
      throw Error("Unknown name “" + t.id + "”");
    }
    throw Error("Didn’t expect “" + (t.o || "") + "” in “" + s + "”");
  }
  const r = or();
  if (p < T.length)
    throw Error("Didn’t expect “" + (T[p].o || T[p].id || T[p].n) + "” in “" + s + "”");
  return r;
}
function doCalc(n) {
  (n.calc || []).forEach((c) => {
    if (!c.v) return;
    const r = ev(c.x || "0");
    vals[c.v] = Math.round(r * 1e9) / 1e9;
  });
  varLive();
}
function varsUI() {
  histSched();
  const el = $("#vlist");
  el.innerHTML = S.vars.length
    ? S.vars
        .map(
          (v, i) =>
            `<div class="vr"><input type="text" data-vk="${i}" value="${esc(v.k)}" aria-label="Variable name" style="width:96px"><span class="mut">starts at</span><input type="number" data-vv="${i}" value="${v.v}" aria-label="Starting value" style="width:72px"><b class="vn" title="Current value"></b><button data-vx="${i}" aria-label="Delete variable">✕</button></div>`,
        )
        .join("")
    : `<div class="mut" style="padding:8px">No variables yet. Add one, then use it in a Process or Decision block.</div>`;
  el.querySelectorAll("[data-vk]").forEach(
    (e) => (e.onchange = () => renameVar(+e.dataset.vk, e.value)),
  );
  el.querySelectorAll("[data-vv]").forEach(
    (e) =>
      (e.onchange = () => {
        S.vars[+e.dataset.vv].v = +e.value || 0;
      }),
  );
  el.querySelectorAll("[data-vx]").forEach(
    (b) =>
      (b.onclick = () => {
        S.vars.splice(+b.dataset.vx, 1);
        varsUI();
        insp();
      }),
  );
  varLive();
}
function varLive() {
  document.querySelectorAll("#vlist .vn").forEach((e, i) => {
    const v = S.vars[i];
    e.textContent = v && vals[v.k] !== undefined ? "= " + Math.round(vals[v.k] * 1000) / 1000 : "";
  });
}
function renameVar(i, v) {
  v = v.replace(/\W/g, "");
  const o = S.vars[i].k;
  if (
    !v ||
    /^\d/.test(v) ||
    RES.includes(v) ||
    S.vars.some((q) => q.k == v) ||
    M().inp[v] !== undefined
  ) {
    varsUI();
    return;
  }
  S.vars[i].k = v;
  const re = new RegExp("\\b" + o + "\\b", "g");
  [...Object.values(S.cs), S].forEach((C) =>
    C.n.forEach((n) => {
      if (n.calc)
        n.calc.forEach((c) => {
          if (c.v == o) c.v = v;
          c.x = (c.x || "").replace(re, v);
        });
      if (n.q) n.q = n.q.replace(re, v);
      if (n.cv == o) n.cv = v;
    }),
  );
  varsUI();
  draw();
  insp();
}
$("#addv").onclick = () => {
  let k = 1;
  while (S.vars.some((q) => q.k == "var" + k)) k++;
  S.vars.push({ k: "var" + k, v: 0 });
  varsUI();
  insp();
};
function dropSub(nm) {
  [...Object.values(S.cs), S].forEach((C) => {
    const ids = new Set(C.n.filter((n) => n.t == "sub" && n.c == nm).map((n) => n.id));
    C.n = C.n.filter((n) => !ids.has(n.id));
    C.e = C.e.filter((e) => !ids.has(e.f) && !ids.has(e.t));
  });
}
function renameChart(v) {
  v = v.replace(/\W/g, "");
  if (!v || v == "Main" || chartNames().includes(v)) {
    tabs();
    return;
  }
  const old = S.act;
  S.act = v;
  if (GC) {
    const s0 = S.n.find((n) => n.t == "gT" && !n.e);
    if (s0)
      s0.tx = (s0.tx || "").replace(new RegExp("^(\\s*(?:def\\s+)?)" + old + "\\b"), "$1" + v);
  }
  [...Object.values(S.cs), S].forEach((C) =>
    C.n.forEach((n) => {
      if (n.t == "sub" && n.c == old) n.c = v;
    }),
  );
  draw();
  insp();
  tabs();
}
function tabsOld() {
  const el = $("#tabs");
  el.innerHTML =
    chartNames()
      .map(
        (k) =>
          `<button data-ch="${k}"${k == S.act ? ' class="pri"' : ""}>${k == "Main" ? "Main program" : esc(k)}</button>`,
      )
      .join("") +
    `<button id="nsub" title="Create a new subprogram">+ Subprogram</button>` +
    (S.act != "Main"
      ? `<input type="text" id="chn" value="${esc(S.act)}" aria-label="Subprogram name"><button id="dsub">Delete</button>`
      : "");
  el.querySelectorAll("[data-ch]").forEach((b) => (b.onclick = () => goChart(b.dataset.ch)));
  $("#nsub").onclick = () => {
    let k = 1;
    while (chartNames().includes("Sub" + k)) k++;
    S.cs[S.act] = { n: S.n, e: S.e };
    S.act = "Sub" + k;
    S.n = GC
      ? [
          { id: "s", t: "gT", tx: "Sub" + k + "()", x: 30, y: 20 },
          { id: "e", t: "gT", e: 1, tx: "End", x: 30, y: 110 },
        ]
      : [
          { id: "s", t: "start", x: 30, y: 20 },
          { id: "e", t: "end", x: 30, y: 110 },
        ];
    S.e = [{ f: "s", p: "next", t: "e" }];
    sel = null;
    ms = new Set();
    pend = null;
    draw();
    insp();
    tabs();
  };
  const c = $("#chn");
  if (c) c.onchange = () => renameChart(c.value);
  const d = $("#dsub");
  if (d)
    d.onclick = () => {
      const nm = S.act;
      goChart("Main");
      delete S.cs[nm];
      dropSub(nm);
      draw();
      insp();
      tabs();
    };
}
function route(e) {
  const f = byId(e.f),
    t = byId(e.t);
  if (!f || !t) return "";
  const fh = hh(f),
    th = hh(t);
  if (f === t) return `M${f.x + W},${f.y + fh / 2}h30V${f.y - 16}H${f.x + W / 2}V${f.y}`;
  const below = t.y >= f.y + fh - 2,
    top = [t.x + W / 2, t.y];
  let dir = 0,
    a = [f.x + W / 2, f.y + fh];
  if (e.p == "yes") {
    a = [f.x, f.y + H / 2];
    dir = -1;
  } else if (e.p == "no") {
    a = [f.x + W, f.y + H / 2];
    dir = 1;
  }
  if (e.p == "next" && !below && t.t != "dec") {
    if (t.x >= f.x + W + 10) {
      const s = [f.x + W, f.y + fh / 2],
        b = [t.x, t.y + th / 2];
      return bez(s, [s[0] + 60, s[1]], [b[0] - 60, b[1]], b);
    }
    if (t.x + W + 10 <= f.x) {
      const s = [f.x, f.y + fh / 2],
        b = [t.x + W, t.y + th / 2];
      return bez(s, [s[0] - 60, s[1]], [b[0] + 60, b[1]], b);
    }
  }
  if (below) return bez(a, [a[0] + dir * 50, a[1] + (dir ? 0 : 50)], [top[0], top[1] - 50], top);
  const xs = f.x > t.x ? Math.min(f.x, t.x) - 16 : Math.max(f.x, t.x) + W + 16;
  return `M${a}` + (dir ? `H${xs}` : `V${a[1] + 16}H${xs}`) + `V${t.y - 16}H${top[0]}V${top[1]}`;
}
function node(n) {
  const c =
      (chkBad.has(n.id) ? " bad" : "") +
      ((run && run.cur == n.id) ||
      (grun && grun.mode == "chart" && !(grun.fin && !grun.err) && grun.cur == n.id)
        ? " cur"
        : "") +
      (ms.has(n.id) ? " sel" : "") +
      (pend && pend.f == n.id ? " pend" : ""),
    dc = n.t == "dec" || n.t == "gD";
  const shape = dc
    ? `<polygon points="${W / 2},0 ${W},${hh(n) / 2} ${W / 2},${hh(n)} 0,${hh(n) / 2}"/>`
    : n.t == "out" || n.t == "gIO"
      ? `<polygon points="14,0 ${W},0 ${W - 14},${hh(n)} 0,${hh(n)}"/>`
      : n.t == "sub" || n.t == "gS"
        ? `<rect width="${W}" height="${hh(n)}" rx="2"/><path d="M12,0V${hh(n)}M${W - 12},0V${hh(n)}"/>`
        : n.t == "gF"
          ? `<path d="M0,0H${W}V${hh(n) - 6}C${W * 0.75},${hh(n) - 16} ${W * 0.25},${hh(n) + 6} 0,${hh(n) - 6}Z"/>`
          : `<rect width="${W}" height="${hh(n)}" rx="${/start|end|gT/.test(n.t) ? 20 : 3}"/>`;
  const pt = (p, x, y) =>
    `<circle class="pt" data-port="${p}" cx="${x}" cy="${y}" r="6"><title>Drag to the next block, or click here then click it</title></circle>`;
  const ports =
    n.t == "end" || (n.t == "gT" && n.e)
      ? ""
      : dc
        ? n.fl
          ? pt("no", W / 2, hh(n)) + pt("yes", W, hh(n) / 2)
          : pt("yes", W / 2, hh(n)) + pt("no", W, hh(n) / 2)
        : pt("next", W / 2, hh(n));
  return `<g class="nd t-${n.t == "gT" ? (n.e ? "end" : "start") : { gD: "dec", gIO: "out", gP: "wait", gS: "sub", gF: "file" }[n.t] || n.t}${GC ? " gc" : ""}${c}" data-id="${n.id}" transform="translate(${n.x},${n.y})">${shape}<text text-anchor="middle">${lines(
    n,
  )
    .map(
      (l, i) =>
        `<tspan x="${W / 2}" y="${hh(n) / 2 + 4 - (lines(n).length - 1) * 7 + i * 14}"${l.length > (GC ? (n.t == "gD" ? 18 : 23) : n.t == "dec" ? 13 : 18) ? ` textLength="${n.t == "dec" || n.t == "gD" ? W - 44 : W - 24}" lengthAdjust="spacingAndGlyphs"` : ""}>${esc(l)}</tspan>`,
    )
    .join(
      "",
    )}</text>${dc ? ynTag(n.fl ? "No" : "Yes", W / 2 + 6, hh(n) + 4) + ynTag(n.fl ? "Yes" : "No", W + 8, hh(n) / 2 - 18) : ""}${ports}</g>`;
}
const ynTag = (t, x, y) => {
  const w = t == "Yes" ? 28 : 24;
  return `<g class="yn ${t == "Yes" ? "yy" : "nn"}"><rect x="${x}" y="${y}" width="${w}" height="15" rx="7.5"/><text x="${x + w / 2}" y="${y + 11}" text-anchor="middle">${t}</text></g>`;
};
function draw() {
  histSched();
  let h = `<defs><marker id="ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="var(--mut)"/></marker><marker id="arh" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="var(--acc)"/></marker></defs>`;
  h += framesSvg();
  const RT = routes(),
    plen = (d) => {
      let L = 0;
      const q = d
        .slice(1)
        .split("L")
        .map((x) => x.split(",").map(Number));
      for (let k = 1; k < q.length; k++)
        L += Math.abs(q[k][0] - q[k - 1][0]) + Math.abs(q[k][1] - q[k - 1][1]);
      return L;
    };
  S.e
    .map((e, i) => i)
    .filter((i) => RT[i])
    .sort((a, b) => {
      const ba = byId(S.e[a].t) && byId(S.e[a].f) && byId(S.e[a].t).y <= byId(S.e[a].f).y,
        bb = byId(S.e[b].t) && byId(S.e[b].f) && byId(S.e[b].t).y <= byId(S.e[b].f).y;
      return bb - ba || plen(RT[b]) - plen(RT[a]);
    })
    .forEach((i) => {
      const e = S.e[i],
        d = RT[i];
      if (d)
        h += `<g class="eg"><path class="edh" d="${d}"/><path class="ed" d="${d}" marker-end="url(#ar)"/><path class="hit" data-e="${i}" d="${d}"><title>Click to remove this arrow</title></path></g>`;
    });
  S.n.forEach((n) => (h += node(n)));
  if (box)
    h += `<rect x="${Math.min(box.x0, box.x1)}" y="${Math.min(box.y0, box.y1)}" width="${Math.abs(box.x1 - box.x0)}" height="${Math.abs(box.y1 - box.y0)}" fill="rgba(42,98,214,.12)" stroke="var(--acc)" stroke-dasharray="4 3"/>`;
  const cw = Math.max(520, ...S.n.map((n) => n.x + W + 80)),
    chh = Math.max(380, ...S.n.map((n) => n.y + hh(n) + 60));
  svg.setAttribute("viewBox", `0 0 ${cw} ${chh}`);
  svg.setAttribute("width", Math.round(cw * Z));
  svg.setAttribute("height", Math.round(chh * Z));
  svg.innerHTML = h;
  try {
    placePop();
  } catch (e) {}
}
function insp() {
  const n = ms.size == 1 ? byId([...ms][0]) : null,
    showP = !!n || ms.size > 1,
    pp = $("#bpop");
  $("#insp").innerHTML =
    `<span class="mut">Tip: click a block to edit · drag from a ● dot to a block to join (or click the dot, then the block) · click an arrow to remove · drag on empty space to select several</span>`;
  pp.hidden = !showP;
  if (!showP) return;
  $("#popt").textContent =
    ms.size > 1
      ? "Selection"
      : (GC
          ? KN[n.t]
          : {
              out: "Output",
              wait: "Process",
              dec: "Decision",
              start: "Terminator",
              end: "Terminator",
              sub: "Subprogram",
            }[n.t]) || "Block";
  const el = $("#popb");
  setTimeout(placePop);
  if (GC && n && n.t[0] == "g") {
    gInsp(n, el);
    return;
  }
  if (ms.size > 1) {
    el.innerHTML = `<b>${ms.size} blocks selected</b><span class="mut">Drag any of them to move the group.</span><button id="idel">Delete ${ms.size} blocks</button>`;
    $("#idel").onclick = delSel;
    return;
  }
  if (!n) {
    el.innerHTML = `<span class="mut">Tip: click a block to edit · click a ● dot then a block to join · click an arrow to remove · drag to select several</span>`;
    return;
  }
  const m = M(),
    op = (l, v) =>
      (l.includes(v) ? l : [...l, v])
        .map((o) => `<option${o == v ? " selected" : ""}>${o}</option>`)
        .join("");
  let h = "";
  if (n.t == "out")
    h =
      n.o
        .map(
          (x, i) =>
            `<span class="oo"><select data-oa="${i}" aria-label="Output">${op(m.out, x.a)}</select><select data-ov="${i}" aria-label="On or off"><option value="1"${x.v ? " selected" : ""}>ON</option><option value="0"${x.v ? "" : " selected"}>OFF</option></select>${n.o.length > 1 ? `<button data-ox="${i}" aria-label="Remove this output">✕</button>` : ""}</span>`,
        )
        .join("") + `<button id="iadd">+ Output</button>`;
  if (n.t == "wait")
    h =
      `Wait <input id="is" type="number" min="0" step="0.5" value="${n.s}" style="width:80px"> seconds` +
      (n.calc || [])
        .map(
          (c, i) =>
            `<span class="oo"><select data-cv="${i}" aria-label="Variable">${op(
              S.vars.map((v) => v.k),
              c.v,
            )}</select> = <input type="text" data-cx="${i}" value="${esc(c.x || "")}" placeholder="e.g. count + 1" aria-label="Calculation" style="width:150px"><button data-cd="${i}" aria-label="Remove calculation">✕</button></span>`,
        )
        .join("") +
      `<button id="ica"${S.vars.length ? "" : ' disabled title="Add a variable first: open Advanced in the shapes bar"'}>+ Calculation</button>`;
  if (n.t == "dec") {
    const K = [...S.mm.inps.filter((i) => i.an).map((i) => i.k), ...S.vars.map((v) => v.k)];
    h =
      `<select id="idm" aria-label="Decision type">${[
        ["i", "Input ON/OFF"],
        ["k", "Compare a value"],
        ["c", "Condition (advanced)"],
      ]
        .map(
          ([v, t]) => `<option value="${v}"${(n.m || "i") == v ? " selected" : ""}>${t}</option>`,
        )
        .join("")}</select> ` +
      (n.m == "c"
        ? `Is <input type="text" id="idq" value="${esc(n.q || "")}" placeholder="e.g. count >= 3 and Button" aria-label="Condition" style="width:190px">?`
        : n.m == "k"
          ? K.length
            ? `Is <select id="icv" aria-label="Sensor or variable">${op(K, n.cv)}</select> <select id="ico" aria-label="Comparison">${Object.entries(
                OPS,
              )
                .map(
                  ([v, t]) => `<option value="${v}"${n.co == v ? " selected" : ""}>${t}</option>`,
                )
                .join(
                  "",
                )}</select> <input type="number" id="icx" value="${+n.cx || 0}" aria-label="Value" style="width:72px">?`
            : `<span class="mut">Add a sensor or a variable first.</span>`
          : `Is <select id="ii" aria-label="Input">${op(
              S.mm.inps.filter((i) => !i.an).map((i) => i.k),
              n.i,
            )}</select> <select id="ion" aria-label="ON or OFF"><option value="0"${n.off ? "" : " selected"}>ON</option><option value="1"${n.off ? " selected" : ""}>OFF</option></select>?`) +
      `<span class="nl"></span><span class="mut">Yes arrow leaves from the</span> <select id="ifl" aria-label="Side the Yes arrow leaves from"><option value="0"${n.fl ? "" : " selected"}>bottom</option><option value="1"${n.fl ? " selected" : ""}>right</option></select>`;
  }
  if (n.t == "start" || n.t == "end")
    h = `<span class="mut">Terminator</span> <select id="it"><option value="start"${n.t == "start" ? " selected" : ""}>Start</option><option value="end"${n.t == "end" ? " selected" : ""}>End</option></select>${n.t == "start" ? ` <input type="text" id="inm" value="${esc(n.nm || "")}" placeholder="Main program" title="Leave empty for the main program, or type a name to make this a subprogram" aria-label="Subprogram name, empty for the main program" style="width:160px">` : ""}`;
  if (n.t == "sub")
    h = `<span class="mut">Subprogram</span> <select id="isb">${op(
      chartNames().filter((x) => x != "Main"),
      n.c,
    )}</select>`;
  el.innerHTML = h + `<button id="idel">Delete block</button>`;
  const on = (i, f) => {
    const e = $(i);
    if (e)
      e.onchange = () => {
        f(e.value);
        draw();
      };
  };
  el.querySelectorAll("[data-oa]").forEach(
    (s) =>
      (s.onchange = () => {
        n.o[+s.dataset.oa].a = s.value;
        draw();
      }),
  );
  el.querySelectorAll("[data-ov]").forEach(
    (s) =>
      (s.onchange = () => {
        n.o[+s.dataset.ov].v = s.value == "1";
        draw();
      }),
  );
  el.querySelectorAll("[data-ox]").forEach(
    (b) =>
      (b.onclick = () => {
        n.o.splice(+b.dataset.ox, 1);
        draw();
        insp();
      }),
  );
  const ad = $("#iadd");
  if (ad)
    ad.onclick = () => {
      n.o.push({ a: m.out.find((o) => !n.o.some((x) => x.a == o)) || m.out[0], v: true });
      draw();
      insp();
    };
  on("#is", (v) => (n.s = Math.max(0, +v || 0)));
  on("#ii", (v) => (n.i = v));
  on("#it", (v) => {
    n.t = v;
    if (v == "end") delete n.nm;
  });
  {
    const q = $("#inm");
    if (q)
      q.onchange = () => {
        const v = q.value.replace(/\W/g, "").slice(0, 24),
          old = n.nm;
        if (v && v !== old && chartList().some((c) => c.name == v)) {
          q.value = old || "";
          st("There is already a subprogram called " + v + ".");
          return;
        }
        if (v) n.nm = v;
        else delete n.nm;
        S.n.forEach((m) => {
          if (m.t == "sub" && old && m.c == old) m.c = v || undefined;
        });
        draw();
        insp();
      };
  }
  on("#ifl", (v) => (n.fl = v == "1"));
  on("#idm", (v) => {
    n.m = v;
    if (v == "c" && !n.q) n.q = n.cv ? kq(n) : "";
    if (v == "k" && !n.cv) {
      const a = S.mm.inps.find((i) => i.an);
      n.cv = a ? a.k : (S.vars[0] || {}).k || "";
      n.co = "<";
      n.cx = a ? Math.round((a.min + a.max) / 2) : 0;
    }
    if (v == "i" && !n.i) {
      const d = S.mm.inps.find((i) => !i.an);
      n.i = d && d.k;
    }
    insp();
  });
  on("#ion", (v) => (n.off = v == "1"));
  on("#icv", (v) => (n.cv = v));
  on("#ico", (v) => (n.co = v));
  {
    const x = $("#icx");
    if (x)
      x.oninput = () => {
        n.cx = +x.value || 0;
        draw();
      };
  }
  {
    const q = $("#idq");
    if (q)
      q.oninput = () => {
        n.q = q.value;
        draw();
      };
  }
  el.querySelectorAll("[data-cv]").forEach(
    (s) =>
      (s.onchange = () => {
        n.calc[+s.dataset.cv].v = s.value;
        draw();
      }),
  );
  el.querySelectorAll("[data-cx]").forEach(
    (s) =>
      (s.oninput = () => {
        n.calc[+s.dataset.cx].x = s.value;
        draw();
      }),
  );
  el.querySelectorAll("[data-cd]").forEach(
    (b) =>
      (b.onclick = () => {
        n.calc.splice(+b.dataset.cd, 1);
        draw();
        insp();
      }),
  );
  {
    const ac = $("#ica");
    if (ac)
      ac.onclick = () => {
        (n.calc = n.calc || []).push({ v: S.vars[0].k, x: "" });
        draw();
        insp();
      };
  }
  on("#isb", (v) => (n.c = v));
  $("#idel").onclick = () => delNode(n.id);
}
function placePop() {
  const pp = $("#bpop");
  if (pp.hidden) return;
  const L = [...ms].map(byId).filter(Boolean);
  if (!L.length) {
    pp.hidden = true;
    return;
  }
  const sec = pp.offsetParent;
  if (!sec) return;
  pp.style.width = Math.max(200, Math.min(320, $("#cv").clientWidth - 12)) + "px";
  const R = sec.getBoundingClientRect(),
    sr = svg.getBoundingClientRect(),
    cr = $("#cv").getBoundingClientRect(),
    pw = pp.offsetWidth,
    ph = pp.offsetHeight,
    x0 = Math.min(...L.map((n) => n.x)),
    x1 = Math.max(...L.map((n) => n.x + W)),
    y0 = Math.min(...L.map((n) => n.y)),
    y1 = Math.max(...L.map((n) => n.y + hh(n))),
    bl = sr.left - R.left + x0 * Z,
    br = sr.left - R.left + x1 * Z,
    bt = sr.top - R.top + y0 * Z,
    bb = sr.top - R.top + y1 * Z,
    cl = cr.left - R.left,
    cw = cr.width,
    ct = cr.top - R.top,
    ch = cr.height;
  const ar = sr.left - R.left + Math.max(...S.n.map((n) => n.x + W)) * Z + 48;
  let x,
    y = bt;
  if (ar + pw <= cl + cw - 6 && ar - br < 420) x = Math.max(ar, br + 12);
  else if (br + 12 + pw <= cl + cw - 6) x = br + 12;
  else if (bl - 12 - pw >= cl + 6) x = bl - 12 - pw;
  else {
    x = Math.max(cl + 6, Math.min(bl, cl + cw - pw - 6));
    y = bb + 10;
    if (y + ph > ct + ch - 6) y = bt - ph - 10;
  }
  y = Math.max(ct + 6, Math.min(y, ct + ch - ph - 6));
  x = Math.max(cl + 6, Math.min(x, cl + cw - pw - 6));
  x = Math.max(6 - R.left, Math.min(x, innerWidth - R.left - pw - 8));
  pp.style.left = Math.round(x) + "px";
  pp.style.top = Math.round(y) + "px";
}
$("#popx").onclick = () => {
  ms = new Set();
  sel = null;
  pend = null;
  insp();
  draw();
};
$("#cv").addEventListener("scroll", () => placePop());
addEventListener("resize", () => placePop());
function delNode(id) {
  ms = new Set([id]);
  delSel();
}
function delSel() {
  const g = new Set(ms);
  S.n = S.n.filter((n) => !g.has(n.id));
  S.e = S.e.filter((e) => !g.has(e.f) && !g.has(e.t));
  ms = new Set();
  sel = null;
  pend = null;
  draw();
  insp();
}
document.querySelectorAll("[data-add]").forEach(
  (b) =>
    (b.onclick = () => {
      if (GC) {
        gAdd(b.dataset.add);
        return;
      }
      const t =
          b.dataset.add == "term"
            ? S.n.some((n) => n.t == "start" && !n.nm)
              ? "end"
              : "start"
            : b.dataset.add,
        m = M(),
        cv = $("#cv");
      if (t == "sub" && chartList().length < 2)
        return st("Make a subprogram first: use New subprogram in the shapes bar.");
      if (
        (t == "out" && !m.out.length) ||
        (t == "dec" && !Object.keys(m.inp).length && !S.vars.length)
      )
        return st("Add a lamp or an input in Customise first.");
      const id = "n" + Date.now().toString(36),
        n = {
          id,
          t,
          x: Math.round((cv.scrollLeft + 20 + (S.n.length % 5) * 20) / 10) * 10,
          y: Math.round((cv.scrollTop + 20 + (S.n.length % 5) * 20) / 10) * 10,
        };
      if (t == "out") n.o = [{ a: m.out[0], v: true }];
      if (t == "wait") n.s = 1;
      if (t == "sub") n.c = (chartList().find((c) => c.name != "Main") || {}).name;
      if (t == "dec") {
        const dg = S.mm.inps.filter((i) => !i.an);
        n.i = dg[0] && dg[0].k;
        if (!n.i) {
          const a = S.mm.inps.find((i) => i.an);
          if (a) {
            n.m = "k";
            n.cv = a.k;
            n.co = "<";
            n.cx = Math.round((a.min + a.max) / 2);
          } else {
            n.m = "c";
            n.q = "";
          }
        }
      }
      S.n.push(n);
      sel = id;
      ms = new Set([id]);
      draw();
      insp();
    }),
);
$("#cv").addEventListener("pointerdown", (ev) => {
  const t = ev.target,
    g = t.closest(".nd"),
    he = t.closest("[data-e]"),
    cv = $("#cv");
  if (t === cv && (ev.offsetX >= cv.clientWidth || ev.offsetY >= cv.clientHeight)) return;
  if (he) {
    S.e.splice(+he.dataset.e, 1);
    draw();
    return;
  }
  if (t.dataset && t.dataset.port) {
    pend = { f: g.dataset.id, p: t.dataset.port };
    sel = null;
    ms = new Set();
    insp();
    st("Drag to the block this arrow should lead to, or click it.");
    draw();
    const r = svg.getBoundingClientRect(),
      gn = byId(pend.f);
    pdrag = {
      sx: ev.clientX,
      sy: ev.clientY,
      px: gn.x + +t.getAttribute("cx"),
      py: gn.y + +t.getAttribute("cy"),
      mv: false,
    };
    ev.preventDefault();
    return;
  }
  const fr = t.closest && t.closest("[data-fr]");
  if (fr && !pend) {
    const sid = fr.dataset.fr,
      n0 = byId(sid);
    if (n0) {
      ms = new Set(compOf(sid).map((n) => n.id));
      sel = null;
      const r = svg.getBoundingClientRect();
      drag = {
        id: sid,
        ox: (ev.clientX - r.left) / Z - n0.x,
        oy: (ev.clientY - r.top) / Z - n0.y,
        mx: n0.x,
        my: n0.y,
        s: [...ms].map((i) => {
          const m = byId(i);
          return [m, m.x, m.y];
        }),
      };
      insp();
      draw();
      ev.preventDefault();
      return;
    }
  }
  if (g) {
    const id = g.dataset.id;
    if (pend) {
      S.e = S.e.filter((e) => !(e.f == pend.f && e.p == pend.p));
      S.e.push({ f: pend.f, p: pend.p, t: id });
      pend = null;
      st("");
    }
    if (ev.shiftKey || ev.ctrlKey || ev.metaKey) {
      ms.has(id) ? ms.delete(id) : ms.add(id);
    } else if (!ms.has(id)) ms = new Set([id]);
    sel = ms.size == 1 ? [...ms][0] : null;
    const n = byId(id),
      r = svg.getBoundingClientRect();
    drag = {
      id,
      ox: (ev.clientX - r.left) / Z - n.x,
      oy: (ev.clientY - r.top) / Z - n.y,
      mx: n.x,
      my: n.y,
      s: [...ms].map((i) => {
        const m = byId(i);
        return [m, m.x, m.y];
      }),
    };
    insp();
    draw();
    ev.preventDefault();
    return;
  }
  if (ev.pointerType == "touch" && !placing) {
    if (pend) {
      pend = null;
      st("");
      draw();
    }
    tpan = {
      x: ev.clientX,
      y: ev.clientY,
      l: cv.scrollLeft,
      t: cv.scrollTop,
      id: ev.pointerId,
    };
    return;
  }
  pend = null;
  st("");
  const r = svg.getBoundingClientRect(),
    x = (ev.clientX - r.left) / Z,
    y = (ev.clientY - r.top) / Z,
    add = ev.shiftKey || ev.ctrlKey || ev.metaKey;
  box = { x0: x, y0: y, x1: x, y1: y, prev: add ? new Set(ms) : new Set() };
  if (!add) {
    ms = new Set();
    sel = null;
  }
  insp();
  draw();
  ev.preventDefault();
});
let pdrag = null;
const dropAt = (x, y) => {
  const e = document.elementFromPoint(x, y),
    g = e && e.closest && e.closest("#svg .nd");
  return g && g.dataset.id != (pend && pend.f) ? g : null;
};
addEventListener("pointermove", (ev) => {
  const r = svg.getBoundingClientRect();
  if (pdrag) {
    if (!pdrag.mv && Math.hypot(ev.clientX - pdrag.sx, ev.clientY - pdrag.sy) < 6) return;
    pdrag.mv = true;
    let ln = svg.querySelector("#rub");
    if (!ln) {
      ln = document.createElementNS("http://www.w3.org/2000/svg", "path");
      ln.id = "rub";
      svg.append(ln);
    }
    ln.setAttribute(
      "d",
      `M${pdrag.px},${pdrag.py}L${(ev.clientX - r.left) / Z},${(ev.clientY - r.top) / Z}`,
    );
    svg.querySelectorAll(".nd.drop").forEach((x) => x.classList.remove("drop"));
    const g = dropAt(ev.clientX, ev.clientY);
    if (g) g.classList.add("drop");
    return;
  }
  if (box) {
    box.x1 = (ev.clientX - r.left) / Z;
    box.y1 = (ev.clientY - r.top) / Z;
    const a = Math.min(box.x0, box.x1),
      b = Math.max(box.x0, box.x1),
      c = Math.min(box.y0, box.y1),
      d = Math.max(box.y0, box.y1);
    ms = new Set(box.prev);
    S.n.forEach((n) => {
      if (n.x < b && n.x + W > a && n.y < d && n.y + hh(n) > c) ms.add(n.id);
    });
    draw();
    return;
  }
  if (!drag) return;
  let dx = Math.round(((ev.clientX - r.left) / Z - drag.ox) / 10) * 10 - drag.mx,
    dy = Math.round(((ev.clientY - r.top) / Z - drag.oy) / 10) * 10 - drag.my;
  dx = Math.max(dx, -Math.min(...drag.s.map((a) => a[1])));
  dy = Math.max(dy, -Math.min(...drag.s.map((a) => a[2])));
  drag.s.forEach(([m, x, y]) => {
    m.x = x + dx;
    m.y = y + dy;
  });
  draw();
});
addEventListener("pointerup", (ev) => {
  if (pdrag) {
    const d = pdrag;
    pdrag = null;
    if (d.mv) {
      const g = dropAt(ev.clientX, ev.clientY);
      if (g && pend) {
        S.e = S.e.filter((e) => !(e.f == pend.f && e.p == pend.p));
        S.e.push({ f: pend.f, p: pend.p, t: g.dataset.id });
        st("");
      } else st("Drop the arrow on a block to join them.");
      pend = null;
      draw();
    }
    return;
  }
  drag = null;
  if (box) {
    box = null;
    sel = ms.size == 1 ? [...ms][0] : null;
    insp();
    draw();
  }
});
addEventListener("keydown", (ev) => {
  if (ev.key == "Escape" && ev.target.closest && ev.target.closest("#bpop")) {
    $("#popx").click();
    return;
  }
  if (/INPUT|SELECT|TEXTAREA/.test(ev.target.tagName)) return;
  if (ev.key == "Escape") {
    pend = null;
    ms = new Set();
    sel = null;
    st("");
    insp();
    draw();
  }
  if ((ev.key == "Delete" || ev.key == "Backspace") && ms.size) delSel();
  if ((ev.ctrlKey || ev.metaKey) && ev.key == "a") {
    ev.preventDefault();
    ms = new Set(S.n.map((n) => n.id));
    sel = null;
    insp();
    draw();
  }
});
