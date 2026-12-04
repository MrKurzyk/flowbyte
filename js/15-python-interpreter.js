/* FlowByte: GCSE Python: the interpreter, imports and running flowcharts block by block. */

/* ---- engine ---- */
let pyEnv = null;
/** A module (random, math or time) that has been imported. */
class PyMod {
  constructor(moduleName) {
    this.m = moduleName;
  }
}
/** The modules a program can import, and what each one provides. */
const MODULES = {
    random: ["randint", "random", "choice", "randrange", "shuffle", "uniform"],
    math: ["sqrt", "floor", "ceil", "sin", "cos", "tan", "log", "fabs", "pi", "e"],
    time: ["sleep"],
  },
  /** Names that can be imported on their own with "from ... import ...", and the module each comes from. */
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
/** Stops with a ModuleNotFoundError if the module is not one the app supports. */
function checkModule(moduleName) {
  if (!MODULES[moduleName])
    throw new PyError(
      "ModuleNotFoundError",
      `No module named '${moduleName}'. You can use random, math and time here.`,
    );
}
/** The value of module.member: a number (math.pi) or a function reference. */
function moduleMember(moduleName, member) {
  if (moduleName == "math" && member == "pi") return new PyFloat(Math.PI);
  if (moduleName == "math" && member == "e") return new PyFloat(Math.E);
  if (MODULES[moduleName].includes(member)) return { mfn: [moduleName, member] };
  throw new PyError("AttributeError", `module '${moduleName}' has no attribute '${member}'`);
}
/** Calls a function from an imported module. */
function callModuleFn(moduleName, fnName, args) {
  if (moduleName == "random") return randomFn(fnName, args);
  if (moduleName == "math") return mathFn(fnName, args);
  if (moduleName == "time" && fnName == "sleep") return null;
  throw new PyError("AttributeError", `module '${moduleName}' has no attribute '${fnName}'`);
}
/** Sets a variable without adding it to the trace table (used for imports). */
function bindQuiet(frame, name, value) {
  (frame.fn && !frame.glob.has(name) ? frame.vars : pyEnv.G)[name] = value;
}
/** Finds a variable in the current frame (function or list comprehension) or the global variables. Returns undefined if there is none. */
function lookupVar(frame, name) {
  if (frame.comp) {
    if (name in frame.vars) return frame.vars[name];
    return lookupVar(frame.parent, name);
  }
  if (frame.fn && !frame.glob.has(name) && name in frame.vars) return frame.vars[name];
  if (name in pyEnv.G) return pyEnv.G[name];
  return undefined;
}
/** Gets a variable's value, or a built-in or subroutine with that name. Raises NameError if it does not exist. */
function getVar(frame, name) {
  const value = lookupVar(frame, name);
  if (value !== undefined) return value;
  if (pyEnv.mode != "code") {
    if (BARE_IMPORTS[name]) return moduleMember(BARE_IMPORTS[name], name);
    if (MODULES[name]) return new PyMod(name);
  }
  if (
    BUILTINS[name] ||
    name == "print" ||
    name == "input" ||
    name == "sorted" ||
    (pyEnv.charts[name] && name != "Main")
  )
    return { fnRef: name };
  throw new PyError("NameError", `name '${name}' is not defined` + didYouMean(frame, name));
}
/**
 * Like Python 3.10 and later, suggests a name that is defined and looks almost the same
 * (different capitals, or one letter different), e.g. ". Did you mean: 'total'?".
 */
function didYouMean(frame, name) {
  const known = new Set([
    ...Object.keys((frame && frame.vars) || {}),
    ...Object.keys(pyEnv.G || {}),
    ...Object.keys(pyEnv.charts || {}).filter((chartName) => chartName != "Main"),
    ...Object.keys(BUILTINS).filter((builtin) => builtin[0] != "_"),
    "print",
    "input",
    "sorted",
  ]);
  /** True if two names differ by one letter added, removed or changed. */
  const oneLetterApart = (first, second) => {
    if (Math.abs(first.length - second.length) > 1) return false;
    let start = 0;
    while (start < first.length && first[start] == second[start]) start++;
    return (
      first.slice(start + 1) == second.slice(start + 1) ||
      first.slice(start + 1) == second.slice(start) ||
      first.slice(start) == second.slice(start + 1)
    );
  };
  const match =
    [...known].find((candidate) => candidate.toLowerCase() == name.toLowerCase()) ||
    (name.length >= 3 &&
      [...known].find((candidate) => candidate.length >= 3 && oneLetterApart(candidate, name)));
  return match && match != name ? `. Did you mean: '${match}'?` : "";
}
/** Sets a variable in the current frame (or globally) and adds it to the trace table. */
function setVar(frame, name, value) {
  (frame.fn && !frame.glob.has(name) ? frame.vars : pyEnv.G)[name] = value;
  pyEnv.set(frame, name, value);
}
/** Works out the value of a Python expression. It is a generator so input() can pause the program. */
function* evalExpression(expr, frame) {
  switch (expr.k) {
    case "num":
      return expr.f ? new PyFloat(expr.v) : expr.v;
    case "str":
      return expr.v;
    case "const":
      return expr.v;
    case "fstr": {
      let text = "";
      for (const part of expr.parts) {
        if (typeof part == "string") text += part;
        else {
          const value = yield* evalExpression(part.e, frame);
          text += applyFormatSpec(value, part.spec);
        }
      }
      return text;
    }
    case "name":
      return getVar(frame, expr.id);
    case "list": {
      const items = [];
      for (const item of expr.a) items.push(yield* evalExpression(item, frame));
      return items;
    }
    case "tuple": {
      const tupleItems = [];
      for (const tupleItem of expr.a) tupleItems.push(yield* evalExpression(tupleItem, frame));
      return makeTuple(tupleItems);
    }
    case "dict": {
      const dict = new PyDict();
      for (let index = 0; index < expr.ks.length; index++) {
        const key = yield* evalExpression(expr.ks[index], frame);
        const dictValue = yield* evalExpression(expr.vs[index], frame);
        dict.set(key, dictValue);
      }
      return dict;
    }
    case "index": {
      const target = yield* evalExpression(expr.o, frame);
      const indexValue = yield* evalExpression(expr.i, frame);
      return pyIndex(target, indexValue);
    }
    case "slice": {
      const sliced = yield* evalExpression(expr.o, frame);
      let start = null,
        stop = null,
        step = 1;
      if (expr.lo) start = numValue(yield* evalExpression(expr.lo, frame));
      if (expr.hi) stop = numValue(yield* evalExpression(expr.hi, frame));
      if (expr.st) step = numValue(yield* evalExpression(expr.st, frame));
      if (typeof sliced != "string" && !Array.isArray(sliced))
        throw new PyError("TypeError", `'${typeName(sliced)}' object is not subscriptable`);
      if (step == 0) throw new PyError("ValueError", "slice step cannot be zero");
      /* Count a string by characters, so an emoji is one character, as in Python. */
      const items = typeof sliced == "string" ? [...sliced] : sliced,
        length = items.length,
        indexes = [];
      if (step > 0) {
        const first =
            start === null ? 0 : start < 0 ? Math.max(0, length + start) : Math.min(length, start),
          last =
            stop === null ? length : stop < 0 ? Math.max(0, length + stop) : Math.min(length, stop);
        for (let pos = first; pos < last; pos += step) indexes.push(pos);
      } else {
        const fromIndex =
            start === null ? length - 1 : start < 0 ? length + start : Math.min(length - 1, start),
          toIndex =
            stop === null
              ? -1
              : stop < 0
                ? Math.max(-1, length + stop)
                : Math.min(length - 1, stop);
        for (let backPos = fromIndex; backPos > toIndex; backPos += step) indexes.push(backPos);
      }
      const picked = indexes.map((index) => items[index]);
      return typeof sliced == "string" ? picked.join("") : sliced.tup ? makeTuple(picked) : picked;
    }
    case "un": {
      const operand = yield* evalExpression(expr.x, frame);
      if (expr.op == "not") return !truthy(operand);
      if (!isNumber(operand))
        throw new PyError(
          "TypeError",
          `bad operand type for unary ${expr.op}: '${typeName(operand)}'`,
        );
      if (expr.op == "-" && typeof operand == "bigint") return normaliseInt(-operand);
      return expr.op == "-" ? makeNumber(-numValue(operand), operand instanceof PyFloat) : operand;
    }
    case "bin": {
      const left = yield* evalExpression(expr.l, frame);
      const right = yield* evalExpression(expr.r, frame);
      return arithmetic(expr.op, left, right);
    }
    case "bool": {
      const leftValue = yield* evalExpression(expr.l, frame);
      if (expr.op == "and" ? !truthy(leftValue) : truthy(leftValue)) return leftValue;
      return yield* evalExpression(expr.r, frame);
    }
    case "cmp": {
      let leftCompare = yield* evalExpression(expr.es[0], frame);
      for (let opIndex = 0; opIndex < expr.ops.length; opIndex++) {
        const rightCompare = yield* evalExpression(expr.es[opIndex + 1], frame);
        if (!pyCompare(expr.ops[opIndex], leftCompare, rightCompare)) return false;
        leftCompare = rightCompare;
      }
      return true;
    }
    case "ifexp": {
      const condition = yield* evalExpression(expr.c, frame);
      return yield* evalExpression(truthy(condition) ? expr.a : expr.b, frame);
    }
    case "lcomp": {
      const sourceList = toSeq(yield* evalExpression(expr.it, frame)).slice(),
        compFrame = { vars: {}, glob: new Set(), fn: frame.fn, comp: true, parent: frame },
        out = [];
      for (const element of sourceList) {
        bindLocal(compFrame, expr.v, element);
        let ok = true;
        for (const filter of expr.conds) {
          if (!truthy(yield* evalExpression(filter, compFrame))) {
            ok = false;
            break;
          }
        }
        if (ok) out.push(yield* evalExpression(expr.el, compFrame));
      }
      return out;
    }
    case "attr": {
      if (expr.o.k == "name") {
        const moduleObj =
          expr.o.id in MODULES && lookupVar(frame, expr.o.id) === undefined && pyEnv.mode != "code"
            ? new PyMod(expr.o.id)
            : yield* evalExpression(expr.o, frame);
        if (moduleObj instanceof PyMod) return moduleMember(moduleObj.m, expr.a);
      }
      throw new PyError("AttributeError", `'${expr.a}' needs brackets after it, like ${expr.a}()`);
    }
    case "call":
      return yield* evalCall(expr, frame);
  }
  throw new PyError("SyntaxError", "this isn't supported here");
}
/** Sets the loop variable(s) of a list comprehension. */
function bindLocal(frame, names, value) {
  if (typeof names == "string") {
    frame.vars[names] = value;
    return;
  }
  const values = toSeq(value);
  if (values.length != names.length)
    throw new PyError(
      "ValueError",
      `expected ${names.length} values to unpack, got ${values.length}`,
    );
  names.forEach((name, index) => (frame.vars[name] = values[index]));
}
/** Calls a function value, such as the key given to sorted(): a built-in, an imported function or a subroutine. */
function* callFunctionValue(fn, args) {
  if (fn && fn.mfn) return callModuleFn(fn.mfn[0], fn.mfn[1], args);
  const name = fn && fn.fnRef;
  if (name && pyEnv.charts[name] && name != "Main") return yield* runChart(name, args, {});
  if (name && BUILTINS[name]) return BUILTINS[name](...args);
  throw new PyError("TypeError", `'${typeName(fn)}' object is not callable`);
}
/** Sorts a list the way sorted() and list.sort() do, with optional key= and reverse=. Equal items keep their order. */
function* sortItems(items, kwargs) {
  const keys = [];
  if (kwargs.key !== undefined && kwargs.key !== null)
    for (const item of items) keys.push(yield* callFunctionValue(kwargs.key, [item]));
  else keys.push(...items);
  const direction = kwargs.reverse && truthy(kwargs.reverse) ? -1 : 1;
  return items
    .map((item, index) => index)
    .sort((first, second) => direction * sortKey(keys[first], keys[second]))
    .map((index) => items[index]);
}
/** Calls a function: an imported function, a method, a subroutine (another chart), input, print or a built-in. */
function* evalCall(expr, frame) {
  const args = [];
  for (const arg of expr.args) args.push(yield* evalExpression(arg, frame));
  const kwargs = {};
  for (const key in expr.kw) kwargs[key] = yield* evalExpression(expr.kw[key], frame);
  if (expr.f.k == "attr") {
    if (
      expr.f.o.k == "name" &&
      MODULES[expr.f.o.id] &&
      lookupVar(frame, expr.f.o.id) === undefined
    ) {
      if (pyEnv.mode == "code")
        throw new PyError(
          "NameError",
          `name '${expr.f.o.id}' is not defined. Add  import ${expr.f.o.id}  at the top of your program.`,
        );
      moduleMember(expr.f.o.id, expr.f.a);
      return callModuleFn(expr.f.o.id, expr.f.a, args);
    }
    {
      const module = expr.f.o.k == "name" ? lookupVar(frame, expr.f.o.id) : undefined;
      if (module instanceof PyMod) {
        moduleMember(module.m, expr.f.a);
        return callModuleFn(module.m, expr.f.a, args);
      }
    }
    const target = yield* evalExpression(expr.f.o, frame);
    if (expr.f.a == "sort" && Array.isArray(target) && !target.tup && !args.length) {
      const sorted = yield* sortItems(target.slice(), kwargs);
      target.splice(0, target.length, ...sorted);
      if (expr.f.o.k == "name") pyEnv.set(frame, expr.f.o.id, target);
      return null;
    }
    const result = callMethod(target, expr.f.a, args, kwargs);
    if (
      (Array.isArray(target) || target instanceof PyDict) &&
      MUTATING_METHODS.has(expr.f.a) &&
      expr.f.o.k == "name"
    )
      pyEnv.set(frame, expr.f.o.id, target);
    return result;
  }
  if (expr.f.k != "name") throw new PyError("TypeError", "this can't be called");
  let fnName = expr.f.id;
  let value = lookupVar(frame, fnName);
  if (value === undefined && pyEnv.mode != "code" && BARE_IMPORTS[fnName])
    value = moduleMember(BARE_IMPORTS[fnName], fnName);
  if (value === undefined && pyEnv.mode != "code" && fnName == "random" && !pyEnv.charts.random)
    value = { mfn: ["random", "random"] };
  if (value && value.mfn) return callModuleFn(value.mfn[0], value.mfn[1], args);
  if (value === undefined && pyEnv.mode == "code" && BARE_IMPORTS[fnName] && !pyEnv.charts[fnName])
    throw new PyError(
      "NameError",
      `name '${fnName}' is not defined. Add  from ${BARE_IMPORTS[fnName]} import ${fnName}  at the top of your program.`,
    );
  if (value !== undefined) {
    if (value && value.fnRef) fnName = value.fnRef;
    else throw new PyError("TypeError", `'${typeName(value)}' object is not callable`);
  }
  if (pyEnv.charts[fnName] && fnName != "Main") return yield* runChart(fnName, args, kwargs);
  if (fnName == "input") {
    const prompt = args.length ? pyStr(args[0]) : "";
    const answer = yield { input: prompt };
    return answer;
  }
  if (fnName == "print") {
    const separator = kwargs.sep !== undefined && kwargs.sep !== null ? pyStr(kwargs.sep) : " ",
      end = kwargs.end !== undefined && kwargs.end !== null ? pyStr(kwargs.end) : "\n";
    pyEnv.out(args.map(pyStr).join(separator) + end);
    return null;
  }
  if (fnName == "sorted") return yield* sortItems(toSeq(args[0]).slice(), kwargs);
  if (fnName == "enumerate" && kwargs.start !== undefined) args[1] = kwargs.start;
  if (fnName == "round" && kwargs.ndigits !== undefined) args[1] = kwargs.ndigits;
  if (fnName == "open" && kwargs.mode !== undefined) args[1] = kwargs.mode;
  if (BUILTINS[fnName]) return BUILTINS[fnName](...args);
  throw new PyError("NameError", `name '${fnName}' is not defined` + didYouMean(frame, fnName));
}
/** Stores a value in an assignment target: a variable, several variables (unpacking) or a list or dictionary item. */
function* assignTarget(target, value, frame) {
  if (target.k == "name") {
    setVar(frame, target.id, value);
    return;
  }
  if (target.k == "tuple" || target.k == "list") {
    const values = toSeq(value);
    if (values.length < target.a.length)
      throw new PyError(
        "ValueError",
        `not enough values to unpack (expected ${target.a.length}, got ${values.length})`,
      );
    if (values.length > target.a.length)
      throw new PyError("ValueError", `too many values to unpack (expected ${target.a.length})`);
    for (let index = 0; index < target.a.length; index++)
      yield* assignTarget(target.a[index], values[index], frame);
    return;
  }
  const container = yield* evalExpression(target.o, frame);
  const itemIndex = yield* evalExpression(target.i, frame);
  if (container instanceof PyDict) {
    container.set(itemIndex, value);
  } else {
    if (!Array.isArray(container) || container.tup)
      throw new PyError(
        "TypeError",
        `'${typeName(container)}' object does not support item assignment`,
      );
    if (typeof itemIndex != "number")
      throw new PyError("TypeError", `list indices must be integers, not ${typeName(itemIndex)}`);
    let position = itemIndex;
    if (position < 0) position += container.length;
    if (position < 0 || position >= container.length)
      throw new PyError("IndexError", "list assignment index out of range");
    container[position] = value;
  }
  if (target.o.k == "name") pyEnv.set(frame, target.o.id, container);
}
/** Runs one Python statement. Returns { ret: value } for a return statement. */
function* execStatement(stmt, frame) {
  switch (stmt.k) {
    case "assign": {
      const value = yield* evalExpression(stmt.value, frame);
      for (const target of stmt.targets) yield* assignTarget(target, value, frame);
      return;
    }
    case "aug": {
      const current = yield* evalExpression(stmt.target, frame);
      const right = yield* evalExpression(stmt.value, frame);
      if (stmt.op == "+" && Array.isArray(current) && !current.tup && stmt.target.k == "name") {
        current.push(...toSeq(right));
        pyEnv.set(frame, stmt.target.id, current);
        return;
      }
      yield* assignTarget(stmt.target, arithmetic(stmt.op, current, right), frame);
      return;
    }
    case "expr":
      yield* evalExpression(stmt.value, frame);
      return;
    case "pass":
      return;
    case "import": {
      if (stmt.from) {
        checkModule(stmt.from);
        const names = stmt.star
          ? MODULES[stmt.from].map((member) => [member, member])
          : stmt.names || [];
        for (const [memberName, alias] of names)
          bindQuiet(frame, alias, moduleMember(stmt.from, memberName));
      } else
        for (const [moduleName, memberAlias] of stmt.mods || []) {
          checkModule(moduleName);
          bindQuiet(frame, memberAlias, new PyMod(moduleName));
        }
      return;
    }
    case "global":
      stmt.names.forEach((name) => frame.glob.add(name));
      return;
    case "del":
      for (const deleteTarget of stmt.ts) {
        if (deleteTarget.k == "name") {
          const scope =
            frame.fn && !frame.glob.has(deleteTarget.id) && deleteTarget.id in frame.vars
              ? frame.vars
              : pyEnv.G;
          if (!(deleteTarget.id in scope))
            throw new PyError("NameError", `name '${deleteTarget.id}' is not defined`);
          delete scope[deleteTarget.id];
        } else {
          const container = yield* evalExpression(deleteTarget.o, frame);
          const index = yield* evalExpression(deleteTarget.i, frame);
          if (container instanceof PyDict) container.del(index);
          else if (Array.isArray(container) && !container.tup) {
            let position = numValue(index);
            if (position < 0) position += container.length;
            if (position < 0 || position >= container.length)
              throw new PyError("IndexError", "list assignment index out of range");
            container.splice(position, 1);
          } else
            throw new PyError(
              "TypeError",
              `'${typeName(container)}' object doesn't support item deletion`,
            );
          if (deleteTarget.o.k == "name") pyEnv.set(frame, deleteTarget.o.id, container);
        }
      }
      return;
    case "return": {
      const returnValue = stmt.value ? yield* evalExpression(stmt.value, frame) : null;
      return { ret: returnValue };
    }
    case "break":
    case "continue":
      throw new PyError(
        "SyntaxError",
        `'${stmt.k}' can't go inside a flowchart block - draw the arrow to where the loop goes next instead`,
      );
    default:
      throw new PyError(
        "SyntaxError",
        `'${stmt.k}' can't go inside a block - draw it with arrows instead`,
      );
  }
}
/** Parsed block text, so each block is only parsed once. */
const PARSE_CACHE = new Map();
/** Parses text once and remembers the result (or the error), so blocks are not parsed again on every step. */
function cachedParse(cacheKey, parse) {
  if (!PARSE_CACHE.has(cacheKey)) {
    try {
      PARSE_CACHE.set(cacheKey, { v: parse() });
    } catch (error) {
      PARSE_CACHE.set(cacheKey, { e: error });
    }
    if (PARSE_CACHE.size > 3000) PARSE_CACHE.clear();
  }
  const cached = PARSE_CACHE.get(cacheKey);
  if (cached.e) throw cached.e;
  return cached.v;
}
/** Lets a block say OUTPUT x or INPUT x (pseudocode style) as well as print(x) and x = input(). */
const normaliseIO = (line, forRunning) => {
  let match;
  line = normaliseErlWords(line.trim());
  /* When a flowchart runs, INPUT gives a number if a number is typed, as in exam flowcharts. */
  if ((match = /^INPUT\s+(\w+)$/i.exec(line)))
    return forRunning ? `${match[1]} = _input_value(input())` : `${match[1]} = input()`;
  /* name = INPUT, or name = INPUT("prompt"), with INPUT in capitals as in exam flowcharts. */
  if ((match = /^(\w+)\s*=\s*INPUT\s*(?:\((.*)\))?$/.exec(line))) {
    const asking = `input(${match[2] || ""})`;
    return forRunning ? `${match[1]} = _input_value(${asking})` : `${match[1]} = ${asking}`;
  }
  if (!/^print\s*\(/.test(line) && (match = /^(?:OUTPUT|PRINT)\s+(.+)$/i.exec(line)))
    return `print(${match[1]})`;
  return line;
};
/**
 * Turns OCR Exam Reference Language words in a block into Python, outside any quoted text:
 * MOD → %, DIV → //, AND / OR / NOT → and / or / not, <> → !=, and ≥ ≤ ≠ × ÷ into Python.
 */
function normaliseErlWords(text) {
  return String(text || "")
    .split(/("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')/)
    .map((part, index) =>
      index % 2
        ? part
        : part
            .replace(/\bMOD\b/g, "%")
            .replace(/\bDIV\b/g, "//")
            .replace(/\bAND\b/g, "and")
            .replace(/\bOR\b/g, "or")
            .replace(/\bNOT\b/g, "not")
            .replace(/<>/g, "!=")
            /* Maths symbols students may type or paste in. */
            .replace(/≥/g, ">=")
            .replace(/≤/g, "<=")
            .replace(/≠/g, "!=")
            .replace(/×/g, "*")
            .replace(/÷/g, "/"),
    )
    .join("");
}
/** Tidies a decision's condition: exam words become Python, a trailing "?" goes and a single = becomes ==. */
const normaliseCondition = (text) => {
  text = normaliseErlWords(text || "")
    .trim()
    .replace(/\?\s*$/, "")
    /* "Is age >= 18?" is a common way to word a decision. */
    .replace(/^is\s+(?=\S)/i, "")
    .trim();
  let result = "",
    depth = 0,
    quote = null;
  for (let index = 0; index < text.length; index++) {
    const char = text[index];
    if (quote) {
      result += char;
      if (char == "\\") {
        result += text[++index] || "";
        continue;
      }
      if (char == quote) quote = null;
      continue;
    }
    if (char == '"' || char == "'") {
      quote = char;
      result += char;
      continue;
    }
    if ("([{".includes(char)) depth++;
    if (")]}".includes(char)) depth--;
    if (
      char == "=" &&
      depth == 0 &&
      !"<>=!".includes(text[index - 1] || "") &&
      text[index + 1] != "="
    ) {
      result += "==";
      continue;
    }
    result += char;
  }
  return result;
};
/** The name of each GCSE block shape, for error messages. */
const BLOCK_KIND_NAMES = {
  gT: "Terminator",
  gP: "Process",
  gIO: "Input / Output",
  gD: "Decision",
  gS: "Subroutine",
  gF: "File",
};
/** The Python statements inside one flowchart block. Loops and ifs are not allowed in a block. */
function blockStatements(block) {
  const code = (block.tx || "")
    .split("\n")
    .map((line) => (block.t == "gIO" ? normaliseIO(line, true) : normaliseErlWords(line.trim())))
    .filter(Boolean)
    .join("\n");
  return cachedParse("b:" + code, () => {
    const parsed = parsePython(code);
    parsed.body.forEach((stmt) => {
      if (["if", "while", "for", "def"].includes(stmt.k))
        throw new PyError(
          "SyntaxError",
          `an '${stmt.k}' can't go inside a ${BLOCK_KIND_NAMES[block.t]} block - use a Decision block and arrows`,
        );
    });
    return parsed.body;
  });
}
/** Splits text at commas that are not inside brackets or quotes. */
function splitTopLevelCommas(text) {
  const parts = [];
  let depth = 0,
    quote = null,
    cur = "";
  for (const char of text) {
    if (quote) {
      cur += char;
      if (char == quote) quote = null;
      continue;
    }
    if (char == '"' || char == "'") {
      quote = char;
      cur += char;
      continue;
    }
    if ("([{".includes(char)) depth++;
    if (")]}".includes(char)) depth--;
    if (char == "," && depth == 0) {
      parts.push(cur);
      cur = "";
      continue;
    }
    cur += char;
  }
  if (cur.trim()) parts.push(cur);
  return parts.map((part) => part.trim()).filter(Boolean);
}
/** The parameter names in a subroutine's Start block, e.g. "add(a, b)" gives ["a", "b"]. */
const fnParams = (text) => {
  const match = /^\s*(?:def\s+)?\w+\s*\(([\s\S]*)\)\s*(?:->[^:]*)?:?\s*$/.exec(text || "");
  return match ? splitTopLevelCommas(match[1]) : [];
};
/** The subroutine name in a Start block, e.g. "add(a, b)" gives "add". */
const startName = (text) => {
  const match = /^\s*(?:def\s+)?(\w+)\s*\(/.exec(text || "");
  return match ? match[1] : null;
};
/** Runs a chart (the main program or a subroutine) block by block, yielding after every block so the app can show each step. */
function* runChart(name, args, kwargs) {
  kwargs = kwargs || {};
  const forLoopState = {};
  const chart = pyEnv.charts[name];
  const startBlock = chart && (chart.st || chart.n.find((block) => block.t == "gT" && !block.e));
  if (!startBlock)
    throw new PyError(
      "FlowchartError",
      name == "Main"
        ? "the main program needs a Start block"
        : `the ${name} subroutine needs a Start block`,
    );
  const frame = { vars: {}, glob: new Set(), fn: name == "Main" ? null : name };
  if (frame.fn) {
    const params = fnParams(startBlock.tx).map((paramText) => {
      const match = /^(\w+)\s*(?::[^=]*)?(?:=\s*([\s\S]+))?$/.exec(paramText);
      return match
        ? { n: match[1], d: match[2] ? match[2].trim() : null }
        : { n: paramText, d: null };
    });
    if (args.length > params.length)
      throw new PyError(
        "TypeError",
        `${name}() takes ${params.length} argument${params.length == 1 ? "" : "s"} but ${args.length} ${args.length == 1 ? "was" : "were"} given`,
      );
    for (const key in kwargs)
      if (!params.some((param) => param.n == key))
        throw new PyError("TypeError", `${name}() got an unexpected keyword argument '${key}'`);
    if (++pyEnv.depth > 150)
      throw new PyError("RecursionError", "maximum recursion depth exceeded");
    for (let index = 0; index < params.length; index++) {
      const paramInfo = params[index];
      let value;
      if (index < args.length) value = args[index];
      else if (paramInfo.n in kwargs) value = kwargs[paramInfo.n];
      else if (paramInfo.d !== null) {
        const defaultExpr = cachedParse("r:" + paramInfo.d, () => parsePython(paramInfo.d, "expr"));
        value = yield* evalExpression(defaultExpr, { vars: {}, glob: new Set(), fn: null });
      } else throw new PyError("TypeError", `${name}() is missing the argument '${paramInfo.n}'`);
      frame.vars[paramInfo.n] = value;
      pyEnv.set(frame, paramInfo.n, value);
    }
  }
  let cur = startBlock;
  try {
    for (;;) {
      yield { step: 1, ch: name, id: cur.id, ln: cur.ln };
      pyEnv.where = { ch: name, n: cur };
      let port = "next";
      if (cur.t == "gT") {
        if (cur.e) {
          const returnMatch = /^return\b\s*([\s\S]*)$/i.exec((cur.tx || "").trim());
          if (returnMatch && returnMatch[1] && frame.fn) {
            const returnExpr = cachedParse("r:" + returnMatch[1], () =>
              parsePython(returnMatch[1], "expr"),
            );
            return yield* evalExpression(returnExpr, frame);
          }
          return null;
        }
      } else if (cur.t == "gD") {
        const condition = normaliseCondition(cur.tx);
        const conditionExpr = cachedParse("c:" + condition, () => parsePython(condition, "expr"));
        port = truthy(yield* evalExpression(conditionExpr, frame)) ? "yes" : "no";
        if (cur.fr && pyEnv.mode == "code" && forLoopState[cur.fv]) {
          const saved = forLoopState[cur.fv];
          delete forLoopState[cur.fv];
          const scope = frame.fn && !frame.glob.has(cur.fv) ? frame.vars : pyEnv.G;
          if (port == "yes") {
            if (cur.fr == "c") pyEnv.set(frame, cur.fv, scope[cur.fv]);
          } else {
            if (saved.had) scope[cur.fv] = saved.old;
            else delete scope[cur.fv];
          }
        }
      } else if (cur.fr && pyEnv.mode == "code") {
        const varScope = frame.fn && !frame.glob.has(cur.fv) ? frame.vars : pyEnv.G,
          existed = cur.fv in varScope;
        forLoopState[cur.fv] = { had: existed, old: varScope[cur.fv] };
        const savedSet = pyEnv.set;
        pyEnv.set = () => {};
        try {
          for (const stmt of blockStatements(cur)) {
            const result = yield* execStatement(stmt, frame);
            if (result && "ret" in result) return result.ret;
          }
        } finally {
          pyEnv.set = savedSet;
        }
      } else
        for (const blockStmt of blockStatements(cur)) {
          const stmtResult = yield* execStatement(blockStmt, frame);
          if (stmtResult && "ret" in stmtResult) return stmtResult.ret;
        }
      const arrow = chart.e.find((edge) => edge.f == cur.id && edge.p == port);
      if (!arrow)
        throw new PyError(
          "FlowchartError",
          `no ${port == "next" ? "" : port == "yes" ? "Yes " : "No "}arrow leaves this block`,
        );
      cur = chart.n.find((block) => block.id == arrow.t);
      if (!cur) throw new PyError("FlowchartError", "an arrow points to a block that isn't there");
    }
  } finally {
    if (frame.fn) pyEnv.depth--;
  }
}
