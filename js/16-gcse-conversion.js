/* FlowByte: GCSE: several charts on one canvas, code to flowchart and flowchart to code. */

/* ---- charts on one canvas ---- */
function chartList() {
  const r = [];
  flow.n.forEach((n) => {
    if (n.t == "start") r.push({ name: n.nm || "Main", st: n });
    else if (n.t == "gT" && !n.e) r.push({ name: startName(n.tx) || "Main", st: n });
  });
  return r;
}
function connectedBlocks(id) {
  const seen = new Set([id]),
    q = [id];
  while (q.length) {
    const x = q.shift();
    flow.e.forEach((e) => {
      if (e.f == x && !seen.has(e.t) && nodeById(e.t)) {
        seen.add(e.t);
        q.push(e.t);
      }
    });
  }
  return flow.n.filter((n) => seen.has(n.id));
}
function tabs() {}
function mergeCharts(T) {
  const cs = T.cs || {};
  if (!Object.keys(cs).length && (T.act || "Main") == "Main") return;
  const all = { ...cs, [T.act || "Main"]: { n: T.n || [], e: T.e || [] } },
    main = all.Main || { n: [], e: [] };
  let n = [...main.n],
    e = [...main.e];
  for (const k of Object.keys(all)) {
    if (k == "Main") continue;
    const c = all[k];
    if (!c || !Array.isArray(c.n)) continue;
    const ox = n.length ? Math.max(...n.map((q) => q.x)) + blockWidth + 120 : 30,
      mnx = c.n.length ? Math.min(...c.n.map((q) => q.x)) : 0,
      dx = Math.round((ox - mnx) / 10) * 10,
      id = (x) => k + "~" + x;
    c.n.forEach((q) => {
      const m = { ...q, id: id(q.id), x: q.x + dx };
      if (m.t == "start") m.nm = k;
      if (m.t == "gT" && !m.e && !startName(m.tx)) m.tx = k + "()";
      n.push(m);
    });
    (c.e || []).forEach((x) => e.push({ ...x, f: id(x.f), t: id(x.t) }));
  }
  T.n = n;
  T.e = e;
  T.cs = {};
  T.act = "Main";
}
function placeCharts(charts) {
  const n = [],
    e = [];
  const order = ["Main", ...Object.keys(charts).filter((k) => k != "Main")];
  for (const k of order) {
    const c = charts[k];
    if (!c) continue;
    const ox = n.length ? Math.max(...n.map((q) => q.x)) + blockWidth + 140 : 70,
      mnx = c.n.length ? Math.min(...c.n.map((q) => q.x)) : 30,
      dx = Math.round((ox - mnx) / 10) * 10;
    c.n.forEach((q) => n.push({ ...q, x: q.x + dx }));
    e.push(...c.e);
  }
  flow.n = n;
  flow.e = e;
  flow.cs = {};
  flow.act = "Main";
}
function framesSvg() {
  const ch = chartList();
  if (ch.length < 2) return "";
  let h = "";
  const used = new Set();
  ch.forEach((c) => {
    const ns = connectedBlocks(c.st.id).filter((n) => !used.has(n.id));
    ns.forEach((n) => used.add(n.id));
    if (!ns.length) return;
    const x0 = Math.min(...ns.map((n) => n.x)) - 16,
      y0 = Math.max(2, Math.min(...ns.map((n) => n.y)) - 30),
      x1 = Math.max(...ns.map((n) => n.x + blockWidth)) + 16,
      y1 = Math.max(...ns.map((n) => n.y + blockHeight(n))) + 18;
    const title =
      c.name == "Main"
        ? "Main program"
        : (isGcse ? "Subroutine: " : "Subprogram: ") + (isGcse ? c.st.tx || c.name : c.name);
    h += `<g class="frm"><rect class="frb" x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}" rx="12"/><text class="frt" data-fr="${escapeHtml(c.st.id)}" x="${x0 + 10}" y="${y0 + 16}"><title>Drag to move this whole flowchart</title>${escapeHtml(title)}</text></g>`;
  });
  return h;
}
function newSub() {
  const names = new Set(chartList().map((c) => c.name));
  let k = 1;
  while (names.has("Sub" + k)) k++;
  const nm = "Sub" + k;
  const ox = flow.n.length
      ? Math.round((Math.max(...flow.n.map((q) => q.x)) + blockWidth + 120) / 10) * 10
      : 30,
    y0 = 40,
    a = "n" + Date.now().toString(36),
    b = a + "e";
  if (isGcse)
    flow.n.push(
      { id: a, t: "gT", tx: nm + "()", x: ox, y: y0 },
      { id: b, t: "gT", e: 1, tx: "End", x: ox, y: y0 + rowSpacing },
    );
  else
    flow.n.push(
      { id: a, t: "start", nm, x: ox, y: y0 },
      { id: b, t: "end", x: ox, y: y0 + rowSpacing },
    );
  flow.e.push({ f: a, p: "next", t: b });
  selectedId = a;
  selectedIds = new Set([a]);
  draw();
  showInspector();
  const cv = $("#cv");
  cv.scrollLeft = Math.max(0, ox - 60);
  setStatus(
    isGcse
      ? `New subroutine added on the right. Change "${nm}()" to its name and parameters.`
      : `New subprogram added on the right. Rename it in the bar above.`,
  );
}

/* ---- code -> flowchart ---- */
function codeToCharts(P, src) {
  const defs = new Set(P.body.filter((s) => s.k == "def").map((s) => s.name)),
    charts = {},
    notes = new Set(),
    SX = (x) => (x.tx !== undefined ? x.tx : src.slice(x.s, x.e).trim());
  const isCall = (e, ns) => e && e.k == "call" && e.f.k == "name" && ns.includes(e.f.id);
  const isIn = (e) =>
    isCall(e, ["input"]) ||
    (isCall(e, ["int", "float", "str"]) && e.args.length == 1 && isCall(e.args[0], ["input"]));
  const usesFn = (x) => {
    let f = false;
    (function w(o) {
      if (!o || f || typeof o != "object") return;
      if (Array.isArray(o)) {
        o.forEach(w);
        return;
      }
      if (o.k == "call" && o.f.k == "name" && defs.has(o.f.id)) f = true;
      for (const k in o) if (k != "s" && k != "e" && k != "ln") w(o[k]);
    })(x);
    return f;
  };
  const isFileOp = (e) =>
    e &&
    e.k == "call" &&
    (isCall(e, ["open"]) ||
      (e.f.k == "attr" && ["read", "readline", "readlines", "write", "close"].includes(e.f.a)));
  const gType = (st) =>
    (st.k == "expr" && isCall(st.value, ["print"])) ||
    (st.k == "assign" && isIn(st.value)) ||
    (st.k == "expr" && isFileOp(st.value)) ||
    (st.k == "assign" && isFileOp(st.value))
      ? isFileOp(st.value)
        ? "gF"
        : "gIO"
      : usesFn(st)
        ? "gS"
        : "gP";
  function build(name, body, startTx, ln0) {
    const C = { n: [], e: [] };
    let u = 0;
    const pre = (name == "Main" ? "@m" : "@f" + name) + "_";
    const mk = (t, tx, c, r, ln, x) => {
      const id = pre + u++;
      C.n.push({ id, t, tx, x: 30 + c * colSpacing, _r: r, ...(ln ? { ln } : {}), ...(x || {}) });
      return id;
    };
    const link = (ends, to) => ends.forEach(([f, p]) => C.e.push({ f, p, t: to }));
    function seq(stmts, col, row, ctx, entry) {
      let cur = entry,
        r = row,
        w = 1;
      for (const st of stmts) {
        if (!cur.length) break;
        switch (st.k) {
          case "pass":
          case "import":
            break;
          case "def":
            notes.add("Functions must be defined at the top level, not inside other code.");
            break;
          case "break":
            if (ctx) ctx.br.push(...cur);
            cur = [];
            break;
          case "continue":
            if (ctx) link(cur, ctx.cont);
            cur = [];
            break;
          case "return": {
            const id = mk("gT", st.value ? "return " + SX(st.value) : "End", col, r, st.ln, {
              e: 1,
            });
            link(cur, id);
            cur = [];
            r++;
            break;
          }
          case "if": {
            const d = mk("gD", SX(st.test), col, r, st.ln);
            link(cur, d);
            const y = seq(st.body, col, r + 1, ctx, [[d, "yes"]]);
            let nE = [[d, "no"]],
              nw = 0,
              nh = 0;
            if (st.orelse.length) {
              const el = st.orelse.length == 1 && st.orelse[0].k == "if";
              const o = seq(st.orelse, col + y.w, el ? r : r + 1, ctx, [[d, "no"]]);
              nE = o.ends;
              nw = o.w;
              nh = el ? o.h - 1 : o.h;
            }
            cur = [...y.ends, ...nE];
            r += 1 + Math.max(y.h, nh);
            w = Math.max(w, y.w + nw);
            break;
          }
          case "while": {
            const d = mk("gD", SX(st.test), col, r, st.ln);
            link(cur, d);
            const c2 = { br: [], cont: d };
            const b = seq(st.body, col, r + 1, c2, [[d, "yes"]]);
            link(b.ends, d);
            cur = [[d, "no"], ...c2.br];
            r += 1 + b.h;
            w = Math.max(w, b.w + 1);
            break;
          }
          case "for": {
            const v = st.target,
              it = st.iter,
              vt = Array.isArray(v) ? v.join(", ") : v,
              v0 = Array.isArray(v) ? v[0] : v;
            let init,
              cnd,
              stp,
              pv = null;
            if (
              !Array.isArray(v) &&
              isCall(it, ["range"]) &&
              it.args.length >= 1 &&
              it.args.length <= 3
            ) {
              const a = it.args.map(SX);
              const [a0, a1, a2] =
                a.length == 1 ? ["0", a[0], "1"] : a.length == 2 ? [a[0], a[1], "1"] : a;
              const ng = /^-/.test(a2);
              init = `${v} = ${a0}`;
              cnd = `${v} ${ng ? ">" : "<"} ${a1}`;
              stp = ng ? `${v} = ${v} - ${a2.slice(1).trim()}` : `${v} = ${v} + ${a2}`;
            } else {
              const ix = v0 + "_index",
                itS = SX(it),
                L = /^\w+$/.test(itS) ? `list(${itS})` : `list(${itS})`;
              init = `${ix} = 0`;
              cnd = `${ix} < len(${L})`;
              pv = `${vt} = ${L}[${ix}]`;
              stp = `${ix} = ${ix} + 1`;
            }
            notes.add("for loops are drawn as counting loops, which is how flowcharts show them.");
            const i0 = mk("gP", init, col, r, st.ln, {
              fr: pv ? "h" : "i",
              fv: pv ? v0 + "_index" : v,
            });
            link(cur, i0);
            const d = mk("gD", cnd, col, r + 1, st.ln, {
              fr: pv ? "hc" : "c",
              fv: pv ? v0 + "_index" : v,
            });
            link([[i0, "next"]], d);
            let en = [[d, "yes"]],
              rr = r + 2;
            if (pv) {
              const q = mk("gP", pv, col, rr, st.ln);
              link(en, q);
              en = [[q, "next"]];
              rr++;
            }
            const inc = mk("gP", stp, col, 0, st.ln, {
                fr: pv ? "h" : "n",
                fv: pv ? v0 + "_index" : v,
              }),
              c2 = { br: [], cont: inc };
            const b = seq(st.body, col, rr, c2, en);
            C.n.find((n) => n.id == inc)._r = rr + b.h;
            link(b.ends, inc);
            link([[inc, "next"]], d);
            cur = [[d, "no"], ...c2.br];
            r = rr + b.h + 1;
            w = Math.max(w, b.w + 1);
            break;
          }
          default: {
            if (st.k == "expr" && (st.value.k == "str" || st.value.k == "fstr")) break;
            const id = mk(gType(st), SX(st), col, r, st.ln);
            link(cur, id);
            cur = [[id, "next"]];
            r++;
          }
        }
      }
      return { ends: cur, w, h: r - row };
    }
    const s0 = mk("gT", startTx, 0, 0, ln0);
    const b = seq(body, 0, 1, null, [[s0, "next"]]);
    if (b.ends.length) {
      const en = mk("gT", "End", 0, 1 + b.h, 0, { e: 1 });
      link(b.ends, en);
    }
    const rows = [];
    C.n.forEach((n) => {
      rows[n._r] = Math.max(rows[n._r] || 0, blockHeight(n));
    });
    let y = 40;
    const ry = [];
    for (let i = 0; i < rows.length; i++) {
      ry[i] = y;
      y += (rows[i] || BLOCK_H) + 50;
    }
    C.n.forEach((n) => {
      n.y = ry[n._r];
      delete n._r;
    });
    C.st = C.n.find((n) => n.id == s0);
    return C;
  }
  P.body
    .filter((s) => s.k == "def")
    .forEach((d) => {
      charts[d.name] = build(
        d.name,
        d.body,
        `${d.name}(${d.params.map((q) => q.n + (q.d ? "=" + SX(q.d) : "")).join(", ")})`,
        d.ln,
      );
    });
  charts.Main = build(
    "Main",
    P.body.filter((s) => s.k != "def"),
    "Start",
    0,
  );
  const imp = [];
  (function w(b) {
    for (const st of b || []) {
      if (st.k == "import") {
        if ((st.mods || []).some(([m, a]) => m != a) || (st.names || []).some(([m, a]) => m != a))
          notes.add(
            "Flowcharts don't show import lines, so names made with 'as' won't work when you run the flowchart. Use plain import random instead.",
          );
        for (const m of st.from ? [st.from] : (st.mods || []).map((x) => x[0]))
          if (!MODULES[m])
            throw new PyError(
              "ModuleNotFoundError",
              `No module named '${m}'. You can use random, math and time here.`,
              st.ln,
            );
        imp.push(st);
      } else if (st.body) w(st.body);
    }
  })(P.body);
  Object.defineProperty(charts, "_imp", { value: imp, enumerable: false });
  return { charts, notes: [...notes] };
}

/* ---- flowchart -> code ---- */
function chartToLines(C, isFn, base) {
  const by = (id) => C.n.find((n) => n.id == id),
    nx = (id, p) => {
      const e = C.e.find((e) => e.f == id && e.p == p);
      return e ? e.t : null;
    };
  const st = C.st || C.n.find((n) => n.t == "gT" && !n.e);
  if (!st) return [base + "# This flowchart has no Start block"];
  const col = {},
    HD = new Map();
  (function dfs(u) {
    col[u] = 1;
    for (const e of C.e.filter((e) => e.f == u)) {
      if (col[e.t] == 1) {
        if (!HD.has(e.t)) HD.set(e.t, new Set());
        HD.get(e.t).add(u);
      } else if (!col[e.t]) dfs(e.t);
    }
    col[u] = 2;
  })(st.id);
  const loopSet = (h) => {
    const s = new Set([h]),
      stk = [...HD.get(h)];
    while (stk.length) {
      const x = stk.pop();
      if (s.has(x)) continue;
      s.add(x);
      C.e.filter((e) => e.t == x).forEach((e) => stk.push(e.f));
    }
    return s;
  };
  const reach = (a, stop) => {
    const d = new Map();
    if (!a) return d;
    const q = [a];
    d.set(a, 0);
    while (q.length) {
      const x = q.shift();
      if (stop.has(x)) continue;
      for (const e of C.e.filter((e) => e.f == x))
        if (!d.has(e.t)) {
          d.set(e.t, d.get(x) + 1);
          q.push(e.t);
        }
    }
    return d;
  };
  const merge = (a, b, stop) => {
    const A = reach(a, stop),
      B = reach(b, stop);
    let best = null,
      bs = 1e9;
    for (const [k, v] of A)
      if (B.has(k)) {
        const s = Math.max(v, B.get(k));
        if (s < bs) {
          bs = s;
          best = k;
        }
      }
    return best;
  };
  const cond = (n) => normaliseCondition(n.tx) || "True";
  const neg = (c) => {
    const m = /^([^<>=!]+?)\s*(==|!=|<=|>=|<|>)\s*([^<>=!]+)$/.exec(c);
    if (m && !/\b(and|or|not|in|if)\b/.test(c))
      return `${m[1].trim()} ${{ "==": "!=", "!=": "==", "<=": ">", ">=": "<", "<": ">=", ">": "<=" }[m[2]]} ${m[3].trim()}`;
    const k = /^not\s+\((.*)\)$/.exec(c);
    return k ? k[1] : `not (${c})`;
  };
  const lines = (n) =>
    (n.tx || "")
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean)
      .map((l) => (n.t == "gIO" ? normaliseIO(l) : l));
  const out = [],
    done = new Set();
  function seq(id, stop, ind, L, first) {
    while (id) {
      if (!first && stop.has(id)) return;
      first = false;
      if (L && id == L.exit) {
        out.push(ind + "break");
        return;
      }
      if (done.has(id)) {
        out.push(ind + "# (an arrow jumps back here in a way Python can't show)");
        return;
      }
      if (HD.has(id) && !(L && L.h == id)) {
        id = loop(id, stop, ind, L);
        continue;
      }
      const n = by(id);
      if (!n) return;
      done.add(id);
      if (n.t == "gT") {
        if (n.e) {
          const t = (n.tx || "").trim();
          if (isFn && /^return\b/i.test(t)) out.push(ind + t.replace(/^return/i, "return"));
          return;
        }
        id = nx(id, "next");
        continue;
      }
      if (n.t == "gD") {
        id = ifs(n, stop, ind, L);
        continue;
      }
      lines(n).forEach((l) => out.push(ind + l));
      id = nx(id, "next");
    }
  }
  function body(id, stop, ind, L) {
    const k = out.length;
    seq(id, stop, ind, L, false);
    if (out.length == k) out.push(ind + "pass");
  }
  function ifs(n, stop, ind, L) {
    const y = nx(n.id, "yes"),
      no = nx(n.id, "no"),
      c = cond(n);
    if (L && (y == L.exit) != (no == L.exit)) {
      const tx = y == L.exit;
      out.push(ind + "if " + (tx ? c : neg(c)) + ":", ind + "    break");
      return tx ? no : y;
    }
    const m = merge(y, no, stop),
      st2 = new Set([...stop, ...(m ? [m] : [])]),
      emp = (x) => !x || x == m || stop.has(x);
    if (emp(y) && emp(no)) return m;
    if (emp(y)) {
      out.push(ind + "if " + neg(c) + ":");
      body(no, st2, ind + "    ", L);
      return m;
    }
    out.push(ind + "if " + c + ":");
    body(y, st2, ind + "    ", L);
    let d = no;
    while (d && !emp(d)) {
      const dn = by(d);
      if (
        dn &&
        dn.t == "gD" &&
        !HD.has(d) &&
        !done.has(d) &&
        !(L && (nx(d, "yes") == L.exit || nx(d, "no") == L.exit)) &&
        merge(nx(d, "yes"), nx(d, "no"), stop) == m
      ) {
        done.add(d);
        out.push(ind + "elif " + cond(dn) + ":");
        body(nx(d, "yes"), st2, ind + "    ", L);
        d = nx(d, "no");
        continue;
      }
      out.push(ind + "else:");
      body(d, st2, ind + "    ", L);
      break;
    }
    return m;
  }
  function loop(h, stop, ind, L) {
    const set = loopSet(h),
      n = by(h),
      ex = [];
    set.forEach((x) => C.e.filter((e) => e.f == x && !set.has(e.t)).forEach((e) => ex.push(e)));
    const hx = ex.find((e) => e.f == h);
    if (n.t == "gD" && hx) {
      const inP = hx.p == "yes" ? "no" : "yes",
        c = cond(n);
      done.add(h);
      out.push(ind + "while " + (inP == "yes" ? c : neg(c)) + ":");
      body(nx(h, inP), new Set([h]), ind + "    ", { h, exit: hx.t });
      return hx.t;
    }
    const exitT = ex.length ? ex[0].t : null;
    out.push(ind + "while True:");
    const k = out.length;
    seq(h, new Set([h]), ind + "    ", { h, exit: exitT }, true);
    if (out.length == k) out.push(ind + "    pass");
    return exitT;
  }
  seq(st.id, new Set(), base, null, false);
  return out;
}
const allCharts = () => {
  const o = {};
  chartList().forEach((c) => {
    if (!o[c.name]) o[c.name] = { n: flow.n, e: flow.e, st: c.st };
  });
  return o;
};
function chartToPy() {
  const ch = allCharts(),
    L = [];
  for (const f of Object.keys(ch).filter((k) => k != "Main")) {
    const C = ch[f];
    L.push(`def ${f}(${fnParams(C.st.tx).join(", ")}):`);
    const b = chartToLines(C, true, "    ");
    L.push(...(b.length ? b : ["    pass"]), "", "");
  }
  if (ch.Main) L.push(...chartToLines(ch.Main, false, ""));
  let code = L.join("\n").replace(/\n+$/, "") + "\n";
  if (/\bmath\./.test(code)) code = "import math\n" + code;
  if (/\brandom\./.test(code)) code = "import random\n" + code;
  {
    const fr = {},
      cands = [...Object.entries(BARE_IMPORTS), ["random", "random"]];
    for (const [nm, md] of cands) {
      const used =
        nm == "pi"
          ? /(^|[^.\w"'])pi\b/m.test(code)
          : new RegExp("(^|[^.\\w])" + nm + "\\s*\\(", "m").test(code);
      if (
        used &&
        !new RegExp("\\bdef\\s+" + nm + "\\b").test(code) &&
        !new RegExp("(^|\\n)\\s*" + nm + "\\s*=[^=]").test(code)
      )
        (fr[md] = fr[md] || []).push(nm);
    }
    const fl = Object.entries(fr)
      .map(([m, ns]) => `from ${m} import ${ns.join(", ")}\n`)
      .join("");
    code = code.replace(/^((?:import \w+\n)*)/, "$1" + fl);
  }
  if (/^(import|from) /.test(code))
    code = code.replace(/^((?:(?:import \w+|from \w+ import [\w, ]+)\n)+)/, "$1\n");
  return code;
}
