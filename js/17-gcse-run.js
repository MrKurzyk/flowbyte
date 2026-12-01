/* FlowByte: GCSE: trace table, console, running and stepping, block text and syntax highlighting. */

/* ---- trace + console ---- */
let TR = { cols: [], rows: [] };
function trAdd(c, v) {
  if (c != "OUTPUT" && !TR.cols.includes(c)) TR.cols.push(c);
  const ln = grun ? grun.ln : 0;
  let l = TR.rows[TR.rows.length - 1];
  if (!l || c in l.cells) TR.rows.push((l = { ln, cells: {} }));
  l.cells[c] = v;
  if (TR.rows.length > 3000) TR.rows.shift();
}
function trRender() {
  const el = $("#trace");
  if (!TR.rows.length) {
    el.innerHTML = `<p class="mut" style="padding:8px 10px;margin:0">Run the program to fill in the trace table.</p>`;
    return;
  }
  const showLn = ENV && ENV.mode == "code",
    cols = [...TR.cols, "OUTPUT"],
    rows = TR.rows.slice(-300);
  el.innerHTML = `<table><thead><tr>${showLn ? "<th>Line</th>" : ""}${cols.map((c) => `<th>${esc(c == "OUTPUT" ? "Output" : c)}</th>`).join("")}</tr></thead><tbody>${rows.map((r) => `<tr>${showLn ? `<td>${r.ln || ""}</td>` : ""}${cols.map((c) => `<td>${c in r.cells ? esc(r.cells[c]) : ""}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
  el.scrollTop = el.scrollHeight;
}
function conAdd(t, cls) {
  const c = $("#con"),
    s = document.createElement("span");
  if (cls) s.className = cls;
  s.textContent = t;
  c.append(s);
  c.scrollTop = c.scrollHeight;
}
const conNL = () => {
  const t = $("#con").textContent;
  if (t && !t.endsWith("\n")) conAdd("\n");
};
function conAsk(pr) {
  if (pr) conAdd(pr);
  const f = $("#cform");
  f.hidden = false;
  $("#cin").value = "";
  $("#cin").focus();
}
function gEnv(charts, mode) {
  ENV = {
    charts,
    mode,
    G: { __name__: "__main__" },
    depth: 0,
    where: null,
    out: (t) => {
      conAdd(t);
      trAdd("OUTPUT", t.replace(/\n$/, ""));
    },
    set: (F, k, v) =>
      trAdd(F.fn ? `${k} (${F.fn})` : k, v === "" ? '""' : typeof v == "string" ? v : pstr(v)),
  };
  if (mode == "code")
    for (const st of charts._imp || []) {
      if (st.from) {
        for (const [a, al] of st.star ? MODS[st.from].map((a) => [a, a]) : st.names)
          ENV.G[al] = modAttr(st.from, a);
      } else for (const [m, al] of st.mods) ENV.G[al] = new PyMod(m);
    }
}

/* ---- running ---- */
function hlLine(ln, err) {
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
function gStop(msg) {
  if (grun) clearTimeout(grun.timer);
  grun = null;
  $("#cform").hidden = true;
  hlLine(0);
  if (GC) {
    draw();
    if (msg) st(msg);
  }
}
const codeSrc = () => $("#code").value.replace(/\r\n?/g, "\n");
function gStart(mode, stepping) {
  gStop();
  $("#con").textContent = "";
  TR = { cols: [], rows: [] };
  let charts;
  try {
    if (mode == "code") {
      const src = codeSrc(),
        P = pyParse(src);
      charts = genCharts(P, src).charts;
    } else charts = allCharts();
  } catch (e) {
    ENV = { mode };
    gErr(e, mode);
    trRender();
    return false;
  }
  if (!charts.Main) {
    conAdd("The main program needs a Start block.\n", "ce");
    return false;
  }
  gEnv(charts, mode);
  grun = {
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
  trRender();
  st(mode == "code" ? "Running the code…" : "Running the flowchart…");
  if (!stepping) gPump(false);
  return true;
}
function gStep(mode) {
  if (!grun || grun.fin || grun.mode != mode) {
    if (!gStart(mode, true)) return;
  }
  if (!grun.wait) gPump(true);
}
function gPump(single) {
  if (!grun || grun.wait || grun.fin) return;
  grun.single = single;
  clearTimeout(grun.timer);
  let n = 0;
  try {
    for (;;) {
      const r = grun.it.next(grun.pend);
      grun.pend = undefined;
      if (r.done) {
        gDone();
        return;
      }
      const v = r.value;
      if (v.input !== undefined) {
        grun.wait = true;
        gShow();
        conAsk(v.input);
        return;
      }
      grun.ch = v.ch;
      grun.cur = v.id;
      grun.ln = v.ln || 0;
      if (++grun.steps > 300000)
        throw new PyErr(
          "Stopped",
          "the program ran for a very long time - is there a loop that never ends?",
        );
      n++;
      const fast = spd() >= 4;
      if (single || !fast || n >= 400) {
        gShow();
        if (!single)
          grun.timer = setTimeout(() => gPump(false), fast ? 0 : Math.round(650 / spd()));
        return;
      }
    }
  } catch (e) {
    gErr(e, grun.mode);
  }
}
function gShow() {
  if (!grun) return;
  draw();
  hlLine(grun.mode == "code" ? grun.ln : 0);
  trRender();
  if (grun.mode == "chart") {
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
function gDone() {
  grun.fin = true;
  clearTimeout(grun.timer);
  conNL();
  conAdd("Program finished.\n", "cn");
  hlLine(0);
  draw();
  trRender();
  st("Finished.");
}
const ERRN = { NotSupported: "Not supported yet", FlowchartError: "Flowchart problem" };
function gErr(e, mode) {
  if (grun) {
    grun.fin = true;
    grun.err = true;
    clearTimeout(grun.timer);
  }
  $("#cform").hidden = true;
  const t = e instanceof PyErr ? e.t : "Error";
  let where = "";
  if (mode == "chart" && ENV && ENV.where) {
    where = ` (in the block “${gLines(ENV.where.n).join(" ")}”${ENV.where.ch != "Main" ? " of " + ENV.where.ch : ""})`;
  }
  const pe =
    e instanceof PyErr && ["SyntaxError", "IndentationError", "NotSupported"].includes(e.t);
  const ln = mode == "code" ? (pe ? e.ln : (grun && grun.ln) || e.ln) : 0;
  if (mode == "code" && ln) where = ` on line ${ln}`;
  conNL();
  conAdd(`${ERRN[t] || t}${where}: ${e.message}\n`, "ce");
  hlLine(ln, true);
  if (GC) draw();
  trRender();
  st(t == "Stopped" ? "Stopped." : "There's a problem - see the console.");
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
function wrapL(arr, max, maxL) {
  let r = arr.flatMap((l) => wrapOne(l, max));
  if (r.length > maxL) {
    r = r.slice(0, maxL);
    r[maxL - 1] = r[maxL - 1].slice(0, max - 1) + "…";
  }
  return r;
}
function gLines(n) {
  const t = (n.tx || "").trim();
  if (n.t == "gT") return wrapL([t || (n.e ? "End" : "Start")], 22, 3);
  if (n.t == "gD") return wrapL([(t.replace(/\?\s*$/, "") || "…") + "?"], 15, 4);
  const ls = t
    .split("\n")
    .map((x) => x.trim())
    .filter(Boolean);
  return wrapL(ls.length ? ls : ["…"], 22, 8);
}
function gAdd(k) {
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
      x: Math.round((cv.scrollLeft + 20 + (S.n.length % 5) * 20) / 10) * 10,
      y: Math.round((cv.scrollTop + 40 + (S.n.length % 5) * 20) / 10) * 10,
    };
  if (t == "gT" && hasStart) n.e = 1;
  S.n.push(n);
  sel = id;
  ms = new Set([id]);
  draw();
  insp();
}
function gInsp(n, el) {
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
    `<span class="mut">${KN[n.t]}</span>` +
    (n.t == "gT"
      ? `<select id="gte" aria-label="Start or End"><option value="0"${n.e ? "" : " selected"}>Start</option><option value="1"${n.e ? " selected" : ""}>End</option></select>`
      : "") +
    (ta
      ? `<textarea id="gtx" rows="${Math.min(6, Math.max(1, (n.tx || "").split("\n").length))}" spellcheck="false" placeholder="${esc(ph)}" aria-label="Block text">${esc(n.tx || "")}</textarea>`
      : `<input type="text" id="gtx" value="${esc(n.tx || "")}" placeholder="${esc(ph)}" spellcheck="false" aria-label="Block text" class="gtxi">${n.t == "gD" ? "?" : ""}`) +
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
      if (n.e) S.e = S.e.filter((x) => x.f != n.id);
      draw();
      gInsp(n, el);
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
const HKW =
    /^(and|as|assert|async|await|break|class|continue|def|del|elif|else|except|finally|for|from|global|if|import|in|is|lambda|nonlocal|not|or|pass|raise|return|try|while|with|yield)$/,
  HCONST = /^(True|False|None)$/,
  HBI = new Set([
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
function pyHi(src) {
  const re =
    /(#[^\n]*)|((?:[rRbBfFuU]{1,2})?(?:"""[\s\S]*?(?:"""|$(?![\s\S]))|'''[\s\S]*?(?:'''|$(?![\s\S]))|"(?:\\.|[^"\\\n])*(?:"|$)|'(?:\\.|[^'\\\n])*(?:'|$)))|(\b\d[\d_]*(?:\.\d*)?(?:[eE][-+]?\d+)?\b)|([A-Za-z_][\w]*)|([\s\S])/gm;
  let out = "",
    prev = "",
    m;
  while ((m = re.exec(src))) {
    if (m[1]) out += `<span class="hc">${esc(m[1])}</span>`;
    else if (m[2]) out += `<span class="hs">${esc(m[2])}</span>`;
    else if (m[3]) out += `<span class="hn">${esc(m[3])}</span>`;
    else if (m[4]) {
      const w = m[4];
      out += HKW.test(w)
        ? `<span class="hk">${w}</span>`
        : HCONST.test(w)
          ? `<span class="hb">${w}</span>`
          : prev == "def"
            ? `<span class="hf">${w}</span>`
            : HBI.has(w) && /^\s*\(/.test(src.slice(re.lastIndex, re.lastIndex + 20))
              ? `<span class="hb">${w}</span>`
              : w;
      prev = w;
    } else {
      out += esc(m[5]);
      if (!/\s/.test(m[5])) prev = "";
    }
  }
  return out + "\n";
}
