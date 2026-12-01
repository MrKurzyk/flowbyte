/* FlowByte: GCSE Python: values, built-in functions, files, random and math, and methods. */

/* ---- values ---- */
const tn = (v) =>
  v instanceof PyFile
    ? "file"
    : v === null
      ? "NoneType"
      : typeof v == "boolean"
        ? "bool"
        : typeof v == "number"
          ? "int"
          : v instanceof PyF
            ? "float"
            : typeof v == "string"
              ? "str"
              : Array.isArray(v)
                ? v.tup
                  ? "tuple"
                  : "list"
                : v instanceof PyD
                  ? "dict"
                  : v && v.fnRef
                    ? "function"
                    : "object";
const isN = (v) => typeof v == "number" || typeof v == "boolean" || v instanceof PyF,
  nvl = (v) => (v instanceof PyF ? v.v : +v),
  mkN = (x, f) => (f ? new PyF(x) : x);
const fmtF = (x) =>
  !isFinite(x)
    ? x > 0
      ? "inf"
      : x < 0
        ? "-inf"
        : "nan"
    : Number.isInteger(x) && Math.abs(x) < 1e16
      ? x.toFixed(1)
      : Math.abs(x) >= 1e16
        ? String(x).replace(/e\+?/, "e+").replace(/e\+-/, "e-")
        : String(x);
function pstr(v) {
  return v instanceof PyMod
    ? `<module '${v.m}'>`
    : v && v.mfn
      ? `<function ${v.mfn[1]}>`
      : v instanceof PyFile
        ? `<file '${v.n}'>`
        : v === null
          ? "None"
          : v === true
            ? "True"
            : v === false
              ? "False"
              : v instanceof PyF
                ? fmtF(v.v)
                : Array.isArray(v)
                  ? v.tup
                    ? "(" + v.map(prep).join(", ") + (v.length == 1 ? "," : "") + ")"
                    : "[" + v.map(prep).join(", ") + "]"
                  : v instanceof PyD
                    ? "{" +
                      v
                        .items()
                        .map(([k, x]) => prep(k) + ": " + prep(x))
                        .join(", ") +
                      "}"
                    : v && v.fnRef
                      ? `<function ${v.fnRef}>`
                      : String(v);
}
function prep(v) {
  return typeof v == "string"
    ? v.includes("'") && !v.includes('"')
      ? '"' + v.replace(/\\/g, "\\\\").replace(/\n/g, "\\n") + '"'
      : "'" + v.replace(/\\/g, "\\\\").replace(/'/g, "\\'").replace(/\n/g, "\\n") + "'"
    : pstr(v);
}
const truthy = (v) =>
  v === null
    ? false
    : Array.isArray(v)
      ? v.length > 0
      : v instanceof PyD
        ? v.size > 0
        : v instanceof PyF
          ? v.v !== 0
          : !!v;
function peq(a, b) {
  if (isN(a) && isN(b)) return nvl(a) == nvl(b);
  if (Array.isArray(a) && Array.isArray(b))
    return !!a.tup == !!b.tup && a.length == b.length && a.every((x, i) => peq(x, b[i]));
  if (a instanceof PyD && b instanceof PyD)
    return a.size == b.size && a.items().every(([k, v]) => b.has(k) && peq(v, b.get(k)));
  return a === b;
}
function prpt(a, k) {
  if (typeof a == "string") return k > 0 ? a.repeat(k) : "";
  let r = [];
  for (let i = 0; i < k; i++) r = r.concat(a);
  return a.tup ? mkT(r) : r;
}
function toSeq(v) {
  if (v instanceof PyFile) return fileLines(v);
  if (typeof v == "string") return [...v];
  if (Array.isArray(v)) return v;
  if (v instanceof PyD) return v.keys();
  throw new PyErr("TypeError", `'${tn(v)}' object is not iterable`);
}
function arith(op, a, b) {
  if (isN(a) && isN(b)) {
    const f = a instanceof PyF || b instanceof PyF,
      x = nvl(a),
      y = nvl(b);
    switch (op) {
      case "+":
        return mkN(x + y, f);
      case "-":
        return mkN(x - y, f);
      case "*":
        return mkN(x * y, f);
      case "/":
        if (y == 0) throw new PyErr("ZeroDivisionError", "division by zero");
        return new PyF(x / y);
      case "//":
        if (y == 0) throw new PyErr("ZeroDivisionError", "integer division by zero");
        return mkN(Math.floor(x / y), f);
      case "%":
        if (y == 0) throw new PyErr("ZeroDivisionError", "modulo by zero");
        return mkN(x - y * Math.floor(x / y), f);
      case "**":
        return mkN(x ** y, f || y < 0);
    }
  }
  if (op == "+" && typeof a == "string" && typeof b == "string") return a + b;
  if (op == "+" && Array.isArray(a) && Array.isArray(b) && !!a.tup == !!b.tup) {
    const r = a.concat(b);
    return a.tup ? mkT(r) : r;
  }
  if (op == "*") {
    if ((typeof a == "string" || Array.isArray(a)) && typeof b == "number") return prpt(a, b);
    if ((typeof b == "string" || Array.isArray(b)) && typeof a == "number") return prpt(b, a);
  }
  if (op == "%" && typeof a == "string") {
    const args = Array.isArray(b) && b.tup ? b : [b];
    let k = 0;
    return a.replace(/%([-0-9.]*)([sdfr%])/g, (m, spec, t) => {
      if (t == "%") return "%";
      const v = args[k++];
      if (v === undefined) throw new PyErr("TypeError", "not enough arguments for format string");
      if (t == "s") return pstr(v);
      if (t == "r") return prep(v);
      if (t == "d") return String(Math.trunc(nvl(v)));
      const pm = /\.(\d+)/.exec(spec);
      return nvl(v).toFixed(pm ? +pm[1] : 6);
    });
  }
  if (op == "+" && typeof a == "string")
    throw new PyErr("TypeError", `can only concatenate str (not "${tn(b)}") to str`);
  if (op == "+" && Array.isArray(a))
    throw new PyErr("TypeError", `can only concatenate ${tn(a)} (not "${tn(b)}") to ${tn(a)}`);
  throw new PyErr("TypeError", `unsupported operand type(s) for ${op}: '${tn(a)}' and '${tn(b)}'`);
}
function pcmp(op, a, b) {
  if (op == "==") return peq(a, b);
  if (op == "!=") return !peq(a, b);
  if (op == "in" || op == "not in") {
    let r;
    if (typeof b == "string") {
      if (typeof a != "string")
        throw new PyErr("TypeError", `'in <string>' requires string as left operand, not ${tn(a)}`);
      r = b.includes(a);
    } else if (Array.isArray(b)) r = b.some((x) => peq(x, a));
    else if (b instanceof PyD) r = b.has(a);
    else throw new PyErr("TypeError", `argument of type '${tn(b)}' is not iterable`);
    return op == "in" ? r : !r;
  }
  let x, y;
  if (isN(a) && isN(b)) {
    x = nvl(a);
    y = nvl(b);
  } else if (typeof a == "string" && typeof b == "string") {
    x = a;
    y = b;
  } else if (Array.isArray(a) && Array.isArray(b)) {
    for (let i = 0; i < Math.min(a.length, b.length); i++)
      if (!peq(a[i], b[i])) return pcmp(op, a[i], b[i]);
    x = a.length;
    y = b.length;
  } else
    throw new PyErr(
      "TypeError",
      `'${op}' not supported between instances of '${tn(a)}' and '${tn(b)}'`,
    );
  return op == "<" ? x < y : op == ">" ? x > y : op == "<=" ? x <= y : x >= y;
}
function pidx(o, i) {
  if (o instanceof PyD) return o.get(i);
  const nm = typeof o == "string" ? "string" : tn(o);
  if (typeof o != "string" && !Array.isArray(o))
    throw new PyErr("TypeError", `'${tn(o)}' object is not subscriptable`);
  if (typeof i != "number" && typeof i != "boolean")
    throw new PyErr("TypeError", `${nm} indices must be integers, not ${tn(i)}`);
  let k = +i;
  if (k < 0) k += o.length;
  if (k < 0 || k >= o.length) throw new PyErr("IndexError", `${nm} index out of range`);
  return o[k];
}
const needN = (f, x) => {
  if (!isN(x)) throw new PyErr("TypeError", `${f}() needs a number, not '${tn(x)}'`);
  return x;
};
const sortKey = (x, y) => (pcmp("<", x, y) ? -1 : pcmp(">", x, y) ? 1 : 0);
setTimeout(() => filesUI());
class PyFile {
  constructor(n, m) {
    this.n = n;
    this.m = m;
    this.pos = 0;
    this.closed = false;
  }
}
function fileOpen(n, m) {
  if (typeof n != "string") throw new PyErr("TypeError", "the file name must be a string");
  m = m === undefined || m === null ? "r" : String(m).replace("t", "");
  if (!/^[rwa]\+?$/.test(m)) throw new PyErr("ValueError", `invalid mode: '${m}'`);
  if (m[0] == "r" && !(n in FILES))
    throw new PyErr("FileNotFoundError", `No such file: '${n}' (add it in the Files box)`);
  if (m[0] == "w") FILES[n] = "";
  if (m[0] == "a" && !(n in FILES)) FILES[n] = "";
  filesUI();
  return new PyFile(n, m);
}
function fileMeth(f, m, a) {
  if (f.closed) throw new PyErr("ValueError", "I/O operation on closed file");
  const txt = FILES[f.n] || "";
  switch (m) {
    case "read": {
      if (f.m[0] != "r") throw new PyErr("UnsupportedOperation", "not readable");
      const r = txt.slice(f.pos);
      f.pos = txt.length;
      return r;
    }
    case "readline": {
      if (f.m[0] != "r") throw new PyErr("UnsupportedOperation", "not readable");
      if (f.pos >= txt.length) return "";
      const i = txt.indexOf("\n", f.pos),
        e = i < 0 ? txt.length : i + 1,
        r = txt.slice(f.pos, e);
      f.pos = e;
      return r;
    }
    case "readlines": {
      const r = [];
      let l;
      while ((l = fileMeth(f, "readline", [])) !== "") r.push(l);
      return r;
    }
    case "write": {
      if (f.m[0] == "r") throw new PyErr("UnsupportedOperation", "not writable");
      if (typeof a[0] != "string")
        throw new PyErr("TypeError", `write() argument must be str, not ${tn(a[0])}`);
      FILES[f.n] = txt + a[0];
      filesUI();
      return a[0].length;
    }
    case "close":
      f.closed = true;
      filesUI();
      return null;
  }
  throw new PyErr("AttributeError", `file object has no attribute '${m}'`);
}
const fileLines = (f) => {
  if (f.closed) throw new PyErr("ValueError", "I/O operation on closed file");
  const t = (FILES[f.n] || "").slice(f.pos);
  return t ? t.split(/(?<=\n)/) : [];
};
const BI = {
  open: (n, m) => fileOpen(n, m),
  int(x) {
    if (x === undefined) return 0;
    if (typeof x == "string") {
      const t = x.trim().replace(/_/g, "");
      if (!/^[-+]?\d+$/.test(t))
        throw new PyErr("ValueError", `invalid literal for int() with base 10: ${prep(x)}`);
      return parseInt(t, 10);
    }
    if (isN(x)) return Math.trunc(nvl(x));
    throw new PyErr("TypeError", `int() can't convert a ${tn(x)}`);
  },
  float(x) {
    if (x === undefined) return new PyF(0);
    if (typeof x == "string") {
      const t = x.trim();
      if (/^[-+]?(inf|infinity)$/i.test(t)) return new PyF(t[0] == "-" ? -Infinity : Infinity);
      if (!/^[-+]?(\d+\.?\d*|\.\d+)([eE][-+]?\d+)?$/.test(t))
        throw new PyErr("ValueError", `could not convert string to float: ${prep(x)}`);
      return new PyF(+t);
    }
    if (isN(x)) return new PyF(nvl(x));
    throw new PyErr("TypeError", `float() can't convert a ${tn(x)}`);
  },
  str(x) {
    return x === undefined ? "" : pstr(x);
  },
  bool(x) {
    return x === undefined ? false : truthy(x);
  },
  len(x) {
    if (typeof x == "string" || Array.isArray(x)) return x.length;
    if (x instanceof PyD) return x.size;
    throw new PyErr("TypeError", `object of type '${tn(x)}' has no len()`);
  },
  abs(x) {
    needN("abs", x);
    return mkN(Math.abs(nvl(x)), x instanceof PyF);
  },
  round(x, d) {
    needN("round", x);
    const v = nvl(x);
    if (d === undefined || d === null) {
      const r = Math.round(v);
      return Math.abs(v % 1) === 0.5 ? 2 * Math.round(v / 2) : r;
    }
    const dd = nvl(d);
    let r;
    if (dd < 0) {
      const q = 10 ** -dd;
      r = Math.round(v / q) * q;
    } else {
      const av = Math.abs(v),
        ex = av.toFixed(Math.min(100, dd + 30)),
        [ip, fp = ""] = ex.split("."),
        rest = fp.slice(dd);
      if (/^50*$/.test(rest)) {
        const tr = +(ip + (dd > 0 ? "." + fp.slice(0, dd) : "")),
          ld = +(dd > 0 ? fp[dd - 1] : ip[ip.length - 1]);
        r = ld % 2 == 0 ? tr : +(tr + 10 ** -dd).toFixed(dd);
      } else r = +av.toFixed(dd);
      if (v < 0) r = -r;
    }
    return x instanceof PyF || nvl(d) > 0 ? new PyF(r) : r;
  },
  range(a, b, c) {
    [a, b, c].forEach((v) => {
      if (v !== undefined && typeof v != "number")
        throw new PyErr("TypeError", `range() needs whole numbers, not '${tn(v)}'`);
    });
    if (b === undefined) {
      b = a;
      a = 0;
    }
    c = c ?? 1;
    if (c == 0) throw new PyErr("ValueError", "range() step must not be zero");
    const r = [];
    if (c > 0) for (let i = a; i < b; i += c) r.push(i);
    else for (let i = a; i > b; i += c) r.push(i);
    if (r.length > 1e6) throw new PyErr("MemoryError", "that range is too big");
    return r;
  },
  min(...a) {
    const l = a.length == 1 ? toSeq(a[0]) : a;
    if (!l.length) throw new PyErr("ValueError", "min() arg is an empty sequence");
    return l.reduce((m, x) => (pcmp("<", x, m) ? x : m));
  },
  max(...a) {
    const l = a.length == 1 ? toSeq(a[0]) : a;
    if (!l.length) throw new PyErr("ValueError", "max() arg is an empty sequence");
    return l.reduce((m, x) => (pcmp(">", x, m) ? x : m));
  },
  sum(l, st) {
    return toSeq(l).reduce((s, x) => arith("+", s, x), st ?? 0);
  },
  list(x) {
    return x === undefined ? [] : toSeq(x).slice();
  },
  tuple(x) {
    return mkT(x === undefined ? [] : toSeq(x).slice());
  },
  dict() {
    return new PyD();
  },
  enumerate(x, s) {
    return toSeq(x).map((v, i) => mkT([i + (s ? nvl(s) : 0), v]));
  },
  zip(...as) {
    const ss = as.map(toSeq),
      n = ss.length ? Math.min(...ss.map((s) => s.length)) : 0;
    return Array.from({ length: n }, (_, i) => mkT(ss.map((s) => s[i])));
  },
  reversed(x) {
    return toSeq(x).slice().reverse();
  },
  ord(c) {
    if (typeof c != "string" || [...c].length != 1)
      throw new PyErr("TypeError", "ord() expected a single character");
    return c.codePointAt(0);
  },
  chr(n) {
    if (typeof n != "number") throw new PyErr("TypeError", "chr() needs a whole number");
    return String.fromCodePoint(n);
  },
  pow(a, b) {
    return arith("**", a, b);
  },
  divmod(a, b) {
    return mkT([arith("//", a, b), arith("%", a, b)]);
  },
  type(x) {
    return `<class '${tn(x)}'>`;
  },
};
function rnd(f, a) {
  if (f == "randint") {
    const [x, y] = a.map(nvl);
    return x + Math.floor(Math.random() * (y - x + 1));
  }
  if (f == "random") return new PyF(Math.random());
  if (f == "choice") {
    const s = toSeq(a[0]);
    if (!s.length) throw new PyErr("IndexError", "cannot choose from an empty sequence");
    return s[Math.floor(Math.random() * s.length)];
  }
  if (f == "randrange") {
    const r = BI.range(...a);
    if (!r.length) throw new PyErr("ValueError", "empty range for randrange()");
    return r[Math.floor(Math.random() * r.length)];
  }
  if (f == "shuffle") {
    const l = a[0];
    for (let i = l.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [l[i], l[j]] = [l[j], l[i]];
    }
    return null;
  }
  if (f == "uniform") {
    const [x, y] = a.map(nvl);
    return new PyF(x + Math.random() * (y - x));
  }
  throw new PyErr("AttributeError", `module 'random' has no attribute '${f}'`);
}
function mathF(f, a) {
  const M = {
    sqrt: Math.sqrt,
    floor: (x) => Math.floor(x),
    ceil: (x) => Math.ceil(x),
    sin: Math.sin,
    cos: Math.cos,
    tan: Math.tan,
    log: Math.log,
    fabs: Math.abs,
  };
  if (!M[f]) throw new PyErr("AttributeError", `module 'math' has no attribute '${f}'`);
  const x = nvl(needN(f, a[0]));
  if (f == "sqrt" && x < 0) throw new PyErr("ValueError", "math domain error");
  const r = M[f](x);
  return f == "floor" || f == "ceil" ? r : new PyF(r);
}
const MUT = new Set([
  "append",
  "pop",
  "insert",
  "remove",
  "sort",
  "reverse",
  "clear",
  "update",
  "extend",
]);
function pyFormat(s, args, kw) {
  let auto = 0;
  return s.replace(/\{\{|\}\}|\{([^{}:!]*)(?:![rs])?(?::([^{}]*))?\}/g, (m, i, spec) => {
    if (m == "{{") return "{";
    if (m == "}}") return "}";
    const v = i === "" ? args[auto++] : /^\d+$/.test(i) ? args[+i] : kw[i];
    if (v === undefined) throw new PyErr("IndexError", "format() is missing a value");
    return fmtSpec(v, spec);
  });
}
function meth(o, m, a, kw) {
  if (o instanceof PyFile) return fileMeth(o, m, a);
  const s1 = () => {
    const v = a[0];
    if (typeof v != "string") throw new PyErr("TypeError", `${m}() needs a string, not '${tn(v)}'`);
    return v;
  };
  if (typeof o == "string")
    switch (m) {
      case "upper":
        return o.toUpperCase();
      case "lower":
        return o.toLowerCase();
      case "strip":
      case "lstrip":
      case "rstrip": {
        const cs = a.length && a[0] !== null ? s1() : null,
          re = cs ? "[" + cs.replace(/[\\\]^-]/g, "\\$&") + "]" : "\\s";
        return m == "lstrip"
          ? o.replace(new RegExp("^" + re + "+"), "")
          : m == "rstrip"
            ? o.replace(new RegExp(re + "+$"), "")
            : o.replace(new RegExp("^" + re + "+|" + re + "+$", "g"), "");
      }
      case "isdigit":
      case "isnumeric":
      case "isdecimal":
        return /^\d+$/.test(o);
      case "isalpha":
        return /^[A-Za-z\u00c0-\uffff]+$/.test(o);
      case "isalnum":
        return /^[A-Za-z0-9\u00c0-\uffff]+$/.test(o);
      case "isupper":
        return /[A-Z]/.test(o) && o == o.toUpperCase();
      case "islower":
        return /[a-z]/.test(o) && o == o.toLowerCase();
      case "isspace":
        return /^\s+$/.test(o);
      case "replace":
        return o.split(s1()).join(pstr(a[1]));
      case "split":
        return a.length && a[0] !== null ? o.split(s1()) : o.trim().split(/\s+/).filter(Boolean);
      case "count":
        return o.split(s1()).length - 1;
      case "find":
        return o.indexOf(s1());
      case "index": {
        const k = o.indexOf(s1());
        if (k < 0) throw new PyErr("ValueError", "substring not found");
        return k;
      }
      case "startswith":
        return o.startsWith(s1());
      case "endswith":
        return o.endsWith(s1());
      case "title":
        return o.toLowerCase().replace(/(^|[^A-Za-z])([a-z])/g, (x, p, c) => p + c.toUpperCase());
      case "capitalize":
        return o.charAt(0).toUpperCase() + o.slice(1).toLowerCase();
      case "swapcase":
        return [...o]
          .map((c) => (c == c.toUpperCase() ? c.toLowerCase() : c.toUpperCase()))
          .join("");
      case "center": {
        const w = nvl(a[0]),
          f = a[1] ?? " ";
        if (o.length >= w) return o;
        const l = Math.floor((w - o.length) / 2);
        return f.repeat(l) + o + f.repeat(w - o.length - l);
      }
      case "zfill":
        return o.padStart(nvl(a[0]), "0");
      case "ljust":
        return o.padEnd(nvl(a[0]), a[1] ?? " ");
      case "rjust":
        return o.padStart(nvl(a[0]), a[1] ?? " ");
      case "format":
        return pyFormat(o, a, kw);
      case "join":
        return toSeq(a[0])
          .map((x) => {
            if (typeof x != "string")
              throw new PyErr("TypeError", `sequence item: expected str instance, ${tn(x)} found`);
            return x;
          })
          .join(o);
    }
  if (o instanceof PyD)
    switch (m) {
      case "keys":
        return o.keys();
      case "values":
        return o.vals();
      case "items":
        return o.items();
      case "get":
        return o.has(a[0]) ? o.get(a[0]) : a.length > 1 ? a[1] : null;
      case "pop":
        if (o.has(a[0])) {
          const v = o.get(a[0]);
          o.del(a[0]);
          return v;
        }
        if (a.length > 1) return a[1];
        throw new PyErr("KeyError", prep(a[0]));
      case "clear":
        o.m.clear();
        return null;
      case "update": {
        if (!(a[0] instanceof PyD)) throw new PyErr("TypeError", "update() needs a dictionary");
        a[0].items().forEach(([k, v]) => o.set(k, v));
        return null;
      }
      case "copy": {
        const d = new PyD();
        o.items().forEach(([k, v]) => d.set(k, v));
        return d;
      }
    }
  if (Array.isArray(o)) {
    if (m == "count") return o.filter((x) => peq(x, a[0])).length;
    if (m == "index") {
      const k = o.findIndex((x) => peq(x, a[0]));
      if (k < 0) throw new PyErr("ValueError", `${prep(a[0])} is not in ${tn(o)}`);
      return k;
    }
    if (!o.tup)
      switch (m) {
        case "append":
          o.push(a[0]);
          return null;
        case "extend":
          o.push(...toSeq(a[0]));
          return null;
        case "pop": {
          if (!o.length) throw new PyErr("IndexError", "pop from empty list");
          if (a.length) {
            let k = nvl(a[0]);
            if (k < 0) k += o.length;
            if (k < 0 || k >= o.length) throw new PyErr("IndexError", "pop index out of range");
            return o.splice(k, 1)[0];
          }
          return o.pop();
        }
        case "insert": {
          let k = nvl(a[0]);
          if (k < 0) k = Math.max(0, o.length + k);
          o.splice(Math.min(k, o.length), 0, a[1]);
          return null;
        }
        case "remove": {
          const k = o.findIndex((x) => peq(x, a[0]));
          if (k < 0) throw new PyErr("ValueError", "list.remove(x): x not in list");
          o.splice(k, 1);
          return null;
        }
        case "sort":
          o.sort(sortKey);
          if (kw.reverse && truthy(kw.reverse)) o.reverse();
          return null;
        case "reverse":
          o.reverse();
          return null;
        case "clear":
          o.length = 0;
          return null;
        case "copy":
          return o.slice();
      }
  }
  throw new PyErr("AttributeError", `'${tn(o)}' object has no attribute '${m}'`);
}
function fmtSpec(v, spec) {
  if (!spec) return pstr(v);
  const m = /^(.?[<>^=])?([+ -]?)(0?)(\d*)(,?)(?:\.(\d+))?([fdeEs%gn]?)$/.exec(spec);
  if (!m) return pstr(v);
  let [, al, sg, z, wd, cm, pr, ty] = m;
  let fillC = " ",
    a2 = "";
  if (al) {
    if (al.length == 2) {
      fillC = al[0];
      a2 = al[1];
    } else a2 = al;
  }
  let s;
  if (
    isN(v) &&
    (ty == "f" || ty == "%" || ((ty == "" || ty == "g" || ty == "n") && pr && v instanceof PyF))
  ) {
    let x = nvl(v);
    if (ty == "%") x *= 100;
    s = x.toFixed(pr ? +pr : 6);
  } else if (isN(v) && (ty == "f" || ty == "%")) s = nvl(v).toFixed(pr ? +pr : 6);
  else if (isN(v) && (ty == "e" || ty == "E")) {
    s = nvl(v)
      .toExponential(pr ? +pr : 6)
      .replace(/e([+-])(\d)$/, "e$10$2");
    if (ty == "E") s = s.toUpperCase();
  } else if (isN(v) && ty == "d") s = String(Math.trunc(nvl(v)));
  else s = pstr(v);
  if (cm && isN(v)) {
    const [i0, d0] = s.split(".");
    s = i0.replace(/\B(?=(\d{3})+(?!\d))/g, ",") + (d0 !== undefined ? "." + d0 : "");
  }
  if (ty == "%") s += "%";
  if (sg == "+" && isN(v) && nvl(v) >= 0) s = "+" + s;
  if (wd) {
    const w = +wd;
    if (z && !al) {
      fillC = "0";
      a2 = "=";
    }
    a2 = a2 || (isN(v) ? ">" : "<");
    if (s.length < w) {
      const pad = w - s.length;
      s =
        a2 == "<"
          ? s + fillC.repeat(pad)
          : a2 == ">"
            ? fillC.repeat(pad) + s
            : a2 == "="
              ? s[0] == "-" || s[0] == "+"
                ? s[0] + fillC.repeat(pad) + s.slice(1)
                : fillC.repeat(pad) + s
              : fillC.repeat(Math.floor(pad / 2)) + s + fillC.repeat(Math.ceil(pad / 2));
    }
  }
  return s;
}
