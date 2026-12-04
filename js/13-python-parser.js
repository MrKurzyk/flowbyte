/* FlowByte: GCSE Python: the tokenizer and parser. */

/* ================= GCSE Python mode ================= */
/** A Python float. Ints are plain JavaScript numbers; floats are wrapped so 2.0 still prints as 2.0. */
class PyFloat {
  constructor(value) {
    this.v = value;
  }
}
/** A Python error, with its type (e.g. "NameError") and the line it happened on. */
class PyError extends Error {
  constructor(type, message, lineNo) {
    super(message);
    this.t = type;
    this.ln = lineNo;
  }
}
/** Marks a JavaScript array as a Python tuple. */
const makeTuple = (items) => ((items.tup = true), items);
/** A Python dictionary. Keys are stored by type and value, so 1 and "1" are different keys. */
class PyDict {
  constructor() {
    this.m = new Map();
  }
  static key(key) {
    if ((Array.isArray(key) && !key.tup) || key instanceof PyDict)
      throw new PyError("TypeError", `unhashable type: '${typeName(key)}'`);
    return key instanceof PyFloat
      ? Number.isInteger(key.v)
        ? "n:" + key.v
        : "f:" + key.v
      : typeof key == "number"
        ? "n:" + key
        : typeof key == "boolean"
          ? "n:" + +key
          : typeof key + ":" + pyRepr(key);
  }
  get(key) {
    const entry = this.m.get(PyDict.key(key));
    if (!entry) throw new PyError("KeyError", pyRepr(key));
    return entry[1];
  }
  has(key) {
    return this.m.has(PyDict.key(key));
  }
  set(key, value) {
    const storeKey = PyDict.key(key),
      entry = this.m.get(storeKey);
    if (entry) entry[1] = value;
    else this.m.set(storeKey, [key, value]);
  }
  del(key) {
    if (!this.m.delete(PyDict.key(key))) throw new PyError("KeyError", pyRepr(key));
  }
  keys() {
    return [...this.m.values()].map((entry) => entry[0]);
  }
  vals() {
    return [...this.m.values()].map((entry) => entry[1]);
  }
  items() {
    return [...this.m.values()].map((entry) => makeTuple([entry[0], entry[1]]));
  }
  get size() {
    return this.m.size;
  }
}
/** Python keywords (cannot be used as names). */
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
/** Python features that are not supported, with the message to show if a student uses one. */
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
/** Splits Python source code into tokens (names, numbers, strings, operators) plus NL, INDENT and DEDENT tokens for lines and indentation. */
function tokenizePython(src) {
  src = src
    .replace(/\r\n?/g, "\n")
    .replace(/[\u00a0\u2007\u202f]/g, " ")
    .replace(/[\u200b\ufeff]/g, "");
  const tokens = [],
    indents = [0],
    length = src.length;
  let pos = 0,
    line = 1,
    depth = 0,
    atLineStart = true;
  /** Adds a token to the list. */
  const push = (type, value, start, end, lineNo) =>
    tokens.push({ t: type, v: value, s: start, e: end, ln: lineNo || line });
  /** Reads a string literal starting at the current position, handling escapes and triple quotes. */
  function readStr(raw) {
    const quoteChar = src[pos],
      start = pos,
      triple = src.startsWith(quoteChar + quoteChar + quoteChar, pos);
    pos += triple ? 3 : 1;
    let text = "";
    for (;;) {
      if (pos >= length)
        throw new PyError("SyntaxError", "this string is missing its closing quote", line);
      if (triple ? src.startsWith(quoteChar + quoteChar + quoteChar, pos) : src[pos] == quoteChar) {
        pos += triple ? 3 : 1;
        break;
      }
      const char = src[pos];
      if (char == "\n") {
        if (!triple)
          throw new PyError("SyntaxError", "this string is missing its closing quote", line);
        line++;
        text += char;
        pos++;
        continue;
      }
      if (char == "\\") {
        const nextChar = src[pos + 1];
        if (raw) {
          text += char + (nextChar ?? "");
          pos += 2;
          if (nextChar == "\n") line++;
          continue;
        }
        if (nextChar == "\n") {
          pos += 2;
          line++;
          continue;
        }
        text +=
          { n: "\n", t: "\t", "\\": "\\", "'": "'", '"': '"', r: "\r", 0: "\0" }[nextChar] ??
          "\\" + nextChar;
        pos += 2;
        continue;
      }
      text += char;
      pos++;
    }
    return { v: text, s: start };
  }
  while (pos < length) {
    if (atLineStart && depth == 0) {
      let scan = pos,
        column = 0;
      while (scan < length && (src[scan] == " " || src[scan] == "\t" || src[scan] == "\f")) {
        column += src[scan] == "\t" ? 4 : src[scan] == " " ? 1 : 0;
        scan++;
      }
      if (scan >= length) {
        pos = scan;
        break;
      }
      if (src[scan] == "\n") {
        pos = scan + 1;
        line++;
        continue;
      }
      if (src[scan] == "#") {
        while (scan < length && src[scan] != "\n") scan++;
        pos = scan;
        continue;
      }
      if (src[scan] == "\\" && src[scan + 1] == "\n") {
        pos = scan + 2;
        line++;
        continue;
      }
      if (column > indents[indents.length - 1]) {
        indents.push(column);
        push("INDENT", "", scan, scan);
      } else {
        while (column < indents[indents.length - 1]) {
          indents.pop();
          push("DEDENT", "", scan, scan);
        }
        if (column != indents[indents.length - 1])
          throw new PyError(
            "IndentationError",
            "this line's indentation doesn't match any line above it",
            line,
          );
      }
      pos = scan;
      atLineStart = false;
      continue;
    }
    const currentChar = src[pos];
    if (currentChar == "\n") {
      if (depth == 0) {
        push("NL", "", pos, pos);
        atLineStart = true;
      }
      pos++;
      line++;
      continue;
    }
    if (currentChar == " " || currentChar == "\t" || currentChar == "\f") {
      pos++;
      continue;
    }
    if (currentChar == "#") {
      while (pos < length && src[pos] != "\n") pos++;
      continue;
    }
    if (currentChar == "\\" && src[pos + 1] == "\n") {
      pos += 2;
      line++;
      continue;
    }
    if (/[0-9]/.test(currentChar) || (currentChar == "." && /[0-9]/.test(src[pos + 1] || ""))) {
      const numText = /^(\d[\d_]*\.[\d_]*|\.\d[\d_]*|\d[\d_]*)([eE][-+]?\d+)?/.exec(
        src.slice(pos),
      )[0];
      push(
        "num",
        {
          /* A whole number too big to be exact as a JavaScript number becomes a BigInt. */
          v:
            !/[.eE]/.test(numText) && !Number.isSafeInteger(+numText.replace(/_/g, ""))
              ? BigInt(numText.replace(/_/g, ""))
              : +numText.replace(/_/g, ""),
          f: /[.eE]/.test(numText),
        },
        pos,
        pos + numText.length,
      );
      pos += numText.length;
      continue;
    }
    if (/[A-Za-z_\u00c0-\uffff]/.test(currentChar)) {
      const word = /^[A-Za-z_\u00c0-\uffff][\w\u00c0-\uffff]*/.exec(src.slice(pos))[0];
      if (
        /^[rRbBfFuU]{1,2}$/.test(word) &&
        (src[pos + word.length] == '"' || src[pos + word.length] == "'")
      ) {
        const prefix = word.toLowerCase(),
          prefixStart = pos,
          startLine = line;
        pos += word.length;
        const strTok = readStr(prefix.includes("r"));
        push(prefix.includes("f") ? "fstr" : "str", strTok.v, prefixStart, pos, startLine);
        continue;
      }
      push(PY_KEYWORDS.has(word) ? "kw" : "name", word, pos, pos + word.length);
      pos += word.length;
      continue;
    }
    if (currentChar == '"' || currentChar == "'") {
      const quoteLine = line;
      const plainStr = readStr(false);
      push("str", plainStr.v, plainStr.s, pos, quoteLine);
      continue;
    }
    const operator =
      ["**=", "//=", "->", "**", "//", "==", "!=", "<=", ">=", "+=", "-=", "*=", "/=", "%="].find(
        (candidate) => src.startsWith(candidate, pos),
      ) || currentChar;
    if (operator.length == 1 && "&|^~@".includes(operator))
      throw new PyError("NotSupported", `the '${operator}' operator isn't supported yet`, line);
    if (operator.length == 1 && !"+-*/%<>=()[]{},:.;".includes(operator))
      throw new PyError(
        "SyntaxError",
        `Python doesn't understand the character '${currentChar}'`,
        line,
      );
    if ("([{".includes(operator)) depth++;
    if (")]}".includes(operator)) depth = Math.max(0, depth - 1);
    push("op", operator, pos, pos + operator.length);
    pos += operator.length;
  }
  if (
    tokens.length &&
    tokens[tokens.length - 1].t != "NL" &&
    tokens[tokens.length - 1].t != "DEDENT"
  )
    push("NL", "", length, length);
  while (indents.length > 1) {
    indents.pop();
    push("DEDENT", "", length, length);
  }
  push("EOF", "", length, length);
  return tokens;
}
/** Parses Python source code into a tree of statements and expressions (only the parts of Python that GCSE needs). mode "expr" parses a single expression. */
function parsePython(src, mode, lineOffset) {
  const tokens = tokenizePython(src);
  if (lineOffset) tokens.forEach((token) => (token.ln += lineOffset));
  let pos = 0;
  /** The current token. */
  const peek = () => tokens[pos],
    /** Moves to the next token and returns the current one. */
    next = () => tokens[pos++],
    previous = () => tokens[Math.max(0, pos - 1)];
  /** True if the current token has the given type (and value, if given). */
  const isToken = (type, value) =>
      tokens[pos].t == type && (value === undefined || tokens[pos].v === value),
    isOperator = (value) => isToken("op", value),
    isKeyword = (value) => isToken("kw", value);
  /** Stops with a SyntaxError at the token. */
  const syntaxError = (message, token = tokens[pos]) => {
    throw new PyError("SyntaxError", message, token.ln);
  };
  /** Stops with a "not supported yet" error at the token. */
  const notSupported = (message, token = tokens[pos]) => {
    throw new PyError("NotSupported", message, token.ln);
  };
  /** Checks the current token is what is expected, then moves past it. Otherwise a SyntaxError. */
  const expect = (type, value, message) => {
    if (!isToken(type, value)) {
      if (value == ")" || value == "]") {
        /* Point at the bracket that was opened and never closed, not at the line after it. */
        let depth = 0;
        for (let index = pos - 1; index >= 0; index--) {
          const token = tokens[index];
          if (token.t != "op") continue;
          if (")]}".includes(token.v)) depth++;
          else if ("([{".includes(token.v) && depth-- == 0) {
            if (isToken("NL") || isToken("EOF") || tokens[pos].ln > token.ln)
              syntaxError(`this '${token.v}' is never closed - add a '${value}'`, token);
            break;
          }
        }
      }
      syntaxError(message || (value ? `expected '${value}' here` : "something is missing here"));
    }
    return next();
  };
  /** Records where a parsed node starts and ends in the source, and its line number. */
  const finish = (node, startTok) => (
    (node.s = startTok.s),
    (node.e = previous().e),
    (node.ln = startTok.ln),
    node
  );
  /** True at the end of a statement (end of line, end of file or a semicolon). */
  const atStatementEnd = () => isToken("NL") || isToken("EOF") || isOperator(";");
  /** Parses the whole program. */
  function parseProgram() {
    const body = [];
    while (!isToken("EOF")) {
      if (isToken("NL") || isToken("DEDENT")) {
        next();
        continue;
      }
      if (isToken("INDENT"))
        syntaxError("this line is indented but nothing above it needs indenting");
      body.push(...parseStatement());
    }
    return { k: "prog", body: body };
  }
  /** Parses an indented block after a colon (or a single statement on the same line). */
  function parseBlock() {
    /* Common slips in a condition: = instead of ==, and => or =< instead of >= or <=. */
    if (isOperator("=")) {
      const after = tokens[pos + 1];
      if (after && after.t == "op" && (after.v == ">" || after.v == "<"))
        syntaxError(`write ${after.v}= here, not =${after.v}`);
      syntaxError("use == to compare two values (a single = stores a value in a variable)");
    }
    expect("op", ":", "expected ':' at the end of this line");
    if (!isToken("NL")) return parseSimpleLine();
    next();
    if (!isToken("INDENT")) syntaxError("the next line should be indented");
    next();
    const body = [];
    while (!isToken("DEDENT") && !isToken("EOF")) {
      if (isToken("NL")) {
        next();
        continue;
      }
      body.push(...parseStatement());
    }
    if (isToken("DEDENT")) next();
    return body;
  }
  /** Python's "else" after a loop is not supported. */
  function noLoopElse() {
    if (isKeyword("else")) notSupported("'else' after a loop isn't supported yet");
  }
  /** Parses one statement (with, if, while, for, def, or a simple statement). */
  function parseStatement() {
    const startTok = peek();
    if (
      isToken("name", "with") &&
      !(
        tokens[pos + 1].t == "op" &&
        ["=", "(", ".", "[", "+=", "-=", ","].includes(tokens[pos + 1].v)
      )
    ) {
      next();
      const openExpr = parseExpr();
      if (!isToken("name", "as"))
        notSupported("'with' is only supported as: with open(...) as name:");
      next();
      const fileVar = expect("name", undefined, "expected a name after 'as'").v;
      const withBody = parseBlock();
      const targetName = { k: "name", id: fileVar, s: openExpr.s, e: openExpr.s, ln: startTok.ln };
      return [
        {
          k: "assign",
          targets: [targetName],
          value: openExpr,
          ln: startTok.ln,
          s: openExpr.s,
          e: openExpr.e,
          tx: fileVar + " = " + src.slice(openExpr.s, openExpr.e),
        },
        ...withBody,
        {
          k: "expr",
          value: {
            k: "call",
            f: { k: "attr", o: { k: "name", id: fileVar }, a: "close" },
            args: [],
            kw: {},
          },
          ln: startTok.ln,
          tx: fileVar + ".close()",
        },
      ];
    }
    if (
      isToken("name") &&
      UNSUPPORTED[startTok.v] &&
      !(
        tokens[pos + 1].t == "op" &&
        ["=", "(", ".", "[", "+=", "-=", ","].includes(tokens[pos + 1].v)
      )
    )
      notSupported(UNSUPPORTED[startTok.v]);
    if (isKeyword("if")) return [parseIf()];
    if (isKeyword("while")) {
      next();
      const test = parseExpr();
      const whileBody = parseBlock();
      noLoopElse();
      return [{ k: "while", test: test, body: whileBody, ln: startTok.ln, s: startTok.s }];
    }
    if (isKeyword("for")) {
      next();
      const loopVar = parseForTargets();
      expect("kw", "in", "expected 'in'");
      const iterable = parseTuple();
      const forBody = parseBlock();
      noLoopElse();
      return [
        {
          k: "for",
          target: loopVar,
          iter: iterable,
          body: forBody,
          ln: startTok.ln,
          s: startTok.s,
        },
      ];
    }
    if (isKeyword("def")) {
      next();
      const fnName = expect("name", undefined, "expected a function name").v;
      expect("op", "(");
      const params = [];
      while (!isOperator(")")) {
        if (isOperator("*") || isOperator("**"))
          notSupported("*args and **kwargs aren't supported yet");
        const paramName = expect("name", undefined, "expected a parameter name").v;
        let defaultValue = null;
        if (isOperator(":")) {
          next();
          parseExpr();
        }
        if (isOperator("=")) {
          next();
          defaultValue = parseExpr();
        }
        params.push({ n: paramName, d: defaultValue });
        if (isOperator(",")) next();
        else break;
      }
      expect("op", ")", "expected ')' here");
      if (isOperator("->")) {
        next();
        parseExpr();
      }
      const defBody = parseBlock();
      return [{ k: "def", name: fnName, params: params, body: defBody, ln: startTok.ln }];
    }
    if (isKeyword("elif") || isKeyword("else"))
      syntaxError(`'${startTok.v}' must come straight after an if block`);
    return parseSimpleLine();
  }
  /** Parses simple statements on one line, separated by semicolons. */
  function parseSimpleLine() {
    const stmts = parseSimple();
    while (isOperator(";")) {
      next();
      if (isToken("NL") || isToken("EOF")) break;
      stmts.push(...parseSimple());
    }
    if (!isToken("EOF")) expect("NL", undefined, "there's something extra at the end of this line");
    return stmts;
  }
  /** Parses the loop variable(s) after "for". */
  function parseForTargets() {
    if (isOperator("(")) {
      next();
      const names = parseForTargets();
      expect("op", ")");
      return names;
    }
    const moreNames = [expect("name", undefined, "expected a variable name after 'for'").v];
    while (isOperator(",")) {
      next();
      moreNames.push(expect("name", undefined, "expected a variable name").v);
    }
    return moreNames.length == 1 ? moreNames[0] : moreNames;
  }
  /** Parses an if statement with its elif and else parts. */
  function parseIf() {
    const startTok = next();
    const test = parseExpr();
    const ifBody = parseBlock();
    let elseBody = [];
    if (isKeyword("elif")) elseBody = [parseIf()];
    else if (isKeyword("else")) {
      next();
      elseBody = parseBlock();
    }
    return { k: "if", test: test, body: ifBody, orelse: elseBody, ln: startTok.ln, s: startTok.s };
  }
  /** Checks something can be assigned to (a variable, a list item, or several of them). */
  function checkTarget(target) {
    if (target.k == "name" || target.k == "index") return;
    if (target.k == "tuple" || target.k == "list") {
      target.a.forEach(checkTarget);
      return;
    }
    syntaxError("you can only store a value in a variable or a list item");
  }
  /** Parses a simple statement: pass, break, continue, return, global, import, del, assignment or an expression. */
  function parseSimple() {
    const startTok = peek();
    if (isKeyword("pass")) {
      next();
      return [finish({ k: "pass" }, startTok)];
    }
    if (isKeyword("break")) {
      next();
      return [finish({ k: "break" }, startTok)];
    }
    if (isKeyword("continue")) {
      next();
      return [finish({ k: "continue" }, startTok)];
    }
    if (isKeyword("return")) {
      next();
      const value = atStatementEnd() ? null : parseTuple();
      return [finish({ k: "return", value: value }, startTok)];
    }
    if (isKeyword("global")) {
      next();
      const names = [expect("name").v];
      while (isOperator(",")) {
        next();
        names.push(expect("name").v);
      }
      return [finish({ k: "global", names: names }, startTok)];
    }
    if (isKeyword("import")) {
      next();
      const modules = [];
      do {
        if (modules.length) next();
        let moduleName = expect("name", undefined, "expected a module name after 'import'").v;
        while (isOperator(".")) {
          next();
          moduleName += "." + expect("name").v;
        }
        let alias = moduleName;
        if (isToken("name", "as") || isKeyword("as")) {
          next();
          alias = expect("name", undefined, "expected a name after 'as'").v;
        }
        modules.push([moduleName, alias]);
      } while (isOperator(","));
      return [finish({ k: "import", mods: modules }, startTok)];
    }
    if (isKeyword("from")) {
      next();
      let fromModule = expect("name", undefined, "expected a module name after 'from'").v;
      while (isOperator(".")) {
        next();
        fromModule += "." + expect("name").v;
      }
      if (!isKeyword("import"))
        syntaxError("expected 'import' here, as in: from random import randint");
      next();
      if (isOperator("*")) {
        next();
        return [finish({ k: "import", from: fromModule, star: true }, startTok)];
      }
      const bracketed = isOperator("(");
      if (bracketed) next();
      const fromNames = [];
      do {
        if (fromNames.length) next();
        if (bracketed && isOperator(")")) break;
        const importName = expect("name", undefined, "expected a name to import").v;
        let nameAlias = importName;
        if (isToken("name", "as") || isKeyword("as")) {
          next();
          nameAlias = expect("name").v;
        }
        fromNames.push([importName, nameAlias]);
      } while (isOperator(","));
      if (bracketed) expect("op", ")");
      return [finish({ k: "import", from: fromModule, names: fromNames }, startTok)];
    }
    if (isToken("name", "del") && tokens[pos + 1].t == "name") {
      next();
      const targets = [parseExpr()];
      while (isOperator(",")) {
        next();
        targets.push(parseExpr());
      }
      targets.forEach((target) => {
        if (target.k != "name" && target.k != "index")
          syntaxError("you can only delete a variable or an item");
      });
      return [finish({ k: "del", ts: targets }, startTok)];
    }
    const first = parseTuple();
    if (isOperator(":") && first.k == "name") {
      next();
      parseExpr();
      if (!isOperator("=")) return [finish({ k: "pass" }, startTok)];
    }
    if (isOperator("=")) {
      const assignTargets = [first];
      let assignedValue;
      for (;;) {
        next();
        assignedValue = parseTuple();
        if (isOperator("=")) assignTargets.push(assignedValue);
        else break;
      }
      assignTargets.forEach(checkTarget);
      return [finish({ k: "assign", targets: assignTargets, value: assignedValue }, startTok)];
    }
    const augOp = ["+=", "-=", "*=", "/=", "//=", "%=", "**="].find((augOperator) =>
      isOperator(augOperator),
    );
    if (augOp) {
      if (first.k != "name" && first.k != "index")
        syntaxError("you can only update a variable or a list item");
      next();
      const augValue = parseTuple();
      return [
        finish({ k: "aug", target: first, op: augOp.slice(0, -1), value: augValue }, startTok),
      ];
    }
    return [finish({ k: "expr", value: first }, startTok)];
  }
  /** Parses expressions separated by commas into a tuple. */
  function parseTuple() {
    const startTok = peek();
    const first = parseExpr();
    if (!isOperator(",")) return first;
    const items = [first];
    while (isOperator(",")) {
      next();
      if (
        atStatementEnd() ||
        isOperator("=") ||
        isOperator(")") ||
        isOperator(":") ||
        isOperator("]")
      )
        break;
      items.push(parseExpr());
    }
    return finish({ k: "tuple", a: items }, startTok);
  }
  /** Parses an expression, including "x if condition else y". The functions below handle each level of operator precedence, from or down to single values. */
  function parseExpr() {
    const startTok = peek();
    if (isToken("name", "lambda")) notSupported(UNSUPPORTED.lambda);
    const value = parseOr();
    if (isKeyword("if")) {
      next();
      const condition = parseOr();
      expect("kw", "else", "expected 'else' to finish this one-line if");
      const otherwise = parseExpr();
      return finish({ k: "ifexp", c: condition, a: value, b: otherwise }, startTok);
    }
    return value;
  }
  /** Conditions joined with or. */
  function parseOr() {
    const startTok = peek();
    let left = parseAnd();
    while (isKeyword("or")) {
      next();
      left = finish({ k: "bool", op: "or", l: left, r: parseAnd() }, startTok);
    }
    return left;
  }
  /** Conditions joined with and. */
  function parseAnd() {
    const startTok = peek();
    let left = parseNot();
    while (isKeyword("and")) {
      next();
      left = finish({ k: "bool", op: "and", l: left, r: parseNot() }, startTok);
    }
    return left;
  }
  /** not in front of a condition. */
  function parseNot() {
    const startTok = peek();
    if (isKeyword("not")) {
      next();
      return finish({ k: "un", op: "not", x: parseNot() }, startTok);
    }
    return parseCompare();
  }
  /** Comparisons, including chains like 1 < x < 5, and in / not in. */
  function parseCompare() {
    const startTok = peek();
    const first = parseAdd(),
      operators = [],
      operands = [first];
    for (;;) {
      let operator = null;
      if (["<", ">", "==", "!=", "<=", ">="].some((candidate) => isOperator(candidate)))
        operator = next().v;
      else if (isKeyword("in")) {
        next();
        operator = "in";
      } else if (isKeyword("not") && tokens[pos + 1].t == "kw" && tokens[pos + 1].v == "in") {
        next();
        next();
        operator = "not in";
      } else if (isKeyword("is")) {
        next();
        if (isKeyword("not")) {
          next();
          operator = "!=";
        } else operator = "==";
      } else break;
      operators.push(operator);
      operands.push(parseAdd());
    }
    if (isOperator("=") && mode == "expr") syntaxError("use == to compare two values");
    return operators.length ? finish({ k: "cmp", ops: operators, es: operands }, startTok) : first;
  }
  /** Adding and subtracting (+ and -). */
  function parseAdd() {
    const startTok = peek();
    let left = parseMul();
    while (isOperator("+") || isOperator("-")) {
      const operator = next().v;
      left = finish({ k: "bin", op: operator, l: left, r: parseMul() }, startTok);
    }
    return left;
  }
  /** Multiplying and dividing (* / // %). */
  function parseMul() {
    const startTok = peek();
    let left = parseUnary();
    while (["*", "/", "//", "%"].some((candidate) => isOperator(candidate))) {
      const operator = next().v;
      left = finish({ k: "bin", op: operator, l: left, r: parseUnary() }, startTok);
    }
    return left;
  }
  /** A minus or plus sign in front of a value. */
  function parseUnary() {
    const startTok = peek();
    if (isOperator("-") || isOperator("+")) {
      const operator = next().v;
      return finish({ k: "un", op: operator, x: parseUnary() }, startTok);
    }
    return parsePower();
  }
  /** ** (power), which works right to left. */
  function parsePower() {
    const startTok = peek();
    const base = parsePostfix();
    if (isOperator("**")) {
      next();
      return finish({ k: "bin", op: "**", l: base, r: parseUnary() }, startTok);
    }
    return base;
  }
  /** Parses the "for ... in ... if ..." part of a list comprehension. */
  function parseComprehension(element, startTok) {
    next();
    const loopVar = parseForTargets();
    expect("kw", "in", "expected 'in'");
    const iterable = parseOr();
    const conds = [];
    while (isKeyword("if")) {
      next();
      conds.push(parseOr());
    }
    if (isKeyword("for"))
      notSupported("comprehensions with more than one 'for' aren't supported yet");
    return finish({ k: "lcomp", el: element, v: loopVar, it: iterable, conds }, startTok);
  }
  /** Parses calls, indexing, slicing and .attribute after a value. */
  function parsePostfix() {
    const startTok = peek();
    let result = parseAtom();
    for (;;) {
      if (isOperator("(")) {
        next();
        const args = [],
          kwargs = {};
        while (!isOperator(")")) {
          if (isOperator("*") || isOperator("**"))
            notSupported("* and ** in function calls aren't supported yet");
          if (isToken("name") && tokens[pos + 1].t == "op" && tokens[pos + 1].v == "=") {
            const keyword = next().v;
            next();
            kwargs[keyword] = parseExpr();
          } else {
            const argStart = peek(),
              arg = parseExpr();
            args.push(isKeyword("for") ? parseComprehension(arg, argStart) : arg);
          }
          if (isOperator(",")) next();
          else break;
        }
        expect("op", ")", "expected ')' here");
        result = finish({ k: "call", f: result, args: args, kw: kwargs }, startTok);
      } else if (isOperator("[")) {
        next();
        let start = null,
          stop = null,
          step = null,
          isSlice = false;
        if (!isOperator(":")) start = parseTuple();
        if (isOperator(":")) {
          isSlice = true;
          next();
          if (!isOperator("]") && !isOperator(":")) stop = parseExpr();
          if (isOperator(":")) {
            next();
            if (!isOperator("]")) step = parseExpr();
          }
        }
        if (!isSlice && !start) syntaxError("something is missing inside [ ]");
        expect("op", "]", "expected ']' here");
        result = isSlice
          ? finish({ k: "slice", o: result, lo: start, hi: stop, st: step }, startTok)
          : finish({ k: "index", o: result, i: start }, startTok);
      } else if (isOperator(".")) {
        next();
        const member = expect("name", undefined, "expected a name after '.'").v;
        result = finish({ k: "attr", o: result, a: member }, startTok);
      } else break;
    }
    return result;
  }
  /** Parses a single value: a number, string, f-string, name, True/False/None, or something in brackets. */
  function parseAtom() {
    const startTok = peek();
    if (isToken("num")) {
      next();
      return finish({ k: "num", v: startTok.v.v, f: startTok.v.f }, startTok);
    }
    if (isToken("str") || isToken("fstr")) {
      const parts = [];
      let plain = true;
      while (isToken("str") || isToken("fstr")) {
        const part = next();
        if (part.t == "fstr") {
          plain = false;
          parts.push(...parseFString(part.v, part.ln));
        } else parts.push(part.v);
      }
      return plain
        ? finish({ k: "str", v: parts.join("") }, startTok)
        : finish({ k: "fstr", parts }, startTok);
    }
    if (isToken("name")) {
      if (startTok.v == "lambda") notSupported(UNSUPPORTED.lambda);
      next();
      return finish({ k: "name", id: startTok.v }, startTok);
    }
    if (isKeyword("True") || isKeyword("False")) {
      next();
      return finish({ k: "const", v: startTok.v == "True" }, startTok);
    }
    if (isKeyword("None")) {
      next();
      return finish({ k: "const", v: null }, startTok);
    }
    if (isOperator("(")) {
      next();
      if (isOperator(")")) {
        next();
        return finish({ k: "tuple", a: [] }, startTok);
      }
      const innerStart = peek(),
        first = parseExpr();
      if (isKeyword("for")) {
        const comp = parseComprehension(first, innerStart);
        expect("op", ")", "expected ')' here");
        return finish(comp, startTok);
      }
      if (isOperator(",")) {
        const items = [first];
        while (isOperator(",")) {
          next();
          if (isOperator(")")) break;
          items.push(parseExpr());
        }
        expect("op", ")", "expected ')' here");
        return finish({ k: "tuple", a: items }, startTok);
      }
      expect("op", ")", "expected ')' here");
      return finish(first, startTok);
    }
    if (isOperator("[")) {
      next();
      if (isOperator("]")) {
        next();
        return finish({ k: "list", a: [] }, startTok);
      }
      const dictStart = peek(),
        firstItem = parseExpr();
      if (isKeyword("for")) {
        const dictComp = parseComprehension(firstItem, dictStart);
        expect("op", "]", "expected ']' here");
        return finish(dictComp, startTok);
      }
      const dictItems = [firstItem];
      while (isOperator(",")) {
        next();
        if (isOperator("]")) break;
        dictItems.push(parseExpr());
      }
      expect("op", "]", "expected ']' here");
      return finish({ k: "list", a: dictItems }, startTok);
    }
    if (isOperator("{")) {
      next();
      const keys = [],
        values = [];
      if (isOperator("}")) {
        next();
        return finish({ k: "dict", ks: keys, vs: values }, startTok);
      }
      for (;;) {
        const key = parseExpr();
        if (!isOperator(":")) notSupported("sets aren't supported yet - use a list");
        next();
        const value = parseExpr();
        keys.push(key);
        values.push(value);
        if (isKeyword("for")) notSupported("dictionary comprehensions aren't supported yet");
        if (isOperator(",")) {
          next();
          if (isOperator("}")) break;
          continue;
        }
        break;
      }
      expect("op", "}", "expected '}' here");
      return finish({ k: "dict", ks: keys, vs: values }, startTok);
    }
    if (isToken("NL") || isToken("EOF")) syntaxError("this line ends too soon");
    syntaxError(`didn't expect '${startTok.v || startTok.t}' here`);
  }
  /** Splits an f-string into plain text and {expression} parts. */
  function parseFString(text, lineNo) {
    const out = [];
    let pos = 0,
      literal = "";
    while (pos < text.length) {
      const char = text[pos];
      if (char == "{" && text[pos + 1] == "{") {
        literal += "{";
        pos += 2;
        continue;
      }
      if (char == "}" && text[pos + 1] == "}") {
        literal += "}";
        pos += 2;
        continue;
      }
      if (char == "{") {
        if (literal) out.push(literal);
        literal = "";
        let end = pos + 1,
          depth = 0,
          quoteChar = null;
        for (; end < text.length; end++) {
          const exprChar = text[end];
          if (quoteChar) {
            if (exprChar == quoteChar) quoteChar = null;
            continue;
          }
          if (exprChar == '"' || exprChar == "'") quoteChar = exprChar;
          else if ("([{".includes(exprChar)) depth++;
          else if (")]}".includes(exprChar)) {
            if (exprChar == "}" && depth == 0) break;
            depth--;
          }
        }
        if (end >= text.length)
          throw new PyError("SyntaxError", "this f-string is missing a '}'", lineNo);
        let inner = text.slice(pos + 1, end),
          spec = "",
          innerDepth = 0,
          innerQuote = null;
        for (let index = 0; index < inner.length; index++) {
          const innerChar = inner[index];
          if (innerQuote) {
            if (innerChar == innerQuote) innerQuote = null;
            continue;
          }
          if (innerChar == '"' || innerChar == "'") innerQuote = innerChar;
          else if ("([{".includes(innerChar)) innerDepth++;
          else if (")]}".includes(innerChar)) innerDepth--;
          else if (innerChar == ":" && innerDepth == 0 && inner[index + 1] != "=") {
            spec = inner.slice(index + 1);
            inner = inner.slice(0, index);
            break;
          }
        }
        inner = inner.replace(/![rsa]\s*$/, "");
        out.push({ e: parsePython(inner, "expr", lineNo - 1), spec });
        pos = end + 1;
        continue;
      }
      literal += char;
      pos++;
    }
    if (literal) out.push(literal);
    return out;
  }
  if (mode == "expr") {
    while (isToken("NL")) next();
    if (isToken("EOF")) syntaxError("this is empty");
    const expr = parseTuple();
    while (isToken("NL")) next();
    if (!isToken("EOF")) syntaxError("there's something extra at the end");
    return expr;
  }
  return parseProgram();
}
