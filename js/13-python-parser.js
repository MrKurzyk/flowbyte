/* FlowByte: GCSE Python: the tokenizer and parser. */

/* ================= GCSE Python mode ================= */
class PyFloat {
  constructor(v) {
    this.v = v;
  }
}
class PyError extends Error {
  constructor(t, m, ln) {
    super(m);
    this.t = t;
    this.ln = ln;
  }
}
const makeTuple = (a) => ((a.tup = true), a);
class PyDict {
  constructor() {
    this.m = new Map();
  }
  static key(k) {
    if ((Array.isArray(k) && !k.tup) || k instanceof PyDict)
      throw new PyError("TypeError", `unhashable type: '${typeName(k)}'`);
    return k instanceof PyFloat
      ? Number.isInteger(k.v)
        ? "n:" + k.v
        : "f:" + k.v
      : typeof k == "number"
        ? "n:" + k
        : typeof k == "boolean"
          ? "n:" + +k
          : typeof k + ":" + pyRepr(k);
  }
  get(k) {
    const e = this.m.get(PyDict.key(k));
    if (!e) throw new PyError("KeyError", pyRepr(k));
    return e[1];
  }
  has(k) {
    return this.m.has(PyDict.key(k));
  }
  set(k, v) {
    const kk = PyDict.key(k),
      e = this.m.get(kk);
    if (e) e[1] = v;
    else this.m.set(kk, [k, v]);
  }
  del(k) {
    if (!this.m.delete(PyDict.key(k))) throw new PyError("KeyError", pyRepr(k));
  }
  keys() {
    return [...this.m.values()].map((e) => e[0]);
  }
  vals() {
    return [...this.m.values()].map((e) => e[1]);
  }
  items() {
    return [...this.m.values()].map((e) => makeTuple([e[0], e[1]]));
  }
  get size() {
    return this.m.size;
  }
}
const PY_KEYWORDS = new Set([
  "if",
  "elif",
  "else",
  "while",
  "for",
  "in",
  "def",
  "return",
  "and",
  "or",
  "not",
  "True",
  "False",
  "None",
  "pass",
  "break",
  "continue",
  "global",
  "import",
  "from",
  "is",
]);
const UNSUPPORTED = {
  class: "classes aren't supported yet",
  try: "try/except isn't supported yet",
  except: "try/except isn't supported yet",
  finally: "try/except isn't supported yet",
  lambda: "lambda functions aren't supported yet",
  raise: "'raise' isn't supported yet",
  assert: "'assert' isn't supported yet",
  yield: "'yield' isn't supported yet",
  async: "async code isn't supported yet",
  await: "async code isn't supported yet",
  nonlocal: "'nonlocal' isn't supported yet",
};
function tokenizePython(src) {
  src = src
    .replace(/\r\n?/g, "\n")
    .replace(/[\u00a0\u2007\u202f]/g, " ")
    .replace(/[\u200b\ufeff]/g, "");
  const T = [],
    ind = [0],
    n = src.length;
  let i = 0,
    line = 1,
    depth = 0,
    bol = true;
  const push = (t, v, s, e, ln) => T.push({ t, v, s, e, ln: ln || line });
  function readStr(raw) {
    const q = src[i],
      s = i,
      tri = src.startsWith(q + q + q, i);
    i += tri ? 3 : 1;
    let v = "";
    for (;;) {
      if (i >= n)
        throw new PyError("SyntaxError", "this string is missing its closing quote", line);
      if (tri ? src.startsWith(q + q + q, i) : src[i] == q) {
        i += tri ? 3 : 1;
        break;
      }
      const c = src[i];
      if (c == "\n") {
        if (!tri)
          throw new PyError("SyntaxError", "this string is missing its closing quote", line);
        line++;
        v += c;
        i++;
        continue;
      }
      if (c == "\\") {
        const e = src[i + 1];
        if (raw) {
          v += c + (e ?? "");
          i += 2;
          if (e == "\n") line++;
          continue;
        }
        if (e == "\n") {
          i += 2;
          line++;
          continue;
        }
        v += { n: "\n", t: "\t", "\\": "\\", "'": "'", '"': '"', r: "\r", 0: "\0" }[e] ?? "\\" + e;
        i += 2;
        continue;
      }
      v += c;
      i++;
    }
    return { v, s };
  }
  while (i < n) {
    if (bol && depth == 0) {
      let j = i,
        c = 0;
      while (j < n && (src[j] == " " || src[j] == "\t" || src[j] == "\f")) {
        c += src[j] == "\t" ? 4 : src[j] == " " ? 1 : 0;
        j++;
      }
      if (j >= n) {
        i = j;
        break;
      }
      if (src[j] == "\n") {
        i = j + 1;
        line++;
        continue;
      }
      if (src[j] == "#") {
        while (j < n && src[j] != "\n") j++;
        i = j;
        continue;
      }
      if (src[j] == "\\" && src[j + 1] == "\n") {
        i = j + 2;
        line++;
        continue;
      }
      if (c > ind[ind.length - 1]) {
        ind.push(c);
        push("INDENT", "", j, j);
      } else {
        while (c < ind[ind.length - 1]) {
          ind.pop();
          push("DEDENT", "", j, j);
        }
        if (c != ind[ind.length - 1])
          throw new PyError(
            "IndentationError",
            "this line's indentation doesn't match any line above it",
            line,
          );
      }
      i = j;
      bol = false;
      continue;
    }
    const ch = src[i];
    if (ch == "\n") {
      if (depth == 0) {
        push("NL", "", i, i);
        bol = true;
      }
      i++;
      line++;
      continue;
    }
    if (ch == " " || ch == "\t" || ch == "\f") {
      i++;
      continue;
    }
    if (ch == "#") {
      while (i < n && src[i] != "\n") i++;
      continue;
    }
    if (ch == "\\" && src[i + 1] == "\n") {
      i += 2;
      line++;
      continue;
    }
    if (/[0-9]/.test(ch) || (ch == "." && /[0-9]/.test(src[i + 1] || ""))) {
      const m = /^(\d[\d_]*\.[\d_]*|\.\d[\d_]*|\d[\d_]*)([eE][-+]?\d+)?/.exec(src.slice(i))[0];
      push("num", { v: +m.replace(/_/g, ""), f: /[.eE]/.test(m) }, i, i + m.length);
      i += m.length;
      continue;
    }
    if (/[A-Za-z_\u00c0-\uffff]/.test(ch)) {
      const m = /^[A-Za-z_\u00c0-\uffff][\w\u00c0-\uffff]*/.exec(src.slice(i))[0];
      if (/^[rRbBfFuU]{1,2}$/.test(m) && (src[i + m.length] == '"' || src[i + m.length] == "'")) {
        const fl = m.toLowerCase(),
          s0 = i,
          l0 = line;
        i += m.length;
        const r = readStr(fl.includes("r"));
        push(fl.includes("f") ? "fstr" : "str", r.v, s0, i, l0);
        continue;
      }
      push(PY_KEYWORDS.has(m) ? "kw" : "name", m, i, i + m.length);
      i += m.length;
      continue;
    }
    if (ch == '"' || ch == "'") {
      const l0 = line;
      const r = readStr(false);
      push("str", r.v, r.s, i, l0);
      continue;
    }
    const op =
      ["**=", "//=", "->", "**", "//", "==", "!=", "<=", ">=", "+=", "-=", "*=", "/=", "%="].find(
        (o) => src.startsWith(o, i),
      ) || ch;
    if (op.length == 1 && "&|^~@".includes(op))
      throw new PyError("NotSupported", `the '${op}' operator isn't supported yet`, line);
    if (op.length == 1 && !"+-*/%<>=()[]{},:.;".includes(op))
      throw new PyError("SyntaxError", `Python doesn't understand the character '${ch}'`, line);
    if ("([{".includes(op)) depth++;
    if (")]}".includes(op)) depth = Math.max(0, depth - 1);
    push("op", op, i, i + op.length);
    i += op.length;
  }
  if (T.length && T[T.length - 1].t != "NL" && T[T.length - 1].t != "DEDENT") push("NL", "", n, n);
  while (ind.length > 1) {
    ind.pop();
    push("DEDENT", "", n, n);
  }
  push("EOF", "", n, n);
  return T;
}
function parsePython(src, mode, lnOff) {
  const T = tokenizePython(src);
  if (lnOff) T.forEach((t) => (t.ln += lnOff));
  let p = 0;
  const pk = () => T[p],
    nx = () => T[p++],
    last = () => T[Math.max(0, p - 1)];
  const is = (t, v) => T[p].t == t && (v === undefined || T[p].v === v),
    isOp = (v) => is("op", v),
    isKw = (v) => is("kw", v);
  const err = (m, tk = T[p]) => {
    throw new PyError("SyntaxError", m, tk.ln);
  };
  const uns = (m, tk = T[p]) => {
    throw new PyError("NotSupported", m, tk.ln);
  };
  const want = (t, v, m) => {
    if (!is(t, v)) err(m || (v ? `expected '${v}' here` : "something is missing here"));
    return nx();
  };
  const fin = (o, s) => ((o.s = s.s), (o.e = last().e), (o.ln = s.ln), o);
  const endOfStmt = () => is("NL") || is("EOF") || isOp(";");
  function program() {
    const b = [];
    while (!is("EOF")) {
      if (is("NL") || is("DEDENT")) {
        nx();
        continue;
      }
      if (is("INDENT")) err("this line is indented but nothing above it needs indenting");
      b.push(...stmt());
    }
    return { k: "prog", body: b };
  }
  function block() {
    want("op", ":", "expected ':' at the end of this line");
    if (!is("NL")) return simpleLine();
    nx();
    if (!is("INDENT")) err("the next line should be indented");
    nx();
    const b = [];
    while (!is("DEDENT") && !is("EOF")) {
      if (is("NL")) {
        nx();
        continue;
      }
      b.push(...stmt());
    }
    if (is("DEDENT")) nx();
    return b;
  }
  function noElse() {
    if (isKw("else")) uns("'else' after a loop isn't supported yet");
  }
  function stmt() {
    const s = pk();
    if (
      is("name", "with") &&
      !(T[p + 1].t == "op" && ["=", "(", ".", "[", "+=", "-=", ","].includes(T[p + 1].v))
    ) {
      nx();
      const e = expr();
      if (!is("name", "as")) uns("'with' is only supported as: with open(...) as name:");
      nx();
      const v = want("name", undefined, "expected a name after 'as'").v;
      const b = block();
      const nm = { k: "name", id: v, s: e.s, e: e.s, ln: s.ln },
        src0 = T.src || "";
      return [
        {
          k: "assign",
          targets: [nm],
          value: e,
          ln: s.ln,
          s: e.s,
          e: e.e,
          tx: v + " = " + src.slice(e.s, e.e),
        },
        ...b,
        {
          k: "expr",
          value: {
            k: "call",
            f: { k: "attr", o: { k: "name", id: v }, a: "close" },
            args: [],
            kw: {},
          },
          ln: s.ln,
          tx: v + ".close()",
        },
      ];
    }
    if (
      is("name") &&
      UNSUPPORTED[s.v] &&
      !(T[p + 1].t == "op" && ["=", "(", ".", "[", "+=", "-=", ","].includes(T[p + 1].v))
    )
      uns(UNSUPPORTED[s.v]);
    if (isKw("if")) return [ifs()];
    if (isKw("while")) {
      nx();
      const t = expr();
      const b = block();
      noElse();
      return [{ k: "while", test: t, body: b, ln: s.ln, s: s.s }];
    }
    if (isKw("for")) {
      nx();
      const v = forTargets();
      want("kw", "in", "expected 'in'");
      const it = tupleE();
      const b = block();
      noElse();
      return [{ k: "for", target: v, iter: it, body: b, ln: s.ln, s: s.s }];
    }
    if (isKw("def")) {
      nx();
      const nm = want("name", undefined, "expected a function name").v;
      want("op", "(");
      const ps = [];
      while (!isOp(")")) {
        if (isOp("*") || isOp("**")) uns("*args and **kwargs aren't supported yet");
        const pn = want("name", undefined, "expected a parameter name").v;
        let d = null;
        if (isOp(":")) {
          nx();
          expr();
        }
        if (isOp("=")) {
          nx();
          d = expr();
        }
        ps.push({ n: pn, d });
        if (isOp(",")) nx();
        else break;
      }
      want("op", ")", "expected ')' here");
      if (isOp("->")) {
        nx();
        expr();
      }
      const b = block();
      return [{ k: "def", name: nm, params: ps, body: b, ln: s.ln }];
    }
    if (isKw("elif") || isKw("else")) err(`'${s.v}' must come straight after an if block`);
    return simpleLine();
  }
  function simpleLine() {
    const r = simple();
    while (isOp(";")) {
      nx();
      if (is("NL") || is("EOF")) break;
      r.push(...simple());
    }
    if (!is("EOF")) want("NL", undefined, "there's something extra at the end of this line");
    return r;
  }
  function forTargets() {
    if (isOp("(")) {
      nx();
      const a = forTargets();
      want("op", ")");
      return a;
    }
    const a = [want("name", undefined, "expected a variable name after 'for'").v];
    while (isOp(",")) {
      nx();
      a.push(want("name", undefined, "expected a variable name").v);
    }
    return a.length == 1 ? a[0] : a;
  }
  function ifs() {
    const s = nx();
    const t = expr();
    const b = block();
    let o = [];
    if (isKw("elif")) o = [ifs()];
    else if (isKw("else")) {
      nx();
      o = block();
    }
    return { k: "if", test: t, body: b, orelse: o, ln: s.ln, s: s.s };
  }
  function chkT(t) {
    if (t.k == "name" || t.k == "index") return;
    if (t.k == "tuple" || t.k == "list") {
      t.a.forEach(chkT);
      return;
    }
    err("you can only store a value in a variable or a list item");
  }
  function simple() {
    const s = pk();
    if (isKw("pass")) {
      nx();
      return [fin({ k: "pass" }, s)];
    }
    if (isKw("break")) {
      nx();
      return [fin({ k: "break" }, s)];
    }
    if (isKw("continue")) {
      nx();
      return [fin({ k: "continue" }, s)];
    }
    if (isKw("return")) {
      nx();
      const v = endOfStmt() ? null : tupleE();
      return [fin({ k: "return", value: v }, s)];
    }
    if (isKw("global")) {
      nx();
      const ns = [want("name").v];
      while (isOp(",")) {
        nx();
        ns.push(want("name").v);
      }
      return [fin({ k: "global", names: ns }, s)];
    }
    if (isKw("import")) {
      nx();
      const m = [];
      do {
        if (m.length) nx();
        let nm = want("name", undefined, "expected a module name after 'import'").v;
        while (isOp(".")) {
          nx();
          nm += "." + want("name").v;
        }
        let al = nm;
        if (is("name", "as") || isKw("as")) {
          nx();
          al = want("name", undefined, "expected a name after 'as'").v;
        }
        m.push([nm, al]);
      } while (isOp(","));
      return [fin({ k: "import", mods: m }, s)];
    }
    if (isKw("from")) {
      nx();
      let nm = want("name", undefined, "expected a module name after 'from'").v;
      while (isOp(".")) {
        nx();
        nm += "." + want("name").v;
      }
      if (!isKw("import")) err("expected 'import' here, as in: from random import randint");
      nx();
      if (isOp("*")) {
        nx();
        return [fin({ k: "import", from: nm, star: true }, s)];
      }
      const par = isOp("(");
      if (par) nx();
      const ns = [];
      do {
        if (ns.length) nx();
        if (par && isOp(")")) break;
        const a = want("name", undefined, "expected a name to import").v;
        let al = a;
        if (is("name", "as") || isKw("as")) {
          nx();
          al = want("name").v;
        }
        ns.push([a, al]);
      } while (isOp(","));
      if (par) want("op", ")");
      return [fin({ k: "import", from: nm, names: ns }, s)];
    }
    if (is("name", "del") && T[p + 1].t == "name") {
      nx();
      const ts = [expr()];
      while (isOp(",")) {
        nx();
        ts.push(expr());
      }
      ts.forEach((t) => {
        if (t.k != "name" && t.k != "index") err("you can only delete a variable or an item");
      });
      return [fin({ k: "del", ts }, s)];
    }
    const e = tupleE();
    if (isOp(":") && e.k == "name") {
      nx();
      expr();
      if (!isOp("=")) return [fin({ k: "pass" }, s)];
    }
    if (isOp("=")) {
      const ts = [e];
      let v;
      for (;;) {
        nx();
        v = tupleE();
        if (isOp("=")) ts.push(v);
        else break;
      }
      ts.forEach(chkT);
      return [fin({ k: "assign", targets: ts, value: v }, s)];
    }
    const aug = ["+=", "-=", "*=", "/=", "//=", "%=", "**="].find((o) => isOp(o));
    if (aug) {
      if (e.k != "name" && e.k != "index") err("you can only update a variable or a list item");
      nx();
      const v = tupleE();
      return [fin({ k: "aug", target: e, op: aug.slice(0, -1), value: v }, s)];
    }
    return [fin({ k: "expr", value: e }, s)];
  }
  function tupleE() {
    const s = pk();
    const e = expr();
    if (!isOp(",")) return e;
    const a = [e];
    while (isOp(",")) {
      nx();
      if (endOfStmt() || isOp("=") || isOp(")") || isOp(":") || isOp("]")) break;
      a.push(expr());
    }
    return fin({ k: "tuple", a }, s);
  }
  function expr() {
    const s = pk();
    if (is("name", "lambda")) uns(UNSUPPORTED.lambda);
    const e = orE();
    if (isKw("if")) {
      nx();
      const c = orE();
      want("kw", "else", "expected 'else' to finish this one-line if");
      const f = expr();
      return fin({ k: "ifexp", c, a: e, b: f }, s);
    }
    return e;
  }
  function orE() {
    const s = pk();
    let l = andE();
    while (isKw("or")) {
      nx();
      l = fin({ k: "bool", op: "or", l, r: andE() }, s);
    }
    return l;
  }
  function andE() {
    const s = pk();
    let l = notE();
    while (isKw("and")) {
      nx();
      l = fin({ k: "bool", op: "and", l, r: notE() }, s);
    }
    return l;
  }
  function notE() {
    const s = pk();
    if (isKw("not")) {
      nx();
      return fin({ k: "un", op: "not", x: notE() }, s);
    }
    return cmpE();
  }
  function cmpE() {
    const s = pk();
    const f = addE(),
      ops = [],
      es = [f];
    for (;;) {
      let op = null;
      if (["<", ">", "==", "!=", "<=", ">="].some((o) => isOp(o))) op = nx().v;
      else if (isKw("in")) {
        nx();
        op = "in";
      } else if (isKw("not") && T[p + 1].t == "kw" && T[p + 1].v == "in") {
        nx();
        nx();
        op = "not in";
      } else if (isKw("is")) {
        nx();
        if (isKw("not")) {
          nx();
          op = "!=";
        } else op = "==";
      } else break;
      ops.push(op);
      es.push(addE());
    }
    if (isOp("=") && mode == "expr") err("use == to compare two values");
    return ops.length ? fin({ k: "cmp", ops, es }, s) : f;
  }
  function addE() {
    const s = pk();
    let l = mulE();
    while (isOp("+") || isOp("-")) {
      const o = nx().v;
      l = fin({ k: "bin", op: o, l, r: mulE() }, s);
    }
    return l;
  }
  function mulE() {
    const s = pk();
    let l = unE();
    while (["*", "/", "//", "%"].some((o) => isOp(o))) {
      const o = nx().v;
      l = fin({ k: "bin", op: o, l, r: unE() }, s);
    }
    return l;
  }
  function unE() {
    const s = pk();
    if (isOp("-") || isOp("+")) {
      const o = nx().v;
      return fin({ k: "un", op: o, x: unE() }, s);
    }
    return powE();
  }
  function powE() {
    const s = pk();
    const b = post();
    if (isOp("**")) {
      nx();
      return fin({ k: "bin", op: "**", l: b, r: unE() }, s);
    }
    return b;
  }
  function compRest(el, s) {
    nx();
    const v = forTargets();
    want("kw", "in", "expected 'in'");
    const it = orE();
    const conds = [];
    while (isKw("if")) {
      nx();
      conds.push(orE());
    }
    if (isKw("for")) uns("comprehensions with more than one 'for' aren't supported yet");
    return fin({ k: "lcomp", el, v, it, conds }, s);
  }
  function post() {
    const s = pk();
    let e = atom();
    for (;;) {
      if (isOp("(")) {
        nx();
        const a = [],
          kw = {};
        while (!isOp(")")) {
          if (isOp("*") || isOp("**")) uns("* and ** in function calls aren't supported yet");
          if (is("name") && T[p + 1].t == "op" && T[p + 1].v == "=") {
            const k = nx().v;
            nx();
            kw[k] = expr();
          } else {
            const s2 = pk(),
              x = expr();
            a.push(isKw("for") ? compRest(x, s2) : x);
          }
          if (isOp(",")) nx();
          else break;
        }
        want("op", ")", "expected ')' here");
        e = fin({ k: "call", f: e, args: a, kw }, s);
      } else if (isOp("[")) {
        nx();
        let lo = null,
          hi = null,
          st = null,
          sl = false;
        if (!isOp(":")) lo = tupleE();
        if (isOp(":")) {
          sl = true;
          nx();
          if (!isOp("]") && !isOp(":")) hi = expr();
          if (isOp(":")) {
            nx();
            if (!isOp("]")) st = expr();
          }
        }
        if (!sl && !lo) err("something is missing inside [ ]");
        want("op", "]", "expected ']' here");
        e = sl ? fin({ k: "slice", o: e, lo, hi, st }, s) : fin({ k: "index", o: e, i: lo }, s);
      } else if (isOp(".")) {
        nx();
        const a = want("name", undefined, "expected a name after '.'").v;
        e = fin({ k: "attr", o: e, a }, s);
      } else break;
    }
    return e;
  }
  function atom() {
    const s = pk();
    if (is("num")) {
      nx();
      return fin({ k: "num", v: s.v.v, f: s.v.f }, s);
    }
    if (is("str") || is("fstr")) {
      const parts = [];
      let plain = true;
      while (is("str") || is("fstr")) {
        const t = nx();
        if (t.t == "fstr") {
          plain = false;
          parts.push(...fparts(t.v, t.ln));
        } else parts.push(t.v);
      }
      return plain ? fin({ k: "str", v: parts.join("") }, s) : fin({ k: "fstr", parts }, s);
    }
    if (is("name")) {
      if (s.v == "lambda") uns(UNSUPPORTED.lambda);
      nx();
      return fin({ k: "name", id: s.v }, s);
    }
    if (isKw("True") || isKw("False")) {
      nx();
      return fin({ k: "const", v: s.v == "True" }, s);
    }
    if (isKw("None")) {
      nx();
      return fin({ k: "const", v: null }, s);
    }
    if (isOp("(")) {
      nx();
      if (isOp(")")) {
        nx();
        return fin({ k: "tuple", a: [] }, s);
      }
      const s2 = pk(),
        e = expr();
      if (isKw("for")) {
        const c = compRest(e, s2);
        want("op", ")", "expected ')' here");
        return fin(c, s);
      }
      if (isOp(",")) {
        const a = [e];
        while (isOp(",")) {
          nx();
          if (isOp(")")) break;
          a.push(expr());
        }
        want("op", ")", "expected ')' here");
        return fin({ k: "tuple", a }, s);
      }
      want("op", ")", "expected ')' here");
      return fin(e, s);
    }
    if (isOp("[")) {
      nx();
      if (isOp("]")) {
        nx();
        return fin({ k: "list", a: [] }, s);
      }
      const s2 = pk(),
        e = expr();
      if (isKw("for")) {
        const c = compRest(e, s2);
        want("op", "]", "expected ']' here");
        return fin(c, s);
      }
      const a = [e];
      while (isOp(",")) {
        nx();
        if (isOp("]")) break;
        a.push(expr());
      }
      want("op", "]", "expected ']' here");
      return fin({ k: "list", a }, s);
    }
    if (isOp("{")) {
      nx();
      const ks = [],
        vs = [];
      if (isOp("}")) {
        nx();
        return fin({ k: "dict", ks, vs }, s);
      }
      for (;;) {
        const k = expr();
        if (!isOp(":")) uns("sets aren't supported yet - use a list");
        nx();
        const v = expr();
        ks.push(k);
        vs.push(v);
        if (isKw("for")) uns("dictionary comprehensions aren't supported yet");
        if (isOp(",")) {
          nx();
          if (isOp("}")) break;
          continue;
        }
        break;
      }
      want("op", "}", "expected '}' here");
      return fin({ k: "dict", ks, vs }, s);
    }
    if (is("NL") || is("EOF")) err("this line ends too soon");
    err(`didn't expect '${s.v || s.t}' here`);
  }
  function fparts(raw, ln) {
    const out = [];
    let i = 0,
      lit = "";
    while (i < raw.length) {
      const c = raw[i];
      if (c == "{" && raw[i + 1] == "{") {
        lit += "{";
        i += 2;
        continue;
      }
      if (c == "}" && raw[i + 1] == "}") {
        lit += "}";
        i += 2;
        continue;
      }
      if (c == "{") {
        if (lit) out.push(lit);
        lit = "";
        let j = i + 1,
          d = 0,
          q = null;
        for (; j < raw.length; j++) {
          const x = raw[j];
          if (q) {
            if (x == q) q = null;
            continue;
          }
          if (x == '"' || x == "'") q = x;
          else if ("([{".includes(x)) d++;
          else if (")]}".includes(x)) {
            if (x == "}" && d == 0) break;
            d--;
          }
        }
        if (j >= raw.length) throw new PyError("SyntaxError", "this f-string is missing a '}'", ln);
        let inner = raw.slice(i + 1, j),
          spec = "",
          dd = 0,
          qq = null;
        for (let k = 0; k < inner.length; k++) {
          const x = inner[k];
          if (qq) {
            if (x == qq) qq = null;
            continue;
          }
          if (x == '"' || x == "'") qq = x;
          else if ("([{".includes(x)) dd++;
          else if (")]}".includes(x)) dd--;
          else if (x == ":" && dd == 0 && inner[k + 1] != "=") {
            spec = inner.slice(k + 1);
            inner = inner.slice(0, k);
            break;
          }
        }
        inner = inner.replace(/![rsa]\s*$/, "");
        out.push({ e: parsePython(inner, "expr", ln - 1), spec });
        i = j + 1;
        continue;
      }
      lit += c;
      i++;
    }
    if (lit) out.push(lit);
    return out;
  }
  if (mode == "expr") {
    while (is("NL")) nx();
    if (is("EOF")) err("this is empty");
    const e = tupleE();
    while (is("NL")) nx();
    if (!is("EOF")) err("there's something extra at the end");
    return e;
  }
  return program();
}
