/* FlowByte: GCSE: trace table, console, running and stepping, block text and syntax highlighting. */

/* ---- trace + console ---- */
let traceTable = { cols: [], rows: [] };
function traceAdd(c, v) {
  if (c != "OUTPUT" && !traceTable.cols.includes(c)) traceTable.cols.push(c);
  const ln = gcseRun ? gcseRun.ln : 0;
  let l = traceTable.rows[traceTable.rows.length - 1];
  if (!l || c in l.cells) traceTable.rows.push((l = { ln, cells: {} }));
  l.cells[c] = v;
  if (traceTable.rows.length > 3000) traceTable.rows.shift();
}
function traceRender() {
  const el = $("#trace");
  if (!traceTable.rows.length) {
    el.innerHTML = `<p class="mut" style="padding:8px 10px;margin:0">Run the program to fill in the trace table.</p>`;
    return;
  }
  const showLn = pyEnv && pyEnv.mode == "code",
    cols = [...traceTable.cols, "OUTPUT"],
    rows = traceTable.rows.slice(-300);
  el.innerHTML = `<table><thead><tr>${showLn ? "<th>Line</th>" : ""}${cols.map((c) => `<th>${escapeHtml(c == "OUTPUT" ? "Output" : c)}</th>`).join("")}</tr></thead><tbody>${rows.map((r) => `<tr>${showLn ? `<td>${r.ln || ""}</td>` : ""}${cols.map((c) => `<td>${c in r.cells ? escapeHtml(r.cells[c]) : ""}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
  el.scrollTop = el.scrollHeight;
}
function consoleAdd(t, cls) {
  const c = $("#con"),
    s = document.createElement("span");
  if (cls) s.className = cls;
  s.textContent = t;
  c.append(s);
  c.scrollTop = c.scrollHeight;
}
const consoleNewline = () => {
  const t = $("#con").textContent;
  if (t && !t.endsWith("\n")) consoleAdd("\n");
};
function consoleAsk(pr) {
  if (pr) consoleAdd(pr);
  const f = $("#cform");
  f.hidden = false;
  $("#cin").value = "";
  $("#cin").focus();
}
function makePyEnv(charts, mode) {
  pyEnv = {
    charts,
    mode,
    G: { __name__: "__main__" },
    depth: 0,
    where: null,
    out: (t) => {
      consoleAdd(t);
      traceAdd("OUTPUT", t.replace(/\n$/, ""));
    },
    set: (F, k, v) =>
      traceAdd(F.fn ? `${k} (${F.fn})` : k, v === "" ? '""' : typeof v == "string" ? v : pyStr(v)),
  };
  if (mode == "code")
    for (const st of charts._imp || []) {
      if (st.from) {
        for (const [a, al] of st.star ? MODULES[st.from].map((a) => [a, a]) : st.names)
          pyEnv.G[al] = modAttr(st.from, a);
      } else for (const [m, al] of st.mods) pyEnv.G[al] = new PyMod(m);
    }
}

/* ---- running ---- */
function highlightLine(ln, err) {
  const h = $("#hl");
  if (!ln) {
    h.hidden = true;
    return;
  }
  h.hidden = false;
  h.classList.toggle("err", !!err);
  const y = 8 + (ln - 1) * 20;
  h.style.top = y + "px";
  const ed = $(".ed");
  if (y < ed.scrollTop + 10 || y > ed.scrollTop + ed.clientHeight - 40)
    ed.scrollTop = Math.max(0, y - 60);
}
function gcseStop(msg) {
  if (gcseRun) clearTimeout(gcseRun.timer);
  gcseRun = null;
  $("#cform").hidden = true;
  highlightLine(0);
  if (isGcse) {
    draw();
    if (msg) setStatus(msg);
  }
}
const codeSrc = () => $("#code").value.replace(/\r\n?/g, "\n");
function gcseStart(mode, stepping) {
  gcseStop();
  $("#con").textContent = "";
  traceTable = { cols: [], rows: [] };
  let charts;
  try {
    if (mode == "code") {
      const src = codeSrc(),
        P = parsePython(src);
      charts = codeToCharts(P, src).charts;
    } else charts = allCharts();
  } catch (e) {
    pyEnv = { mode };
    gcseError(e, mode);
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
function gcseStep(mode) {
  if (!gcseRun || gcseRun.fin || gcseRun.mode != mode) {
    if (!gcseStart(mode, true)) return;
  }
  if (!gcseRun.wait) gcsePump(true);
}
function gcsePump(single) {
  if (!gcseRun || gcseRun.wait || gcseRun.fin) return;
  gcseRun.single = single;
  clearTimeout(gcseRun.timer);
  let n = 0;
  try {
    for (;;) {
      const r = gcseRun.it.next(gcseRun.pend);
      gcseRun.pend = undefined;
      if (r.done) {
        gcseDone();
        return;
      }
      const v = r.value;
      if (v.input !== undefined) {
        gcseRun.wait = true;
        gcseShow();
        consoleAsk(v.input);
        return;
      }
      gcseRun.ch = v.ch;
      gcseRun.cur = v.id;
      gcseRun.ln = v.ln || 0;
      if (++gcseRun.steps > 300000)
        throw new PyError(
          "Stopped",
          "the program ran for a very long time - is there a loop that never ends?",
        );
      n++;
      const fast = spd() >= 4;
      if (single || !fast || n >= 400) {
        gcseShow();
        if (!single)
          gcseRun.timer = setTimeout(() => gcsePump(false), fast ? 0 : Math.round(650 / spd()));
        return;
      }
    }
  } catch (e) {
    gcseError(e, gcseRun.mode);
  }
}
function gcseShow() {
  if (!gcseRun) return;
  draw();
  highlightLine(gcseRun.mode == "code" ? gcseRun.ln : 0);
  traceRender();
  if (gcseRun.mode == "chart") {
    const el = document.querySelector("#svg .nd.cur"),
      cv = $("#cv");
    if (el) {
      const b = el.getBoundingClientRect(),
        c = cv.getBoundingClientRect();
      if (b.top < c.top || b.bottom > c.bottom || b.left < c.left || b.right > c.right) {
        cv.scrollTop += b.top - c.top - c.height / 3;
        cv.scrollLeft += b.left - c.left - c.width / 3;
      }
    }
  }
}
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
const ERROR_NAMES = { NotSupported: "Not supported yet", FlowchartError: "Flowchart problem" };
function gcseError(e, mode) {
  if (gcseRun) {
    gcseRun.fin = true;
    gcseRun.err = true;
    clearTimeout(gcseRun.timer);
  }
  $("#cform").hidden = true;
  const t = e instanceof PyError ? e.t : "Error";
  let where = "";
  if (mode == "chart" && pyEnv && pyEnv.where) {
    where = ` (in the block “${gcseBlockLines(pyEnv.where.n).join(" ")}”${pyEnv.where.ch != "Main" ? " of " + pyEnv.where.ch : ""})`;
  }
  const pe =
    e instanceof PyError && ["SyntaxError", "IndentationError", "NotSupported"].includes(e.t);
  const ln = mode == "code" ? (pe ? e.ln : (gcseRun && gcseRun.ln) || e.ln) : 0;
  if (mode == "code" && ln) where = ` on line ${ln}`;
  consoleNewline();
  consoleAdd(`${ERROR_NAMES[t] || t}${where}: ${e.message}\n`, "ce");
  highlightLine(ln, true);
  if (isGcse) draw();
  traceRender();
  setStatus(t == "Stopped" ? "Stopped." : "There's a problem - see the console.");
}

/* ---- block text ---- */
function wrapOne(t, max) {
  const out = [];
  let line = "";
  for (let w of t.split(" ")) {
    while (w.length > max) {
      if (line) {
        out.push(line);
        line = "";
      }
      out.push(w.slice(0, max));
      w = w.slice(max);
    }
    if (!line) line = w;
    else if ((line + " " + w).length <= max) line += " " + w;
    else {
      out.push(line);
      line = w;
    }
  }
  if (line || !out.length) out.push(line);
  return out;
}
function wrapLines(arr, max, maxL) {
  let r = arr.flatMap((l) => wrapOne(l, max));
  if (r.length > maxL) {
    r = r.slice(0, maxL);
    r[maxL - 1] = r[maxL - 1].slice(0, max - 1) + "…";
  }
  return r;
}
function gcseBlockLines(n) {
  const t = (n.tx || "").trim();
  if (n.t == "gT") return wrapLines([t || (n.e ? "End" : "Start")], 22, 3);
  if (n.t == "gD") return wrapLines([(t.replace(/\?\s*$/, "") || "…") + "?"], 15, 4);
  const ls = t
    .split("\n")
    .map((x) => x.trim())
    .filter(Boolean);
  return wrapLines(ls.length ? ls : ["…"], 22, 8);
}
function gcseAddBlock(k) {
  const t = { term: "gT", out: "gIO", dec: "gD", wait: "gP", sub: "gS", file: "gF" }[k],
    cv = $("#cv"),
    hasStart = chartList().some((c) => c.name == "Main");
  const fn = (chartList().find((c) => c.name != "Main") || { name: "myFunction" }).name;
  const tx = {
    gT: hasStart ? "End" : "Start",
    gIO: 'print("Hello")',
    gP: "x = 0",
    gD: "x > 0",
    gS: fn + "()",
    gF: 'f = open("data.txt", "r")',
  }[t];
  const id = "n" + Date.now().toString(36),
    n = {
      id,
      t,
      tx,
      x: Math.round((cv.scrollLeft + 20 + (flow.n.length % 5) * 20) / 10) * 10,
      y: Math.round((cv.scrollTop + 40 + (flow.n.length % 5) * 20) / 10) * 10,
    };
  if (t == "gT" && hasStart) n.e = 1;
  flow.n.push(n);
  selectedId = id;
  selectedIds = new Set([id]);
  draw();
  showInspector();
}
function gcseInspector(n, el) {
  const ph = {
      gP: "e.g. total = total + x",
      gIO: 'e.g. print("Hi") or name = input("Name? ")',
      gS: "e.g. result = add(a, b)",
      gD: "e.g. x > 5",
      gF: 'e.g. f = open("scores.txt", "r") or line = f.readline() or f.close()',
      gT: n.e ? "End, or return x" : "Start, or name(params) for a subroutine",
    }[n.t],
    ta = n.t == "gP" || n.t == "gIO" || n.t == "gS" || n.t == "gF";
  el.innerHTML =
    `<span class="mut">${BLOCK_KIND_NAMES[n.t]}</span>` +
    (n.t == "gT"
      ? `<select id="gte" aria-label="Start or End"><option value="0"${n.e ? "" : " selected"}>Start</option><option value="1"${n.e ? " selected" : ""}>End</option></select>`
      : "") +
    (ta
      ? `<textarea id="gtx" rows="${Math.min(6, Math.max(1, (n.tx || "").split("\n").length))}" spellcheck="false" placeholder="${escapeHtml(ph)}" aria-label="Block text">${escapeHtml(n.tx || "")}</textarea>`
      : `<input type="text" id="gtx" value="${escapeHtml(n.tx || "")}" placeholder="${escapeHtml(ph)}" spellcheck="false" aria-label="Block text" class="gtxi">${n.t == "gD" ? "?" : ""}`) +
    (n.t == "gD"
      ? `<span class="nl"></span><span class="mut">Yes arrow leaves from the</span> <select id="ifl" aria-label="Side the Yes arrow leaves from"><option value="0"${n.fl ? "" : " selected"}>bottom</option><option value="1"${n.fl ? " selected" : ""}>right</option></select>`
      : "") +
    `<button id="idel">Delete block</button>`;
  const t = $("#gtx");
  t.oninput = () => {
    n.tx = t.value;
    if (t.tagName == "TEXTAREA") t.rows = Math.min(6, Math.max(1, t.value.split("\n").length));
    draw();
  };
  const e = $("#gte");
  if (e)
    e.onchange = () => {
      if (e.value == "1") n.e = 1;
      else delete n.e;
      if (n.e && /^start$/i.test(n.tx || "")) n.tx = "End";
      if (!n.e && /^end$/i.test(n.tx || "")) n.tx = "Start";
      if (n.e) flow.e = flow.e.filter((x) => x.f != n.id);
      draw();
      gcseInspector(n, el);
    };
  const f = $("#ifl");
  if (f)
    f.onchange = () => {
      n.fl = f.value == "1";
      draw();
    };
  $("#idel").onclick = () => delNode(n.id);
}

/* ---- syntax highlighting ---- */
const HL_KEYWORDS =
    /^(and|as|assert|async|await|break|class|continue|def|del|elif|else|except|finally|for|from|global|if|import|in|is|lambda|nonlocal|not|or|pass|raise|return|try|while|with|yield)$/,
  HL_CONSTANTS = /^(True|False|None)$/,
  HL_BUILTINS = new Set([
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
function highlightPython(src) {
  const re =
    /(#[^\n]*)|((?:[rRbBfFuU]{1,2})?(?:"""[\s\S]*?(?:"""|$(?![\s\S]))|'''[\s\S]*?(?:'''|$(?![\s\S]))|"(?:\\.|[^"\\\n])*(?:"|$)|'(?:\\.|[^'\\\n])*(?:'|$)))|(\b\d[\d_]*(?:\.\d*)?(?:[eE][-+]?\d+)?\b)|([A-Za-z_][\w]*)|([\s\S])/gm;
  let out = "",
    prev = "",
    m;
  while ((m = re.exec(src))) {
    if (m[1]) out += `<span class="hc">${escapeHtml(m[1])}</span>`;
    else if (m[2]) out += `<span class="hs">${escapeHtml(m[2])}</span>`;
    else if (m[3]) out += `<span class="hn">${escapeHtml(m[3])}</span>`;
    else if (m[4]) {
      const w = m[4];
      out += HL_KEYWORDS.test(w)
        ? `<span class="hk">${w}</span>`
        : HL_CONSTANTS.test(w)
          ? `<span class="hb">${w}</span>`
          : prev == "def"
            ? `<span class="hf">${w}</span>`
            : HL_BUILTINS.has(w) && /^\s*\(/.test(src.slice(re.lastIndex, re.lastIndex + 20))
              ? `<span class="hb">${w}</span>`
              : w;
      prev = w;
    } else {
      out += escapeHtml(m[5]);
      if (!/\s/.test(m[5])) prev = "";
    }
  }
  return out + "\n";
}
