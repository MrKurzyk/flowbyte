/* FlowByte: OCR Exam Reference Language view of the Python code. */

/* ---- OCR Exam Reference Language view ---- */
function pythonToErl(src) {
  const ast = parsePython(src),
    out = [],
    arrays = new Set(),
    fileVars = new Set(),
    PR = {
      or: 1,
      and: 2,
      not: 3,
      cmp: 4,
      "+": 5,
      "-": 5,
      "*": 6,
      "/": 6,
      "//": 6,
      "%": 6,
      neg: 7,
      "**": 8,
    };
  const raw = (n) => src.slice(n.s, n.e),
    q = (s) => JSON.stringify(s),
    strw = (n) => (n.k == "str" ? E(n) : "str(" + E(n) + ")");
  const prec = (n) =>
    n.k == "bool"
      ? PR[n.op]
      : n.k == "un"
        ? n.op == "not"
          ? 3
          : 7
        : n.k == "cmp"
          ? 4
          : n.k == "bin"
            ? PR[n.op]
            : 9;
  const P = (n, p) => {
    const s = E(n);
    return prec(n) < p ? "(" + s + ")" : s;
  };
  const isStrLit = (n) =>
    n.k == "str" ||
    n.k == "fstr" ||
    (n.k == "call" &&
      ((n.f.k == "name" && ["str", "input", "chr"].includes(n.f.id)) ||
        (n.f.k == "attr" && ["upper", "lower", "left", "right", "substring"].includes(n.f.a)))) ||
    (n.k == "attr" && ["upper", "lower"].includes(n.a)) ||
    n.k == "slice";
  function E(n) {
    switch (n.k) {
      case "num":
        return String(n.v);
      case "str":
        return q(n.v);
      case "const":
        return n.v === null ? "null" : n.v ? "true" : "false";
      case "name":
        return n.id;
      case "fstr":
        return n.parts.map((p) => (typeof p == "string" ? q(p) : strw(p.e))).join(" + ") || '""';
      case "bool":
        return P(n.l, PR[n.op]) + (n.op == "and" ? " AND " : " OR ") + P(n.r, PR[n.op] + 1);
      case "un":
        return n.op == "not" ? "NOT " + P(n.x, 3) : n.op + P(n.x, 7);
      case "cmp":
        return n.es
          .map(
            (x, i) =>
              (i
                ? " " + ({ in: "in", "not in": "not in" }[n.ops[i - 1]] || n.ops[i - 1]) + " "
                : "") + P(x, 5),
          )
          .join("");
      case "bin": {
        if (n.op == "%" && isStrLit(n.l)) return raw(n);
        const op = { "//": "DIV", "%": "MOD", "**": "^" }[n.op] || n.op,
          p = PR[n.op];
        return P(n.l, p) + " " + op + " " + P(n.r, n.op == "**" ? p : p + 1);
      }
      case "list":
        return "[" + n.a.map(E).join(", ") + "]";
      case "tuple":
        return n.a.map(E).join(", ");
      case "index":
        return E(n.o) + "[" + E(n.i) + "]";
      case "slice":
        if (!n.st) {
          const o = E(n.o);
          if (!n.lo && n.hi) return o + ".left(" + E(n.hi) + ")";
          if (n.lo && !n.hi && n.lo.k == "un" && n.lo.op == "-")
            return o + ".right(" + E(n.lo.x) + ")";
          if (n.lo && n.hi)
            return (
              o +
              ".substring(" +
              E(n.lo) +
              ", " +
              (n.lo.k == "num" && n.hi.k == "num"
                ? n.hi.v - n.lo.v
                : P(n.hi, 5) + " - " + P(n.lo, 6)) +
              ")"
            );
        }
        return raw(n);
      case "attr":
        return E(n.o) + "." + n.a;
      case "call":
        return call(n);
      default:
        return raw(n);
    }
  }
  function call(n) {
    const f = n.f,
      a = n.args;
    if (f.k == "name") {
      const nm = f.id;
      if (nm == "randint" && a.length == 2) return "random(" + a.map(E).join(", ") + ")";
      if (nm == "choice" && a.length == 1)
        return E(a[0]) + "[random(0, " + E(a[0]) + ".length - 1)]";
      if (nm == "len" && a.length == 1) return E(a[0]) + ".length";
      if (nm == "ord") return "ASC(" + a.map(E).join(", ") + ")";
      if (nm == "chr") return "CHR(" + a.map(E).join(", ") + ")";
      if (nm == "float") return "float(" + a.map(E).join(", ") + ")";
      if (nm == "print") {
        if (!a.length) return 'print("")';
        return (
          "print(" +
          a.map((x, i) => (a.length > 1 && !isStrLit(x) ? strw(x) : E(x))).join(' + " " + ') +
          ")"
        );
      }
      return nm + "(" + a.map(E).join(", ") + ")";
    }
    if (f.k == "attr") {
      const o = E(f.o);
      if (f.o.k == "name" && f.o.id == "random" && f.a == "randint")
        return "random(" + a.map(E).join(", ") + ")";
      if (f.o.k == "name" && f.o.id == "random" && f.a == "choice" && a.length == 1)
        return E(a[0]) + "[random(0, " + E(a[0]) + ".length - 1)]";
      if (["upper", "lower"].includes(f.a) && !a.length) return o + "." + f.a;
      if (f.o.k == "name" && fileVars.has(f.o.id)) {
        if (f.a == "readline") return o + ".readLine()";
        if (f.a == "write" && a.length == 1) {
          const x = a[0];
          let w = E(x);
          if (x.k == "str" && x.v.endsWith("\n")) w = q(x.v.slice(0, -1));
          else if (x.k == "bin" && x.op == "+" && x.r.k == "str" && x.r.v == "\n") w = E(x.l);
          return o + ".writeLine(" + w + ")";
        }
      }
      return o + "." + f.a + "(" + a.map(E).join(", ") + ")";
    }
    return raw(n);
  }
  const hasRet = (b) =>
    b.some(
      (s) =>
        (s.k == "return" && s.value) ||
        (s.body && hasRet(s.body)) ||
        (s.orelse && hasRet(s.orelse)),
    );
  function B(body, ind) {
    body.forEach((s) => S1(s, ind));
  }
  function L(ind, t) {
    out.push("    ".repeat(ind) + t);
  }
  function S1(s, ind) {
    switch (s.k) {
      case "import":
      case "global":
      case "pass":
        return;
      case "expr":
        return s.value.k == "str" ? L(ind, "// " + s.value.v.split("\n")[0]) : L(ind, E(s.value));
      case "assign": {
        const v = s.value;
        if (
          s.targets.length == 1 &&
          s.targets[0].k == "name" &&
          v.k == "call" &&
          v.f.k == "name" &&
          v.f.id == "open"
        ) {
          const fv = s.targets[0].id;
          fileVars.add(fv);
          const md = v.args[1] && v.args[1].k == "str" ? v.args[1].v : "r";
          if (md[0] == "w") L(ind, "newFile(" + E(v.args[0]) + ")");
          return L(ind, fv + " = open(" + E(v.args[0]) + ")");
        }
        s.targets.forEach((t) => {
          if (t.k == "name" && v.k == "list" && !arrays.has(t.id)) {
            arrays.add(t.id);
            L(ind, "array " + t.id + "[" + v.a.length + "]");
          }
        });
        if (
          s.targets.length == 1 &&
          s.targets[0].k == "tuple" &&
          v.k == "tuple" &&
          s.targets[0].a.length == v.a.length
        ) {
          const ts = s.targets[0].a,
            used = JSON.stringify(v);
          if (ts.some((t) => t.k == "name" && used.includes('"id":"' + t.id + '"'))) {
            v.a.forEach((x, i) => L(ind, "temp" + (v.a.length > 1 ? i + 1 : "") + " = " + E(x)));
            ts.forEach((t, i) => L(ind, E(t) + " = temp" + (v.a.length > 1 ? i + 1 : "")));
          } else ts.forEach((t, i) => L(ind, E(t) + " = " + E(v.a[i])));
          return;
        }
        return L(ind, s.targets.map(E).join(" = ") + " = " + E(v));
      }
      case "aug":
        return L(
          ind,
          E(s.target) +
            " = " +
            E(s.target) +
            " " +
            ({ "//": "DIV", "%": "MOD", "**": "^" }[s.op] || s.op) +
            " " +
            P(s.value, PR[s.op] + 1),
        );
      case "if": {
        let c = s,
          first = true;
        for (;;) {
          L(ind, (first ? "if " : "elseif ") + E(c.test) + " then");
          B(c.body, ind + 1);
          first = false;
          if (c.orelse.length == 1 && c.orelse[0].k == "if") {
            c = c.orelse[0];
            continue;
          }
          if (c.orelse.length) {
            L(ind, "else");
            B(c.orelse, ind + 1);
          }
          break;
        }
        return L(ind, "endif");
      }
      case "while":
        L(ind, "while " + E(s.test));
        B(s.body, ind + 1);
        return L(ind, "endwhile");
      case "for": {
        const v = Array.isArray(s.target) ? s.target.join(", ") : s.target,
          it = s.iter;
        if (
          it.k == "call" &&
          it.f.k == "name" &&
          it.f.id == "range" &&
          typeof s.target == "string"
        ) {
          const a = it.args;
          let lo = "0",
            hi,
            st = null;
          const minus1 = (x) => (x.k == "num" ? String(x.v - 1) : P(x, 5) + " - 1"),
            plus1 = (x) => (x.k == "num" ? String(x.v + 1) : P(x, 5) + " + 1");
          if (a.length == 1) hi = minus1(a[0]);
          else {
            lo = E(a[0]);
            if (a.length == 3) {
              st = a[2];
              const neg = (st.k == "un" && st.op == "-") || (st.k == "num" && st.v < 0);
              hi = neg ? plus1(a[1]) : minus1(a[1]);
            } else hi = minus1(a[1]);
          }
          L(ind, "for " + v + " = " + lo + " to " + hi + (st ? " step " + E(st) : ""));
          B(s.body, ind + 1);
          return L(ind, "next " + v);
        }
        if (it.k == "name" && fileVars.has(it.id) && typeof s.target == "string") {
          L(ind, "while NOT " + it.id + ".endOfFile()");
          L(ind + 1, s.target + " = " + it.id + ".readLine()");
          B(s.body, ind + 1);
          return L(ind, "endwhile");
        }
        const ix = "i_" + (typeof s.target == "string" ? s.target : "x");
        L(ind, "for " + ix + " = 0 to " + P(it, 9) + ".length - 1");
        L(ind + 1, v + " = " + P(it, 9) + "[" + ix + "]");
        B(s.body, ind + 1);
        return L(ind, "next " + ix);
      }
      case "def": {
        const fn = hasRet(s.body);
        L(
          ind,
          (fn ? "function " : "procedure ") +
            s.name +
            "(" +
            s.params.map((p) => p.n).join(", ") +
            ")" +
            (s.params.some((p) => p.d)
              ? "   // default values: " +
                s.params
                  .filter((p) => p.d)
                  .map((p) => p.n + " = " + E(p.d))
                  .join(", ")
              : ""),
        );
        B(s.body, ind + 1);
        L(ind, fn ? "endfunction" : "endprocedure");
        return out.push("");
      }
      case "return":
        return L(ind, "return" + (s.value ? " " + E(s.value) : ""));
      case "break":
        return L(ind, "break");
      case "continue":
        return L(ind, "continue");
      case "del":
        return L(ind, "// delete " + s.ts.map(E).join(", "));
      default:
        return L(ind, raw(s));
    }
  }
  B(ast.body, 0);
  while (out.length && out[out.length - 1] === "") out.pop();
  return out.join("\n");
}
function highlightErl(t) {
  const KW =
    /^(if|then|elseif|else|endif|while|endwhile|for|to|step|next|do|until|function|endfunction|procedure|endprocedure|return|array|global|const|AND|OR|NOT|MOD|DIV|switch|case|default|endswitch|break|continue)$/;
  return t
    .split("\n")
    .map((l) => {
      const ci = l.indexOf("//");
      let code = l,
        cm = "";
      if (ci >= 0 && !/"[^"]*\/\/[^"]*"/.test(l)) {
        code = l.slice(0, ci);
        cm = l.slice(ci);
      }
      return (
        code.replace(
          /("(?:\\.|[^"\\])*")|(\b\d+(?:\.\d+)?\b)|([A-Za-z_]\w*)|([^"\w]+)/g,
          (m, s, n, w, o) =>
            s
              ? `<span class="hs">${escapeHtml(s)}</span>`
              : n
                ? `<span class="hn">${n}</span>`
                : w
                  ? KW.test(w)
                    ? `<span class="hk">${w}</span>`
                    : /^(true|false|null)$/.test(w)
                      ? `<span class="hb">${w}</span>`
                      : /^(print|input|str|int|float|bool|random|ASC|CHR|open|newFile|readLine|writeLine|endOfFile|close|length|upper|lower|substring|left|right)$/.test(
                            w,
                          )
                        ? `<span class="hf">${w}</span>`
                        : w
                  : escapeHtml(o),
        ) + (cm ? `<span class="hc">${escapeHtml(cm)}</span>` : "")
      );
    })
    .join("\n");
}
let erlVisible = false;
function erlShow(on) {
  erlVisible = on;
  $("#cbox").classList.toggle("erl", on);
  [
    ["#vpy", !on],
    ["#verl", on],
  ].forEach(([q, a]) => {
    $(q).classList.toggle("on", a);
    $(q).setAttribute("aria-pressed", a);
  });
  if (on) erlUpd();
}
function erlUpd() {
  if (!erlVisible) return;
  const src = $("#code").value;
  let t;
  try {
    t = src.trim()
      ? pythonToErl(src)
      : "// Write some Python (or build a flowchart and press Flowchart → Code) to see it in OCR Exam Reference Language.";
  } catch (e) {
    t =
      "// The Python has a problem, so it can’t be shown as pseudocode yet:\n// " +
      (e.message || e) +
      (e.ln ? " (line " + e.ln + ")" : "");
  }
  $("#erlv").innerHTML = highlightErl(t);
}

$("#vpy").onclick = () => erlShow(false);
$("#verl").onclick = () => erlShow(true);
