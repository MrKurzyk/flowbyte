/* FlowByte: KS3 flowchart editor: drawing blocks and arrows, arrow routing, tidy up, variables, the block edit pop-up, selecting, dragging and joining. */

const LAMP_PATTERN =
  /<circle class="ls" data-o="(\w+)" cx="([\d.]+)" cy="([\d.]+)" r="([\d.]+)" fill="(#\w+)"\/>/g;
/** Finds where each input's sensor is drawn in a mimic picture. */
const inputPositions = (svgText) => {
  const positions = {};
  for (const match of svgText.matchAll(/data-i="(\w+)" cx="([\d.]+)" cy="([\d.]+)" r="([\d.]+)"/g))
    positions[match[1]] = [+match[2], +match[3], +match[4]];
  return positions;
};
/** Builds the model of a mimic that the app uses (lamps, inputs, latches) from its definition and picture. */
function mimicModel(mimicKey) {
  const mimic = MIMICS[mimicKey];
  return {
    ver: 3,
    name: mimic.name,
    lamps: [...mimic.svg.matchAll(LAMP_PATTERN)].map((match) => ({
      o: match[1],
      x: +match[2],
      y: +match[3],
      r: +match[4],
      c: match[5],
      lb: "",
      ic: (mimic.icons || {})[match[1]] || "",
      sd: (mimic.lside || {})[match[1]] || "",
    })),
    inps: Object.entries(mimic.inp).map(([name, labelText], index) => {
      const position = inputPositions(mimic.svg)[name];
      return {
        k: name,
        l: labelText,
        mom: mimic.mom.includes(name),
        ...(position
          ? { x: position[0], y: position[1], r: position[2], bg: 1 }
          : { x: 20 + index * 30, y: 196, r: 7 }),
        ...(mimic.ana && mimic.ana[name] ? { an: 1, ...mimic.ana[name] } : {}),
        ...(mimic.iside && mimic.iside[name] ? { sd: mimic.iside[name] } : {}),
        ...(mimic.auto && mimic.auto.includes(name) ? { auto: 1 } : {}),
      };
    }),
    latch: { ...mimic.latch },
  };
}
/** The mimic picture without its lamps (they are drawn separately so they can light up). */
const mimicBackground = (mimicKey) => MIMICS[mimicKey].svg.replace(LAMP_PATTERN, "");
/** Small pictures drawn inside some lamps (a walking man, a horn and so on), by name. */
const LAMP_ICONS = {
  stand: `<circle cy="-6.5" r="2.4"/><path d="M-2.8-3.6h5.6v6.4h-1.2v6.4h-1.4v-5h-.4v5h-1.4v-6.4h-1.2z"/>`,
  walk: `<circle cx="1" cy="-6.8" r="2.4"/><path d="M.6-3.4L-.4 2.6L-3 8.6M-.4 2.6L2.6 8.6M.4-2.6L-3.2.4M.4-2.6L3.8.2" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`,
  horn: `<path d="M-6-2.5h3l4.5-4v13l-4.5-4h-3z"/><path d="M3.5-3a4 4 0 0 1 0 6M5.5-5.5a7.5 7.5 0 0 1 0 11" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>`,
  gear: `<g class="gs"><circle r="5.4" fill="none" stroke="currentColor" stroke-width="3.4" stroke-dasharray="2.1 2"/><circle r="2.2"/></g>`,
};
/** The SVG for a lamp drawn as an icon (like the red and green men). */
function lampIcon(lamp) {
  return `<g data-o="${lamp.o}" transform="translate(${lamp.x} ${lamp.y}) scale(${lamp.r / 9})"><rect x="-9" y="-11" width="18" height="22" rx="3" fill="#15181d"/><g class="ls" data-o="${lamp.o}" fill="currentColor" style="color:${lamp.c}">${LAMP_ICONS[lamp.ic]}</g></g>`;
}
/** The block with the given id. */
const nodeById = (id) => flow.n.find((block) => block.id == id),
  /** The current mimic's outputs, inputs, push buttons and latches. */
  currentMimic = () => {
    const model = flow.mm;
    return {
      name: model.name,
      out: [...new Set(model.lamps.map((lamp) => lamp.o))],
      inp: Object.fromEntries(model.inps.map((input) => [input.k, input.l])),
      mom: model.inps.filter((input) => input.mom).map((input) => input.k),
      latch: model.latch || {},
    };
  },
  /** Makes text safe to put inside HTML. */
  escapeHtml = (text) =>
    String(text).replace(
      /[&<>"]/g,
      (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[char],
    );
/** The text of a KS3 block, as shown on it and in messages. */
const blockLabel = (block) =>
  block.t == "start"
    ? block.nm || "Start"
    : block.t == "end"
      ? "End"
      : block.t == "out"
        ? block.o.map((setting) => setting.a + " " + (setting.v ? "ON" : "OFF")).join(", ")
        : block.t == "wait"
          ? blockLines(block).join("; ")
          : block.t == "sub"
            ? block.c
            : decisionText(block);
/** The comparison operators a Decision can use, and how each is shown to students. */
const COMPARE_OPS = { "<": "<", ">": ">", "=": "=", "!=": "≠", "<=": "≤", ">=": "≥" },
  /** A decision's comparison as an expression, e.g. "Temperature < 18". */
  compareExpr = (block) =>
    `${block.cv} ${block.co == "=" ? "==" : block.co || "<"} ${+block.cx || 0}`,
  /** The text shown in a decision, e.g. "Is CrossButton ON?". */
  decisionText = (block) =>
    block.m == "k"
      ? `Is ${block.cv} ${COMPARE_OPS[block.co] || block.co} ${+block.cx || 0}?`
      : block.m == "c"
        ? `Is ${block.q || "…"}?`
        : `Is ${block.i} ${block.off ? "OFF" : "ON"}?`,
  /** Splits text into two lines near the middle, so it fits in a decision diamond. */
  wrapTwoLines = (text) => {
    if (text.length <= 13) return [text];
    const middle = text.length / 2;
    let splitAt = -1,
      bestDistance = 1e9;
    for (let pos = 0; pos < text.length; pos++)
      if (text[pos] == " " && Math.abs(pos - middle) < bestDistance) {
        bestDistance = Math.abs(pos - middle);
        splitAt = pos;
      }
    return splitAt < 0 ? [text] : [text.slice(0, splitAt), text.slice(splitAt + 1)];
  };
/* ---- keeping blocks apart ---- */
/** The space kept between two blocks, so they never touch or overlap. */
const BLOCK_GAP = 10;
/** True if any of the moving blocks (shifted by dx, dy) overlaps a block that is not moving. */
function blocksClash(moving, dx = 0, dy = 0) {
  const movingIds = new Set(moving.map((block) => block.id));
  return moving.some((block) => {
    const left = block.x + dx,
      top = block.y + dy,
      height = blockHeight(block);
    return flow.n.some(
      (other) =>
        !movingIds.has(other.id) &&
        left < other.x + blockWidth + BLOCK_GAP &&
        other.x < left + blockWidth + BLOCK_GAP &&
        top < other.y + blockHeight(other) + BLOCK_GAP &&
        other.y < top + height + BLOCK_GAP,
    );
  });
}
/**
 * Blocks can pass over each other while being dragged, but are never left on top of another block:
 * if they were dropped overlapping, they slide to the nearest free space. Returns true if they moved.
 */
function settleBlocks(moving) {
  if (!moving.length || !blocksClash(moving)) return false;
  const minX = Math.min(...moving.map((block) => block.x)),
    minY = Math.min(...moving.map((block) => block.y));
  /* Look in rings of grid squares around where they were dropped, closest first. */
  for (let ring = 1; ring <= 150; ring++) {
    let best = null;
    for (let i = -ring; i <= ring; i++)
      for (let j = -ring; j <= ring; j++) {
        if (Math.max(Math.abs(i), Math.abs(j)) != ring) continue;
        const dx = i * 10,
          dy = j * 10;
        if (minX + dx < 0 || minY + dy < 0) continue;
        const distance = Math.hypot(dx, dy);
        if ((!best || distance < best.d) && !blocksClash(moving, dx, dy))
          best = { dx, dy, d: distance };
      }
    if (best) {
      moving.forEach((block) => {
        block.x += best.dx;
        block.y += best.dy;
      });
      routeCache.k = "";
      return true;
    }
  }
  return false;
}
/** Ends a block drag, moving the blocks off any block they were dropped on. */
function finishBlockDrag() {
  const drag = blockDrag;
  blockDrag = null;
  if (!drag) return;
  canvasSvg.querySelectorAll(".nd.clash").forEach((blockEl) => blockEl.classList.remove("clash"));
  const moving = drag.s.map((item) => item[0]),
    moved = drag.s.some(([member, startX, startY]) => member.x != startX || member.y != startY);
  if (moved && settleBlocks(moving)) {
    draw();
    setStatus("Blocks can’t go on top of each other, so it was moved to the nearest space.");
  }
}
/** Shows a message in the status bar under the canvas. */
const setStatus = (message) => ($("#st").textContent = message);
/** The height of a block, which depends on how many lines of text it has. */
const blockHeight = (block) =>
    block.t == "dec" || block.t == "gD"
      ? Math.ceil(Math.max(60, 24 + 18 * blockLines(block).length) / 10) * 10
      : block.t == "out" ||
          block.t == "wait" ||
          block.t == "gP" ||
          block.t == "gIO" ||
          block.t == "gS" ||
          block.t == "gF"
        ? Math.max(BLOCK_HEIGHT, Math.ceil((18 + 14 * blockLines(block).length) / 10) * 10)
        : BLOCK_HEIGHT,
  /** The lines of text drawn inside a block. */
  blockLines = (block) =>
    block.t && block.t[0] == "g"
      ? gcseBlockLines(block)
      : block.t == "out" || block.t == "wait"
        ? wrapLines(blockLinesRaw(block), 17, 8)
        : blockLinesRaw(block),
  /** The raw lines of a block before wrapping. */
  blockLinesRaw = (block) =>
    block.t == "out"
      ? block.o.map((setting) => setting.a + " " + (setting.v ? "ON" : "OFF"))
      : block.t == "wait"
        ? [
            ...(block.calc || []).map((calc) => calc.v + " = " + calc.x),
            ...(block.s > 0 || !(block.calc || []).length ? ["Wait " + block.s + " s"] : []),
          ]
        : block.t == "dec"
          ? wrapTwoLines(blockLabel(block))
          : [blockLabel(block)];
/** A new flowchart for a mimic: just a Start block, or the mimic's example if withExample is true. */
function buildExample(mimicKey, withExample) {
  const mimic = MIMICS[mimicKey],
    source = withExample ? mimic : { n: ["s start @0,0"], e: [] };
  return {
    m: mimicKey,
    act: "Main",
    cs: {},
    vars: [],
    mm: mimicModel(mimicKey),
    n: source.n.map((spec) => {
      const parts = spec.split(" "),
        [column, row] = parts.pop().slice(1).split(",").map(Number),
        [id, kind, setting1, setting2] = parts,
        block = { id, t: kind, x: 60 + column * colSpacing, y: 40 + row * rowSpacing };
      if (kind == "out") {
        block.o = [];
        for (let index = 2; index < parts.length; index += 2)
          block.o.push({ a: parts[index], v: parts[index + 1] == "1" });
      }
      if (kind == "wait") block.s = +setting1;
      if (kind == "dec") block.i = setting1;
      if (kind == "cond") {
        block.t = "dec";
        const match = setting1.match(/^(\w+)(<=|>=|!=|<|>|=)(-?[\d.]+)$/);
        if (match) {
          block.m = "k";
          block.cv = match[1];
          block.co = match[2];
          block.cx = +match[3];
        } else {
          block.m = "c";
          block.q = setting1;
        }
      }
      return block;
    }),
    e: source.e.map((spec) => {
      const [fromPart, to] = spec.split(">"),
        [from, port] = fromPart.split(".");
      return { f: from, p: { y: "yes", n: "no" }[port] || "next", t: to };
    }),
  };
}
/** The arrow routes from the last draw, reused while the flowchart has not changed (k is the key, v the routes). */
const routeCache = { k: "", v: [] };
/** Works out a path for every arrow so arrows go round blocks and avoid each other. Uses a grid search (A*) with costs for turns, overlaps and running beside other arrows. Results are cached until something moves. */
function routeAllArrows() {
  const cacheKey =
    blockWidth +
    "|" +
    flow.n
      .map(
        (block) =>
          block.id +
          "," +
          block.x +
          "," +
          block.y +
          "," +
          blockHeight(block) +
          (block.fl ? "f" : ""),
      )
      .join(";") +
    "|" +
    flow.e.map((edge) => edge.f + "." + edge.p + ">" + edge.t).join(";");
  if (cacheKey == routeCache.k) return routeCache.v;
  /** A number for a grid cell, used as a key. */
  const key = (cellX, cellY) => cellX * 4096 + cellY,
    blockedCells = new Set(),
    near = new Set();
  let maxX = 0,
    maxY = 0;
  flow.n.forEach((block) => {
    const height = blockHeight(block);
    maxX = Math.max(maxX, block.x + blockWidth);
    maxY = Math.max(maxY, block.y + height);
    for (
      let cellX = Math.floor((block.x - 5) / 10) + 1;
      cellX * 10 < block.x + blockWidth + 5;
      cellX++
    )
      for (
        let cellY = Math.floor((block.y - 5) / 10) + 1;
        cellY * 10 < block.y + height + 5;
        cellY++
      )
        blockedCells.add(key(cellX, cellY));
  });
  blockedCells.forEach((cell) => {
    const cellX = Math.floor(cell / 4096),
      cellY = cell % 4096;
    for (const [dx, dy] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ]) {
      const neighbour = key(cellX + dx, cellY + dy);
      if (!blockedCells.has(neighbour)) near.add(neighbour);
    }
  });
  const gridWidth = Math.ceil(maxX / 10) + 12,
    gridHeight = Math.ceil(maxY / 10) + 12,
    dist = new Float64Array(gridWidth * gridHeight * 4),
    prev = new Int32Array(gridWidth * gridHeight * 4),
    stamp = new Int32Array(gridWidth * gridHeight * 4);
  let searchId = 0;
  const usedHorizontal = new Map(),
    usedVertical = new Map(),
    besideHorizontal = new Set(),
    besideVertical = new Set(),
    paths = new Array(flow.e.length).fill(""),
    DIR_X = [0, 1, 0, -1],
    DIR_Y = [-1, 0, 1, 0],
    heap = [];
  /** Adds an item to the priority queue (a binary heap, smallest cost first). */
  const push = (item) => {
      heap.push(item);
      let child = heap.length - 1;
      while (child > 0) {
        const parent = (child - 1) >> 1;
        if (heap[parent][0] <= heap[child][0]) break;
        [heap[parent], heap[child]] = [heap[child], heap[parent]];
        child = parent;
      }
    },
    /** Takes the smallest item off the priority queue. */
    heapPop = () => {
      const top = heap[0],
        last = heap.pop();
      if (heap.length) {
        heap[0] = last;
        let parent = 0;
        for (;;) {
          const leftChild = 2 * parent + 1,
            rightChild = leftChild + 1;
          let smallest = parent;
          if (leftChild < heap.length && heap[leftChild][0] < heap[smallest][0])
            smallest = leftChild;
          if (rightChild < heap.length && heap[rightChild][0] < heap[smallest][0])
            smallest = rightChild;
          if (smallest == parent) break;
          [heap[smallest], heap[parent]] = [heap[parent], heap[smallest]];
          parent = smallest;
        }
      }
      return top;
    };
  /** Arrows that go a long way or point backwards are routed last. */
  const score = (edgeIndex) => {
    const edge = flow.e[edgeIndex],
      fromBlock = nodeById(edge.f),
      toBlock = nodeById(edge.t);
    if (!fromBlock || !toBlock) return 1e9;
    const back = toBlock.y <= fromBlock.y;
    return (
      (back ? 1e5 : 0) +
      (edge.p == "next" ? 0 : 200) +
      Math.abs(toBlock.x - fromBlock.x) +
      Math.abs(toBlock.y - fromBlock.y) / 4
    );
  };
  const order = flow.e
    .map((edge, index) => index)
    .sort((first, second) => score(first) - score(second));
  const incoming = {},
    arrowOffsets = new Array(flow.e.length).fill(0);
  flow.e.forEach((edge, index) => {
    (incoming[edge.t] = incoming[edge.t] || []).push(index);
  });
  /** Records that an arrow to targetId uses a grid cell. */
  const mark = (cellMap, cell, targetId) => {
    let targets = cellMap.get(cell);
    if (!targets) cellMap.set(cell, (targets = new Set()));
    targets.add(targetId);
  };
  for (const arrowIndex of order) {
    const arrow = flow.e[arrowIndex],
      source = nodeById(arrow.f),
      target = nodeById(arrow.t);
    if (!source || !target) continue;
    let startDir = 2,
      startPoint = [source.x + blockWidth / 2, source.y + blockHeight(source)];
    if (arrow.p != "next" && (arrow.p == "no") != !!source.fl) {
      startDir = 1;
      startPoint = [source.x + blockWidth, source.y + blockHeight(source) / 2];
    }
    const startCell = [
        Math.round(startPoint[0] / 10) + DIR_X[startDir],
        Math.round(startPoint[1] / 10) + DIR_Y[startDir],
      ],
      offset = arrowOffsets[arrowIndex],
      goalCell = [
        Math.round((target.x + blockWidth / 2 + offset) / 10),
        Math.round(target.y / 10) - 1,
      ],
      endPoint = [
        target.x + blockWidth / 2 + offset,
        target.y +
          (target.t == "dec" || target.t == "gD"
            ? ((Math.abs(offset) / (blockWidth / 2)) * blockHeight(target)) / 2
            : 0),
      ],
      startKey = key(startCell[0], startCell[1]),
      goalKey = key(goalCell[0], goalCell[1]),
      back = target.y <= source.y,
      ok = (cellX, cellY) =>
        cellX >= 1 &&
        cellY >= 1 &&
        cellX < gridWidth &&
        cellY < gridHeight &&
        cellX >= minCellX &&
        cellX <= maxCellX &&
        cellY >= minCellY &&
        cellY <= maxCellY &&
        (!blockedCells.has(key(cellX, cellY)) ||
          key(cellX, cellY) == startKey ||
          key(cellX, cellY) == goalKey);
    searchId++;
    heap.length = 0;
    const minCellX = Math.min(startCell[0], goalCell[0]) - 30,
      maxCellX = Math.max(startCell[0], goalCell[0]) + 30,
      minCellY = Math.min(startCell[1], goalCell[1]) - 30,
      maxCellY = Math.max(startCell[1], goalCell[1]) + 30;
    const startState = (startCell[1] * gridWidth + startCell[0]) * 4 + startDir;
    dist[startState] = 0;
    stamp[startState] = searchId;
    prev[startState] = -1;
    push([
      Math.abs(startCell[0] - goalCell[0]) + Math.abs(startCell[1] - goalCell[1]),
      startState,
      0,
    ]);
    let endState = -1;
    while (heap.length) {
      const [, state, cost] = heapPop();
      if (cost > dist[state]) continue;
      const dir = state & 3,
        cellIndex = state >> 2,
        atX = cellIndex % gridWidth,
        atY = (cellIndex / gridWidth) | 0;
      if (atX == goalCell[0] && atY == goalCell[1]) {
        endState = state;
        break;
      }
      for (let newDir = 0; newDir < 4; newDir++) {
        if (newDir == (dir + 2) % 4) continue;
        const nextX = atX + DIR_X[newDir],
          nextY = atY + DIR_Y[newDir];
        if (
          !(nextX >= minCellX && nextX <= maxCellX && nextY >= minCellY && nextY <= maxCellY) ||
          !ok(nextX, nextY)
        )
          continue;
        const nextCell = key(nextX, nextY),
          horizontal = newDir % 2 == 1;
        let newCost = cost + 1 + (newDir != dir ? 4 : 0);
        const same = (horizontal ? usedHorizontal : usedVertical).get(nextCell),
          cross = (horizontal ? usedVertical : usedHorizontal).get(nextCell),
          mine = same && same.size == 1 && same.has(arrow.t);
        if (same && !mine) newCost += 9;
        else if (cross && !mine) newCost += 1.5;
        if (!mine && (horizontal ? besideHorizontal : besideVertical).has(nextCell)) newCost += 2.5;
        if (near.has(nextCell) && nextCell != goalKey && nextCell != startKey) newCost += 3;
        if (back && nextX * 10 > endPoint[0] + 10) newCost += 1.2;
        const nextState = (nextY * gridWidth + nextX) * 4 + newDir;
        if (stamp[nextState] != searchId || newCost < dist[nextState]) {
          stamp[nextState] = searchId;
          dist[nextState] = newCost;
          prev[nextState] = state;
          push([
            newCost + Math.abs(nextX - goalCell[0]) + Math.abs(nextY - goalCell[1]),
            nextState,
            newCost,
          ]);
        }
      }
    }
    if (endState < 0) {
      paths[arrowIndex] = "M" + startPoint.join(",") + "L" + endPoint.join(",");
      continue;
    }
    const cells = [];
    for (
      let traceState = endState, guard = 0;
      traceState >= 0 && guard < 20000;
      traceState = prev[traceState], guard++
    ) {
      const tracedCell = traceState >> 2;
      cells.push([tracedCell % gridWidth, (tracedCell / gridWidth) | 0]);
    }
    cells.reverse();
    for (let step = 1; step < cells.length; step++) {
      const fromCell = cells[step - 1],
        toCell = cells[step],
        isHorizontal = fromCell[1] == toCell[1];
      for (const cellPos of [fromCell, toCell]) {
        mark(isHorizontal ? usedHorizontal : usedVertical, key(cellPos[0], cellPos[1]), arrow.t);
        if (isHorizontal) {
          besideHorizontal.add(key(cellPos[0], cellPos[1] - 1));
          besideHorizontal.add(key(cellPos[0], cellPos[1] + 1));
        } else {
          besideVertical.add(key(cellPos[0] - 1, cellPos[1]));
          besideVertical.add(key(cellPos[0] + 1, cellPos[1]));
        }
      }
    }
    const points = [
      startPoint,
      ...cells.map((cellPos) => [cellPos[0] * 10, cellPos[1] * 10]),
      endPoint,
    ].filter(
      (point, index, list) =>
        !(
          index &&
          index < list.length - 1 &&
          ((list[index - 1][0] == point[0] && point[0] == list[index + 1][0]) ||
            (list[index - 1][1] == point[1] && point[1] == list[index + 1][1]))
        ),
    );
    paths[arrowIndex] = "M" + points.map((point) => point.join(",")).join("L");
  }
  routeCache.k = cacheKey;
  routeCache.v = paths;
  return paths;
}
/** Tidy up: lays out every chart neatly in rows and columns, following the arrows from each Start block. */
function tidyFlowchart() {
  const charts = chartList().sort(
    (first, second) => (second.name == "Main") - (first.name == "Main"),
  );
  if (!charts.length && flow.n.length) charts.push({ name: "", st: flow.n[0] });
  const pos = {},
    seen = new Set();
  let columnBase = 0;
  for (const chart of charts) {
    if (seen.has(chart.st.id)) continue;
    const used = new Set();
    let maxColumn = 0;
    const queue = [[chart.st.id, 0, 0]];
    seen.add(chart.st.id);
    let queuePos = 0;
    /** Puts a block in the first free column on its row (starting at the wanted column). */
    const place = (id, column, row) => {
      while (used.has(column + "," + row)) column++;
      pos[id] = [columnBase + column, row];
      used.add(column + "," + row);
      maxColumn = Math.max(maxColumn, column);
      return column;
    };
    while (queuePos < queue.length) {
      const [id, wantedColumn, atRow] = queue[queuePos++],
        placedColumn = place(id, wantedColumn, atRow);
      const flipped = nodeById(id).fl,
        isSideArrow = (edge) => edge.p != "next" && (edge.p == "no") != !!flipped;
      flow.e
        .filter((edge) => edge.f == id)
        .sort((first, second) => isSideArrow(first) - isSideArrow(second))
        .forEach((edge) => {
          if (!seen.has(edge.t) && nodeById(edge.t)) {
            seen.add(edge.t);
            queue.push([edge.t, isSideArrow(edge) ? placedColumn + 1 : placedColumn, atRow + 1]);
          }
        });
    }
    columnBase += maxColumn + 2;
  }
  let count = 0;
  flow.n
    .filter((block) => !seen.has(block.id))
    .forEach((block) => {
      pos[block.id] = [columnBase + (count % 3), Math.floor(count / 3)];
      count++;
    });
  const rowHeights = [];
  flow.n.forEach((block) => {
    const row = pos[block.id][1];
    rowHeights[row] = Math.max(rowHeights[row] || 0, blockHeight(block));
  });
  const rowY = [];
  let top = 40;
  for (let rowIndex = 0; rowIndex < rowHeights.length; rowIndex++) {
    rowY[rowIndex] = top;
    top += Math.max(rowHeights[rowIndex] || BLOCK_HEIGHT, BLOCK_HEIGHT) + 50;
  }
  flow.n.forEach((block) => {
    const position = pos[block.id];
    block.x = (isGcse ? 70 : 60) + position[0] * colSpacing;
    block.y = rowY[position[1]];
  });
  draw();
}
/* Tidy up button. */
$("#tidy").onclick = tidyFlowchart;
/* Clear button: removes every block except Start (after asking). */
$("#clr").onclick = () => {
  stopRun();
  if (isGcse) {
    gcseStop();
    flow.n = [{ id: "s", t: "gT", tx: "Start", x: 30, y: 40 }];
    flow.e = [];
    flow.cs = {};
    $("#code").value = "";
    editorSync();
  } else {
    flow.n = [{ id: "s", t: "start", x: 60, y: 40 }];
    flow.e = [];
    flow.cs = {};
  }
  selectedId = null;
  selectedIds = new Set();
  pendingArrow = null;
  routeCache.k = "";
  draw();
  showInspector();
  setStatus("Cleared. Press Undo if you didn’t mean to.");
};
/** Timers the mimic simulations use (for example how long a car has been at the barrier). */
let mimicTimers = {};
/* Four times a second, while a KS3 flowchart runs, moves the mimic simulation on (cars driving, water filling and so on). */
setInterval(() => {
  if (!ks3Run) {
    mimicTimers = {};
    return;
  }
  const simulate = MIMICS[flow.m] && MIMICS[flow.m].sim;
  if (simulate) {
    simulate(0.25 * runSpeed());
    paintMimic();
  }
}, 250);
/* Load example button (test build only): loads a working example flowchart for the mimic. */
if ($("#ex"))
  $("#ex").onclick = () => {
    if (isGcse) {
      loadGcseExample();
      return;
    }
    stopRun();
    liveOutputs = {};
    paintMimic();
    const example = buildExample(flow.m, true);
    flow.n = example.n;
    flow.e = example.e;
    selectedId = null;
    selectedIds = new Set();
    pendingArrow = null;
    draw();
    showInspector();
    setStatus("Example loaded. Press Run to try it.");
  };
/** The names of all charts. */
const chartNames = () => chartList().map((chart) => chart.name),
  /** The chart with the given name, as { n, e, st }. */
  chartOf = (name) => {
    const found = chartList().find((candidate) => candidate.name == name);
    return found ? { n: flow.n, e: flow.e, st: found.st } : undefined;
  };
/** The current value of each KS3 variable while a flowchart runs. */
let varValues = {};
/** Words that cannot be used as variable names. */
const RESERVED_WORDS = [
  "and",
  "or",
  "not",
  "true",
  "false",
  "min",
  "max",
  "abs",
  "round",
  "int",
  "rand",
  /* Words that mean something else in flowcharts and Python, which would confuse students. */
  "if",
  "else",
  "while",
  "for",
  "do",
  "end",
  "start",
  "input",
  "output",
  "print",
];
/** Splits a KS3 expression (in a Process calculation or Decision condition) into numbers, names and operators. */
function tokenizeExpr(text) {
  const tokens = [],
    TOKEN_RE = /\s*(?:(\d+\.?\d*|\.\d+)|([A-Za-z_]\w*)|(==|!=|<=|>=|&&|\|\||[-+*\/%(),<>!=]))/y;
  let match,
    pos = 0;
  text = String(text);
  while (pos < text.length) {
    TOKEN_RE.lastIndex = pos;
    match = TOKEN_RE.exec(text);
    if (!match) {
      if (/^\s*$/.test(text.slice(pos))) break;
      throw Error("Can’t read “" + text.slice(pos).trim().slice(0, 12) + "” in “" + text + "”");
    }
    pos = TOKEN_RE.lastIndex;
    tokens.push(
      match[1] !== undefined ? { n: +match[1] } : match[2] ? { id: match[2] } : { o: match[3] },
    );
  }
  return tokens;
}
/** Works out a KS3 expression, using variables, inputs and outputs. Supports and, or, not, comparisons, + - * / % and functions like rand(a, b). */
function evalExpr(text) {
  const tokens = tokenizeExpr(text),
    vars =
      Object.keys(varValues).length || !flow.vars.length
        ? varValues
        : Object.fromEntries(flow.vars.map((variable) => [variable.k, variable.v]));
  /** Small helpers for reading the tokens one at a time. */
  let pos = 0;
  /** The next token (and move past it), whether it is one of the given operators, and whether it is a given word. */
  const next = () => tokens[pos++],
    isOperator = (...ops) => tokens[pos] && tokens[pos].o && ops.includes(tokens[pos].o),
    isWord = (word) => tokens[pos] && tokens[pos].id == word,
    /** The functions allowed in KS3 expressions. */
    FUNCTIONS = {
      min: Math.min,
      max: Math.max,
      abs: Math.abs,
      round: Math.round,
      int: Math.trunc,
      rand: (low, high) => Math.floor(Math.random() * (high - low + 1)) + low,
    };
  /** The functions below read the expression one precedence level at a time: or, and, not, comparisons, + -, * / %, then single values. */
  function parseOr() {
    let left = parseAnd();
    while (isWord("or") || isOperator("||")) {
      next();
      const right = parseAnd();
      left = left || right ? 1 : 0;
    }
    return left;
  }
  /** Conditions joined with and (or &&). */
  function parseAnd() {
    let left = parseNot();
    while (isWord("and") || isOperator("&&")) {
      next();
      const right = parseNot();
      left = left && right ? 1 : 0;
    }
    return left;
  }
  /** not (or !) in front of a condition. */
  function parseNot() {
    if (isWord("not") || isOperator("!")) {
      next();
      return parseNot() ? 0 : 1;
    }
    return parseCompare();
  }
  /** Comparisons: = == != < <= > >= (true is 1, false is 0). */
  function parseCompare() {
    let left = parseAdd();
    while (isOperator("==", "=", "!=", "<", "<=", ">", ">=")) {
      const operator = next().o,
        right = parseAdd();
      left = (
        operator == "=" || operator == "=="
          ? left == right
          : operator == "!="
            ? left != right
            : operator == "<"
              ? left < right
              : operator == "<="
                ? left <= right
                : operator == ">"
                  ? left > right
                  : left >= right
      )
        ? 1
        : 0;
    }
    return left;
  }
  /** Adding and subtracting. */
  function parseAdd() {
    let left = parseMultiply();
    while (isOperator("+", "-")) {
      const operator = next().o,
        right = parseMultiply();
      left = operator == "+" ? left + right : left - right;
    }
    return left;
  }
  /** Multiplying, dividing and remainder (%). */
  function parseMultiply() {
    let left = parseUnary();
    while (isOperator("*", "/", "%")) {
      const operator = next().o,
        right = parseUnary();
      if ((operator == "/" || operator == "%") && right == 0)
        throw Error("Can’t divide by zero in “" + text + "”");
      left = operator == "*" ? left * right : operator == "/" ? left / right : left % right;
    }
    return left;
  }
  /** A minus or plus sign in front of a value. */
  function parseUnary() {
    if (isOperator("-")) {
      next();
      return -parseUnary();
    }
    if (isOperator("+")) {
      next();
      return parseUnary();
    }
    return parsePrimary();
  }
  /** A number, a bracketed expression, a function call, a variable, an input or an output. */
  function parsePrimary() {
    const token = next();
    if (!token) throw Error("“" + text + "” ends too soon");
    if (token.n !== undefined) return token.n;
    if (token.o == "(") {
      const value = parseOr();
      if (!isOperator(")")) throw Error("Missing ) in “" + text + "”");
      next();
      return value;
    }
    if (token.id) {
      if (isOperator("(")) {
        next();
        const args = [];
        if (!isOperator(")")) {
          for (;;) {
            args.push(parseOr());
            if (isOperator(",")) next();
            else break;
          }
        }
        if (!isOperator(")")) throw Error("Missing ) in “" + text + "”");
        next();
        if (!FUNCTIONS[token.id]) throw Error("Unknown function “" + token.id + "”");
        return FUNCTIONS[token.id](...args);
      }
      if (token.id in vars) return vars[token.id];
      if (token.id == "true") return 1;
      if (token.id == "false") return 0;
      {
        const input = flow.mm.inps.find((candidate) => candidate.k == token.id);
        if (input)
          return input.an ? +(liveInputs[token.id] ?? input.v) : liveInputs[token.id] ? 1 : 0;
      }
      if (currentMimic().out.includes(token.id)) return liveOutputs[token.id] ? 1 : 0;
      throw Error("Unknown name “" + token.id + "”");
    }
    throw Error("Didn’t expect “" + (token.o || "") + "” in “" + text + "”");
  }
  const result = parseOr();
  if (pos < tokens.length)
    throw Error(
      "Didn’t expect “" +
        (tokens[pos].o || tokens[pos].id || tokens[pos].n) +
        "” in “" +
        text +
        "”",
    );
  return result;
}
/** Runs the calculations in a Process block, storing the results in variables. */
function runCalculation(block) {
  (block.calc || []).forEach((calc) => {
    if (!calc.v) return;
    const result = evalExpr(calc.x || "0");
    varValues[calc.v] = Math.round(result * 1e9) / 1e9;
  });
  showVariableValues();
}
/** Draws the Variables list, with name and start value boxes.
    None of the mimics need variables, so the panel only shows once the flowchart has one. */
function renderVariables() {
  scheduleHistory();
  const hadPanel = !$("#vbox").hidden;
  $("#vbox").hidden = !flow.vars.length;
  if (hadPanel != !$("#vbox").hidden) {
    layoutAside();
    if (typeof fitAside == "function") fitAside();
  }
  const list = $("#vlist");
  list.innerHTML = flow.vars.length
    ? flow.vars
        .map(
          (variable, index) =>
            `<div class="vr"><input type="text" data-vk="${index}" value="${escapeHtml(variable.k)}" aria-label="Variable name" style="width:72px"><span class="mut">starts at</span><input type="number" data-vv="${index}" value="${+variable.v || 0}" aria-label="Starting value" style="width:46px"><b class="vn" title="Current value"></b><button data-vx="${index}" aria-label="Delete variable">✕</button></div>`,
        )
        .join("")
    : `<div class="mut" style="padding:8px">No variables yet. Add one, then use it in a Process or Decision block.</div>`;
  list
    .querySelectorAll("[data-vk]")
    .forEach((input) => (input.onchange = () => renameVar(+input.dataset.vk, input.value)));
  list.querySelectorAll("[data-vv]").forEach(
    (input) =>
      (input.onchange = () => {
        flow.vars[+input.dataset.vv].v = +input.value || 0;
      }),
  );
  list.querySelectorAll("[data-vx]").forEach(
    (button) =>
      (button.onclick = () => {
        flow.vars.splice(+button.dataset.vx, 1);
        renderVariables();
        showInspector();
      }),
  );
  showVariableValues();
}
/** Shows each variable's current value next to it while the flowchart runs. */
function showVariableValues() {
  document.querySelectorAll("#vlist .vn").forEach((cell, index) => {
    const variable = flow.vars[index];
    cell.textContent =
      variable && varValues[variable.k] !== undefined
        ? "= " + Math.round(varValues[variable.k] * 1000) / 1000
        : "";
  });
}
/** Renames a variable everywhere it is used, if the new name is allowed. */
function renameVar(index, newName) {
  newName = newName.replace(/\W/g, "");
  const oldName = flow.vars[index].k;
  if (newName == oldName) return renderVariables();
  const problem = !newName
    ? "A variable needs a name."
    : /^\d/.test(newName)
      ? "A variable name can’t start with a number."
      : RESERVED_WORDS.includes(newName.toLowerCase())
        ? "“" + newName + "” is a special word, so it can’t be a variable name."
        : flow.vars.some((other) => other.k == newName)
          ? "There is already a variable called “" + newName + "”."
          : currentMimic().inp[newName] !== undefined
            ? "“" + newName + "” is already the name of an input on this mimic."
            : "";
  if (problem) {
    setStatus(problem + " The name was not changed.");
    renderVariables();
    return;
  }
  flow.vars[index].k = newName;
  const oldNameRE = new RegExp("\\b" + oldName + "\\b", "g");
  [...Object.values(flow.cs), flow].forEach((chart) =>
    chart.n.forEach((block) => {
      if (block.calc)
        block.calc.forEach((calc) => {
          if (calc.v == oldName) calc.v = newName;
          calc.x = (calc.x || "").replace(oldNameRE, newName);
        });
      if (block.q) block.q = block.q.replace(oldNameRE, newName);
      if (block.cv == oldName) block.cv = newName;
    }),
  );
  renderVariables();
  draw();
  showInspector();
}
/** Adds a new variable called var1, var2, … and shows the Variables panel. */
$("#addv").onclick = $("#advv").onclick = () => {
  let number = 1;
  while (flow.vars.some((variable) => variable.k == "var" + number)) number++;
  flow.vars.push({ k: "var" + number, v: 0 });
  renderVariables();
  showInspector();
};
/**
 * Small arrowheads along an arrow's longer straight sections, so its direction is clear
 * without following it all the way to the end.
 */
function directionMarks(path) {
  if (path[0] != "M" || /[^-\d.,ML\s]/.test(path)) return "";
  const points = path
    .slice(1)
    .split("L")
    .map((point) => point.split(",").map(Number));
  let marks = "";
  for (let index = 1; index < points.length; index++) {
    const [fromX, fromY] = points[index - 1],
      [toX, toY] = points[index],
      length = Math.hypot(toX - fromX, toY - fromY),
      isLast = index == points.length - 1;
    /* The last section already has the arrowhead at its end, so it needs to be longer. */
    if (length < (isLast ? 110 : 70)) continue;
    const angle = (Math.atan2(toY - fromY, toX - fromX) * 180) / Math.PI;
    marks += `<path class="dir" d="M-5,-5.5L2,0L-5,5.5" transform="translate(${(fromX + toX) / 2},${(fromY + toY) / 2}) rotate(${angle})"/>`;
  }
  return marks;
}
/** The SVG for one block: its shape, text, connection dots and Yes/No tags. */
function blockSvg(block) {
  const classes =
      (checkBadIds.has(block.id) ? " bad" : "") +
      ((ks3Run && ks3Run.cur == block.id) ||
      (gcseRun &&
        gcseRun.mode == "chart" &&
        !(gcseRun.fin && !gcseRun.err) &&
        gcseRun.cur == block.id)
        ? " cur"
        : "") +
      (selectedIds.has(block.id) ? " sel" : "") +
      (pendingArrow && pendingArrow.f == block.id ? " pend" : "") +
      (block.blank ? " blank" : "") +
      (mistakeIds.has(block.id) ? " look" : ""),
    isDecision = block.t == "dec" || block.t == "gD";
  const shape = isDecision
    ? `<polygon points="${blockWidth / 2},0 ${blockWidth},${blockHeight(block) / 2} ${blockWidth / 2},${blockHeight(block)} 0,${blockHeight(block) / 2}"/>`
    : block.t == "out" || block.t == "gIO"
      ? `<polygon points="14,0 ${blockWidth},0 ${blockWidth - 14},${blockHeight(block)} 0,${blockHeight(block)}"/>`
      : block.t == "sub" || block.t == "gS"
        ? `<rect width="${blockWidth}" height="${blockHeight(block)}" rx="2"/><path d="M12,0V${blockHeight(block)}M${blockWidth - 12},0V${blockHeight(block)}"/>`
        : block.t == "gF"
          ? `<path d="M0,0H${blockWidth}V${blockHeight(block) - 6}C${blockWidth * 0.75},${blockHeight(block) - 16} ${blockWidth * 0.25},${blockHeight(block) + 6} 0,${blockHeight(block) - 6}Z"/>`
          : `<rect width="${blockWidth}" height="${blockHeight(block)}" rx="${/start|end|gT/.test(block.t) ? 20 : 3}"/>`;
  /** A connection dot that arrows start from. */
  const portSvg = (port, portX, portY) =>
    `<circle class="pt" data-port="${port}" cx="${portX}" cy="${portY}" r="6"><title>Drag to the next block, or click here then click it</title></circle>`;
  const ports =
    block.t == "end" || (block.t == "gT" && block.e)
      ? ""
      : isDecision
        ? block.fl
          ? portSvg("no", blockWidth / 2, blockHeight(block)) +
            portSvg("yes", blockWidth, blockHeight(block) / 2)
          : portSvg("yes", blockWidth / 2, blockHeight(block)) +
            portSvg("no", blockWidth, blockHeight(block) / 2)
        : portSvg("next", blockWidth / 2, blockHeight(block));
  return `<g class="nd t-${block.t == "gT" ? (block.e ? "end" : "start") : { gD: "dec", gIO: "out", gP: "wait", gS: "sub", gF: "file" }[block.t] || block.t}${isGcse ? " gc" : ""}${classes}" data-id="${escapeHtml(block.id)}" transform="translate(${block.x},${block.y})">${selectedIds.has(block.id) ? `<g class="halo" aria-hidden="true">${shape}</g>` : ""}${shape}<text text-anchor="middle">${blockLines(
    block,
  )
    .map(
      (line, index) =>
        `<tspan x="${blockWidth / 2}" y="${blockHeight(block) / 2 + 4 - (blockLines(block).length - 1) * 7 + index * 14}"${line.length > (isGcse ? (block.t == "gD" ? 18 : 23) : block.t == "dec" ? 13 : 18) ? ` textLength="${block.t == "dec" || block.t == "gD" ? blockWidth - 44 : blockWidth - 24}" lengthAdjust="spacingAndGlyphs"` : ""}>${escapeHtml(line)}</tspan>`,
    )
    .join(
      "",
    )}</text>${isDecision ? yesNoTag(block.fl ? "No" : "Yes", blockWidth / 2 + 6, blockHeight(block) + 4) + yesNoTag(block.fl ? "Yes" : "No", blockWidth + 8, blockHeight(block) / 2 - 18) : ""}${ports}</g>`;
}
/** A small green "Yes" or red "No" label next to a decision. */
const yesNoTag = (text, tagX, tagY) => {
  const tagWidth = text == "Yes" ? 28 : 24;
  return `<g class="yn ${text == "Yes" ? "yy" : "nn"}"><rect x="${tagX}" y="${tagY}" width="${tagWidth}" height="15" rx="7.5"/><text x="${tagX + tagWidth / 2}" y="${tagY + 11}" text-anchor="middle">${text}</text></g>`;
};
/** Redraws the whole flowchart: chart frames, arrows (longest first so short ones are on top), blocks and the selection box. */
function draw() {
  scheduleHistory();
  /* If the flowchart has changed since a failed check, that result and its highlight are out of date. */
  if (failedKey && !isGcse && logicKey() != failedKey) flowchartChangedSinceCheck();
  let svg = `<defs><marker id="ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="var(--mut)"/></marker><marker id="arh" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="var(--acc)"/></marker></defs>`;
  svg += chartFramesSvg();
  const paths = routeAllArrows(),
    /** The length of an arrow's path. */
    pathLength = (path) => {
      let total = 0;
      const points = path
        .slice(1)
        .split("L")
        .map((point) => point.split(",").map(Number));
      for (let index = 1; index < points.length; index++)
        total +=
          Math.abs(points[index][0] - points[index - 1][0]) +
          Math.abs(points[index][1] - points[index - 1][1]);
      return total;
    };
  flow.e
    .map((edge, index) => index)
    .filter((index) => paths[index])
    .sort((first, second) => {
      const firstGoesBack =
          nodeById(flow.e[first].t) &&
          nodeById(flow.e[first].f) &&
          nodeById(flow.e[first].t).y <= nodeById(flow.e[first].f).y,
        secondGoesBack =
          nodeById(flow.e[second].t) &&
          nodeById(flow.e[second].f) &&
          nodeById(flow.e[second].t).y <= nodeById(flow.e[second].f).y;
      return secondGoesBack - firstGoesBack || pathLength(paths[second]) - pathLength(paths[first]);
    })
    .forEach((index) => {
      const path = paths[index];
      if (path)
        svg += `<g class="eg"><path class="edh" d="${path}"/><path class="ed" d="${path}" marker-end="url(#ar)"/>${directionMarks(path)}<path class="hit" data-e="${index}" d="${path}"><title>Click to remove this arrow</title></path></g>`;
    });
  flow.n.forEach((block) => (svg += blockSvg(block)));
  if (selectBox)
    svg += `<rect x="${Math.min(selectBox.x0, selectBox.x1)}" y="${Math.min(selectBox.y0, selectBox.y1)}" width="${Math.abs(selectBox.x1 - selectBox.x0)}" height="${Math.abs(selectBox.y1 - selectBox.y0)}" fill="rgba(42,98,214,.12)" stroke="var(--acc)" stroke-dasharray="4 3"/>`;
  const canvasWidth = Math.max(520, ...flow.n.map((block) => block.x + blockWidth + 80)),
    canvasHeight = Math.max(380, ...flow.n.map((block) => block.y + blockHeight(block) + 60));
  canvasSvg.setAttribute("viewBox", `0 0 ${canvasWidth} ${canvasHeight}`);
  canvasSvg.setAttribute("width", Math.round(canvasWidth * zoom));
  canvasSvg.setAttribute("height", Math.round(canvasHeight * zoom));
  canvasSvg.innerHTML = svg;
  try {
    placeEditPopup();
  } catch {}
}
/** Fills the block edit pop-up for the selected block (or selection), and wires up its controls. */
function showInspector() {
  const block = selectedIds.size == 1 ? nodeById([...selectedIds][0]) : null,
    showPopup = !!block || selectedIds.size > 1,
    popup = $("#bpop");
  $("#insp").innerHTML =
    `<span class="mut tip">Tip: click a block to edit · drag from a ● dot to join · click an arrow to remove it · drag on empty space to select</span>`;
  popup.hidden = !showPopup;
  if (!showPopup) return;
  $("#popt").textContent =
    selectedIds.size > 1
      ? "Selection"
      : (isGcse
          ? BLOCK_KIND_NAMES[block.t]
          : {
              out: "Output",
              wait: "Process",
              dec: "Decision",
              start: "Terminator",
              end: "Terminator",
              sub: "Subprogram",
            }[block.t]) || "Block";
  const body = $("#popb");
  setTimeout(placeEditPopup);
  if (isGcse && block && block.t[0] == "g") {
    gcseInspector(block, body);
    return;
  }
  if (selectedIds.size > 1) {
    body.innerHTML = `<b>${selectedIds.size} blocks selected</b><span class="mut">Drag any of them to move the group.</span><button id="idel">Delete ${selectedIds.size} blocks</button>`;
    $("#idel").onclick = deleteSelected;
    return;
  }
  if (!block) {
    body.innerHTML = `<span class="mut tip">Tip: click a block to edit · drag from a ● dot to join · click an arrow to remove it · drag on empty space to select</span>`;
    return;
  }
  const mimic = currentMimic(),
    /** The HTML options for a drop-down list, adding the chosen value if it is missing. */
    optionsHtml = (choices, chosen) =>
      (choices.includes(chosen) ? choices : [...choices, chosen])
        .map((choice) => `<option${choice == chosen ? " selected" : ""}>${choice}</option>`)
        .join("");
  let html = "";
  if (block.t == "out")
    html =
      block.o
        .map(
          (setting, index) =>
            `<span class="oo"><select data-oa="${index}" aria-label="Output">${optionsHtml(mimic.out, setting.a)}</select><select data-ov="${index}" aria-label="On or off"><option value="1"${setting.v ? " selected" : ""}>ON</option><option value="0"${setting.v ? "" : " selected"}>OFF</option></select>${block.o.length > 1 ? `<button data-ox="${index}" aria-label="Remove this output">✕</button>` : ""}</span>`,
        )
        .join("") + `<button id="iadd">+ Output</button>`;
  if (block.t == "wait")
    html =
      `Wait <input id="is" type="number" min="0" step="0.5" value="${block.s}" style="width:80px"> seconds` +
      (block.calc || [])
        .map(
          (calc, index) =>
            `<span class="oo"><select data-cv="${index}" aria-label="Variable">${optionsHtml(
              flow.vars.map((variable) => variable.k),
              calc.v,
            )}</select> = <input type="text" data-cx="${index}" value="${escapeHtml(calc.x || "")}" placeholder="e.g. count + 1" aria-label="Calculation" style="width:150px"><button data-cd="${index}" aria-label="Remove calculation">✕</button></span>`,
        )
        .join("") +
      `<button id="ica"${flow.vars.length ? "" : ' disabled title="Add a variable first: open Advanced in the shapes bar"'}>+ Calculation</button>`;
  if (block.t == "dec") {
    const numberNames = [
      ...flow.mm.inps.filter((input) => input.an).map((input) => input.k),
      ...flow.vars.map((variable) => variable.k),
    ];
    /* The kind of decision is a small, secondary choice under the question. */
    const modeSelect = `<select id="idm" class="mini" aria-label="What the decision checks">${[
      ["i", "Input ON/OFF"],
      ["k", "Compare a value"],
      ["c", "Condition (advanced)"],
    ]
      .map(
        ([value, text]) =>
          `<option value="${value}"${(block.m || "i") == value ? " selected" : ""}>${text}</option>`,
      )
      .join("")}</select>`;
    html =
      `<div class="decq">` +
      (block.m == "c"
        ? `Is <input type="text" id="idq" value="${escapeHtml(block.q || "")}" placeholder="e.g. count >= 3 and Button" aria-label="Condition" style="width:190px">?`
        : block.m == "k"
          ? numberNames.length
            ? `Is <select id="icv" aria-label="Sensor or variable">${optionsHtml(numberNames, block.cv)}</select> <select id="ico" aria-label="Comparison">${Object.entries(
                COMPARE_OPS,
              )
                .map(
                  ([value, text]) =>
                    `<option value="${value}"${block.co == value ? " selected" : ""}>${text}</option>`,
                )
                .join(
                  "",
                )}</select> <span class="nowrap"><input type="number" id="icx" value="${+block.cx || 0}" aria-label="Value" style="width:52px;padding-left:6px;padding-right:2px">?</span>`
            : `<span class="mut">Add a sensor or a variable first.</span>`
          : `Is <select id="ii" aria-label="Input">${optionsHtml(
              flow.mm.inps.filter((input) => !input.an).map((input) => input.k),
              block.i,
            )}</select> <select id="ion" aria-label="ON or OFF"><option value="0"${block.off ? "" : " selected"}>ON</option><option value="1"${block.off ? " selected" : ""}>OFF</option></select>?`) +
      `</div><span class="mut">Yes arrow leaves from the</span> <select id="ifl" aria-label="Side the Yes arrow leaves from"><option value="0"${block.fl ? "" : " selected"}>bottom</option><option value="1"${block.fl ? " selected" : ""}>right</option></select>` +
      `<span class="nl"></span><label class="dmode">Decision type ${modeSelect}</label>`;
  }
  if (block.t == "start" || block.t == "end")
    html = `<span class="mut">Terminator</span> <select id="it"><option value="start"${block.t == "start" ? " selected" : ""}>Start</option><option value="end"${block.t == "end" ? " selected" : ""}>End</option></select>${block.t == "start" ? ` <input type="text" id="inm" value="${escapeHtml(block.nm || "")}" placeholder="Main program" title="Leave empty for the main program, or type a name to make this a subprogram" aria-label="Subprogram name, empty for the main program" style="width:160px">` : ""}`;
  if (block.t == "sub")
    html = `<span class="mut">Subprogram</span> <select id="isb">${optionsHtml(
      chartNames().filter((name) => name != "Main"),
      block.c,
    )}</select>`;
  body.innerHTML = html + `<button id="idel">Delete block</button>`;
  /** When the control changes, passes its value to update() and redraws. */
  const onChange = (selector, update) => {
    const control = $(selector);
    if (control)
      control.onchange = () => {
        update(control.value);
        draw();
      };
  };
  body.querySelectorAll("[data-oa]").forEach(
    (select) =>
      (select.onchange = () => {
        block.o[+select.dataset.oa].a = select.value;
        draw();
      }),
  );
  body.querySelectorAll("[data-ov]").forEach(
    (select) =>
      (select.onchange = () => {
        block.o[+select.dataset.ov].v = select.value == "1";
        draw();
      }),
  );
  body.querySelectorAll("[data-ox]").forEach(
    (button) =>
      (button.onclick = () => {
        block.o.splice(+button.dataset.ox, 1);
        draw();
        showInspector();
      }),
  );
  const addButton = $("#iadd");
  if (addButton)
    addButton.onclick = () => {
      block.o.push({
        a:
          mimic.out.find((output) => !block.o.some((setting) => setting.a == output)) ||
          mimic.out[0],
        v: true,
      });
      draw();
      showInspector();
    };
  onChange("#is", (value) => (block.s = Math.max(0, +value || 0)));
  onChange("#ii", (value) => (block.i = value));
  onChange("#it", (value) => {
    block.t = value;
    if (value == "end") delete block.nm;
  });
  {
    const nameBox = $("#inm");
    if (nameBox)
      nameBox.onchange = () => {
        const newName = nameBox.value.replace(/\W/g, "").slice(0, 24),
          oldName = block.nm;
        if (newName && newName !== oldName && chartList().some((chart) => chart.name == newName)) {
          nameBox.value = oldName || "";
          setStatus("There is already a subprogram called " + newName + ".");
          return;
        }
        if (newName) block.nm = newName;
        else delete block.nm;
        flow.n.forEach((other) => {
          if (other.t == "sub" && oldName && other.c == oldName) other.c = newName || undefined;
        });
        draw();
        showInspector();
      };
  }
  onChange("#ifl", (value) => (block.fl = value == "1"));
  onChange("#idm", (mode) => {
    block.m = mode;
    if (mode == "c" && !block.q) block.q = block.cv ? compareExpr(block) : "";
    if (mode == "k" && !block.cv) {
      const analog = flow.mm.inps.find((input) => input.an);
      block.cv = analog ? analog.k : (flow.vars[0] || {}).k || "";
      block.co = "<";
      block.cx = analog ? Math.round((analog.min + analog.max) / 2) : 0;
    }
    if (mode == "i" && !block.i) {
      const digital = flow.mm.inps.find((input) => !input.an);
      block.i = digital && digital.k;
    }
    showInspector();
  });
  onChange("#ion", (value) => (block.off = value == "1"));
  onChange("#icv", (value) => (block.cv = value));
  onChange("#ico", (value) => (block.co = value));
  {
    const valueBox = $("#icx");
    if (valueBox)
      valueBox.oninput = () => {
        block.cx = +valueBox.value || 0;
        draw();
      };
  }
  {
    const conditionBox = $("#idq");
    if (conditionBox)
      conditionBox.oninput = () => {
        block.q = conditionBox.value;
        draw();
      };
  }
  body.querySelectorAll("[data-cv]").forEach(
    (select) =>
      (select.onchange = () => {
        block.calc[+select.dataset.cv].v = select.value;
        draw();
      }),
  );
  body.querySelectorAll("[data-cx]").forEach(
    (box) =>
      (box.oninput = () => {
        block.calc[+box.dataset.cx].x = box.value;
        draw();
      }),
  );
  body.querySelectorAll("[data-cd]").forEach(
    (button) =>
      (button.onclick = () => {
        block.calc.splice(+button.dataset.cd, 1);
        draw();
        showInspector();
      }),
  );
  {
    const addCalc = $("#ica");
    if (addCalc)
      addCalc.onclick = () => {
        (block.calc = block.calc || []).push({ v: flow.vars[0].k, x: "" });
        draw();
        showInspector();
      };
  }
  onChange("#isb", (value) => (block.c = value));
  $("#idel").onclick = () => deleteBlock(block.id);
}
/** Where the student has dragged the edit popup to ({ left, top } in the flowchart panel), or null to place it beside the block. */
let popupMovedTo = null,
  popupDrag = null;
/** Positions the block edit pop-up beside the selected blocks: to the right of the flowchart if there is room, otherwise beside or below the blocks, and always inside the canvas and window. */
function placeEditPopup() {
  const popup = $("#bpop");
  if (popup.hidden) {
    popupMovedTo = null;
    return;
  }
  const selected = [...selectedIds].map(nodeById).filter(Boolean);
  if (!selected.length) {
    popup.hidden = true;
    popupMovedTo = null;
    return;
  }
  const section = popup.offsetParent;
  if (!section) return;
  popup.style.width = Math.max(200, Math.min(320, $("#cv").clientWidth - 12)) + "px";
  /* If the student has dragged the popup somewhere, keep it there (inside the flowchart panel). */
  if (popupMovedTo) {
    popup.style.left =
      Math.max(0, Math.min(section.clientWidth - popup.offsetWidth, popupMovedTo.left)) + "px";
    popup.style.top =
      Math.max(0, Math.min(section.clientHeight - popup.offsetHeight, popupMovedTo.top)) + "px";
    return;
  }
  const sectionRect = section.getBoundingClientRect(),
    svgRect = canvasSvg.getBoundingClientRect(),
    canvasRect = $("#cv").getBoundingClientRect(),
    popupWidth = popup.offsetWidth,
    popupHeight = popup.offsetHeight,
    minX = Math.min(...selected.map((block) => block.x)),
    maxX = Math.max(...selected.map((block) => block.x + blockWidth)),
    minY = Math.min(...selected.map((block) => block.y)),
    maxY = Math.max(...selected.map((block) => block.y + blockHeight(block))),
    blocksLeft = svgRect.left - sectionRect.left + minX * zoom,
    blocksRight = svgRect.left - sectionRect.left + maxX * zoom,
    blocksTop = svgRect.top - sectionRect.top + minY * zoom,
    blocksBottom = svgRect.top - sectionRect.top + maxY * zoom,
    canvasLeft = canvasRect.left - sectionRect.left,
    canvasWidth = canvasRect.width,
    canvasTop = canvasRect.top - sectionRect.top,
    canvasHeight = canvasRect.height;
  const chartRight =
    svgRect.left -
    sectionRect.left +
    Math.max(...flow.n.map((block) => block.x + blockWidth)) * zoom +
    48;
  let left,
    top = blocksTop;
  if (chartRight + popupWidth <= canvasLeft + canvasWidth - 6 && chartRight - blocksRight < 420)
    left = Math.max(chartRight, blocksRight + 12);
  else if (blocksRight + 12 + popupWidth <= canvasLeft + canvasWidth - 6) left = blocksRight + 12;
  else if (blocksLeft - 12 - popupWidth >= canvasLeft + 6) left = blocksLeft - 12 - popupWidth;
  else {
    left = Math.max(
      canvasLeft + 6,
      Math.min(blocksLeft, canvasLeft + canvasWidth - popupWidth - 6),
    );
    top = blocksBottom + 10;
    if (top + popupHeight > canvasTop + canvasHeight - 6) top = blocksTop - popupHeight - 10;
  }
  top = Math.max(canvasTop + 6, Math.min(top, canvasTop + canvasHeight - popupHeight - 6));
  left = Math.max(canvasLeft + 6, Math.min(left, canvasLeft + canvasWidth - popupWidth - 6));
  left = Math.max(
    6 - sectionRect.left,
    Math.min(left, innerWidth - sectionRect.left - popupWidth - 8),
  );
  popup.style.left = Math.round(left) + "px";
  popup.style.top = Math.round(top) + "px";
}
/* The ✕ on the block edit popup. */
$("#popx").onclick = () => {
  selectedIds = new Set();
  selectedId = null;
  pendingArrow = null;
  showInspector();
  draw();
};
/* Keep the edit popup next to its block when the canvas scrolls or the window resizes. */
$("#cv").addEventListener("scroll", () => placeEditPopup());
addEventListener("resize", () => placeEditPopup());
/** Deletes one block and its arrows. */
function deleteBlock(id) {
  selectedIds = new Set([id]);
  deleteSelected();
}
/** Deletes the selected blocks and their arrows. */
function deleteSelected() {
  const ids = new Set(selectedIds);
  flow.n = flow.n.filter((block) => !ids.has(block.id));
  flow.e = flow.e.filter((edge) => !ids.has(edge.f) && !ids.has(edge.t));
  selectedIds = new Set();
  selectedId = null;
  pendingArrow = null;
  draw();
  showInspector();
}
/* The shape buttons in the toolbar: each adds a new block of that kind. */
document.querySelectorAll("[data-add]").forEach(
  (button) =>
    (button.onclick = () => {
      if (isGcse) {
        gcseAddBlock(button.dataset.add);
        return;
      }
      const kind =
          button.dataset.add == "term"
            ? flow.n.some((block) => block.t == "start" && !block.nm)
              ? "end"
              : "start"
            : button.dataset.add,
        mimic = currentMimic(),
        canvas = $("#cv");
      if (kind == "sub" && chartList().length < 2)
        return setStatus("Make a subprogram first: use New subprogram in the shapes bar.");
      if (
        (kind == "out" && !mimic.out.length) ||
        (kind == "dec" && !Object.keys(mimic.inp).length && !flow.vars.length)
      )
        return setStatus("This mimic has nothing for that block to use.");
      const id = "n" + Date.now().toString(36),
        newBlock = {
          id,
          t: kind,
          x: Math.round((canvas.scrollLeft + 20 + (flow.n.length % 5) * 20) / 10) * 10,
          y: Math.round((canvas.scrollTop + 20 + (flow.n.length % 5) * 20) / 10) * 10,
        };
      if (kind == "out") newBlock.o = [{ a: mimic.out[0], v: true }];
      if (kind == "wait") newBlock.s = 1;
      if (kind == "sub")
        newBlock.c = (chartList().find((chart) => chart.name != "Main") || {}).name;
      if (kind == "dec") {
        const digitalInputs = flow.mm.inps.filter((input) => !input.an);
        newBlock.i = digitalInputs[0] && digitalInputs[0].k;
        if (!newBlock.i) {
          const analog = flow.mm.inps.find((input) => input.an);
          if (analog) {
            newBlock.m = "k";
            newBlock.cv = analog.k;
            newBlock.co = "<";
            newBlock.cx = Math.round((analog.min + analog.max) / 2);
          } else {
            newBlock.m = "c";
            newBlock.q = "";
          }
        }
      }
      flow.n.push(newBlock);
      selectedId = id;
      selectedIds = new Set([id]);
      draw();
      showInspector();
    }),
);
/** Pressing on the canvas: remove an arrow, start an arrow from a dot, finish an arrow on a block, drag a chart by its frame, select and drag blocks, or start a selection box. */
$("#cv").addEventListener("pointerdown", (event) => {
  const target = event.target,
    blockEl = target.closest(".nd"),
    arrowEl = target.closest("[data-e]"),
    canvas = $("#cv");
  if (
    target === canvas &&
    (event.offsetX >= canvas.clientWidth || event.offsetY >= canvas.clientHeight)
  )
    return;
  if (arrowEl) {
    flow.e.splice(+arrowEl.dataset.e, 1);
    draw();
    return;
  }
  if (target.dataset && target.dataset.port) {
    pendingArrow = { f: blockEl.dataset.id, p: target.dataset.port };
    selectedId = null;
    selectedIds = new Set();
    showInspector();
    setStatus("Drag to the block this arrow should lead to, or click it.");
    draw();
    const fromBlock = nodeById(pendingArrow.f);
    portDrag = {
      sx: event.clientX,
      sy: event.clientY,
      px: fromBlock.x + +target.getAttribute("cx"),
      py: fromBlock.y + +target.getAttribute("cy"),
      mv: false,
    };
    event.preventDefault();
    return;
  }
  const frameLabel = target.closest && target.closest("[data-fr]");
  if (frameLabel && !pendingArrow) {
    const startId = frameLabel.dataset.fr,
      startBlock = nodeById(startId);
    if (startBlock) {
      selectedIds = new Set(connectedBlocks(startId).map((block) => block.id));
      selectedId = null;
      const frameSvgRect = canvasSvg.getBoundingClientRect();
      blockDrag = {
        id: startId,
        ox: (event.clientX - frameSvgRect.left) / zoom - startBlock.x,
        oy: (event.clientY - frameSvgRect.top) / zoom - startBlock.y,
        mx: startBlock.x,
        my: startBlock.y,
        s: [...selectedIds].map((id) => {
          const member = nodeById(id);
          return [member, member.x, member.y];
        }),
      };
      showInspector();
      draw();
      event.preventDefault();
      return;
    }
  }
  if (blockEl) {
    const id = blockEl.dataset.id;
    if (pendingArrow) {
      flow.e = flow.e.filter((edge) => !(edge.f == pendingArrow.f && edge.p == pendingArrow.p));
      flow.e.push({ f: pendingArrow.f, p: pendingArrow.p, t: id });
      pendingArrow = null;
      setStatus("");
    }
    if (event.shiftKey || event.ctrlKey || event.metaKey) {
      selectedIds.has(id) ? selectedIds.delete(id) : selectedIds.add(id);
    } else if (!selectedIds.has(id)) selectedIds = new Set([id]);
    selectedId = selectedIds.size == 1 ? [...selectedIds][0] : null;
    const clicked = nodeById(id),
      clickSvgRect = canvasSvg.getBoundingClientRect();
    blockDrag = {
      id,
      ox: (event.clientX - clickSvgRect.left) / zoom - clicked.x,
      oy: (event.clientY - clickSvgRect.top) / zoom - clicked.y,
      mx: clicked.x,
      my: clicked.y,
      s: [...selectedIds].map((id) => {
        const member = nodeById(id);
        return [member, member.x, member.y];
      }),
    };
    showInspector();
    draw();
    event.preventDefault();
    return;
  }
  if (event.pointerType == "touch" && !placing) {
    if (pendingArrow) {
      pendingArrow = null;
      setStatus("");
      draw();
    }
    touchPan = {
      x: event.clientX,
      y: event.clientY,
      l: canvas.scrollLeft,
      t: canvas.scrollTop,
      id: event.pointerId,
    };
    return;
  }
  pendingArrow = null;
  setStatus("");
  const moveSvgRect = canvasSvg.getBoundingClientRect(),
    pointX = (event.clientX - moveSvgRect.left) / zoom,
    pointY = (event.clientY - moveSvgRect.top) / zoom,
    add = event.shiftKey || event.ctrlKey || event.metaKey;
  selectBox = {
    x0: pointX,
    y0: pointY,
    x1: pointX,
    y1: pointY,
    prev: add ? new Set(selectedIds) : new Set(),
  };
  if (!add) {
    selectedIds = new Set();
    selectedId = null;
  }
  showInspector();
  draw();
  event.preventDefault();
});
/** An arrow being dragged out of a block's dot, or null. */
let portDrag = null;
/** The block under a point on the screen (not the one the arrow starts from), for dropping an arrow on. */
const dropTargetAt = (clientX, clientY) => {
  const element = document.elementFromPoint(clientX, clientY),
    blockEl = element && element.closest && element.closest("#svg .nd");
  return blockEl && blockEl.dataset.id != (pendingArrow && pendingArrow.f) ? blockEl : null;
};
/** Moving the pointer: draws the dotted arrow line while dragging from a dot, grows the selection box, or moves the dragged blocks. */
addEventListener("pointermove", (event) => {
  const svgRect = canvasSvg.getBoundingClientRect();
  if (portDrag) {
    if (!portDrag.mv && Math.hypot(event.clientX - portDrag.sx, event.clientY - portDrag.sy) < 6)
      return;
    portDrag.mv = true;
    let dragLine = canvasSvg.querySelector("#rub");
    if (!dragLine) {
      dragLine = document.createElementNS("http://www.w3.org/2000/svg", "path");
      dragLine.id = "rub";
      canvasSvg.append(dragLine);
    }
    dragLine.setAttribute(
      "d",
      `M${portDrag.px},${portDrag.py}L${(event.clientX - svgRect.left) / zoom},${(event.clientY - svgRect.top) / zoom}`,
    );
    canvasSvg.querySelectorAll(".nd.drop").forEach((pointX) => pointX.classList.remove("drop"));
    const blockEl = dropTargetAt(event.clientX, event.clientY);
    if (blockEl) blockEl.classList.add("drop");
    return;
  }
  if (selectBox) {
    selectBox.x1 = (event.clientX - svgRect.left) / zoom;
    selectBox.y1 = (event.clientY - svgRect.top) / zoom;
    const left = Math.min(selectBox.x0, selectBox.x1),
      right = Math.max(selectBox.x0, selectBox.x1),
      top = Math.min(selectBox.y0, selectBox.y1),
      bottom = Math.max(selectBox.y0, selectBox.y1);
    selectedIds = new Set(selectBox.prev);
    flow.n.forEach((block) => {
      if (
        block.x < right &&
        block.x + blockWidth > left &&
        block.y < bottom &&
        block.y + blockHeight(block) > top
      )
        selectedIds.add(block.id);
    });
    draw();
    return;
  }
  if (!blockDrag) return;
  let dx =
      Math.round(((event.clientX - svgRect.left) / zoom - blockDrag.ox) / 10) * 10 - blockDrag.mx,
    dy = Math.round(((event.clientY - svgRect.top) / zoom - blockDrag.oy) / 10) * 10 - blockDrag.my;
  dx = Math.max(dx, -Math.min(...blockDrag.s.map((item) => item[1])));
  dy = Math.max(dy, -Math.min(...blockDrag.s.map((item) => item[2])));
  blockDrag.s.forEach(([member, startX, startY]) => {
    member.x = startX + dx;
    member.y = startY + dy;
  });
  draw();
  /* While hovering over another block, show that it can't be dropped there. */
  if (blocksClash(blockDrag.s.map((item) => item[0])))
    blockDrag.s.forEach(([member]) => {
      const blockEl = canvasSvg.querySelector(`.nd[data-id="${CSS.escape(member.id)}"]`);
      if (blockEl) blockEl.classList.add("clash");
    });
});
/** Letting go: finishes a dragged arrow, a block drag or a selection box. */
addEventListener("pointerup", (event) => {
  if (portDrag) {
    const drag = portDrag;
    portDrag = null;
    if (drag.mv) {
      const blockEl = dropTargetAt(event.clientX, event.clientY);
      if (blockEl && pendingArrow) {
        flow.e = flow.e.filter((edge) => !(edge.f == pendingArrow.f && edge.p == pendingArrow.p));
        flow.e.push({ f: pendingArrow.f, p: pendingArrow.p, t: blockEl.dataset.id });
        setStatus("");
      } else setStatus("Drop the arrow on a block to join them.");
      pendingArrow = null;
      draw();
    }
    return;
  }
  finishBlockDrag();
  if (selectBox) {
    selectBox = null;
    selectedId = selectedIds.size == 1 ? [...selectedIds][0] : null;
    showInspector();
    draw();
  }
});
/** Keys: Escape clears the selection, Delete removes the selected blocks, Ctrl+A selects everything. */
/** True when the flowchart editor is on screen with no dialog over it, so its keyboard shortcuts
    (Delete, Ctrl+A, Ctrl+Z) can't change a flowchart from the home screen, Paper 2 or a dialog. */
const editorShowing = () =>
  !document.body.classList.contains("home") &&
  !document.body.classList.contains("p2mode") &&
  !document.querySelector("dialog[open]");
addEventListener("keydown", (event) => {
  if (event.key == "Escape" && event.target.closest && event.target.closest("#bpop")) {
    $("#popx").click();
    return;
  }
  if (/INPUT|SELECT|TEXTAREA/.test(event.target.tagName) || !editorShowing()) return;
  if (event.key == "Escape") {
    pendingArrow = null;
    selectedIds = new Set();
    selectedId = null;
    setStatus("");
    showInspector();
    draw();
  }
  if ((event.key == "Delete" || event.key == "Backspace") && selectedIds.size) deleteSelected();
  if ((event.ctrlKey || event.metaKey) && event.key == "a") {
    event.preventDefault();
    selectedIds = new Set(flow.n.map((block) => block.id));
    selectedId = null;
    showInspector();
    draw();
  }
});

/* The edit popup can be dragged by its title bar, so it never hides the part of the flowchart you need. */
$("#bpop .ph").addEventListener("pointerdown", (event) => {
  if (event.button !== 0 || event.target.closest("button")) return;
  const popup = $("#bpop");
  popupDrag = {
    x: event.clientX,
    y: event.clientY,
    left: popup.offsetLeft,
    top: popup.offsetTop,
  };
  $("#bpop .ph").setPointerCapture(event.pointerId);
  popup.classList.add("moving");
  event.preventDefault();
});
$("#bpop .ph").addEventListener("pointermove", (event) => {
  if (!popupDrag) return;
  popupMovedTo = {
    left: popupDrag.left + event.clientX - popupDrag.x,
    top: popupDrag.top + event.clientY - popupDrag.y,
  };
  placeEditPopup();
});
["pointerup", "pointercancel"].forEach((eventType) =>
  $("#bpop .ph").addEventListener(eventType, () => {
    popupDrag = null;
    $("#bpop").classList.remove("moving");
  }),
);
