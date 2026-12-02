/* FlowByte: GCSE: trace table, console, running and stepping, block text and syntax highlighting. */

/* ---- trace + console ---- */
let traceTable = { cols: [], rows: [] };
/** Adds a value to the trace table, in the column for that variable, on the row for the current line. */
function traceAdd(column, value) {
  if (column != "OUTPUT" && !traceTable.cols.includes(column)) traceTable.cols.push(column);
  const line = gcseRun ? gcseRun.ln : 0;
  let lastRow = traceTable.rows[traceTable.rows.length - 1];
  /* A new row when this column already has a value on the row, or (when running code) when the line changes.
     Practice runs have no mode, so their trace tables stay compact. */
  if (
    !lastRow ||
    column in lastRow.cells ||
    (gcseRun && gcseRun.mode == "code" && lastRow.ln != line)
  )
    traceTable.rows.push((lastRow = { ln: line, cells: {} }));
  lastRow.cells[column] = value;
  if (traceTable.rows.length > 3000) traceTable.rows.shift();
}
/** Draws the trace table. */
function traceRender() {
  const table = $("#trace");
  if (!traceTable.rows.length) {
    table.innerHTML = `<p class="mut" style="padding:8px 10px;margin:0">Run the program to fill in the trace table.</p>`;
    return;
  }
  const showLineColumn = pyEnv && pyEnv.mode == "code",
    cols = [...traceTable.cols, "OUTPUT"],
    rows = traceTable.rows.slice(-300);
  table.innerHTML = `<table><thead><tr>${showLineColumn ? "<th>Line</th>" : ""}${cols.map((column) => `<th>${escapeHtml(column == "OUTPUT" ? "Output" : column)}</th>`).join("")}</tr></thead><tbody>${rows.map((row) => `<tr>${showLineColumn ? `<td>${row.ln || ""}</td>` : ""}${cols.map((cellColumn) => `<td>${cellColumn in row.cells ? escapeHtml(row.cells[cellColumn]) : ""}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
  table.scrollTop = table.scrollHeight;
}
/** Writes text to the console, optionally with a CSS class (for example for errors). */
function consoleAdd(text, cssClass) {
  const consoleEl = $("#con"),
    span = document.createElement("span");
  if (cssClass) span.className = cssClass;
  span.textContent = text;
  consoleEl.append(span);
  consoleEl.scrollTop = consoleEl.scrollHeight;
}
/** Starts a new line in the console if the last output did not end with one. */
const consoleNewline = () => {
  const text = $("#con").textContent;
  if (text && !text.endsWith("\n")) consoleAdd("\n");
};
/** Shows the input box under the console, with the prompt, and waits for the user to type. */
function askForInput(prompt) {
  if (prompt) consoleAdd(prompt);
  const form = $("#cform");
  form.hidden = false;
  $("#cin").value = "";
  $("#cin").focus();
}
/** A value as it is shown in the trace table, shortened so huge lists and strings don't slow the program down. */
function traceText(value) {
  if (value === "") return '""';
  if (typeof value == "string") return value.length > 200 ? value.slice(0, 200) + "…" : value;
  if (Array.isArray(value) && value.length > 30) {
    const shown = value.slice(0, 30).map((item) => traceText(item));
    return (
      (value.tup ? "(" : "[") +
      shown.join(", ") +
      ", … " +
      value.length +
      " items" +
      (value.tup ? ")" : "]")
    );
  }
  const text = pyStr(value);
  return text.length > 300 ? text.slice(0, 300) + "…" : text;
}
/** Sets up a fresh environment for running Python: the charts to run, the mode (code or chart), the global variables and the imports. */
function makePyEnv(charts, mode) {
  pyEnv = {
    charts,
    mode,
    G: { __name__: "__main__" },
    depth: 0,
    where: null,
    out: (text) => {
      consoleAdd(text);
      traceAdd("OUTPUT", text.replace(/\n$/, ""));
    },
    set: (frame, name, value) =>
      traceAdd(frame.fn ? `${name} (${frame.fn})` : name, traceText(value)),
  };
  if (mode == "code")
    for (const importStmt of charts._imp || []) {
      if (importStmt.from) {
        for (const [item, alias] of importStmt.star
          ? MODULES[importStmt.from].map((name) => [name, name])
          : importStmt.names)
          pyEnv.G[alias] = moduleMember(importStmt.from, item);
      } else
        for (const [module, moduleAlias] of importStmt.mods)
          pyEnv.G[moduleAlias] = new PyMod(module);
    }
}

/* ---- running ---- */
/** Highlights a line in the code editor (in red if isError is true). */
function highlightLine(line, isError) {
  const highlight = $("#hl");
  if (!line) {
    highlight.hidden = true;
    return;
  }
  highlight.hidden = false;
  highlight.classList.toggle("err", !!isError);
  const top = 8 + (line - 1) * 20;
  highlight.style.top = top + "px";
  const editor = $(".ed");
  if (top < editor.scrollTop + 10 || top > editor.scrollTop + editor.clientHeight - 40)
    editor.scrollTop = Math.max(0, top - 60);
}
/** Stops the program that is running and shows a message. */
function gcseStop(message) {
  if (gcseRun) clearTimeout(gcseRun.timer);
  gcseRun = null;
  $("#cform").hidden = true;
  highlightLine(0);
  if (isGcse) {
    draw();
    if (message) setStatus(message);
  }
}
/** The code in the code editor, with Windows line endings removed. */
const codeText = () => $("#code").value.replace(/\r\n?/g, "\n");
/** Starts running the code (mode "code") or the flowchart (mode "chart"), optionally one step at a time. */
function gcseStart(mode, stepping) {
  gcseStop();
  $("#con").textContent = "";
  traceTable = { cols: [], rows: [] };
  let charts;
  try {
    if (mode == "code") {
      const src = codeText(),
        parsed = parsePython(src);
      charts = codeToCharts(parsed, src).charts;
    } else charts = allCharts();
  } catch (error) {
    pyEnv = { mode };
    gcseError(error, mode);
    traceRender();
    return false;
  }
  if (!charts.Main) {
    consoleAdd("The main program needs a Start block.\n", "ce");
    return false;
  }
  makePyEnv(charts, mode);
  gcseRun = {
    mode,
    it: runChart("Main", []),
    ch: "Main",
    cur: null,
    ln: 0,
    pend: undefined,
    wait: false,
    timer: null,
    steps: 0,
    fin: false,
    err: false,
    single: !!stepping,
  };
  traceRender();
  setStatus(mode == "code" ? "Running the code…" : "Running the flowchart…");
  if (!stepping) gcsePump(false);
  return true;
}
/** Runs one step of the code or flowchart. */
function gcseStep(mode) {
  if (!gcseRun || gcseRun.fin || gcseRun.mode != mode) {
    if (!gcseStart(mode, true)) return;
  }
  if (!gcseRun.wait) gcsePump(true);
}
/** Runs the program for a while, then shows the current block and waits for the next tick (or for input). */
function gcsePump(single) {
  if (!gcseRun || gcseRun.wait || gcseRun.fin) return;
  gcseRun.single = single;
  clearTimeout(gcseRun.timer);
  let stepsThisTick = 0;
  try {
    for (;;) {
      const step = gcseRun.it.next(gcseRun.pend);
      gcseRun.pend = undefined;
      if (step.done) {
        gcseDone();
        return;
      }
      const event = step.value;
      if (event.input !== undefined) {
        gcseRun.wait = true;
        gcseShow();
        askForInput(event.input);
        return;
      }
      gcseRun.ch = event.ch;
      gcseRun.cur = event.id;
      gcseRun.ln = event.ln || 0;
      if (++gcseRun.steps > 300000)
        throw new PyError(
          "Stopped",
          "the program ran for a very long time - is there a loop that never ends?",
        );
      stepsThisTick++;
      /* When stepping through code, skip the Start and End blocks, which have no line to show. */
      if (single && gcseRun.mode == "code" && !gcseRun.ln) continue;
      const fastMode = runSpeed() >= 4;
      if (single || !fastMode || stepsThisTick >= 400) {
        gcseShow();
        if (!single)
          gcseRun.timer = setTimeout(
            () => gcsePump(false),
            fastMode ? 0 : Math.round(650 / runSpeed()),
          );
        return;
      }
    }
  } catch (error) {
    gcseError(error, gcseRun.mode);
  }
}
/** Shows where the program is: redraws the flowchart, highlights the current line and scrolls the current block into view. */
function gcseShow() {
  if (!gcseRun) return;
  draw();
  highlightLine(gcseRun.mode == "code" ? gcseRun.ln : 0);
  traceRender();
  if (gcseRun.mode == "chart") {
    const current = document.querySelector("#svg .nd.cur"),
      canvas = $("#cv");
    if (current) {
      const blockRect = current.getBoundingClientRect(),
        canvasRect = canvas.getBoundingClientRect();
      if (
        blockRect.top < canvasRect.top ||
        blockRect.bottom > canvasRect.bottom ||
        blockRect.left < canvasRect.left ||
        blockRect.right > canvasRect.right
      ) {
        canvas.scrollTop += blockRect.top - canvasRect.top - canvasRect.height / 3;
        canvas.scrollLeft += blockRect.left - canvasRect.left - canvasRect.width / 3;
      }
    }
  }
}
/** Called when the program finishes. */
function gcseDone() {
  gcseRun.fin = true;
  clearTimeout(gcseRun.timer);
  consoleNewline();
  consoleAdd("Program finished.\n", "cn");
  highlightLine(0);
  draw();
  traceRender();
  setStatus("Finished.");
}
/** Turns the browser's own "too big" errors into Python-style errors a student can understand. */
function friendlyJsError(error) {
  if (error instanceof RangeError) {
    if (/call stack/i.test(error.message))
      return new PyError("RecursionError", "maximum recursion depth exceeded");
    return new PyError("MemoryError", "a string or list got too big to store");
  }
  return error;
}
/** Friendly names for the app's own error types. */
const ERROR_NAMES = { NotSupported: "Not supported yet", FlowchartError: "Flowchart problem" };
/** Shows an error in the console, with its line or block highlighted, in student-friendly words. */
function gcseError(error, mode) {
  if (gcseRun) {
    gcseRun.fin = true;
    gcseRun.err = true;
    clearTimeout(gcseRun.timer);
  }
  $("#cform").hidden = true;
  error = friendlyJsError(error);
  const errorType = error instanceof PyError ? error.t : "Error";
  let where = "";
  if (mode == "chart" && pyEnv && pyEnv.where) {
    where = ` (in the block “${gcseBlockLines(pyEnv.where.n).join(" ")}”${pyEnv.where.ch != "Main" ? " of " + pyEnv.where.ch : ""})`;
  }
  const hasLine =
    error instanceof PyError &&
    ["SyntaxError", "IndentationError", "NotSupported"].includes(error.t);
  const line = mode == "code" ? (hasLine ? error.ln : (gcseRun && gcseRun.ln) || error.ln) : 0;
  if (mode == "code" && line) where = ` on line ${line}`;
  consoleNewline();
  consoleAdd(`${ERROR_NAMES[errorType] || errorType}${where}: ${error.message}\n`, "ce");
  highlightLine(line, true);
  if (isGcse) draw();
  traceRender();
  setStatus(errorType == "Stopped" ? "Stopped." : "There's a problem - see the console.");
}

/* ---- block text ---- */
/** Splits text into lines of at most maxChars characters, breaking at spaces. */
function wrapOneLine(text, maxChars) {
  const out = [];
  let line = "";
  for (let word of text.split(" ")) {
    while (word.length > maxChars) {
      if (line) {
        out.push(line);
        line = "";
      }
      out.push(word.slice(0, maxChars));
      word = word.slice(maxChars);
    }
    if (!line) line = word;
    else if ((line + " " + word).length <= maxChars) line += " " + word;
    else {
      out.push(line);
      line = word;
    }
  }
  if (line || !out.length) out.push(line);
  return out;
}
/** Wraps several lines of text and cuts the result to maxLines, adding … if it had to cut. */
function wrapLines(lines, maxChars, maxLines) {
  let wrapped = lines.flatMap((line) => wrapOneLine(line, maxChars));
  if (wrapped.length > maxLines) {
    wrapped = wrapped.slice(0, maxLines);
    wrapped[maxLines - 1] = wrapped[maxLines - 1].slice(0, maxChars - 1) + "…";
  }
  return wrapped;
}
/** The lines of text shown inside a GCSE block. */
function gcseBlockLines(block) {
  const text = (block.tx || "").trim();
  if (block.t == "gT") return wrapLines([text || (block.e ? "End" : "Start")], 22, 3);
  if (block.t == "gD") return wrapLines([(text.replace(/\?\s*$/, "") || "…") + "?"], 15, 4);
  const blockText = text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
  return wrapLines(blockText.length ? blockText : ["…"], 22, 8);
}
/** Adds a new GCSE block of the given kind to the canvas. */
function gcseAddBlock(kind) {
  const type = { term: "gT", out: "gIO", dec: "gD", wait: "gP", sub: "gS", file: "gF" }[kind],
    canvas = $("#cv"),
    hasStart = chartList().some((chart) => chart.name == "Main");
  const firstSub = (chartList().find((chart) => chart.name != "Main") || { name: "myFunction" })
    .name;
  const text = {
    gT: hasStart ? "End" : "Start",
    gIO: 'print("Hello")',
    gP: "x = 0",
    gD: "x > 0",
    gS: firstSub + "()",
    gF: 'f = open("data.txt", "r")',
  }[type];
  const newId = "n" + Date.now().toString(36),
    block = {
      id: newId,
      t: type,
      tx: text,
      x: Math.round((canvas.scrollLeft + 20 + (flow.n.length % 5) * 20) / 10) * 10,
      y: Math.round((canvas.scrollTop + 40 + (flow.n.length % 5) * 20) / 10) * 10,
    };
  if (type == "gT" && hasStart) block.e = 1;
  flow.n.push(block);
  selectedId = newId;
  selectedIds = new Set([newId]);
  draw();
  showInspector();
}
/** Fills the block edit pop-up for a GCSE block: a text box for its code, plus Start/End and Yes-side options. */
function gcseInspector(block, panel) {
  const placeholder = {
      gP: "e.g. total = total + x",
      gIO: 'e.g. print("Hi") or name = input("Name? ")',
      gS: "e.g. result = add(a, b)",
      gD: "e.g. x > 5",
      gF: 'e.g. f = open("scores.txt", "r") or line = f.readline() or f.close()',
      gT: block.e ? "End, or return x" : "Start, or name(params) for a subroutine",
    }[block.t],
    multiline = block.t == "gP" || block.t == "gIO" || block.t == "gS" || block.t == "gF";
  panel.innerHTML =
    `<span class="mut">${BLOCK_KIND_NAMES[block.t]}</span>` +
    (block.t == "gT"
      ? `<select id="gte" aria-label="Start or End"><option value="0"${block.e ? "" : " selected"}>Start</option><option value="1"${block.e ? " selected" : ""}>End</option></select>`
      : "") +
    (multiline
      ? `<textarea id="gtx" rows="${Math.min(6, Math.max(1, (block.tx || "").split("\n").length))}" spellcheck="false" placeholder="${escapeHtml(placeholder)}" aria-label="Block text">${escapeHtml(block.tx || "")}</textarea>`
      : `<input type="text" id="gtx" value="${escapeHtml(block.tx || "")}" placeholder="${escapeHtml(placeholder)}" spellcheck="false" aria-label="Block text" class="gtxi">${block.t == "gD" ? "?" : ""}`) +
    (block.t == "gD"
      ? `<span class="nl"></span><span class="mut">Yes arrow leaves from the</span> <select id="ifl" aria-label="Side the Yes arrow leaves from"><option value="0"${block.fl ? "" : " selected"}>bottom</option><option value="1"${block.fl ? " selected" : ""}>right</option></select>`
      : "") +
    `<button id="idel">Delete block</button>`;
  const textBox = $("#gtx");
  textBox.oninput = () => {
    block.tx = textBox.value;
    if (textBox.tagName == "TEXTAREA")
      textBox.rows = Math.min(6, Math.max(1, textBox.value.split("\n").length));
    draw();
  };
  const endSelect = $("#gte");
  if (endSelect)
    endSelect.onchange = () => {
      if (endSelect.value == "1") block.e = 1;
      else delete block.e;
      if (block.e && /^start$/i.test(block.tx || "")) block.tx = "End";
      if (!block.e && /^end$/i.test(block.tx || "")) block.tx = "Start";
      if (block.e) flow.e = flow.e.filter((edge) => edge.f != block.id);
      draw();
      gcseInspector(block, panel);
    };
  const flipSelect = $("#ifl");
  if (flipSelect)
    flipSelect.onchange = () => {
      block.fl = flipSelect.value == "1";
      draw();
    };
  $("#idel").onclick = () => deleteBlock(block.id);
}

/* ---- syntax highlighting ---- */
const HIGHLIGHT_KEYWORDS =
    /^(and|as|assert|async|await|break|class|continue|def|del|elif|else|except|finally|for|from|global|if|import|in|is|lambda|nonlocal|not|or|pass|raise|return|try|while|with|yield)$/,
  /** Python constants, coloured in the code editor. */
  HIGHLIGHT_CONSTANTS = /^(True|False|None)$/,
  /** Built-in Python functions, coloured in the code editor. */
  HIGHLIGHT_BUILTINS = new Set([
    "print",
    "input",
    "int",
    "float",
    "str",
    "len",
    "range",
    "round",
    "abs",
    "min",
    "max",
    "sum",
    "list",
    "bool",
    "type",
    "enumerate",
    "zip",
    "sorted",
    "reversed",
    "ord",
    "chr",
    "tuple",
    "dict",
    "pow",
    "open",
    "set",
    "isinstance",
    "divmod",
  ]);
/** Adds syntax colours to Python code for the code editor. */
function highlightPython(src) {
  const TOKEN_RE =
    /(#[^\n]*)|((?:[rRbBfFuU]{1,2})?(?:"""[\s\S]*?(?:"""|$(?![\s\S]))|'''[\s\S]*?(?:'''|$(?![\s\S]))|"(?:\\.|[^"\\\n])*(?:"|$)|'(?:\\.|[^'\\\n])*(?:'|$)))|(\b\d[\d_]*(?:\.\d*)?(?:[eE][-+]?\d+)?\b)|([A-Za-z_][\w]*)|([\s\S])/gm;
  let out = "",
    prev = "",
    match;
  while ((match = TOKEN_RE.exec(src))) {
    if (match[1]) out += `<span class="hc">${escapeHtml(match[1])}</span>`;
    else if (match[2]) out += `<span class="hs">${escapeHtml(match[2])}</span>`;
    else if (match[3]) out += `<span class="hn">${escapeHtml(match[3])}</span>`;
    else if (match[4]) {
      const word = match[4];
      out += HIGHLIGHT_KEYWORDS.test(word)
        ? `<span class="hk">${word}</span>`
        : HIGHLIGHT_CONSTANTS.test(word)
          ? `<span class="hb">${word}</span>`
          : prev == "def"
            ? `<span class="hf">${word}</span>`
            : HIGHLIGHT_BUILTINS.has(word) &&
                /^\s*\(/.test(src.slice(TOKEN_RE.lastIndex, TOKEN_RE.lastIndex + 20))
              ? `<span class="hb">${word}</span>`
              : word;
      prev = word;
    } else {
      out += escapeHtml(match[5]);
      if (!/\s/.test(match[5])) prev = "";
    }
  }
  return out + "\n";
}
