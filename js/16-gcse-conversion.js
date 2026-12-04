/* FlowByte: GCSE: several charts on one canvas, code to flowchart and flowchart to code. */

/* ---- charts on one canvas ---- */
/** The start of every chart on the canvas (the main program and each subprogram), with its name. */
function chartList() {
  const charts = [];
  flow.n.forEach((block) => {
    if (block.t == "start") charts.push({ name: block.nm || "Main", st: block });
    else if (block.t == "gT" && !block.e)
      charts.push({ name: startName(block.tx) || "Main", st: block });
  });
  return charts;
}
/** Every block that can be reached by following arrows from the given block. */
function connectedBlocks(startId) {
  const seen = new Set([startId]),
    queue = [startId];
  while (queue.length) {
    const current = queue.shift();
    flow.e.forEach((edge) => {
      if (edge.f == current && !seen.has(edge.t) && nodeById(edge.t)) {
        seen.add(edge.t);
        queue.push(edge.t);
      }
    });
  }
  return flow.n.filter((block) => seen.has(block.id));
}
/** Older save links kept each subprogram in a separate chart; this puts them all on one canvas, side by side. */
function mergeCharts(saved) {
  const savedCharts = saved.cs || {};
  if (!Object.keys(savedCharts).length && (saved.act || "Main") == "Main") return;
  const everyChart = {
      ...savedCharts,
      [saved.act || "Main"]: { n: saved.n || [], e: saved.e || [] },
    },
    main = everyChart.Main || { n: [], e: [] };
  let blocks = [...main.n],
    edges = [...main.e];
  for (const chartName of Object.keys(everyChart)) {
    if (chartName == "Main") continue;
    const chart = everyChart[chartName];
    if (!chart || !Array.isArray(chart.n)) continue;
    const offsetX = blocks.length
        ? Math.max(...blocks.map((block) => block.x)) + blockWidth + 120
        : 30,
      minX = chart.n.length ? Math.min(...chart.n.map((block) => block.x)) : 0,
      shiftX = Math.round((offsetX - minX) / 10) * 10,
      prefixId = (oldId) => chartName + "~" + oldId;
    chart.n.forEach((block) => {
      const moved = { ...block, id: prefixId(block.id), x: block.x + shiftX };
      if (moved.t == "start") moved.nm = chartName;
      if (moved.t == "gT" && !moved.e && !startName(moved.tx)) moved.tx = chartName + "()";
      blocks.push(moved);
    });
    (chart.e || []).forEach((edge) =>
      edges.push({ ...edge, f: prefixId(edge.f), t: prefixId(edge.t) }),
    );
  }
  saved.n = blocks;
  saved.e = edges;
  saved.cs = {};
  saved.act = "Main";
}
/** Puts a set of charts on the canvas, side by side, with the main program first. */
function placeCharts(charts) {
  const blocks = [],
    edges = [];
  const order = ["Main", ...Object.keys(charts).filter((chartName) => chartName != "Main")];
  for (const name of order) {
    const chart = charts[name];
    if (!chart) continue;
    const offsetX = blocks.length
        ? Math.max(...blocks.map((block) => block.x)) + blockWidth + 140
        : 70,
      minX = chart.n.length ? Math.min(...chart.n.map((block) => block.x)) : 30,
      shiftX = Math.round((offsetX - minX) / 10) * 10;
    chart.n.forEach((block) => blocks.push({ ...block, x: block.x + shiftX }));
    edges.push(...chart.e);
  }
  flow.n = blocks;
  flow.e = edges;
  flow.cs = {};
  flow.act = "Main";
}
/** Draws a labelled frame round each chart when there is more than one. */
function chartFramesSvg() {
  const charts = chartList();
  if (charts.length < 2) return "";
  let svg = "";
  const used = new Set();
  charts.forEach((chart) => {
    const blocks = connectedBlocks(chart.st.id).filter((block) => !used.has(block.id));
    blocks.forEach((block) => used.add(block.id));
    if (!blocks.length) return;
    const left = Math.min(...blocks.map((block) => block.x)) - 16,
      top = Math.max(2, Math.min(...blocks.map((block) => block.y)) - 30),
      right = Math.max(...blocks.map((block) => block.x + blockWidth)) + 16,
      bottom = Math.max(...blocks.map((block) => block.y + blockHeight(block))) + 18;
    const title =
      chart.name == "Main"
        ? "Main program"
        : (isGcse ? "Subroutine: " : "Subprogram: ") +
          (isGcse ? chart.st.tx || chart.name : chart.name);
    svg += `<g class="frm"><rect class="frb" x="${left}" y="${top}" width="${right - left}" height="${bottom - top}" rx="12"/><text class="frt" data-fr="${escapeHtml(chart.st.id)}" x="${left + 10}" y="${top + 16}"><title>Drag to move this whole flowchart</title>${escapeHtml(title)}</text></g>`;
  });
  return svg;
}
/** Adds a new subprogram (KS3) or subroutine (GCSE) to the right of the existing charts. */
function addSubprogram() {
  const names = new Set(chartList().map((chart) => chart.name));
  let number = 1;
  while (names.has("Sub" + number)) number++;
  const subName = "Sub" + number;
  const offsetX = flow.n.length
      ? Math.round((Math.max(...flow.n.map((block) => block.x)) + blockWidth + 120) / 10) * 10
      : 30,
    top = 40,
    startId = "n" + Date.now().toString(36),
    endId = startId + "e";
  if (isGcse)
    flow.n.push(
      { id: startId, t: "gT", tx: subName + "()", x: offsetX, y: top },
      { id: endId, t: "gT", e: 1, tx: "End", x: offsetX, y: top + rowSpacing },
    );
  else
    flow.n.push(
      { id: startId, t: "start", nm: subName, x: offsetX, y: top },
      { id: endId, t: "end", x: offsetX, y: top + rowSpacing },
    );
  flow.e.push({ f: startId, p: "next", t: endId });
  selectedId = startId;
  selectedIds = new Set([startId]);
  draw();
  showInspector();
  const canvas = $("#cv");
  canvas.scrollLeft = Math.max(0, offsetX - 60);
  setStatus(
    isGcse
      ? `New subroutine added on the right. Change "${subName}()" to its name and parameters.`
      : `New subprogram added on the right. Click its Start block to rename it.`,
  );
}

/* ---- code -> flowchart ---- */
/** Turns parsed Python into flowcharts: one chart for the main program and one for each function. Also returns notes to show the user. */
function codeToCharts(parsed, src) {
  const defs = new Set(parsed.body.filter((stmt) => stmt.k == "def").map((stmt) => stmt.name)),
    charts = {},
    notes = new Set(),
    /** The original source text of part of the program. */
    sourceOf = (part) => (part.tx !== undefined ? part.tx : src.slice(part.s, part.e).trim());
  /** True if an expression calls one of the named functions. */
  const isCall = (expr, names) =>
    expr && expr.k == "call" && expr.f.k == "name" && names.includes(expr.f.id);
  /** True if an expression asks for input (input(), or int(input()) and similar). */
  const isInput = (expr) =>
    isCall(expr, ["input"]) ||
    (isCall(expr, ["int", "float", "str"]) &&
      expr.args.length == 1 &&
      isCall(expr.args[0], ["input"]));
  /** True if a statement calls one of the program's own functions. */
  const usesFn = (part) => {
    let found = false;
    (function walk(item) {
      if (!item || found || typeof item != "object") return;
      if (Array.isArray(item)) {
        item.forEach(walk);
        return;
      }
      if (item.k == "call" && item.f.k == "name" && defs.has(item.f.id)) found = true;
      for (const key in item) if (key != "s" && key != "e" && key != "ln") walk(item[key]);
    })(part);
    return found;
  };
  /** Built-in functions and methods that only work out a value, so calling them again changes nothing. */
  const PURE_FUNCTIONS = new Set([
      "len",
      "range",
      "list",
      "str",
      "int",
      "float",
      "abs",
      "min",
      "max",
      "round",
      "sorted",
      "reversed",
      "enumerate",
      "tuple",
      "sum",
      "chr",
      "ord",
      "bool",
    ]),
    PURE_METHODS = new Set([
      "split",
      "upper",
      "lower",
      "strip",
      "lstrip",
      "rstrip",
      "replace",
      "keys",
      "values",
      "items",
      "title",
      "capitalize",
      "copy",
      "count",
      "find",
      "index",
      "join",
      "startswith",
      "endswith",
      "isdigit",
      "isalpha",
    ]);
  /** True if working out an expression could do something (ask for input, read a file, call the program's own function, pick a random number). */
  const hasSideEffects = (expr) => {
    let found = false;
    (function walk(item) {
      if (!item || found || typeof item != "object") return;
      if (Array.isArray(item)) return item.forEach(walk);
      if (item.k == "call") {
        const pure =
          item.f.k == "name"
            ? PURE_FUNCTIONS.has(item.f.id) && !defs.has(item.f.id)
            : item.f.k == "attr" && PURE_METHODS.has(item.f.a);
        if (!pure) {
          found = true;
          return;
        }
      }
      for (const key in item) if (key != "s" && key != "e" && key != "ln") walk(item[key]);
    })(expr);
    return found;
  };
  /** The variable names an expression reads. */
  const namesIn = (expr) => {
    const names = new Set();
    (function walk(item) {
      if (!item || typeof item != "object") return;
      if (Array.isArray(item)) return item.forEach(walk);
      if (item.k == "name") names.add(item.id);
      for (const key in item) if (key != "s" && key != "e" && key != "ln") walk(item[key]);
    })(expr);
    return names;
  };
  /** The variable names that statements (and the blocks inside them) give new values to. */
  const namesAssigned = (stmts) => {
    const names = new Set();
    const addTarget = (target) => {
      if (!target) return;
      if (typeof target == "string") names.add(target);
      else if (Array.isArray(target)) target.forEach(addTarget);
      else if (target.k == "name") names.add(target.id);
      else if (target.k == "tuple" || target.k == "list") target.a.forEach(addTarget);
    };
    (function walk(item) {
      if (!item || typeof item != "object") return;
      if (Array.isArray(item)) return item.forEach(walk);
      if (item.k == "def") return;
      if (item.k == "assign") item.targets.forEach(addTarget);
      if (item.k == "aug") addTarget(item.target);
      if (item.k == "for") addTarget(item.target);
      for (const key in item) if (key != "s" && key != "e" && key != "ln") walk(item[key]);
    })(stmts);
    return names;
  };
  /** True if an expression opens, reads, writes or closes a file. */
  const isFileOp = (expr) =>
    expr &&
    expr.k == "call" &&
    (isCall(expr, ["open"]) ||
      (expr.f.k == "attr" &&
        ["read", "readline", "readlines", "write", "close"].includes(expr.f.a)));
  /** Which kind of block a simple statement becomes: File, Input/Output, Subroutine or Process. */
  const blockTypeFor = (stmt) =>
    (stmt.k == "expr" && isCall(stmt.value, ["print"])) ||
    (stmt.k == "assign" && isInput(stmt.value)) ||
    (stmt.k == "expr" && isFileOp(stmt.value)) ||
    (stmt.k == "assign" && isFileOp(stmt.value))
      ? isFileOp(stmt.value)
        ? "gF"
        : "gIO"
      : usesFn(stmt)
        ? "gS"
        : "gP";
  /** Builds the chart for one function (or the main program), laying the blocks out on a grid. */
  function build(name, body, startTx, startLine) {
    const chart = { n: [], e: [] };
    let counter = 0;
    const idPrefix = (name == "Main" ? "@m" : "@f" + name) + "_";
    /** Adds a block to the chart at the given column and row and returns its id. */
    const makeBlock = (type, text, column, row, line, extra) => {
      const id = idPrefix + counter++;
      chart.n.push({
        id,
        t: type,
        tx: text,
        x: 30 + column * colSpacing,
        _r: row,
        ...(line ? { ln: line } : {}),
        ...(extra || {}),
      });
      return id;
    };
    /** Adds arrows from each open end to the target block. */
    const link = (ends, target) =>
      ends.forEach(([from, port]) => chart.e.push({ f: from, p: port, t: target }));
    /** Lays out a list of statements, starting from the open ends in "entry". Returns the open ends left at the bottom, and the width and height used. */
    function layoutStatements(stmts, col, row, loop, entry) {
      let cur = entry,
        currentRow = row,
        width = 1;
      for (const stmt of stmts) {
        if (!cur.length) break;
        switch (stmt.k) {
          case "pass":
          case "import":
            break;
          case "def":
            notes.add("Functions must be defined at the top level, not inside other code.");
            break;
          case "break":
            if (loop) loop.br.push(...cur);
            cur = [];
            break;
          case "continue":
            if (loop) link(cur, loop.cont);
            cur = [];
            break;
          case "return": {
            const endId = makeBlock(
              "gT",
              stmt.value ? "return " + sourceOf(stmt.value) : "End",
              col,
              currentRow,
              stmt.ln,
              {
                e: 1,
              },
            );
            link(cur, endId);
            cur = [];
            currentRow++;
            break;
          }
          case "if": {
            const decision = makeBlock("gD", sourceOf(stmt.test), col, currentRow, stmt.ln);
            link(cur, decision);
            const yesPart = layoutStatements(stmt.body, col, currentRow + 1, loop, [
              [decision, "yes"],
            ]);
            let noEnds = [[decision, "no"]],
              noWidth = 0,
              noHeight = 0;
            if (stmt.orelse.length) {
              const isElif = stmt.orelse.length == 1 && stmt.orelse[0].k == "if";
              const elsePart = layoutStatements(
                stmt.orelse,
                col + yesPart.w,
                isElif ? currentRow : currentRow + 1,
                loop,
                [[decision, "no"]],
              );
              noEnds = elsePart.ends;
              noWidth = elsePart.w;
              noHeight = isElif ? elsePart.h - 1 : elsePart.h;
            }
            cur = [...yesPart.ends, ...noEnds];
            currentRow += 1 + Math.max(yesPart.h, noHeight);
            width = Math.max(width, yesPart.w + noWidth);
            break;
          }
          case "while": {
            const whileDecision = makeBlock("gD", sourceOf(stmt.test), col, currentRow, stmt.ln);
            link(cur, whileDecision);
            const loopCtx = { br: [], cont: whileDecision };
            const bodyPart = layoutStatements(stmt.body, col, currentRow + 1, loopCtx, [
              [whileDecision, "yes"],
            ]);
            link(bodyPart.ends, whileDecision);
            cur = [[whileDecision, "no"], ...loopCtx.br];
            currentRow += 1 + bodyPart.h;
            width = Math.max(width, bodyPart.w + 1);
            break;
          }
          case "for": {
            const target = stmt.target,
              iterable = stmt.iter,
              targetText = Array.isArray(target) ? target.join(", ") : target,
              firstTarget = Array.isArray(target) ? target[0] : target;
            let init,
              condition,
              step,
              pickValue = null;
            /* Python works out what a for loop goes over once, before the loop starts. The
               flowchart checks it every time round, so anything that could change (input, a
               file being read, a variable the loop body changes) is worked out first, in a
               block before the loop. */
            const changedInLoop = namesAssigned(stmt.body),
              mustWorkOutFirst = (expr) =>
                hasSideEffects(expr) || [...namesIn(expr)].some((name) => changedInLoop.has(name)),
              firstBlocks = [];
            const workOutFirst = (expr, name) => {
              const assignment = { k: "assign", targets: [{ k: "name", id: name }], value: expr };
              firstBlocks.push([blockTypeFor(assignment), `${name} = ${sourceOf(expr)}`, name]);
              return name;
            };
            if (
              !Array.isArray(target) &&
              isCall(iterable, ["range"]) &&
              iterable.args.length >= 1 &&
              iterable.args.length <= 3 &&
              !changedInLoop.has(target)
            ) {
              const rangeArgs = iterable.args.map((arg, index) =>
                index > 0 || iterable.args.length == 1
                  ? mustWorkOutFirst(arg)
                    ? workOutFirst(arg, target + (index == 2 ? "_step" : "_stop"))
                    : sourceOf(arg)
                  : sourceOf(arg),
              );
              const [startValue, stopValue, stepValue] =
                rangeArgs.length == 1
                  ? ["0", rangeArgs[0], "1"]
                  : rangeArgs.length == 2
                    ? [rangeArgs[0], rangeArgs[1], "1"]
                    : rangeArgs;
              const countsDown = /^-/.test(stepValue);
              init = `${target} = ${startValue}`;
              condition = `${target} ${countsDown ? ">" : "<"} ${stopValue}`;
              step = countsDown
                ? `${target} = ${target} - ${stepValue.slice(1).trim()}`
                : `${target} = ${target} + ${stepValue}`;
            } else {
              const indexVar = firstTarget + "_index",
                listText = mustWorkOutFirst(iterable)
                  ? workOutFirst(
                      {
                        k: "call",
                        f: { k: "name", id: "list" },
                        args: [iterable],
                        tx: `list(${sourceOf(iterable)})`,
                      },
                      firstTarget + "_items",
                    )
                  : `list(${sourceOf(iterable)})`;
              init = `${indexVar} = 0`;
              condition = `${indexVar} < len(${listText})`;
              pickValue = `${targetText} = ${listText}[${indexVar}]`;
              step = `${indexVar} = ${indexVar} + 1`;
            }
            notes.add("Each for loop is drawn as a counting loop, the way flowcharts show them.");
            for (const [type, text, name] of firstBlocks) {
              /* Hidden from the trace table in code mode, like the loop's own counter. */
              const firstBlock = makeBlock(type, text, col, currentRow, stmt.ln, {
                fr: "h",
                fv: name,
              });
              link(cur, firstBlock);
              cur = [[firstBlock, "next"]];
              currentRow++;
            }
            const initBlock = makeBlock("gP", init, col, currentRow, stmt.ln, {
              fr: pickValue ? "h" : "i",
              fv: pickValue ? firstTarget + "_index" : target,
            });
            link(cur, initBlock);
            const forDecision = makeBlock("gD", condition, col, currentRow + 1, stmt.ln, {
              fr: pickValue ? "hc" : "c",
              fv: pickValue ? firstTarget + "_index" : target,
            });
            link([[initBlock, "next"]], forDecision);
            let ends = [[forDecision, "yes"]],
              nextRow = currentRow + 2;
            if (pickValue) {
              const pickBlock = makeBlock("gP", pickValue, col, nextRow, stmt.ln);
              link(ends, pickBlock);
              ends = [[pickBlock, "next"]];
              nextRow++;
            }
            const stepBlock = makeBlock("gP", step, col, 0, stmt.ln, {
                fr: pickValue ? "h" : "n",
                fv: pickValue ? firstTarget + "_index" : target,
              }),
              forLoopCtx = { br: [], cont: stepBlock };
            const forBody = layoutStatements(stmt.body, col, nextRow, forLoopCtx, ends);
            chart.n.find((block) => block.id == stepBlock)._r = nextRow + forBody.h;
            link(forBody.ends, stepBlock);
            link([[stepBlock, "next"]], forDecision);
            cur = [[forDecision, "no"], ...forLoopCtx.br];
            currentRow = nextRow + forBody.h + 1;
            width = Math.max(width, forBody.w + 1);
            break;
          }
          default: {
            if (stmt.k == "expr" && (stmt.value.k == "str" || stmt.value.k == "fstr")) break;
            const blockId = makeBlock(blockTypeFor(stmt), sourceOf(stmt), col, currentRow, stmt.ln);
            link(cur, blockId);
            cur = [[blockId, "next"]];
            currentRow++;
          }
        }
      }
      return { ends: cur, w: width, h: currentRow - row };
    }
    const startBlock = makeBlock("gT", startTx, 0, 0, startLine);
    const mainBody = layoutStatements(body, 0, 1, null, [[startBlock, "next"]]);
    if (mainBody.ends.length) {
      const endBlock = makeBlock("gT", "End", 0, 1 + mainBody.h, 0, { e: 1 });
      link(mainBody.ends, endBlock);
    }
    const rows = [];
    chart.n.forEach((block) => {
      rows[block._r] = Math.max(rows[block._r] || 0, blockHeight(block));
    });
    let rowY = 40;
    const rowYs = [];
    for (let rowIndex = 0; rowIndex < rows.length; rowIndex++) {
      rowYs[rowIndex] = rowY;
      rowY += (rows[rowIndex] || BLOCK_HEIGHT) + 50;
    }
    chart.n.forEach((block) => {
      block.y = rowYs[block._r];
      delete block._r;
    });
    chart.st = chart.n.find((block) => block.id == startBlock);
    return chart;
  }
  parsed.body
    .filter((stmt) => stmt.k == "def")
    .forEach((funcDef) => {
      charts[funcDef.name] = build(
        funcDef.name,
        funcDef.body,
        `${funcDef.name}(${funcDef.params.map((param) => param.n + (param.d ? "=" + sourceOf(param.d) : "")).join(", ")})`,
        funcDef.ln,
      );
    });
  charts.Main = build(
    "Main",
    parsed.body.filter((stmt) => stmt.k != "def"),
    "Start",
    0,
  );
  const imports = [];
  (function collectImports(body) {
    for (const stmt of body || []) {
      if (stmt.k == "import") {
        if (
          (stmt.mods || []).some(([module, alias]) => module != alias) ||
          (stmt.names || []).some(([module, alias]) => module != alias)
        )
          notes.add(
            "Flowcharts don't show import lines, so names made with 'as' won't work when you run the flowchart. Use plain import random instead.",
          );
        for (const moduleName of stmt.from ? [stmt.from] : (stmt.mods || []).map((item) => item[0]))
          if (!MODULES[moduleName])
            throw new PyError(
              "ModuleNotFoundError",
              `No module named '${moduleName}'. You can use random, math and time here.`,
              stmt.ln,
            );
        imports.push(stmt);
      } else if (stmt.body) collectImports(stmt.body);
    }
  })(parsed.body);
  Object.defineProperty(charts, "_imp", { value: imports, enumerable: false });
  return { charts, notes: [...notes] };
}

/* ---- flowchart -> code ---- */
/** Turns one chart back into Python lines. Finds loops (arrows that jump back up) and if/else shapes, so the code is structured rather than full of jumps. */
function chartToLines(chart, isFunction, indent) {
  /** The block with the given id. */
  const blockById = (id) => chart.n.find((block) => block.id == id),
    /** The block the arrow from a block's port leads to. */
    nextOf = (id, port) => {
      const arrow = chart.e.find((edge) => edge.f == id && edge.p == port);
      return arrow ? arrow.t : null;
    };
  const startBlock = chart.st || chart.n.find((block) => block.t == "gT" && !block.e);
  if (!startBlock) return [indent + "# This flowchart has no Start block"];
  const visitState = {},
    loopHeads = new Map();
  (function findLoops(blockId) {
    visitState[blockId] = 1;
    for (const arrow of chart.e.filter((edge) => edge.f == blockId)) {
      if (visitState[arrow.t] == 1) {
        if (!loopHeads.has(arrow.t)) loopHeads.set(arrow.t, new Set());
        loopHeads.get(arrow.t).add(blockId);
      } else if (!visitState[arrow.t]) findLoops(arrow.t);
    }
    visitState[blockId] = 2;
  })(startBlock.id);
  /** Every block inside the loop that starts at head. */
  const loopBlocks = (head) => {
    const inLoop = new Set([head]),
      stack = [...loopHeads.get(head)];
    while (stack.length) {
      const blockId = stack.pop();
      if (inLoop.has(blockId)) continue;
      inLoop.add(blockId);
      chart.e.filter((arrow) => arrow.t == blockId).forEach((edge) => stack.push(edge.f));
    }
    return inLoop;
  };
  /** How many arrows away each block is from a starting block, stopping at any block in "stop". */
  const distancesFrom = (from, stop) => {
    const distances = new Map();
    if (!from) return distances;
    const queue = [from];
    distances.set(from, 0);
    while (queue.length) {
      const blockId = queue.shift();
      if (stop.has(blockId)) continue;
      for (const arrow of chart.e.filter((edge) => edge.f == blockId))
        if (!distances.has(arrow.t)) {
          distances.set(arrow.t, distances.get(blockId) + 1);
          queue.push(arrow.t);
        }
    }
    return distances;
  };
  /** Where the Yes and No branches of a decision meet again. */
  const mergePoint = (yesStart, noStart, stop) => {
    const fromYes = distancesFrom(yesStart, stop),
      fromNo = distancesFrom(noStart, stop);
    let best = null,
      bestScore = 1e9;
    for (const [blockId, distance] of fromYes)
      if (fromNo.has(blockId)) {
        const score = Math.max(distance, fromNo.get(blockId));
        if (score < bestScore) {
          bestScore = score;
          best = blockId;
        }
      }
    return best;
  };
  /** The Python condition in a decision block. */
  const conditionOf = (block) => normaliseCondition(block.tx) || "True";
  /** The opposite of a condition, e.g. x < 5 becomes x >= 5. */
  const negate = (condition) => {
    const match = /^([^<>=!]+?)\s*(==|!=|<=|>=|<|>)\s*([^<>=!]+)$/.exec(condition);
    if (match && !/\b(and|or|not|in|if)\b/.test(condition))
      return `${match[1].trim()} ${{ "==": "!=", "!=": "==", "<=": ">", ">=": "<", "<": ">=", ">": "<=" }[match[2]]} ${match[3].trim()}`;
    const notMatch = /^not\s+\((.*)\)$/.exec(condition);
    return notMatch ? notMatch[1] : `not (${condition})`;
  };
  /* All the flowchart's Python (without quoted text), to see how each variable is used. */
  const chartCode = chart.n
    .map((block) =>
      block.t == "gD" ? normaliseCondition(block.tx) : normaliseErlWords(block.tx || ""),
    )
    .join("\n")
    .replace(/"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/g, '""');
  /**
   * INPUT in a flowchart gives a number when a number is typed. In Python, input() always gives
   * text, so an INPUT whose variable is used as a number (compared with one, or in a sum)
   * becomes int(input()), or float(input()) next to a decimal, so the Python works the same.
   */
  const inputType = (name) => {
    const op = "(?:[<>]=?|[=!]=|//|[-+*/%])",
      number = "(?<![\\w.])(-?\\d+(?:\\.\\d+)?)",
      after = new RegExp(`\\b${name}\\s*${op}\\s*${number}`, "g"),
      before = new RegExp(`${number}\\s*${op}\\s*${name}\\b`, "g"),
      numbers = [...chartCode.matchAll(after), ...chartCode.matchAll(before)].map(
        (match) => match[1],
      );
    if (new RegExp(`\\brange\\([^)]*\\b${name}\\b`).test(chartCode)) numbers.push("1");
    return !numbers.length ? null : numbers.some((text) => text.includes(".")) ? "float" : "int";
  };
  /** The Python lines in a block. */
  const blockCode = (block) =>
    (block.tx || "")
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => {
        if (block.t != "gIO") return normaliseErlWords(line);
        const code = normaliseIO(line),
          inputWord = /^INPUT\s+(\w+)$/i.exec(line) || /^(\w+)\s*=\s*INPUT\b/.exec(line),
          type = inputWord && inputType(inputWord[1]);
        return type ? code.replace(/=\s*(input\(.*\))$/, `= ${type}($1)`) : code;
      });
  const out = [],
    done = new Set();
  /** Writes the Python for blocks one after another until it reaches a block in "stop". */
  function emitSequence(blockId, stop, indent, loopInfo, first) {
    while (blockId) {
      if (!first && stop.has(blockId)) return;
      first = false;
      if (loopInfo && blockId == loopInfo.exit) {
        out.push(indent + "break");
        return;
      }
      if (done.has(blockId)) {
        out.push(indent + "# (an arrow jumps back here in a way Python can't show)");
        return;
      }
      if (loopHeads.has(blockId) && !(loopInfo && loopInfo.h == blockId)) {
        blockId = emitLoop(blockId, indent);
        continue;
      }
      const block = blockById(blockId);
      if (!block) return;
      done.add(blockId);
      if (block.t == "gT") {
        if (block.e) {
          const text = (block.tx || "").trim();
          if (isFunction && /^return\b/i.test(text))
            out.push(indent + text.replace(/^return/i, "return"));
          return;
        }
        blockId = nextOf(blockId, "next");
        continue;
      }
      if (block.t == "gD") {
        blockId = emitIf(block, stop, indent, loopInfo);
        continue;
      }
      blockCode(block).forEach((line) => out.push(indent + line));
      blockId = nextOf(blockId, "next");
    }
  }
  /** Like emitSequence, but writes "pass" if nothing was written. */
  function emitBody(blockId, stop, indent, loopInfo) {
    const before = out.length;
    emitSequence(blockId, stop, indent, loopInfo, false);
    if (out.length == before) out.push(indent + "pass");
  }
  /** Writes an if / elif / else for a decision block. Returns the block after it. */
  function emitIf(block, stop, indent, loopInfo) {
    const yesId = nextOf(block.id, "yes"),
      noId = nextOf(block.id, "no"),
      condition = conditionOf(block);
    if (loopInfo && (yesId == loopInfo.exit) != (noId == loopInfo.exit)) {
      const breaksOnYes = yesId == loopInfo.exit;
      out.push(
        indent + "if " + (breaksOnYes ? condition : negate(condition)) + ":",
        indent + "    break",
      );
      return breaksOnYes ? noId : yesId;
    }
    const joinId = mergePoint(yesId, noId, stop),
      innerStop = new Set([...stop, ...(joinId ? [joinId] : [])]),
      isEmptyBranch = (blockId) => !blockId || blockId == joinId || stop.has(blockId);
    if (isEmptyBranch(yesId) && isEmptyBranch(noId)) return joinId;
    if (isEmptyBranch(yesId)) {
      out.push(indent + "if " + negate(condition) + ":");
      emitBody(noId, innerStop, indent + "    ", loopInfo);
      return joinId;
    }
    out.push(indent + "if " + condition + ":");
    emitBody(yesId, innerStop, indent + "    ", loopInfo);
    let elseId = noId;
    while (elseId && !isEmptyBranch(elseId)) {
      const elseBlock = blockById(elseId);
      if (
        elseBlock &&
        elseBlock.t == "gD" &&
        !loopHeads.has(elseId) &&
        !done.has(elseId) &&
        !(
          loopInfo &&
          (nextOf(elseId, "yes") == loopInfo.exit || nextOf(elseId, "no") == loopInfo.exit)
        ) &&
        mergePoint(nextOf(elseId, "yes"), nextOf(elseId, "no"), stop) == joinId
      ) {
        done.add(elseId);
        out.push(indent + "elif " + conditionOf(elseBlock) + ":");
        emitBody(nextOf(elseId, "yes"), innerStop, indent + "    ", loopInfo);
        elseId = nextOf(elseId, "no");
        continue;
      }
      out.push(indent + "else:");
      emitBody(elseId, innerStop, indent + "    ", loopInfo);
      break;
    }
    return joinId;
  }
  /** Writes a while loop for the loop starting at head. Returns the block after the loop. */
  function emitLoop(head, indent) {
    const set = loopBlocks(head),
      block = blockById(head),
      exits = [];
    set.forEach((blockId) =>
      chart.e
        .filter((arrow) => arrow.f == blockId && !set.has(arrow.t))
        .forEach((edge) => exits.push(edge)),
    );
    const headExit = exits.find((arrow) => arrow.f == head);
    if (block.t == "gD" && headExit) {
      const insidePort = headExit.p == "yes" ? "no" : "yes",
        condition = conditionOf(block);
      done.add(head);
      out.push(indent + "while " + (insidePort == "yes" ? condition : negate(condition)) + ":");
      emitBody(nextOf(head, insidePort), new Set([head]), indent + "    ", {
        h: head,
        exit: headExit.t,
      });
      return headExit.t;
    }
    const exitTarget = exits.length ? exits[0].t : null;
    out.push(indent + "while True:");
    const before = out.length;
    emitSequence(head, new Set([head]), indent + "    ", { h: head, exit: exitTarget }, true);
    if (out.length == before) out.push(indent + "    pass");
    return exitTarget;
  }
  emitSequence(startBlock.id, new Set(), indent, null, false);
  return out;
}
/** Every chart on the canvas, by name. */
const allCharts = () => {
  const charts = {};
  chartList().forEach((chart) => {
    if (!charts[chart.name]) charts[chart.name] = { n: flow.n, e: flow.e, st: chart.st };
  });
  return charts;
};
/** Turns the flowchart into a Python program, adding the import lines it needs. */
function chartToPy() {
  const charts = allCharts(),
    lines = [];
  for (const name of Object.keys(charts).filter((key) => key != "Main")) {
    const chart = charts[name];
    lines.push(`def ${name}(${fnParams(chart.st.tx).join(", ")}):`);
    const bodyLines = chartToLines(chart, true, "    ");
    lines.push(...(bodyLines.length ? bodyLines : ["    pass"]), "", "");
  }
  if (charts.Main) lines.push(...chartToLines(charts.Main, false, ""));
  let code = lines.join("\n").replace(/\n+$/, "") + "\n";
  if (/\bmath\./.test(code)) code = "import math\n" + code;
  if (/\brandom\./.test(code)) code = "import random\n" + code;
  {
    const fromImports = {},
      candidates = [...Object.entries(BARE_IMPORTS), ["random", "random"]];
    for (const [importName, module] of candidates) {
      const used =
        importName == "pi"
          ? /(^|[^.\w"'])pi\b/m.test(code)
          : new RegExp("(^|[^.\\w])" + importName + "\\s*\\(", "m").test(code);
      if (
        used &&
        !new RegExp("\\bdef\\s+" + importName + "\\b").test(code) &&
        !new RegExp("(^|\\n)\\s*" + importName + "\\s*=[^=]").test(code)
      )
        (fromImports[module] = fromImports[module] || []).push(importName);
    }
    const fromLines = Object.entries(fromImports)
      .map(([module, names]) => `from ${module} import ${names.join(", ")}\n`)
      .join("");
    code = code.replace(/^((?:import \w+\n)*)/, "$1" + fromLines);
  }
  if (/^(import|from) /.test(code))
    code = code.replace(/^((?:(?:import \w+|from \w+ import [\w, ]+)\n)+)/, "$1\n");
  return code;
}
