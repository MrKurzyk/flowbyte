/* FlowByte: KS3 flowchart editor: drawing blocks and arrows, arrow routing, tidy up, variables, the block edit pop-up, selecting, dragging and joining. */

const LAMP_RE =
  /<circle class="ls" data-o="(\w+)" cx="([\d.]+)" cy="([\d.]+)" r="([\d.]+)" fill="(#\w+)"\/>/g;
const inputPositions = (s) => {
  const o = {};
  for (const m of s.matchAll(/data-i="(\w+)" cx="([\d.]+)" cy="([\d.]+)" r="([\d.]+)"/g))
    o[m[1]] = [+m[2], +m[3], +m[4]];
  return o;
};
function mimicModel(k) {
  const d = MIMICS[k];
  return {
    ver: 3,
    name: d.name,
    lamps: [...d.svg.matchAll(LAMP_RE)].map((m) => ({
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
      const p = inputPositions(d.svg)[q];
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
const mimicBackground = (k) => MIMICS[k].svg.replace(LAMP_RE, "");
const LAMP_ICONS = {
  stand: `<circle cy="-6.5" r="2.4"/><path d="M-2.8-3.6h5.6v6.4h-1.2v6.4h-1.4v-5h-.4v5h-1.4v-6.4h-1.2z"/>`,
  walk: `<circle cx="1" cy="-6.8" r="2.4"/><path d="M.6-3.4L-.4 2.6L-3 8.6M-.4 2.6L2.6 8.6M.4-2.6L-3.2.4M.4-2.6L3.8.2" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`,
  horn: `<path d="M-6-2.5h3l4.5-4v13l-4.5-4h-3z"/><path d="M3.5-3a4 4 0 0 1 0 6M5.5-5.5a7.5 7.5 0 0 1 0 11" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>`,
  gear: `<g class="gs"><circle r="5.4" fill="none" stroke="currentColor" stroke-width="3.4" stroke-dasharray="2.1 2"/><circle r="2.2"/></g>`,
};
function lampIcon(l, i) {
  return `<g data-o="${l.o}" data-li="${i}" transform="translate(${l.x} ${l.y}) scale(${l.r / 9})"><rect x="-9" y="-11" width="18" height="22" rx="3" fill="#15181d"${customiseMode && selectedLamp == i ? ' stroke="var(--acc)" stroke-width="2.5"' : ""}/><g class="ls" data-o="${l.o}" fill="currentColor" style="color:${l.c}">${LAMP_ICONS[l.ic]}</g></g>`;
}
const nodeById = (i) => flow.n.find((n) => n.id == i),
  currentMimic = () => {
    const m = flow.mm;
    return {
      name: m.name,
      out: [...new Set(m.lamps.map((l) => l.o))],
      inp: Object.fromEntries(m.inps.map((i) => [i.k, i.l])),
      mom: m.inps.filter((i) => i.mom).map((i) => i.k),
      latch: m.latch || {},
    };
  },
  escapeHtml = (s) =>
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
          ? blockLines(n).join("; ")
          : n.t == "sub"
            ? n.c
            : decText(n);
const COMPARE_OPS = { "<": "<", ">": ">", "=": "=", "!=": "≠", "<=": "≤", ">=": "≥" },
  compareExpr = (n) => `${n.cv} ${n.co == "=" ? "==" : n.co || "<"} ${+n.cx || 0}`,
  decText = (n) =>
    n.m == "k"
      ? `Is ${n.cv} ${COMPARE_OPS[n.co] || n.co} ${+n.cx || 0}?`
      : n.m == "c"
        ? `Is ${n.q || "…"}?`
        : `Is ${n.i} ${n.off ? "OFF" : "ON"}?`,
  wrapTwoLines = (t) => {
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
const setStatus = (m) => ($("#st").textContent = m);
const blockHeight = (n) =>
    n.t == "dec" || n.t == "gD"
      ? Math.ceil(Math.max(60, 24 + 18 * blockLines(n).length) / 10) * 10
      : n.t == "out" || n.t == "wait" || n.t == "gP" || n.t == "gIO" || n.t == "gS" || n.t == "gF"
        ? Math.max(BLOCK_H, Math.ceil((18 + 14 * blockLines(n).length) / 10) * 10)
        : BLOCK_H,
  blockLines = (n) =>
    n.t && n.t[0] == "g"
      ? gcseBlockLines(n)
      : n.t == "out" || n.t == "wait"
        ? wrapLines(blockLinesRaw(n), 17, 8)
        : blockLinesRaw(n),
  blockLinesRaw = (n) =>
    n.t == "out"
      ? n.o.map((x) => x.a + " " + (x.v ? "ON" : "OFF"))
      : n.t == "wait"
        ? [
            ...(n.calc || []).map((c) => c.v + " = " + c.x),
            ...(n.s > 0 || !(n.calc || []).length ? ["Wait " + n.s + " s"] : []),
          ]
        : n.t == "dec"
          ? wrapTwoLines(label(n))
          : [label(n)];
function buildExample(k, ex) {
  const d = MIMICS[k],
    B = ex ? d : { n: ["s start @0,0"], e: [] };
  return {
    m: k,
    act: "Main",
    cs: {},
    vars: [],
    mm: mimicModel(k),
    n: B.n.map((s) => {
      const p = s.split(" "),
        [c, r] = p.pop().slice(1).split(",").map(Number),
        [id, t, a, b] = p,
        o = { id, t, x: 60 + c * colSpacing, y: 40 + r * rowSpacing };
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
const bezierPath = (a, c, d, b) => `M${a}C${c} ${d} ${b}`;
const routeCache = { k: "", v: [] };
function routeAllArrows() {
  const ck =
    blockWidth +
    "|" +
    flow.n
      .map((n) => n.id + "," + n.x + "," + n.y + "," + blockHeight(n) + (n.fl ? "f" : ""))
      .join(";") +
    "|" +
    flow.e.map((e) => e.f + "." + e.p + ">" + e.t).join(";");
  if (ck == routeCache.k) return routeCache.v;
  const key = (x, y) => x * 4096 + y,
    blk = new Set(),
    near = new Set();
  let mx = 0,
    my = 0;
  flow.n.forEach((n) => {
    const h = blockHeight(n);
    mx = Math.max(mx, n.x + blockWidth);
    my = Math.max(my, n.y + h);
    for (let x = Math.floor((n.x - 5) / 10) + 1; x * 10 < n.x + blockWidth + 5; x++)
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
    res = new Array(flow.e.length).fill(""),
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
    const e = flow.e[i],
      f = nodeById(e.f),
      t = nodeById(e.t);
    if (!f || !t) return 1e9;
    const back = t.y <= f.y;
    return (
      (back ? 1e5 : 0) + (e.p == "next" ? 0 : 200) + Math.abs(t.x - f.x) + Math.abs(t.y - f.y) / 4
    );
  };
  const order = flow.e.map((e, i) => i).sort((a, b) => score(a) - score(b));
  const inc = {},
    gOff = new Array(flow.e.length).fill(0);
  flow.e.forEach((e, i) => {
    (inc[e.t] = inc[e.t] || []).push(i);
  });
  if (0)
    for (const tid in inc) {
      const L = inc[tid],
        tn = nodeById(tid);
      if (L.length < 2 || !tn) continue;
      const kx = (i) => {
        const e = flow.e[i],
          f = nodeById(e.f);
        if (!f) return 0;
        const px =
          e.p != "next" && (e.p == "no") != !!f.fl ? f.x + blockWidth : f.x + blockWidth / 2;
        return tn.y <= f.y ? -1e6 + px : px;
      };
      L.sort((a, b) => kx(a) - kx(b));
      const room = tn.t == "dec" || tn.t == "gD" ? blockWidth * 0.45 : blockWidth - 30,
        sp = Math.max(10, Math.min(20, Math.floor(room / (L.length - 1) / 10) * 10));
      L.forEach((ei, k) => (gOff[ei] = Math.round(((k - (L.length - 1) / 2) * sp) / 10) * 10));
      const st0 = L.find((i) => {
        const e = flow.e[i],
          f = nodeById(e.f);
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
    const e = flow.e[ei],
      f = nodeById(e.f),
      t = nodeById(e.t);
    if (!f || !t) continue;
    let sd = 2,
      P = [f.x + blockWidth / 2, f.y + blockHeight(f)];
    if (e.p != "next" && (e.p == "no") != !!f.fl) {
      sd = 1;
      P = [f.x + blockWidth, f.y + blockHeight(f) / 2];
    }
    const s = [Math.round(P[0] / 10) + DX[sd], Math.round(P[1] / 10) + DY[sd]],
      off = gOff[ei],
      g = [Math.round((t.x + blockWidth / 2 + off) / 10), Math.round(t.y / 10) - 1],
      T = [
        t.x + blockWidth / 2 + off,
        t.y +
          (t.t == "dec" || t.t == "gD"
            ? ((Math.abs(off) / (blockWidth / 2)) * blockHeight(t)) / 2
            : 0),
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
  routeCache.k = ck;
  routeCache.v = res;
  return res;
}
function tidy() {
  const ch = chartList().sort((a, b) => (b.name == "Main") - (a.name == "Main"));
  if (!ch.length && flow.n.length) ch.push({ name: "", st: flow.n[0] });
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
      const nf = nodeById(id).fl,
        rt = (e) => e.p != "next" && (e.p == "no") != !!nf;
      flow.e
        .filter((e) => e.f == id)
        .sort((a, b) => rt(a) - rt(b))
        .forEach((e) => {
          if (!seen.has(e.t) && nodeById(e.t)) {
            seen.add(e.t);
            Q.push([e.t, rt(e) ? cc + 1 : cc, r + 1]);
          }
        });
    }
    cb += mc + 2;
  }
  let k = 0;
  flow.n
    .filter((n) => !seen.has(n.id))
    .forEach((n) => {
      pos[n.id] = [cb + (k % 3), Math.floor(k / 3)];
      k++;
    });
  const rh = [];
  flow.n.forEach((n) => {
    const r = pos[n.id][1];
    rh[r] = Math.max(rh[r] || 0, blockHeight(n));
  });
  const ry = [];
  let y = 40;
  for (let i = 0; i < rh.length; i++) {
    ry[i] = y;
    y += Math.max(rh[i] || BLOCK_H, BLOCK_H) + 50;
  }
  flow.n.forEach((n) => {
    const p = pos[n.id];
    n.x = (isGcse ? 70 : 60) + p[0] * colSpacing;
    n.y = ry[p[1]];
  });
  draw();
}
$("#tidy").onclick = tidy;
$("#clr").onclick = () => {
  halt();
  if (isGcse) {
    gcseStop();
    flow.n = [{ id: "s", t: "gT", tx: "Start", x: 30, y: 40 }];
    flow.e = [];
    flow.cs = {};
    $("#code").value = "";
    editorSync();
  } else {
    flow.n = [{ id: "s", t: "start", x: 60, y: 40 }];
    flow.e = [];
    flow.cs = {};
  }
  selectedId = null;
  selectedIds = new Set();
  pendingArrow = null;
  routeCache.k = "";
  draw();
  showInspector();
  setStatus("Cleared. Press Undo if you didn’t mean to.");
};
let simTimer = {};
setInterval(() => {
  if (!ks3Run) {
    simTimer = {};
    return;
  }
  const f = MIMICS[flow.m] && MIMICS[flow.m].sim;
  if (f) {
    f(0.25 * spd(), 0.25);
    paint();
  }
}, 250);
if ($("#ex")) $("#ex").onclick = () => {
  if (isGcse) {
    loadGcseExample();
    return;
  }
  if (flow.act != "Main") goChart("Main");
  halt();
  liveOutputs = {};
  paint();
  const b = buildExample(flow.m, true);
  flow.n = b.n;
  flow.e = b.e;
  selectedId = null;
  selectedIds = new Set();
  pendingArrow = null;
  draw();
  showInspector();
  tabs();
  setStatus("Example loaded. Press Run to try it.");
};
const chartFnName = (c) => (c == "Main" ? "run" : "sub_" + c),
  chartNames = () => chartList().map((c) => c.name),
  chartOf = (nm) => {
    const c = chartList().find((c) => c.name == nm);
    return c ? { n: flow.n, e: flow.e, st: c.st } : undefined;
  };
function goChart(nm) {
  return;
  flow.cs[flow.act] = { n: flow.n, e: flow.e };
  const c = flow.cs[nm];
  delete flow.cs[nm];
  flow.act = nm;
  flow.n = c.n;
  flow.e = c.e;
  selectedId = null;
  selectedIds = new Set();
  pendingArrow = null;
  selectBox = null;
  draw();
  showInspector();
  tabs();
}
function showCurrentChart() {
  if (ks3Run) goChart(ks3Run.ch);
}
let varValues = {};
const RESERVED_WORDS = [
  "and",
  "or",
  "not",
  "true",
  "false",
  "min",
  "max",
  "abs",
  "round",
  "int",
  "rand",
];
function tokenizeExpr(s) {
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
function evalExpr(s) {
  const T = tokenizeExpr(s),
    V =
      Object.keys(varValues).length || !flow.vars.length
        ? varValues
        : Object.fromEntries(flow.vars.map((v) => [v.k, v.v]));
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
        const ii = flow.mm.inps.find((q) => q.k == t.id);
        if (ii) return ii.an ? +(liveInputs[t.id] ?? ii.v) : liveInputs[t.id] ? 1 : 0;
      }
      if (currentMimic().out.includes(t.id)) return liveOutputs[t.id] ? 1 : 0;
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
    const r = evalExpr(c.x || "0");
    varValues[c.v] = Math.round(r * 1e9) / 1e9;
  });
  varLive();
}
function varsUI() {
  histSched();
  const el = $("#vlist");
  el.innerHTML = flow.vars.length
    ? flow.vars
        .map(
          (v, i) =>
            `<div class="vr"><input type="text" data-vk="${i}" value="${escapeHtml(v.k)}" aria-label="Variable name" style="width:96px"><span class="mut">starts at</span><input type="number" data-vv="${i}" value="${v.v}" aria-label="Starting value" style="width:72px"><b class="vn" title="Current value"></b><button data-vx="${i}" aria-label="Delete variable">✕</button></div>`,
        )
        .join("")
    : `<div class="mut" style="padding:8px">No variables yet. Add one, then use it in a Process or Decision block.</div>`;
  el.querySelectorAll("[data-vk]").forEach(
    (e) => (e.onchange = () => renameVar(+e.dataset.vk, e.value)),
  );
  el.querySelectorAll("[data-vv]").forEach(
    (e) =>
      (e.onchange = () => {
        flow.vars[+e.dataset.vv].v = +e.value || 0;
      }),
  );
  el.querySelectorAll("[data-vx]").forEach(
    (b) =>
      (b.onclick = () => {
        flow.vars.splice(+b.dataset.vx, 1);
        varsUI();
        showInspector();
      }),
  );
  varLive();
}
function varLive() {
  document.querySelectorAll("#vlist .vn").forEach((e, i) => {
    const v = flow.vars[i];
    e.textContent =
      v && varValues[v.k] !== undefined ? "= " + Math.round(varValues[v.k] * 1000) / 1000 : "";
  });
}
function renameVar(i, v) {
  v = v.replace(/\W/g, "");
  const o = flow.vars[i].k;
  if (
    !v ||
    /^\d/.test(v) ||
    RESERVED_WORDS.includes(v) ||
    flow.vars.some((q) => q.k == v) ||
    currentMimic().inp[v] !== undefined
  ) {
    varsUI();
    return;
  }
  flow.vars[i].k = v;
  const re = new RegExp("\\b" + o + "\\b", "g");
  [...Object.values(flow.cs), flow].forEach((C) =>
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
  showInspector();
}
$("#addv").onclick = () => {
  let k = 1;
  while (flow.vars.some((q) => q.k == "var" + k)) k++;
  flow.vars.push({ k: "var" + k, v: 0 });
  varsUI();
  showInspector();
};
function dropSub(nm) {
  [...Object.values(flow.cs), flow].forEach((C) => {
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
  const old = flow.act;
  flow.act = v;
  if (isGcse) {
    const s0 = flow.n.find((n) => n.t == "gT" && !n.e);
    if (s0)
      s0.tx = (s0.tx || "").replace(new RegExp("^(\\s*(?:def\\s+)?)" + old + "\\b"), "$1" + v);
  }
  [...Object.values(flow.cs), flow].forEach((C) =>
    C.n.forEach((n) => {
      if (n.t == "sub" && n.c == old) n.c = v;
    }),
  );
  draw();
  showInspector();
  tabs();
}
function tabsOld() {
  const el = $("#tabs");
  el.innerHTML =
    chartNames()
      .map(
        (k) =>
          `<button data-ch="${k}"${k == flow.act ? ' class="pri"' : ""}>${k == "Main" ? "Main program" : escapeHtml(k)}</button>`,
      )
      .join("") +
    `<button id="nsub" title="Create a new subprogram">+ Subprogram</button>` +
    (flow.act != "Main"
      ? `<input type="text" id="chn" value="${escapeHtml(flow.act)}" aria-label="Subprogram name"><button id="dsub">Delete</button>`
      : "");
  el.querySelectorAll("[data-ch]").forEach((b) => (b.onclick = () => goChart(b.dataset.ch)));
  $("#nsub").onclick = () => {
    let k = 1;
    while (chartNames().includes("Sub" + k)) k++;
    flow.cs[flow.act] = { n: flow.n, e: flow.e };
    flow.act = "Sub" + k;
    flow.n = isGcse
      ? [
          { id: "s", t: "gT", tx: "Sub" + k + "()", x: 30, y: 20 },
          { id: "e", t: "gT", e: 1, tx: "End", x: 30, y: 110 },
        ]
      : [
          { id: "s", t: "start", x: 30, y: 20 },
          { id: "e", t: "end", x: 30, y: 110 },
        ];
    flow.e = [{ f: "s", p: "next", t: "e" }];
    selectedId = null;
    selectedIds = new Set();
    pendingArrow = null;
    draw();
    showInspector();
    tabs();
  };
  const c = $("#chn");
  if (c) c.onchange = () => renameChart(c.value);
  const d = $("#dsub");
  if (d)
    d.onclick = () => {
      const nm = flow.act;
      goChart("Main");
      delete flow.cs[nm];
      dropSub(nm);
      draw();
      showInspector();
      tabs();
    };
}
function routeArrowSimple(e) {
  const f = nodeById(e.f),
    t = nodeById(e.t);
  if (!f || !t) return "";
  const fh = blockHeight(f),
    th = blockHeight(t);
  if (f === t)
    return `M${f.x + blockWidth},${f.y + fh / 2}h30V${f.y - 16}H${f.x + blockWidth / 2}V${f.y}`;
  const below = t.y >= f.y + fh - 2,
    top = [t.x + blockWidth / 2, t.y];
  let dir = 0,
    a = [f.x + blockWidth / 2, f.y + fh];
  if (e.p == "yes") {
    a = [f.x, f.y + BLOCK_H / 2];
    dir = -1;
  } else if (e.p == "no") {
    a = [f.x + blockWidth, f.y + BLOCK_H / 2];
    dir = 1;
  }
  if (e.p == "next" && !below && t.t != "dec") {
    if (t.x >= f.x + blockWidth + 10) {
      const s = [f.x + blockWidth, f.y + fh / 2],
        b = [t.x, t.y + th / 2];
      return bezierPath(s, [s[0] + 60, s[1]], [b[0] - 60, b[1]], b);
    }
    if (t.x + blockWidth + 10 <= f.x) {
      const s = [f.x, f.y + fh / 2],
        b = [t.x + blockWidth, t.y + th / 2];
      return bezierPath(s, [s[0] - 60, s[1]], [b[0] + 60, b[1]], b);
    }
  }
  if (below)
    return bezierPath(a, [a[0] + dir * 50, a[1] + (dir ? 0 : 50)], [top[0], top[1] - 50], top);
  const xs = f.x > t.x ? Math.min(f.x, t.x) - 16 : Math.max(f.x, t.x) + blockWidth + 16;
  return `M${a}` + (dir ? `H${xs}` : `V${a[1] + 16}H${xs}`) + `V${t.y - 16}H${top[0]}V${top[1]}`;
}
function node(n) {
  const c =
      (checkBadIds.has(n.id) ? " bad" : "") +
      ((ks3Run && ks3Run.cur == n.id) ||
      (gcseRun && gcseRun.mode == "chart" && !(gcseRun.fin && !gcseRun.err) && gcseRun.cur == n.id)
        ? " cur"
        : "") +
      (selectedIds.has(n.id) ? " sel" : "") +
      (pendingArrow && pendingArrow.f == n.id ? " pend" : ""),
    dc = n.t == "dec" || n.t == "gD";
  const shape = dc
    ? `<polygon points="${blockWidth / 2},0 ${blockWidth},${blockHeight(n) / 2} ${blockWidth / 2},${blockHeight(n)} 0,${blockHeight(n) / 2}"/>`
    : n.t == "out" || n.t == "gIO"
      ? `<polygon points="14,0 ${blockWidth},0 ${blockWidth - 14},${blockHeight(n)} 0,${blockHeight(n)}"/>`
      : n.t == "sub" || n.t == "gS"
        ? `<rect width="${blockWidth}" height="${blockHeight(n)}" rx="2"/><path d="M12,0V${blockHeight(n)}M${blockWidth - 12},0V${blockHeight(n)}"/>`
        : n.t == "gF"
          ? `<path d="M0,0H${blockWidth}V${blockHeight(n) - 6}C${blockWidth * 0.75},${blockHeight(n) - 16} ${blockWidth * 0.25},${blockHeight(n) + 6} 0,${blockHeight(n) - 6}Z"/>`
          : `<rect width="${blockWidth}" height="${blockHeight(n)}" rx="${/start|end|gT/.test(n.t) ? 20 : 3}"/>`;
  const pt = (p, x, y) =>
    `<circle class="pt" data-port="${p}" cx="${x}" cy="${y}" r="6"><title>Drag to the next block, or click here then click it</title></circle>`;
  const ports =
    n.t == "end" || (n.t == "gT" && n.e)
      ? ""
      : dc
        ? n.fl
          ? pt("no", blockWidth / 2, blockHeight(n)) + pt("yes", blockWidth, blockHeight(n) / 2)
          : pt("yes", blockWidth / 2, blockHeight(n)) + pt("no", blockWidth, blockHeight(n) / 2)
        : pt("next", blockWidth / 2, blockHeight(n));
  return `<g class="nd t-${n.t == "gT" ? (n.e ? "end" : "start") : { gD: "dec", gIO: "out", gP: "wait", gS: "sub", gF: "file" }[n.t] || n.t}${isGcse ? " gc" : ""}${c}" data-id="${n.id}" transform="translate(${n.x},${n.y})">${shape}<text text-anchor="middle">${blockLines(
    n,
  )
    .map(
      (l, i) =>
        `<tspan x="${blockWidth / 2}" y="${blockHeight(n) / 2 + 4 - (blockLines(n).length - 1) * 7 + i * 14}"${l.length > (isGcse ? (n.t == "gD" ? 18 : 23) : n.t == "dec" ? 13 : 18) ? ` textLength="${n.t == "dec" || n.t == "gD" ? blockWidth - 44 : blockWidth - 24}" lengthAdjust="spacingAndGlyphs"` : ""}>${escapeHtml(l)}</tspan>`,
    )
    .join(
      "",
    )}</text>${dc ? yesNoTag(n.fl ? "No" : "Yes", blockWidth / 2 + 6, blockHeight(n) + 4) + yesNoTag(n.fl ? "Yes" : "No", blockWidth + 8, blockHeight(n) / 2 - 18) : ""}${ports}</g>`;
}
const yesNoTag = (t, x, y) => {
  const w = t == "Yes" ? 28 : 24;
  return `<g class="yn ${t == "Yes" ? "yy" : "nn"}"><rect x="${x}" y="${y}" width="${w}" height="15" rx="7.5"/><text x="${x + w / 2}" y="${y + 11}" text-anchor="middle">${t}</text></g>`;
};
function draw() {
  histSched();
  let h = `<defs><marker id="ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="var(--mut)"/></marker><marker id="arh" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="var(--acc)"/></marker></defs>`;
  h += framesSvg();
  const RT = routeAllArrows(),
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
  flow.e
    .map((e, i) => i)
    .filter((i) => RT[i])
    .sort((a, b) => {
      const ba =
          nodeById(flow.e[a].t) &&
          nodeById(flow.e[a].f) &&
          nodeById(flow.e[a].t).y <= nodeById(flow.e[a].f).y,
        bb =
          nodeById(flow.e[b].t) &&
          nodeById(flow.e[b].f) &&
          nodeById(flow.e[b].t).y <= nodeById(flow.e[b].f).y;
      return bb - ba || plen(RT[b]) - plen(RT[a]);
    })
    .forEach((i) => {
      const e = flow.e[i],
        d = RT[i];
      if (d)
        h += `<g class="eg"><path class="edh" d="${d}"/><path class="ed" d="${d}" marker-end="url(#ar)"/><path class="hit" data-e="${i}" d="${d}"><title>Click to remove this arrow</title></path></g>`;
    });
  flow.n.forEach((n) => (h += node(n)));
  if (selectBox)
    h += `<rect x="${Math.min(selectBox.x0, selectBox.x1)}" y="${Math.min(selectBox.y0, selectBox.y1)}" width="${Math.abs(selectBox.x1 - selectBox.x0)}" height="${Math.abs(selectBox.y1 - selectBox.y0)}" fill="rgba(42,98,214,.12)" stroke="var(--acc)" stroke-dasharray="4 3"/>`;
  const cw = Math.max(520, ...flow.n.map((n) => n.x + blockWidth + 80)),
    chh = Math.max(380, ...flow.n.map((n) => n.y + blockHeight(n) + 60));
  canvasSvg.setAttribute("viewBox", `0 0 ${cw} ${chh}`);
  canvasSvg.setAttribute("width", Math.round(cw * zoom));
  canvasSvg.setAttribute("height", Math.round(chh * zoom));
  canvasSvg.innerHTML = h;
  try {
    placeEditPopup();
  } catch (e) {}
}
function showInspector() {
  const n = selectedIds.size == 1 ? nodeById([...selectedIds][0]) : null,
    showP = !!n || selectedIds.size > 1,
    pp = $("#bpop");
  $("#insp").innerHTML =
    `<span class="mut">Tip: click a block to edit · drag from a ● dot to a block to join (or click the dot, then the block) · click an arrow to remove · drag on empty space to select several</span>`;
  pp.hidden = !showP;
  if (!showP) return;
  $("#popt").textContent =
    selectedIds.size > 1
      ? "Selection"
      : (isGcse
          ? BLOCK_KIND_NAMES[n.t]
          : {
              out: "Output",
              wait: "Process",
              dec: "Decision",
              start: "Terminator",
              end: "Terminator",
              sub: "Subprogram",
            }[n.t]) || "Block";
  const el = $("#popb");
  setTimeout(placeEditPopup);
  if (isGcse && n && n.t[0] == "g") {
    gcseInspector(n, el);
    return;
  }
  if (selectedIds.size > 1) {
    el.innerHTML = `<b>${selectedIds.size} blocks selected</b><span class="mut">Drag any of them to move the group.</span><button id="idel">Delete ${selectedIds.size} blocks</button>`;
    $("#idel").onclick = deleteSelected;
    return;
  }
  if (!n) {
    el.innerHTML = `<span class="mut">Tip: click a block to edit · click a ● dot then a block to join · click an arrow to remove · drag to select several</span>`;
    return;
  }
  const m = currentMimic(),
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
              flow.vars.map((v) => v.k),
              c.v,
            )}</select> = <input type="text" data-cx="${i}" value="${escapeHtml(c.x || "")}" placeholder="e.g. count + 1" aria-label="Calculation" style="width:150px"><button data-cd="${i}" aria-label="Remove calculation">✕</button></span>`,
        )
        .join("") +
      `<button id="ica"${flow.vars.length ? "" : ' disabled title="Add a variable first: open Advanced in the shapes bar"'}>+ Calculation</button>`;
  if (n.t == "dec") {
    const K = [...flow.mm.inps.filter((i) => i.an).map((i) => i.k), ...flow.vars.map((v) => v.k)];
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
        ? `Is <input type="text" id="idq" value="${escapeHtml(n.q || "")}" placeholder="e.g. count >= 3 and Button" aria-label="Condition" style="width:190px">?`
        : n.m == "k"
          ? K.length
            ? `Is <select id="icv" aria-label="Sensor or variable">${op(K, n.cv)}</select> <select id="ico" aria-label="Comparison">${Object.entries(
                COMPARE_OPS,
              )
                .map(
                  ([v, t]) => `<option value="${v}"${n.co == v ? " selected" : ""}>${t}</option>`,
                )
                .join(
                  "",
                )}</select> <input type="number" id="icx" value="${+n.cx || 0}" aria-label="Value" style="width:72px">?`
            : `<span class="mut">Add a sensor or a variable first.</span>`
          : `Is <select id="ii" aria-label="Input">${op(
              flow.mm.inps.filter((i) => !i.an).map((i) => i.k),
              n.i,
            )}</select> <select id="ion" aria-label="ON or OFF"><option value="0"${n.off ? "" : " selected"}>ON</option><option value="1"${n.off ? " selected" : ""}>OFF</option></select>?`) +
      `<span class="nl"></span><span class="mut">Yes arrow leaves from the</span> <select id="ifl" aria-label="Side the Yes arrow leaves from"><option value="0"${n.fl ? "" : " selected"}>bottom</option><option value="1"${n.fl ? " selected" : ""}>right</option></select>`;
  }
  if (n.t == "start" || n.t == "end")
    h = `<span class="mut">Terminator</span> <select id="it"><option value="start"${n.t == "start" ? " selected" : ""}>Start</option><option value="end"${n.t == "end" ? " selected" : ""}>End</option></select>${n.t == "start" ? ` <input type="text" id="inm" value="${escapeHtml(n.nm || "")}" placeholder="Main program" title="Leave empty for the main program, or type a name to make this a subprogram" aria-label="Subprogram name, empty for the main program" style="width:160px">` : ""}`;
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
        showInspector();
      }),
  );
  const ad = $("#iadd");
  if (ad)
    ad.onclick = () => {
      n.o.push({ a: m.out.find((o) => !n.o.some((x) => x.a == o)) || m.out[0], v: true });
      draw();
      showInspector();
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
          setStatus("There is already a subprogram called " + v + ".");
          return;
        }
        if (v) n.nm = v;
        else delete n.nm;
        flow.n.forEach((m) => {
          if (m.t == "sub" && old && m.c == old) m.c = v || undefined;
        });
        draw();
        showInspector();
      };
  }
  on("#ifl", (v) => (n.fl = v == "1"));
  on("#idm", (v) => {
    n.m = v;
    if (v == "c" && !n.q) n.q = n.cv ? compareExpr(n) : "";
    if (v == "k" && !n.cv) {
      const a = flow.mm.inps.find((i) => i.an);
      n.cv = a ? a.k : (flow.vars[0] || {}).k || "";
      n.co = "<";
      n.cx = a ? Math.round((a.min + a.max) / 2) : 0;
    }
    if (v == "i" && !n.i) {
      const d = flow.mm.inps.find((i) => !i.an);
      n.i = d && d.k;
    }
    showInspector();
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
        showInspector();
      }),
  );
  {
    const ac = $("#ica");
    if (ac)
      ac.onclick = () => {
        (n.calc = n.calc || []).push({ v: flow.vars[0].k, x: "" });
        draw();
        showInspector();
      };
  }
  on("#isb", (v) => (n.c = v));
  $("#idel").onclick = () => delNode(n.id);
}
function placeEditPopup() {
  const pp = $("#bpop");
  if (pp.hidden) return;
  const L = [...selectedIds].map(nodeById).filter(Boolean);
  if (!L.length) {
    pp.hidden = true;
    return;
  }
  const sec = pp.offsetParent;
  if (!sec) return;
  pp.style.width = Math.max(200, Math.min(320, $("#cv").clientWidth - 12)) + "px";
  const R = sec.getBoundingClientRect(),
    sr = canvasSvg.getBoundingClientRect(),
    cr = $("#cv").getBoundingClientRect(),
    pw = pp.offsetWidth,
    ph = pp.offsetHeight,
    x0 = Math.min(...L.map((n) => n.x)),
    x1 = Math.max(...L.map((n) => n.x + blockWidth)),
    y0 = Math.min(...L.map((n) => n.y)),
    y1 = Math.max(...L.map((n) => n.y + blockHeight(n))),
    bl = sr.left - R.left + x0 * zoom,
    br = sr.left - R.left + x1 * zoom,
    bt = sr.top - R.top + y0 * zoom,
    bb = sr.top - R.top + y1 * zoom,
    cl = cr.left - R.left,
    cw = cr.width,
    ct = cr.top - R.top,
    ch = cr.height;
  const ar = sr.left - R.left + Math.max(...flow.n.map((n) => n.x + blockWidth)) * zoom + 48;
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
  selectedIds = new Set();
  selectedId = null;
  pendingArrow = null;
  showInspector();
  draw();
};
$("#cv").addEventListener("scroll", () => placeEditPopup());
addEventListener("resize", () => placeEditPopup());
function delNode(id) {
  selectedIds = new Set([id]);
  deleteSelected();
}
function deleteSelected() {
  const g = new Set(selectedIds);
  flow.n = flow.n.filter((n) => !g.has(n.id));
  flow.e = flow.e.filter((e) => !g.has(e.f) && !g.has(e.t));
  selectedIds = new Set();
  selectedId = null;
  pendingArrow = null;
  draw();
  showInspector();
}
document.querySelectorAll("[data-add]").forEach(
  (b) =>
    (b.onclick = () => {
      if (isGcse) {
        gcseAddBlock(b.dataset.add);
        return;
      }
      const t =
          b.dataset.add == "term"
            ? flow.n.some((n) => n.t == "start" && !n.nm)
              ? "end"
              : "start"
            : b.dataset.add,
        m = currentMimic(),
        cv = $("#cv");
      if (t == "sub" && chartList().length < 2)
        return setStatus("Make a subprogram first: use New subprogram in the shapes bar.");
      if (
        (t == "out" && !m.out.length) ||
        (t == "dec" && !Object.keys(m.inp).length && !flow.vars.length)
      )
        return setStatus("Add a lamp or an input in Customise first.");
      const id = "n" + Date.now().toString(36),
        n = {
          id,
          t,
          x: Math.round((cv.scrollLeft + 20 + (flow.n.length % 5) * 20) / 10) * 10,
          y: Math.round((cv.scrollTop + 20 + (flow.n.length % 5) * 20) / 10) * 10,
        };
      if (t == "out") n.o = [{ a: m.out[0], v: true }];
      if (t == "wait") n.s = 1;
      if (t == "sub") n.c = (chartList().find((c) => c.name != "Main") || {}).name;
      if (t == "dec") {
        const dg = flow.mm.inps.filter((i) => !i.an);
        n.i = dg[0] && dg[0].k;
        if (!n.i) {
          const a = flow.mm.inps.find((i) => i.an);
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
      flow.n.push(n);
      selectedId = id;
      selectedIds = new Set([id]);
      draw();
      showInspector();
    }),
);
$("#cv").addEventListener("pointerdown", (ev) => {
  const t = ev.target,
    g = t.closest(".nd"),
    he = t.closest("[data-e]"),
    cv = $("#cv");
  if (t === cv && (ev.offsetX >= cv.clientWidth || ev.offsetY >= cv.clientHeight)) return;
  if (he) {
    flow.e.splice(+he.dataset.e, 1);
    draw();
    return;
  }
  if (t.dataset && t.dataset.port) {
    pendingArrow = { f: g.dataset.id, p: t.dataset.port };
    selectedId = null;
    selectedIds = new Set();
    showInspector();
    setStatus("Drag to the block this arrow should lead to, or click it.");
    draw();
    const r = canvasSvg.getBoundingClientRect(),
      gn = nodeById(pendingArrow.f);
    portDrag = {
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
  if (fr && !pendingArrow) {
    const sid = fr.dataset.fr,
      n0 = nodeById(sid);
    if (n0) {
      selectedIds = new Set(connectedBlocks(sid).map((n) => n.id));
      selectedId = null;
      const r = canvasSvg.getBoundingClientRect();
      blockDrag = {
        id: sid,
        ox: (ev.clientX - r.left) / zoom - n0.x,
        oy: (ev.clientY - r.top) / zoom - n0.y,
        mx: n0.x,
        my: n0.y,
        s: [...selectedIds].map((i) => {
          const m = nodeById(i);
          return [m, m.x, m.y];
        }),
      };
      showInspector();
      draw();
      ev.preventDefault();
      return;
    }
  }
  if (g) {
    const id = g.dataset.id;
    if (pendingArrow) {
      flow.e = flow.e.filter((e) => !(e.f == pendingArrow.f && e.p == pendingArrow.p));
      flow.e.push({ f: pendingArrow.f, p: pendingArrow.p, t: id });
      pendingArrow = null;
      setStatus("");
    }
    if (ev.shiftKey || ev.ctrlKey || ev.metaKey) {
      selectedIds.has(id) ? selectedIds.delete(id) : selectedIds.add(id);
    } else if (!selectedIds.has(id)) selectedIds = new Set([id]);
    selectedId = selectedIds.size == 1 ? [...selectedIds][0] : null;
    const n = nodeById(id),
      r = canvasSvg.getBoundingClientRect();
    blockDrag = {
      id,
      ox: (ev.clientX - r.left) / zoom - n.x,
      oy: (ev.clientY - r.top) / zoom - n.y,
      mx: n.x,
      my: n.y,
      s: [...selectedIds].map((i) => {
        const m = nodeById(i);
        return [m, m.x, m.y];
      }),
    };
    showInspector();
    draw();
    ev.preventDefault();
    return;
  }
  if (ev.pointerType == "touch" && !placing) {
    if (pendingArrow) {
      pendingArrow = null;
      setStatus("");
      draw();
    }
    touchPan = {
      x: ev.clientX,
      y: ev.clientY,
      l: cv.scrollLeft,
      t: cv.scrollTop,
      id: ev.pointerId,
    };
    return;
  }
  pendingArrow = null;
  setStatus("");
  const r = canvasSvg.getBoundingClientRect(),
    x = (ev.clientX - r.left) / zoom,
    y = (ev.clientY - r.top) / zoom,
    add = ev.shiftKey || ev.ctrlKey || ev.metaKey;
  selectBox = { x0: x, y0: y, x1: x, y1: y, prev: add ? new Set(selectedIds) : new Set() };
  if (!add) {
    selectedIds = new Set();
    selectedId = null;
  }
  showInspector();
  draw();
  ev.preventDefault();
});
let portDrag = null;
const dropTargetAt = (x, y) => {
  const e = document.elementFromPoint(x, y),
    g = e && e.closest && e.closest("#svg .nd");
  return g && g.dataset.id != (pendingArrow && pendingArrow.f) ? g : null;
};
addEventListener("pointermove", (ev) => {
  const r = canvasSvg.getBoundingClientRect();
  if (portDrag) {
    if (!portDrag.mv && Math.hypot(ev.clientX - portDrag.sx, ev.clientY - portDrag.sy) < 6) return;
    portDrag.mv = true;
    let ln = canvasSvg.querySelector("#rub");
    if (!ln) {
      ln = document.createElementNS("http://www.w3.org/2000/svg", "path");
      ln.id = "rub";
      canvasSvg.append(ln);
    }
    ln.setAttribute(
      "d",
      `M${portDrag.px},${portDrag.py}L${(ev.clientX - r.left) / zoom},${(ev.clientY - r.top) / zoom}`,
    );
    canvasSvg.querySelectorAll(".nd.drop").forEach((x) => x.classList.remove("drop"));
    const g = dropTargetAt(ev.clientX, ev.clientY);
    if (g) g.classList.add("drop");
    return;
  }
  if (selectBox) {
    selectBox.x1 = (ev.clientX - r.left) / zoom;
    selectBox.y1 = (ev.clientY - r.top) / zoom;
    const a = Math.min(selectBox.x0, selectBox.x1),
      b = Math.max(selectBox.x0, selectBox.x1),
      c = Math.min(selectBox.y0, selectBox.y1),
      d = Math.max(selectBox.y0, selectBox.y1);
    selectedIds = new Set(selectBox.prev);
    flow.n.forEach((n) => {
      if (n.x < b && n.x + blockWidth > a && n.y < d && n.y + blockHeight(n) > c)
        selectedIds.add(n.id);
    });
    draw();
    return;
  }
  if (!blockDrag) return;
  let dx = Math.round(((ev.clientX - r.left) / zoom - blockDrag.ox) / 10) * 10 - blockDrag.mx,
    dy = Math.round(((ev.clientY - r.top) / zoom - blockDrag.oy) / 10) * 10 - blockDrag.my;
  dx = Math.max(dx, -Math.min(...blockDrag.s.map((a) => a[1])));
  dy = Math.max(dy, -Math.min(...blockDrag.s.map((a) => a[2])));
  blockDrag.s.forEach(([m, x, y]) => {
    m.x = x + dx;
    m.y = y + dy;
  });
  draw();
});
addEventListener("pointerup", (ev) => {
  if (portDrag) {
    const d = portDrag;
    portDrag = null;
    if (d.mv) {
      const g = dropTargetAt(ev.clientX, ev.clientY);
      if (g && pendingArrow) {
        flow.e = flow.e.filter((e) => !(e.f == pendingArrow.f && e.p == pendingArrow.p));
        flow.e.push({ f: pendingArrow.f, p: pendingArrow.p, t: g.dataset.id });
        setStatus("");
      } else setStatus("Drop the arrow on a block to join them.");
      pendingArrow = null;
      draw();
    }
    return;
  }
  blockDrag = null;
  if (selectBox) {
    selectBox = null;
    selectedId = selectedIds.size == 1 ? [...selectedIds][0] : null;
    showInspector();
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
    pendingArrow = null;
    selectedIds = new Set();
    selectedId = null;
    setStatus("");
    showInspector();
    draw();
  }
  if ((ev.key == "Delete" || ev.key == "Backspace") && selectedIds.size) deleteSelected();
  if ((ev.ctrlKey || ev.metaKey) && ev.key == "a") {
    ev.preventDefault();
    selectedIds = new Set(flow.n.map((n) => n.id));
    selectedId = null;
    showInspector();
    draw();
  }
});
