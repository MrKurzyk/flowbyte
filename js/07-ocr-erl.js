/* FlowByte: OCR Exam Reference Language view of the Python code. */

/* ---- OCR Exam Reference Language view ---- */
/** Converts a Python program into OCR Exam Reference Language (ERL) text, line by line. */
function pythonToErl(src) {
  const ast = parsePython(src),
    out = [],
    arrays = new Set(),
    /** Arrays made from a list of equal-length lists: ERL writes these as grid[row, column]. */
    arrays2d = new Set(),
    fileVars = new Set(),
    PRECEDENCE = {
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
  /** The original Python text for a piece of the program, used when there is no ERL version. */
  const sourceText = (expr) => src.slice(expr.s, expr.e),
    /** Puts quotes round a string the way ERL writes it. */
    quote = (text) => JSON.stringify(text),
    /** Wraps a value in str(...) unless it is already a string, for joining with +. */
    asString = (expr) => (expr.k == "str" ? emitExpr(expr) : "str(" + emitExpr(expr) + ")");
  /** How tightly an expression binds, so brackets are only added where they are needed. */
  const precedence = (expr) =>
    expr.k == "bool"
      ? PRECEDENCE[expr.op]
      : expr.k == "un"
        ? expr.op == "not"
          ? 3
          : 7
        : expr.k == "cmp"
          ? 4
          : expr.k == "bin"
            ? PRECEDENCE[expr.op]
            : 9;
  /** The ERL text for an expression, in brackets if its precedence is lower than minPrecedence. */
  const bracketed = (expr, minPrecedence) => {
    const text = emitExpr(expr);
    return precedence(expr) < minPrecedence ? "(" + text + ")" : text;
  };
  /** True if an expression is definitely a string, so it does not need str(...). */
  const isStringValued = (expr) =>
    expr.k == "str" ||
    expr.k == "fstr" ||
    (expr.k == "call" &&
      ((expr.f.k == "name" && ["str", "input", "chr"].includes(expr.f.id)) ||
        (expr.f.k == "attr" &&
          ["upper", "lower", "left", "right", "substring"].includes(expr.f.a)))) ||
    (expr.k == "attr" && ["upper", "lower"].includes(expr.a)) ||
    expr.k == "slice";
  /** The ERL text for one Python expression. */
  function emitExpr(expr) {
    switch (expr.k) {
      case "num":
        return String(expr.v);
      case "str":
        return quote(expr.v);
      case "const":
        return expr.v === null ? "null" : expr.v ? "true" : "false";
      case "name":
        return expr.id;
      case "fstr":
        return (
          expr.parts
            .map((part) => (typeof part == "string" ? quote(part) : asString(part.e)))
            .join(" + ") || '""'
        );
      case "bool":
        return (
          bracketed(expr.l, PRECEDENCE[expr.op]) +
          (expr.op == "and" ? " AND " : " OR ") +
          bracketed(expr.r, PRECEDENCE[expr.op] + 1)
        );
      case "un":
        return expr.op == "not" ? "NOT " + bracketed(expr.x, 3) : expr.op + bracketed(expr.x, 7);
      case "cmp":
        return expr.es
          .map(
            (item, index) =>
              (index
                ? " " +
                  ({ in: "in", "not in": "not in" }[expr.ops[index - 1]] || expr.ops[index - 1]) +
                  " "
                : "") + bracketed(item, 5),
          )
          .join("");
      case "bin": {
        if (expr.op == "%" && isStringValued(expr.l)) return sourceText(expr);
        const erlOp = { "//": "DIV", "%": "MOD", "**": "^" }[expr.op] || expr.op,
          opPrecedence = PRECEDENCE[expr.op];
        return (
          bracketed(expr.l, opPrecedence) +
          " " +
          erlOp +
          " " +
          bracketed(expr.r, expr.op == "**" ? opPrecedence : opPrecedence + 1)
        );
      }
      case "list":
        return "[" + expr.a.map(emitExpr).join(", ") + "]";
      case "tuple":
        return expr.a.map(emitExpr).join(", ");
      case "index":
        if (expr.o.k == "index" && expr.o.o.k == "name" && arrays2d.has(expr.o.o.id))
          return expr.o.o.id + "[" + emitExpr(expr.o.i) + ", " + emitExpr(expr.i) + "]";
        return emitExpr(expr.o) + "[" + emitExpr(expr.i) + "]";
      case "slice":
        if (!expr.st) {
          const target = emitExpr(expr.o);
          if (!expr.lo && expr.hi) return target + ".left(" + emitExpr(expr.hi) + ")";
          if (expr.lo && !expr.hi && expr.lo.k == "un" && expr.lo.op == "-")
            return target + ".right(" + emitExpr(expr.lo.x) + ")";
          if (expr.lo && expr.hi)
            return (
              target +
              ".substring(" +
              emitExpr(expr.lo) +
              ", " +
              (expr.lo.k == "num" && expr.hi.k == "num"
                ? expr.hi.v - expr.lo.v
                : bracketed(expr.hi, 5) + " - " + bracketed(expr.lo, 6)) +
              ")"
            );
        }
        return sourceText(expr);
      case "attr":
        return emitExpr(expr.o) + "." + expr.a;
      case "call":
        return emitCall(expr);
      default:
        return sourceText(expr);
    }
  }
  /** The ERL text for a function or method call, e.g. len(x) becomes x.length. */
  function emitCall(expr) {
    const callee = expr.f,
      args = expr.args;
    if (callee.k == "name") {
      const fnName = callee.id;
      if (fnName == "randint" && args.length == 2)
        return "random(" + args.map(emitExpr).join(", ") + ")";
      if (fnName == "choice" && args.length == 1)
        return emitExpr(args[0]) + "[random(0, " + emitExpr(args[0]) + ".length - 1)]";
      if (fnName == "len" && args.length == 1) return emitExpr(args[0]) + ".length";
      if (fnName == "ord") return "ASC(" + args.map(emitExpr).join(", ") + ")";
      if (fnName == "chr") return "CHR(" + args.map(emitExpr).join(", ") + ")";
      if (fnName == "float") return "float(" + args.map(emitExpr).join(", ") + ")";
      if (fnName == "print") {
        if (!args.length) return 'print("")';
        return (
          "print(" +
          args
            .map((arg) => (args.length > 1 && !isStringValued(arg) ? asString(arg) : emitExpr(arg)))
            .join(' + " " + ') +
          ")"
        );
      }
      return fnName + "(" + args.map(emitExpr).join(", ") + ")";
    }
    if (callee.k == "attr") {
      const target = emitExpr(callee.o);
      if (callee.o.k == "name" && callee.o.id == "random" && callee.a == "randint")
        return "random(" + args.map(emitExpr).join(", ") + ")";
      if (
        callee.o.k == "name" &&
        callee.o.id == "random" &&
        callee.a == "choice" &&
        args.length == 1
      )
        return emitExpr(args[0]) + "[random(0, " + emitExpr(args[0]) + ".length - 1)]";
      if (["upper", "lower"].includes(callee.a) && !args.length) return target + "." + callee.a;
      if (callee.o.k == "name" && fileVars.has(callee.o.id)) {
        if (callee.a == "readline") return target + ".readLine()";
        if (callee.a == "write" && args.length == 1) {
          const textArg = args[0];
          let written = emitExpr(textArg);
          if (textArg.k == "str" && textArg.v.endsWith("\n"))
            written = quote(textArg.v.slice(0, -1));
          else if (
            textArg.k == "bin" &&
            textArg.op == "+" &&
            textArg.r.k == "str" &&
            textArg.r.v == "\n"
          )
            written = emitExpr(textArg.l);
          return target + ".writeLine(" + written + ")";
        }
      }
      return target + "." + callee.a + "(" + args.map(emitExpr).join(", ") + ")";
    }
    return sourceText(expr);
  }
  /** True if a function body returns a value, so it becomes an ERL function rather than a procedure. */
  const returnsValue = (body) =>
    body.some(
      (stmt) =>
        (stmt.k == "return" && stmt.value) ||
        (stmt.body && returnsValue(stmt.body)) ||
        (stmt.orelse && returnsValue(stmt.orelse)),
    );
  /** Adds the ERL lines for a list of statements at the given indent. */
  function emitBlock(body, indent) {
    body.forEach((stmt) => emitStatement(stmt, indent));
  }
  /** Adds one line of ERL at the given indent. */
  function emitLine(indent, line) {
    out.push("    ".repeat(indent) + line);
  }
  /** Adds the ERL lines for one Python statement. */
  function emitStatement(stmt, indent) {
    switch (stmt.k) {
      case "import":
      case "global":
      case "pass":
        return;
      case "expr":
        return stmt.value.k == "str"
          ? emitLine(indent, "// " + stmt.value.v.split("\n")[0])
          : emitLine(indent, emitExpr(stmt.value));
      case "assign": {
        const value = stmt.value;
        if (
          stmt.targets.length == 1 &&
          stmt.targets[0].k == "name" &&
          value.k == "call" &&
          value.f.k == "name" &&
          value.f.id == "open"
        ) {
          const fileVar = stmt.targets[0].id;
          fileVars.add(fileVar);
          const fileMode = value.args[1] && value.args[1].k == "str" ? value.args[1].v : "r";
          if (fileMode[0] == "w") emitLine(indent, "newFile(" + emitExpr(value.args[0]) + ")");
          return emitLine(indent, fileVar + " = open(" + emitExpr(value.args[0]) + ")");
        }
        stmt.targets.forEach((target) => {
          if (target.k == "name" && value.k == "list" && !arrays.has(target.id)) {
            arrays.add(target.id);
            const rows = value.a,
              columns = rows.length && rows[0].k == "list" ? rows[0].a.length : 0;
            if (columns && rows.every((row) => row.k == "list" && row.a.length == columns)) {
              arrays2d.add(target.id);
              emitLine(indent, "array " + target.id + "[" + rows.length + ", " + columns + "]");
            } else emitLine(indent, "array " + target.id + "[" + rows.length + "]");
          }
        });
        if (
          stmt.targets.length == 1 &&
          stmt.targets[0].k == "tuple" &&
          value.k == "tuple" &&
          stmt.targets[0].a.length == value.a.length
        ) {
          const targets = stmt.targets[0].a,
            /* (BigInt number literals are written as text, as JSON can't hold them.) */
            used = JSON.stringify(value, (key, item) =>
              typeof item == "bigint" ? String(item) : item,
            );
          if (
            targets.some(
              (target) => target.k == "name" && used.includes('"id":"' + target.id + '"'),
            )
          ) {
            value.a.forEach((item, index) =>
              emitLine(
                indent,
                "temp" + (value.a.length > 1 ? index + 1 : "") + " = " + emitExpr(item),
              ),
            );
            targets.forEach((target, index) =>
              emitLine(
                indent,
                emitExpr(target) + " = temp" + (value.a.length > 1 ? index + 1 : ""),
              ),
            );
          } else
            targets.forEach((target, index) =>
              emitLine(indent, emitExpr(target) + " = " + emitExpr(value.a[index])),
            );
          return;
        }
        return emitLine(indent, stmt.targets.map(emitExpr).join(" = ") + " = " + emitExpr(value));
      }
      case "aug":
        return emitLine(
          indent,
          emitExpr(stmt.target) +
            " = " +
            emitExpr(stmt.target) +
            " " +
            ({ "//": "DIV", "%": "MOD", "**": "^" }[stmt.op] || stmt.op) +
            " " +
            bracketed(stmt.value, PRECEDENCE[stmt.op] + 1),
        );
      case "if": {
        let branch = stmt,
          first = true;
        for (;;) {
          emitLine(indent, (first ? "if " : "elseif ") + emitExpr(branch.test) + " then");
          emitBlock(branch.body, indent + 1);
          first = false;
          if (branch.orelse.length == 1 && branch.orelse[0].k == "if") {
            branch = branch.orelse[0];
            continue;
          }
          if (branch.orelse.length) {
            emitLine(indent, "else");
            emitBlock(branch.orelse, indent + 1);
          }
          break;
        }
        return emitLine(indent, "endif");
      }
      case "while":
        emitLine(indent, "while " + emitExpr(stmt.test));
        emitBlock(stmt.body, indent + 1);
        return emitLine(indent, "endwhile");
      case "for": {
        const loopVar = Array.isArray(stmt.target) ? stmt.target.join(", ") : stmt.target,
          iterable = stmt.iter;
        if (
          iterable.k == "call" &&
          iterable.f.k == "name" &&
          iterable.f.id == "range" &&
          typeof stmt.target == "string"
        ) {
          const rangeArgs = iterable.args;
          let start = "0",
            finish,
            step = null;
          const minus1 = (value) =>
              value.k == "num" ? String(value.v - 1) : bracketed(value, 5) + " - 1",
            plus1 = (value) =>
              value.k == "num" ? String(value.v + 1) : bracketed(value, 5) + " + 1";
          if (rangeArgs.length == 1) finish = minus1(rangeArgs[0]);
          else {
            start = emitExpr(rangeArgs[0]);
            if (rangeArgs.length == 3) {
              step = rangeArgs[2];
              const countsDown =
                (step.k == "un" && step.op == "-") || (step.k == "num" && step.v < 0);
              finish = countsDown ? plus1(rangeArgs[1]) : minus1(rangeArgs[1]);
            } else finish = minus1(rangeArgs[1]);
          }
          emitLine(
            indent,
            "for " +
              loopVar +
              " = " +
              start +
              " to " +
              finish +
              (step ? " step " + emitExpr(step) : ""),
          );
          emitBlock(stmt.body, indent + 1);
          return emitLine(indent, "next " + loopVar);
        }
        if (iterable.k == "name" && fileVars.has(iterable.id) && typeof stmt.target == "string") {
          emitLine(indent, "while NOT " + iterable.id + ".endOfFile()");
          emitLine(indent + 1, stmt.target + " = " + iterable.id + ".readLine()");
          emitBlock(stmt.body, indent + 1);
          return emitLine(indent, "endwhile");
        }
        const indexVar = "i_" + (typeof stmt.target == "string" ? stmt.target : "x");
        emitLine(indent, "for " + indexVar + " = 0 to " + bracketed(iterable, 9) + ".length - 1");
        emitLine(indent + 1, loopVar + " = " + bracketed(iterable, 9) + "[" + indexVar + "]");
        emitBlock(stmt.body, indent + 1);
        return emitLine(indent, "next " + indexVar);
      }
      case "def": {
        const isFunction = returnsValue(stmt.body);
        emitLine(
          indent,
          (isFunction ? "function " : "procedure ") +
            stmt.name +
            "(" +
            stmt.params.map((param) => param.n).join(", ") +
            ")" +
            (stmt.params.some((param) => param.d)
              ? "   // default values: " +
                stmt.params
                  .filter((param) => param.d)
                  .map((param) => param.n + " = " + emitExpr(param.d))
                  .join(", ")
              : ""),
        );
        emitBlock(stmt.body, indent + 1);
        emitLine(indent, isFunction ? "endfunction" : "endprocedure");
        return out.push("");
      }
      case "return":
        return emitLine(indent, "return" + (stmt.value ? " " + emitExpr(stmt.value) : ""));
      case "break":
        return emitLine(indent, "break");
      case "continue":
        return emitLine(indent, "continue");
      case "del":
        return emitLine(indent, "// delete " + stmt.ts.map(emitExpr).join(", "));
      default:
        return emitLine(indent, sourceText(stmt));
    }
  }
  emitBlock(ast.body, 0);
  while (out.length && out[out.length - 1] === "") out.pop();
  return out.join("\n");
}
/** Adds syntax colours to ERL text for display. */
function highlightErl(erlText) {
  const ERL_KEYWORDS =
    /^(if|then|elseif|else|endif|while|endwhile|for|to|step|next|do|until|function|endfunction|procedure|endprocedure|return|array|global|const|AND|OR|NOT|MOD|DIV|switch|case|default|endswitch|break|continue)$/;
  return erlText
    .split("\n")
    .map((line) => {
      const commentAt = line.indexOf("//");
      let code = line,
        comment = "";
      if (commentAt >= 0 && !/"[^"]*\/\/[^"]*"/.test(line)) {
        code = line.slice(0, commentAt);
        comment = line.slice(commentAt);
      }
      return (
        code.replace(
          /("(?:\\.|[^"\\])*")|(\b\d+(?:\.\d+)?\b)|([A-Za-z_]\w*)|([^"\w]+)/g,
          (match, str, num, word, other) =>
            str
              ? `<span class="hs">${escapeHtml(str)}</span>`
              : num
                ? `<span class="hn">${num}</span>`
                : word
                  ? ERL_KEYWORDS.test(word)
                    ? `<span class="hk">${word}</span>`
                    : /^(true|false|null)$/.test(word)
                      ? `<span class="hb">${word}</span>`
                      : /^(print|input|str|int|float|bool|random|ASC|CHR|open|newFile|readLine|writeLine|endOfFile|close|length|upper|lower|substring|left|right)$/.test(
                            word,
                          )
                        ? `<span class="hf">${word}</span>`
                        : word
                  : escapeHtml(other),
        ) + (comment ? `<span class="hc">${escapeHtml(comment)}</span>` : "")
      );
    })
    .join("\n");
}
/** True while the OCR Exam Reference Language view is showing. */
let erlVisible = false;
/** Shows the ERL view (visible = true) or the Python code (visible = false). */
function showErl(visible) {
  setCodeView(visible ? "erl" : "py");
}
/** Which code view is showing: "py" (Python), "erl" (OCR ERL) or "both" side by side. */
let codeView = "py";
/**
 * Switches the code panel between Python, OCR ERL, or both side by side.
 * "both" also widens the side panel so the flowchart, Python and ERL can all be seen at once.
 */
function setCodeView(view) {
  const wasBoth = codeView == "both";
  codeView = view;
  erlVisible = view != "py";
  $("#cbox").classList.toggle("erl", view == "erl");
  $("#cbox").classList.toggle("both", view == "both");
  [
    ["#vpy", view == "py"],
    ["#verl", view == "erl"],
    ["#vboth", view == "both"],
  ].forEach(([selector, active]) => {
    $(selector).classList.toggle("on", active);
    $(selector).setAttribute("aria-pressed", active);
  });
  /* On a wide screen, Python and ERL go side by side in a wider panel.
     On a smaller screen the panel keeps its size and ERL goes under the Python instead. */
  const wide = innerWidth >= 1280;
  $("#cbox").classList.toggle("stack", view == "both" && !wide);
  if (view == "both" && wide)
    $("main").style.setProperty(
      "--aw",
      Math.round(Math.max(460, Math.min(innerWidth * 0.58, 1000))) + "px",
    );
  else if (wasBoth && isGcse) $("main").style.setProperty("--aw", "460px");
  if (erlVisible) updateErl();
}
/** Updates the ERL view from the current Python code, if it is showing. */
function updateErl() {
  if (!erlVisible) return;
  const src = $("#code").value;
  let erlText;
  try {
    erlText = src.trim()
      ? pythonToErl(src)
      : "// Write some Python (or build a flowchart and press Make code) to see it in OCR Exam Reference Language.";
  } catch (error) {
    erlText =
      "// The Python has a problem, so it can’t be shown as pseudocode yet:\n// " +
      (error.message || error) +
      (error.ln ? " (line " + error.ln + ")" : "");
  }
  $("#erlv").innerHTML = highlightErl(erlText);
}

/* The Python / ERL / Both buttons above the code. */
$("#vpy").onclick = () => setCodeView("py");
$("#verl").onclick = () => setCodeView("erl");
$("#vboth").onclick = () => setCodeView("both");
