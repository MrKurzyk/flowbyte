/* FlowByte: GCSE Python: the interpreter, imports and running flowcharts block by block. */

/* ---- engine ---- */
let pyEnv = null;
class PyMod {
  constructor(m) {
    this.m = m;
  }
}
const MODULES = {
    random: ["randint", "random", "choice", "randrange", "shuffle", "uniform"],
    math: ["sqrt", "floor", "ceil", "sin", "cos", "tan", "log", "fabs", "pi", "e"],
    time: ["sleep"],
  },
  BARE_IMPORTS = {
    randint: "random",
    choice: "random",
    randrange: "random",
    shuffle: "random",
    uniform: "random",
    sqrt: "math",
    floor: "math",
    ceil: "math",
    pi: "math",
  };
function chkMod(m) {
  if (!MODULES[m])
    throw new PyError(
      "ModuleNotFoundError",
      `No module named '${m}'. You can use random, math and time here.`,
    );
}
function modAttr(m, a) {
  if (m == "math" && a == "pi") return new PyFloat(Math.PI);
  if (m == "math" && a == "e") return new PyFloat(Math.E);
  if (MODULES[m].includes(a)) return { mfn: [m, a] };
  throw new PyError("AttributeError", `module '${m}' has no attribute '${a}'`);
}
function callMod(m, f, a) {
  if (m == "random") return randomFn(f, a);
  if (m == "math") return mathFn(f, a);
  if (m == "time" && f == "sleep") return null;
  throw new PyError("AttributeError", `module '${m}' has no attribute '${f}'`);
}
function bindQuiet(F, k, v) {
  (F.fn && !F.glob.has(k) ? F.vars : pyEnv.G)[k] = v;
}
function lookup(F, k) {
  if (F.comp) {
    if (k in F.vars) return F.vars[k];
    return lookup(F.parent, k);
  }
  if (F.fn && !F.glob.has(k) && k in F.vars) return F.vars[k];
  if (k in pyEnv.G) return pyEnv.G[k];
  return undefined;
}
function getVar(F, k) {
  const v = lookup(F, k);
  if (v !== undefined) return v;
  if (pyEnv.mode != "code") {
    if (BARE_IMPORTS[k]) return modAttr(BARE_IMPORTS[k], k);
    if (MODULES[k]) return new PyMod(k);
  }
  if (
    BUILTINS[k] ||
    k == "print" ||
    k == "input" ||
    k == "sorted" ||
    (pyEnv.charts[k] && k != "Main")
  )
    return { fnRef: k };
  throw new PyError("NameError", `name '${k}' is not defined`);
}
function setVar(F, k, v) {
  (F.fn && !F.glob.has(k) ? F.vars : pyEnv.G)[k] = v;
  pyEnv.set(F, k, v);
}
function* evalExpression(e, F) {
  switch (e.k) {
    case "num":
      return e.f ? new PyFloat(e.v) : e.v;
    case "str":
      return e.v;
    case "const":
      return e.v;
    case "fstr": {
      let s = "";
      for (const q of e.parts) {
        if (typeof q == "string") s += q;
        else {
          const v = yield* evalExpression(q.e, F);
          s += fmtSpec(v, q.spec);
        }
      }
      return s;
    }
    case "name":
      return getVar(F, e.id);
    case "list": {
      const a = [];
      for (const x of e.a) a.push(yield* evalExpression(x, F));
      return a;
    }
    case "tuple": {
      const a = [];
      for (const x of e.a) a.push(yield* evalExpression(x, F));
      return makeTuple(a);
    }
    case "dict": {
      const d = new PyDict();
      for (let i = 0; i < e.ks.length; i++) {
        const k = yield* evalExpression(e.ks[i], F);
        const v = yield* evalExpression(e.vs[i], F);
        d.set(k, v);
      }
      return d;
    }
    case "index": {
      const o = yield* evalExpression(e.o, F);
      const i = yield* evalExpression(e.i, F);
      return pyIndex(o, i);
    }
    case "slice": {
      const o = yield* evalExpression(e.o, F);
      let lo = null,
        hi = null,
        st = 1;
      if (e.lo) lo = numValue(yield* evalExpression(e.lo, F));
      if (e.hi) hi = numValue(yield* evalExpression(e.hi, F));
      if (e.st) st = numValue(yield* evalExpression(e.st, F));
      if (typeof o != "string" && !Array.isArray(o))
        throw new PyError("TypeError", `'${typeName(o)}' object is not subscriptable`);
      if (st == 0) throw new PyError("ValueError", "slice step cannot be zero");
      const L = o.length,
        ix = [];
      if (st > 0) {
        const a = lo === null ? 0 : lo < 0 ? Math.max(0, L + lo) : Math.min(L, lo),
          b = hi === null ? L : hi < 0 ? Math.max(0, L + hi) : Math.min(L, hi);
        for (let i = a; i < b; i += st) ix.push(i);
      } else {
        const a = lo === null ? L - 1 : lo < 0 ? L + lo : Math.min(L - 1, lo),
          b = hi === null ? -1 : hi < 0 ? Math.max(-1, L + hi) : Math.min(L - 1, hi);
        for (let i = a; i > b; i += st) ix.push(i);
      }
      const r = ix.map((i) => o[i]);
      return typeof o == "string" ? r.join("") : o.tup ? makeTuple(r) : r;
    }
    case "un": {
      const v = yield* evalExpression(e.x, F);
      if (e.op == "not") return !truthy(v);
      if (!isNumber(v))
        throw new PyError("TypeError", `bad operand type for unary ${e.op}: '${typeName(v)}'`);
      return e.op == "-" ? makeNumber(-numValue(v), v instanceof PyFloat) : v;
    }
    case "bin": {
      const a = yield* evalExpression(e.l, F);
      const b = yield* evalExpression(e.r, F);
      return arith(e.op, a, b);
    }
    case "bool": {
      const a = yield* evalExpression(e.l, F);
      if (e.op == "and" ? !truthy(a) : truthy(a)) return a;
      return yield* evalExpression(e.r, F);
    }
    case "cmp": {
      let a = yield* evalExpression(e.es[0], F);
      for (let i = 0; i < e.ops.length; i++) {
        const b = yield* evalExpression(e.es[i + 1], F);
        if (!pyCompare(e.ops[i], a, b)) return false;
        a = b;
      }
      return true;
    }
    case "ifexp": {
      const c = yield* evalExpression(e.c, F);
      return yield* evalExpression(truthy(c) ? e.a : e.b, F);
    }
    case "lcomp": {
      const seq = toSeq(yield* evalExpression(e.it, F)).slice(),
        F2 = { vars: {}, glob: new Set(), fn: F.fn, comp: true, parent: F },
        out = [];
      for (const x of seq) {
        bindLocal(F2, e.v, x);
        let ok = true;
        for (const c of e.conds) {
          if (!truthy(yield* evalExpression(c, F2))) {
            ok = false;
            break;
          }
        }
        if (ok) out.push(yield* evalExpression(e.el, F2));
      }
      return out;
    }
    case "attr": {
      if (e.o.k == "name") {
        const o =
          e.o.id in MODULES && lookup(F, e.o.id) === undefined && pyEnv.mode != "code"
            ? new PyMod(e.o.id)
            : yield* evalExpression(e.o, F);
        if (o instanceof PyMod) return modAttr(o.m, e.a);
      }
      throw new PyError("AttributeError", `'${e.a}' needs brackets after it, like ${e.a}()`);
    }
    case "call":
      return yield* evalCall(e, F);
  }
  throw new PyError("SyntaxError", "this isn't supported here");
}
function bindLocal(F2, v, x) {
  if (typeof v == "string") {
    F2.vars[v] = x;
    return;
  }
  const s = toSeq(x);
  if (s.length != v.length)
    throw new PyError("ValueError", `expected ${v.length} values to unpack, got ${s.length}`);
  v.forEach((n, i) => (F2.vars[n] = s[i]));
}
function* evalCall(e, F) {
  const args = [];
  for (const a of e.args) args.push(yield* evalExpression(a, F));
  const kw = {};
  for (const k in e.kw) kw[k] = yield* evalExpression(e.kw[k], F);
  if (e.f.k == "attr") {
    if (e.f.o.k == "name" && MODULES[e.f.o.id] && lookup(F, e.f.o.id) === undefined) {
      if (pyEnv.mode == "code")
        throw new PyError(
          "NameError",
          `name '${e.f.o.id}' is not defined. Add  import ${e.f.o.id}  at the top of your program.`,
        );
      modAttr(e.f.o.id, e.f.a);
      return callMod(e.f.o.id, e.f.a, args);
    }
    {
      const mo = e.f.o.k == "name" ? lookup(F, e.f.o.id) : undefined;
      if (mo instanceof PyMod) {
        modAttr(mo.m, e.f.a);
        return callMod(mo.m, e.f.a, args);
      }
    }
    const o = yield* evalExpression(e.f.o, F);
    const r = callMethod(o, e.f.a, args, kw);
    if (
      (Array.isArray(o) || o instanceof PyDict) &&
      MUTATING_METHODS.has(e.f.a) &&
      e.f.o.k == "name"
    )
      pyEnv.set(F, e.f.o.id, o);
    return r;
  }
  if (e.f.k != "name") throw new PyError("TypeError", "this can't be called");
  let nm = e.f.id;
  let own = lookup(F, nm);
  if (own === undefined && pyEnv.mode != "code" && BARE_IMPORTS[nm])
    own = modAttr(BARE_IMPORTS[nm], nm);
  if (own === undefined && pyEnv.mode != "code" && nm == "random" && !pyEnv.charts.random)
    own = { mfn: ["random", "random"] };
  if (own && own.mfn) return callMod(own.mfn[0], own.mfn[1], args);
  if (own === undefined && pyEnv.mode == "code" && BARE_IMPORTS[nm] && !pyEnv.charts[nm])
    throw new PyError(
      "NameError",
      `name '${nm}' is not defined. Add  from ${BARE_IMPORTS[nm]} import ${nm}  at the top of your program.`,
    );
  if (own !== undefined) {
    if (own && own.fnRef) nm = own.fnRef;
    else throw new PyError("TypeError", `'${typeName(own)}' object is not callable`);
  }
  if (pyEnv.charts[nm] && nm != "Main") return yield* runChart(nm, args, kw);
  if (nm == "input") {
    const pr = args.length ? pyStr(args[0]) : "";
    const ans = yield { input: pr };
    return ans;
  }
  if (nm == "print") {
    const sep = kw.sep !== undefined && kw.sep !== null ? pyStr(kw.sep) : " ",
      end = kw.end !== undefined && kw.end !== null ? pyStr(kw.end) : "\n";
    pyEnv.out(args.map(pyStr).join(sep) + end);
    return null;
  }
  if (nm == "sorted") {
    const r = toSeq(args[0]).slice().sort(sortKey);
    if (kw.reverse && truthy(kw.reverse)) r.reverse();
    return r;
  }
  if (nm == "enumerate" && kw.start !== undefined) args[1] = kw.start;
  if (nm == "round" && kw.ndigits !== undefined) args[1] = kw.ndigits;
  if (nm == "open" && kw.mode !== undefined) args[1] = kw.mode;
  if (BUILTINS[nm]) return BUILTINS[nm](...args);
  throw new PyError("NameError", `name '${nm}' is not defined`);
}
function* assignTarget(t, v, F) {
  if (t.k == "name") {
    setVar(F, t.id, v);
    return;
  }
  if (t.k == "tuple" || t.k == "list") {
    const s = toSeq(v);
    if (s.length < t.a.length)
      throw new PyError(
        "ValueError",
        `not enough values to unpack (expected ${t.a.length}, got ${s.length})`,
      );
    if (s.length > t.a.length)
      throw new PyError("ValueError", `too many values to unpack (expected ${t.a.length})`);
    for (let i = 0; i < t.a.length; i++) yield* assignTarget(t.a[i], s[i], F);
    return;
  }
  const o = yield* evalExpression(t.o, F);
  const i = yield* evalExpression(t.i, F);
  if (o instanceof PyDict) {
    o.set(i, v);
  } else {
    if (!Array.isArray(o) || o.tup)
      throw new PyError("TypeError", `'${typeName(o)}' object does not support item assignment`);
    if (typeof i != "number")
      throw new PyError("TypeError", `list indices must be integers, not ${typeName(i)}`);
    let k = i;
    if (k < 0) k += o.length;
    if (k < 0 || k >= o.length)
      throw new PyError("IndexError", "list assignment index out of range");
    o[k] = v;
  }
  if (t.o.k == "name") pyEnv.set(F, t.o.id, o);
}
function* execStatement(s, F) {
  switch (s.k) {
    case "assign": {
      const v = yield* evalExpression(s.value, F);
      for (const t of s.targets) yield* assignTarget(t, v, F);
      return;
    }
    case "aug": {
      const c = yield* evalExpression(s.target, F);
      const r = yield* evalExpression(s.value, F);
      if (s.op == "+" && Array.isArray(c) && !c.tup && s.target.k == "name") {
        c.push(...toSeq(r));
        pyEnv.set(F, s.target.id, c);
        return;
      }
      yield* assignTarget(s.target, arith(s.op, c, r), F);
      return;
    }
    case "expr":
      yield* evalExpression(s.value, F);
      return;
    case "pass":
      return;
    case "import": {
      if (s.from) {
        chkMod(s.from);
        const ns = s.star ? MODULES[s.from].map((a) => [a, a]) : s.names || [];
        for (const [a, al] of ns) bindQuiet(F, al, modAttr(s.from, a));
      } else
        for (const [m, al] of s.mods || []) {
          chkMod(m);
          bindQuiet(F, al, new PyMod(m));
        }
      return;
    }
    case "global":
      s.names.forEach((n) => F.glob.add(n));
      return;
    case "del":
      for (const t of s.ts) {
        if (t.k == "name") {
          const sc = F.fn && !F.glob.has(t.id) && t.id in F.vars ? F.vars : pyEnv.G;
          if (!(t.id in sc)) throw new PyError("NameError", `name '${t.id}' is not defined`);
          delete sc[t.id];
        } else {
          const o = yield* evalExpression(t.o, F);
          const i = yield* evalExpression(t.i, F);
          if (o instanceof PyDict) o.del(i);
          else if (Array.isArray(o) && !o.tup) {
            let k = numValue(i);
            if (k < 0) k += o.length;
            if (k < 0 || k >= o.length)
              throw new PyError("IndexError", "list assignment index out of range");
            o.splice(k, 1);
          } else
            throw new PyError("TypeError", `'${typeName(o)}' object doesn't support item deletion`);
          if (t.o.k == "name") pyEnv.set(F, t.o.id, o);
        }
      }
      return;
    case "return": {
      const v = s.value ? yield* evalExpression(s.value, F) : null;
      return { ret: v };
    }
    case "break":
    case "continue":
      throw new PyError(
        "SyntaxError",
        `'${s.k}' can't go inside a flowchart block - draw the arrow to where the loop goes next instead`,
      );
    default:
      throw new PyError(
        "SyntaxError",
        `'${s.k}' can't go inside a block - draw it with arrows instead`,
      );
  }
}
const PARSE_CACHE = new Map();
function cachedParse(key, fn) {
  if (!PARSE_CACHE.has(key)) {
    try {
      PARSE_CACHE.set(key, { v: fn() });
    } catch (e) {
      PARSE_CACHE.set(key, { e });
    }
    if (PARSE_CACHE.size > 3000) PARSE_CACHE.clear();
  }
  const r = PARSE_CACHE.get(key);
  if (r.e) throw r.e;
  return r.v;
}
const normaliseIO = (l) => {
  let m;
  l = l.trim();
  if ((m = /^INPUT\s+(\w+)$/i.exec(l))) return `${m[1]} = input()`;
  if (!/^print\s*\(/.test(l) && (m = /^(?:OUTPUT|PRINT)\s+(.+)$/i.exec(l))) return `print(${m[1]})`;
  return l;
};
const normaliseCondition = (t) => {
  t = (t || "")
    .trim()
    .replace(/\?\s*$/, "")
    .trim();
  let o = "",
    d = 0,
    q = null;
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (q) {
      o += c;
      if (c == "\\") {
        o += t[++i] || "";
        continue;
      }
      if (c == q) q = null;
      continue;
    }
    if (c == '"' || c == "'") {
      q = c;
      o += c;
      continue;
    }
    if ("([{".includes(c)) d++;
    if (")]}".includes(c)) d--;
    if (c == "=" && d == 0 && !"<>=!".includes(t[i - 1] || "") && t[i + 1] != "=") {
      o += "==";
      continue;
    }
    o += c;
  }
  return o;
};
const BLOCK_KIND_NAMES = {
  gT: "Terminator",
  gP: "Process",
  gIO: "Input / Output",
  gD: "Decision",
  gS: "Subroutine",
  gF: "File",
};
function blockStmts(n) {
  const txt = (n.tx || "")
    .split("\n")
    .map((l) => (n.t == "gIO" ? normaliseIO(l) : l.trim()))
    .filter(Boolean)
    .join("\n");
  return cachedParse("b:" + txt, () => {
    const P = parsePython(txt);
    P.body.forEach((s) => {
      if (["if", "while", "for", "def"].includes(s.k))
        throw new PyError(
          "SyntaxError",
          `an '${s.k}' can't go inside a ${BLOCK_KIND_NAMES[n.t]} block - use a Decision block and arrows`,
        );
    });
    return P.body;
  });
}
function splitTop(s) {
  const r = [];
  let d = 0,
    q = null,
    cur = "";
  for (const c of s) {
    if (q) {
      cur += c;
      if (c == q) q = null;
      continue;
    }
    if (c == '"' || c == "'") {
      q = c;
      cur += c;
      continue;
    }
    if ("([{".includes(c)) d++;
    if (")]}".includes(c)) d--;
    if (c == "," && d == 0) {
      r.push(cur);
      cur = "";
      continue;
    }
    cur += c;
  }
  if (cur.trim()) r.push(cur);
  return r.map((x) => x.trim()).filter(Boolean);
}
const fnParams = (tx) => {
  const m = /^\s*(?:def\s+)?\w+\s*\(([\s\S]*)\)\s*(?:->[^:]*)?:?\s*$/.exec(tx || "");
  return m ? splitTop(m[1]) : [];
};
const startName = (tx) => {
  const m = /^\s*(?:def\s+)?(\w+)\s*\(/.exec(tx || "");
  return m ? m[1] : null;
};
function* runChart(name, args, kw) {
  kw = kw || {};
  const FP = {};
  const C = pyEnv.charts[name];
  const st = C && (C.st || C.n.find((n) => n.t == "gT" && !n.e));
  if (!st)
    throw new PyError(
      "FlowchartError",
      name == "Main"
        ? "the main program needs a Start block"
        : `the ${name} subroutine needs a Start block`,
    );
  const F = { vars: {}, glob: new Set(), fn: name == "Main" ? null : name };
  if (F.fn) {
    const ps = fnParams(st.tx).map((r) => {
      const m = /^(\w+)\s*(?::[^=]*)?(?:=\s*([\s\S]+))?$/.exec(r);
      return m ? { n: m[1], d: m[2] ? m[2].trim() : null } : { n: r, d: null };
    });
    if (args.length > ps.length)
      throw new PyError(
        "TypeError",
        `${name}() takes ${ps.length} argument${ps.length == 1 ? "" : "s"} but ${args.length} ${args.length == 1 ? "was" : "were"} given`,
      );
    for (const k in kw)
      if (!ps.some((q) => q.n == k))
        throw new PyError("TypeError", `${name}() got an unexpected keyword argument '${k}'`);
    if (++pyEnv.depth > 150)
      throw new PyError("RecursionError", "maximum recursion depth exceeded");
    for (let i = 0; i < ps.length; i++) {
      const q = ps[i];
      let v;
      if (i < args.length) v = args[i];
      else if (q.n in kw) v = kw[q.n];
      else if (q.d !== null) {
        const ex = cachedParse("r:" + q.d, () => parsePython(q.d, "expr"));
        v = yield* evalExpression(ex, { vars: {}, glob: new Set(), fn: null });
      } else throw new PyError("TypeError", `${name}() is missing the argument '${q.n}'`);
      F.vars[q.n] = v;
      pyEnv.set(F, q.n, v);
    }
  }
  let cur = st;
  try {
    for (;;) {
      yield { step: 1, ch: name, id: cur.id, ln: cur.ln };
      pyEnv.where = { ch: name, n: cur };
      let port = "next";
      if (cur.t == "gT") {
        if (cur.e) {
          const m = /^return\b\s*([\s\S]*)$/i.exec((cur.tx || "").trim());
          if (m && m[1] && F.fn) {
            const ex = cachedParse("r:" + m[1], () => parsePython(m[1], "expr"));
            return yield* evalExpression(ex, F);
          }
          return null;
        }
      } else if (cur.t == "gD") {
        const c = normaliseCondition(cur.tx);
        const ex = cachedParse("c:" + c, () => parsePython(c, "expr"));
        port = truthy(yield* evalExpression(ex, F)) ? "yes" : "no";
        if (cur.fr && pyEnv.mode == "code" && FP[cur.fv]) {
          const pd = FP[cur.fv];
          delete FP[cur.fv];
          const sc = F.fn && !F.glob.has(cur.fv) ? F.vars : pyEnv.G;
          if (port == "yes") {
            if (cur.fr == "c") pyEnv.set(F, cur.fv, sc[cur.fv]);
          } else {
            if (pd.had) sc[cur.fv] = pd.old;
            else delete sc[cur.fv];
          }
        }
      } else if (cur.fr && pyEnv.mode == "code") {
        const sc = F.fn && !F.glob.has(cur.fv) ? F.vars : pyEnv.G,
          had = cur.fv in sc;
        FP[cur.fv] = { had, old: sc[cur.fv] };
        const s0 = pyEnv.set;
        pyEnv.set = () => {};
        try {
          for (const s of blockStmts(cur)) {
            const r = yield* execStatement(s, F);
            if (r && "ret" in r) return r.ret;
          }
        } finally {
          pyEnv.set = s0;
        }
      } else
        for (const s of blockStmts(cur)) {
          const r = yield* execStatement(s, F);
          if (r && "ret" in r) return r.ret;
        }
      const e = C.e.find((e) => e.f == cur.id && e.p == port);
      if (!e)
        throw new PyError(
          "FlowchartError",
          `no ${port == "next" ? "" : port == "yes" ? "Yes " : "No "}arrow leaves this block`,
        );
      cur = C.n.find((n) => n.id == e.t);
      if (!cur) throw new PyError("FlowchartError", "an arrow points to a block that isn't there");
    }
  } finally {
    if (F.fn) pyEnv.depth--;
  }
}
