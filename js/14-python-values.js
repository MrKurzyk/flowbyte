/* FlowByte: GCSE Python: values, built-in functions, files, random and math, and methods. */

/* ---- values ---- */
/** The Python type name of a value, as shown in error messages (int, float, str, list...). */
const typeName = (value) =>
  value instanceof PyFile
    ? "file"
    : value === null
      ? "NoneType"
      : typeof value == "boolean"
        ? "bool"
        : typeof value == "number" || typeof value == "bigint"
          ? "int"
          : value instanceof PyFloat
            ? "float"
            : typeof value == "string"
              ? "str"
              : Array.isArray(value)
                ? value.tup
                  ? "tuple"
                  : "list"
                : value instanceof PyDict
                  ? "dict"
                  : value && value.fnRef
                    ? "function"
                    : "object";
/** True for Python numbers (int, float or bool). Very big ints are JavaScript BigInts. */
const isNumber = (value) =>
    typeof value == "number" ||
    typeof value == "boolean" ||
    typeof value == "bigint" ||
    value instanceof PyFloat,
  /** The JavaScript number inside a Python number. */
  numValue = (value) =>
    value instanceof PyFloat ? value.v : typeof value == "bigint" ? Number(value) : +value,
  /** An int as a BigInt, for exact sums with very big numbers. */
  toBig = (value) => (typeof value == "bigint" ? value : BigInt(+value)),
  /**
   * Python ints have no size limit, but JavaScript numbers are only exact up to 2**53. So an int
   * is a plain number while it is that small, and a BigInt when it is bigger.
   */
  normaliseInt = (big) =>
    big >= -9007199254740991n && big <= 9007199254740991n ? Number(big) : big,
  /** Makes a Python number: a float (PyFloat) or a plain int. */
  makeNumber = (number, isFloat) => (isFloat ? new PyFloat(number) : number);
/** Formats a float the way Python prints it (e.g. 2.0, 0.1, 1e-05). */
const formatFloat = (number) => {
  if (!isFinite(number)) return number > 0 ? "inf" : number < 0 ? "-inf" : "nan";
  if (Object.is(number, -0)) return "-0.0";
  const size = Math.abs(number);
  /* Python switches to e-notation below 0.0001 and from 1e16, always with a sign and two digits. */
  if (size && (size < 1e-4 || size >= 1e16)) {
    const [mantissa, exponent] = number.toExponential().split("e");
    return (
      mantissa +
      "e" +
      (exponent[0] == "-" ? "-" : "+") +
      exponent.replace(/^[-+]/, "").padStart(2, "0")
    );
  }
  return Number.isInteger(number) ? number.toFixed(1) : String(number);
};
/** Like toFixed, but an exact half rounds to the even digit, as Python's formatting does (2.25 → "2.2"). */
function toFixedPython(number, places) {
  const size = Math.abs(number),
    longText = size.toFixed(Math.min(100, places + 30)),
    [wholePart, fractionPart = ""] = longText.split("."),
    lastDigit = +(places > 0 ? fractionPart[places - 1] : wholePart[wholePart.length - 1]);
  const text =
    /^50*$/.test(fractionPart.slice(places)) && lastDigit % 2 == 0
      ? wholePart + (places > 0 ? "." + fractionPart.slice(0, places) : "")
      : size.toFixed(places);
  return (number < 0 || Object.is(number, -0) ? "-" : "") + text;
}
/** The text Python's str() and print() give for a value. */
function pyStr(value) {
  return value instanceof PyMod
    ? `<module '${value.m}'>`
    : value && value.mfn
      ? `<function ${value.mfn[1]}>`
      : value instanceof PyFile
        ? `<file '${value.n}'>`
        : value === null
          ? "None"
          : value === true
            ? "True"
            : value === false
              ? "False"
              : value instanceof PyFloat
                ? formatFloat(value.v)
                : Array.isArray(value)
                  ? value.tup
                    ? "(" + value.map(pyRepr).join(", ") + (value.length == 1 ? "," : "") + ")"
                    : "[" + value.map(pyRepr).join(", ") + "]"
                  : value instanceof PyDict
                    ? "{" +
                      value
                        .items()
                        .map(([key, item]) => pyRepr(key) + ": " + pyRepr(item))
                        .join(", ") +
                      "}"
                    : value && value.fnRef
                      ? `<function ${value.fnRef}>`
                      : typeof value == "number" && !isFinite(value)
                        ? formatFloat(value)
                        : typeof value == "number" && Math.abs(value) >= 1e21
                          ? BigInt(value).toString()
                          : String(value);
}
/** The text Python's repr() gives (strings get quotes). */
function pyRepr(value) {
  if (typeof value != "string") return pyStr(value);
  /* Backslashes, new lines, tabs and other control characters are shown as escapes, as Python does. */
  const escape = (text) =>
    text
      .replace(/\\/g, "\\\\")
      .replace(/\n/g, "\\n")
      .replace(/\t/g, "\\t")
      .replace(/\r/g, "\\r")
      .replace(
        /[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/g,
        (char) => "\\x" + char.charCodeAt(0).toString(16).padStart(2, "0"),
      );
  return value.includes("'") && !value.includes('"')
    ? '"' + escape(value) + '"'
    : "'" + escape(value).replace(/'/g, "\\'") + "'";
}
/** Whether a value counts as True in an if or while. */
const truthy = (value) =>
  value === null
    ? false
    : Array.isArray(value)
      ? value.length > 0
      : value instanceof PyDict
        ? value.size > 0
        : value instanceof PyFloat
          ? value.v !== 0
          : !!value;
/** Python == between two values. */
function pyEquals(left, right) {
  if (isNumber(left) && isNumber(right))
    /* == between a BigInt and a number is exact in JavaScript. */
    return (
      (typeof left == "bigint" ? left : numValue(left)) ==
      (typeof right == "bigint" ? right : numValue(right))
    );
  if (Array.isArray(left) && Array.isArray(right))
    return (
      !!left.tup == !!right.tup &&
      left.length == right.length &&
      left.every((item, index) => pyEquals(item, right[index]))
    );
  if (left instanceof PyDict && right instanceof PyDict)
    return (
      left.size == right.size &&
      left.items().every(([key, item]) => right.has(key) && pyEquals(item, right.get(key)))
    );
  /* Built-in functions and types are compared by name, so type(5) == int is True. */
  if ((left && left.fnRef) || (right && right.fnRef)) {
    const refName = (value) =>
      value && value.fnRef
        ? value.fnRef
        : typeof value == "string" && /^<class '\w+'>$/.test(value)
          ? value.slice(8, -2)
          : null;
    return refName(left) !== null && refName(left) === refName(right);
  }
  return left === right;
}
/** A string or list repeated a number of times (Python's *). */
function repeatSeq(sequence, times) {
  if (typeof sequence == "string") return times > 0 ? sequence.repeat(times) : "";
  let result = [];
  for (let count = 0; count < times; count++) result = result.concat(sequence);
  return sequence.tup ? makeTuple(result) : result;
}
/** Turns a string, list, tuple or dictionary into a list of items, for loops and functions like len(). */
function toSeq(value) {
  if (value instanceof PyFile) return fileLines(value);
  if (typeof value == "string") return [...value];
  if (Array.isArray(value)) return value;
  if (value instanceof PyDict) return value.keys();
  throw new PyError("TypeError", `'${typeName(value)}' object is not iterable`);
}
/** Arithmetic on two ints when one is too big to be exact as a JavaScript number. */
function bigArithmetic(operator, left, right) {
  const leftBig = toBig(left),
    rightBig = toBig(right);
  switch (operator) {
    case "+":
      return normaliseInt(leftBig + rightBig);
    case "-":
      return normaliseInt(leftBig - rightBig);
    case "*":
      return normaliseInt(leftBig * rightBig);
    case "/":
      if (rightBig == 0n) throw new PyError("ZeroDivisionError", "division by zero");
      return new PyFloat(Number(leftBig) / Number(rightBig));
    case "//": {
      if (rightBig == 0n) throw new PyError("ZeroDivisionError", "integer division by zero");
      let quotient = leftBig / rightBig;
      /* BigInt division rounds towards 0; Python's // rounds down. */
      if (leftBig % rightBig != 0n && leftBig < 0n != rightBig < 0n) quotient -= 1n;
      return normaliseInt(quotient);
    }
    case "%": {
      if (rightBig == 0n) throw new PyError("ZeroDivisionError", "modulo by zero");
      let remainder = leftBig % rightBig;
      if (remainder != 0n && remainder < 0n != rightBig < 0n) remainder += rightBig;
      return normaliseInt(remainder);
    }
    case "**": {
      if (rightBig < 0n) return new PyFloat(Number(leftBig) ** Number(rightBig));
      const size = Math.abs(Number(leftBig));
      if (size > 1 && Number(rightBig) * Math.log2(size) > 100000)
        throw new PyError("OverflowError", "that number is too big to work out here");
      return normaliseInt(leftBig ** rightBig);
    }
  }
}
/** Python arithmetic and joining: + - * / // % ** between two values, with Python's type rules and errors. */
function arithmetic(operator, left, right) {
  if (isNumber(left) && isNumber(right)) {
    const isFloat = left instanceof PyFloat || right instanceof PyFloat,
      leftNum = numValue(left),
      rightNum = numValue(right);
    if (!isFloat && (typeof left == "bigint" || typeof right == "bigint"))
      return bigArithmetic(operator, left, right);
    /** An int answer, worked out again exactly if it is too big for a JavaScript number. */
    const intOrBig = (result) =>
      isFloat
        ? new PyFloat(result)
        : Number.isSafeInteger(result) || !isFinite(result)
          ? result
          : bigArithmetic(operator, left, right);
    switch (operator) {
      case "+":
        return intOrBig(leftNum + rightNum);
      case "-":
        return intOrBig(leftNum - rightNum);
      case "*":
        return intOrBig(leftNum * rightNum);
      case "/":
        if (rightNum == 0) throw new PyError("ZeroDivisionError", "division by zero");
        return new PyFloat(leftNum / rightNum);
      case "//":
        if (rightNum == 0) throw new PyError("ZeroDivisionError", "integer division by zero");
        return makeNumber(Math.floor(leftNum / rightNum), isFloat);
      case "%":
        if (rightNum == 0) throw new PyError("ZeroDivisionError", "modulo by zero");
        return makeNumber(leftNum - rightNum * Math.floor(leftNum / rightNum), isFloat);
      case "**":
        return rightNum < 0 ? new PyFloat(leftNum ** rightNum) : intOrBig(leftNum ** rightNum);
    }
  }
  if (operator == "+" && typeof left == "string" && typeof right == "string") return left + right;
  if (operator == "+" && Array.isArray(left) && Array.isArray(right) && !!left.tup == !!right.tup) {
    const joined = left.concat(right);
    return left.tup ? makeTuple(joined) : joined;
  }
  if (operator == "*") {
    if ((typeof left == "string" || Array.isArray(left)) && typeof right == "number")
      return repeatSeq(left, right);
    if ((typeof right == "string" || Array.isArray(right)) && typeof left == "number")
      return repeatSeq(right, left);
  }
  if (operator == "%" && typeof left == "string") {
    const args = Array.isArray(right) && right.tup ? right : [right];
    let argIndex = 0;
    return left.replace(/%([-0-9.]*)([sdfr%])/g, (match, spec, code) => {
      if (code == "%") return "%";
      const arg = args[argIndex++];
      if (arg === undefined)
        throw new PyError("TypeError", "not enough arguments for format string");
      if (code == "s") return pyStr(arg);
      if (code == "r") return pyRepr(arg);
      if (code == "d") return String(Math.trunc(numValue(arg)));
      const precisionMatch = /\.(\d+)/.exec(spec);
      return toFixedPython(numValue(arg), precisionMatch ? +precisionMatch[1] : 6);
    });
  }
  if (operator == "+" && typeof left == "string")
    throw new PyError("TypeError", `can only concatenate str (not "${typeName(right)}") to str`);
  if (operator == "+" && Array.isArray(left))
    throw new PyError(
      "TypeError",
      `can only concatenate ${typeName(left)} (not "${typeName(right)}") to ${typeName(left)}`,
    );
  throw new PyError(
    "TypeError",
    `unsupported operand type(s) for ${operator}: '${typeName(left)}' and '${typeName(right)}'`,
  );
}
/** Python comparisons: == != < > <= >= in and not in. */
function pyCompare(operator, left, right) {
  if (operator == "==") return pyEquals(left, right);
  if (operator == "!=") return !pyEquals(left, right);
  if (operator == "in" || operator == "not in") {
    let found;
    if (typeof right == "string") {
      if (typeof left != "string")
        throw new PyError(
          "TypeError",
          `'in <string>' requires string as left operand, not ${typeName(left)}`,
        );
      found = right.includes(left);
    } else if (Array.isArray(right)) found = right.some((item) => pyEquals(item, left));
    else if (right instanceof PyDict) found = right.has(left);
    else throw new PyError("TypeError", `argument of type '${typeName(right)}' is not iterable`);
    return operator == "in" ? found : !found;
  }
  let leftKey, rightKey;
  if (isNumber(left) && isNumber(right)) {
    leftKey = typeof left == "bigint" ? left : numValue(left);
    rightKey = typeof right == "bigint" ? right : numValue(right);
  } else if (typeof left == "string" && typeof right == "string") {
    leftKey = left;
    rightKey = right;
  } else if (Array.isArray(left) && Array.isArray(right)) {
    for (let index = 0; index < Math.min(left.length, right.length); index++)
      if (!pyEquals(left[index], right[index]))
        return pyCompare(operator, left[index], right[index]);
    leftKey = left.length;
    rightKey = right.length;
  } else
    throw new PyError(
      "TypeError",
      `'${operator}' not supported between instances of '${typeName(left)}' and '${typeName(right)}'`,
    );
  return operator == "<"
    ? leftKey < rightKey
    : operator == ">"
      ? leftKey > rightKey
      : operator == "<="
        ? leftKey <= rightKey
        : leftKey >= rightKey;
}
/** Python indexing: list[i], string[i] or dict[key], with negative indexes and IndexError. */
function pyIndex(container, index) {
  if (container instanceof PyDict) return container.get(index);
  const typeText = typeof container == "string" ? "string" : typeName(container);
  if (typeof container != "string" && !Array.isArray(container))
    throw new PyError("TypeError", `'${typeName(container)}' object is not subscriptable`);
  if (typeof index != "number" && typeof index != "boolean")
    throw new PyError("TypeError", `${typeText} indices must be integers, not ${typeName(index)}`);
  /* A string is indexed by characters, so an emoji is one character, as in Python. */
  const items = typeof container == "string" ? [...container] : container;
  let position = +index;
  if (position < 0) position += items.length;
  if (position < 0 || position >= items.length)
    throw new PyError("IndexError", `${typeText} index out of range`);
  return items[position];
}
/** Raises a TypeError if a function was given something that is not a number. */
const needNumber = (fnName, value) => {
  if (!isNumber(value))
    throw new PyError("TypeError", `${fnName}() needs a number, not '${typeName(value)}'`);
  return value;
};
/** Orders two Python values for sorting. */
const sortKey = (first, second) =>
  pyCompare("<", first, second) ? -1 : pyCompare(">", first, second) ? 1 : 0;
/** An open file: its name, mode ("r", "w" or "a"), reading position and whether it is closed. */
class PyFile {
  constructor(name, mode) {
    this.n = name;
    this.m = mode;
    this.pos = 0;
    this.closed = false;
  }
}
/** Python's open(): opens a file from the Files box. */
function fileOpen(name, mode) {
  if (typeof name != "string") throw new PyError("TypeError", "the file name must be a string");
  mode = mode === undefined || mode === null ? "r" : String(mode).replace("t", "");
  if (!/^[rwa]\+?$/.test(mode)) throw new PyError("ValueError", `invalid mode: '${mode}'`);
  if (mode[0] == "r" && !(name in FILES))
    throw new PyError("FileNotFoundError", `No such file: '${name}' (add it in the Files box)`);
  if (mode[0] == "w") FILES[name] = "";
  if (mode[0] == "a" && !(name in FILES)) FILES[name] = "";
  renderFilesBox();
  return new PyFile(name, mode);
}
/** Runs a file method: read, readline, readlines, write or close. */
function fileMethod(file, method, args) {
  if (file.closed) throw new PyError("ValueError", "I/O operation on closed file");
  const contents = FILES[file.n] || "";
  switch (method) {
    case "read": {
      if (file.m[0] != "r") throw new PyError("UnsupportedOperation", "not readable");
      const text = contents.slice(file.pos);
      file.pos = contents.length;
      return text;
    }
    case "readline": {
      if (file.m[0] != "r") throw new PyError("UnsupportedOperation", "not readable");
      if (file.pos >= contents.length) return "";
      const newlineAt = contents.indexOf("\n", file.pos),
        lineEnd = newlineAt < 0 ? contents.length : newlineAt + 1,
        line = contents.slice(file.pos, lineEnd);
      file.pos = lineEnd;
      return line;
    }
    case "readlines": {
      const lines = [];
      let readLine;
      while ((readLine = fileMethod(file, "readline", [])) !== "") lines.push(readLine);
      return lines;
    }
    case "write": {
      if (file.m[0] == "r") throw new PyError("UnsupportedOperation", "not writable");
      if (typeof args[0] != "string")
        throw new PyError("TypeError", `write() argument must be str, not ${typeName(args[0])}`);
      FILES[file.n] = contents + args[0];
      renderFilesBox();
      return args[0].length;
    }
    case "close":
      file.closed = true;
      renderFilesBox();
      return null;
  }
  throw new PyError("AttributeError", `file object has no attribute '${method}'`);
}
/** The lines left to read in a file, for "for line in file". */
const fileLines = (file) => {
  if (file.closed) throw new PyError("ValueError", "I/O operation on closed file");
  const rest = (FILES[file.n] || "").slice(file.pos);
  return rest ? rest.split(/(?<=\n)/) : [];
};
/** Python's built-in functions, with Python's results and errors. */
const BUILTINS = {
  open: (name, mode) => fileOpen(name, mode),
  /** Used by INPUT in a flowchart: a typed whole number or decimal becomes a number, anything else stays text. */
  _input_value(text) {
    const tidy = String(text).trim();
    if (/^[-+]?\d+$/.test(tidy)) return normaliseInt(BigInt(tidy));
    if (/^[-+]?\d*\.\d+$/.test(tidy)) return makeNumber(parseFloat(tidy), true);
    return text;
  },
  int(value) {
    if (value === undefined) return 0;
    if (typeof value == "string") {
      const text = value.trim().replace(/_/g, "");
      if (!/^[-+]?\d+$/.test(text))
        throw new PyError("ValueError", `invalid literal for int() with base 10: ${pyRepr(value)}`);
      return normaliseInt(BigInt(text));
    }
    if (typeof value == "bigint") return value;
    if (isNumber(value)) {
      const whole = Math.trunc(numValue(value));
      if (!isFinite(whole))
        throw new PyError("OverflowError", "cannot convert float infinity to integer");
      return Number.isSafeInteger(whole) ? whole : normaliseInt(BigInt(whole));
    }
    throw new PyError("TypeError", `int() can't convert a ${typeName(value)}`);
  },
  float(value) {
    if (value === undefined) return new PyFloat(0);
    if (typeof value == "string") {
      const text = value.trim();
      if (/^[-+]?(inf|infinity)$/i.test(text))
        return new PyFloat(text[0] == "-" ? -Infinity : Infinity);
      if (!/^[-+]?(\d+\.?\d*|\.\d+)([eE][-+]?\d+)?$/.test(text))
        throw new PyError("ValueError", `could not convert string to float: ${pyRepr(value)}`);
      return new PyFloat(+text);
    }
    if (isNumber(value)) return new PyFloat(numValue(value));
    throw new PyError("TypeError", `float() can't convert a ${typeName(value)}`);
  },
  str(value) {
    return value === undefined ? "" : pyStr(value);
  },
  bool(value) {
    return value === undefined ? false : truthy(value);
  },
  len(value) {
    if (typeof value == "string") return [...value].length;
    if (Array.isArray(value)) return value.length;
    if (value instanceof PyDict) return value.size;
    throw new PyError("TypeError", `object of type '${typeName(value)}' has no len()`);
  },
  abs(value) {
    needNumber("abs", value);
    if (typeof value == "bigint") return value < 0n ? -value : value;
    return makeNumber(Math.abs(numValue(value)), value instanceof PyFloat);
  },
  round(value, digits) {
    needNumber("round", value);
    if (typeof value == "bigint") return value;
    const number = numValue(value);
    if (digits === undefined || digits === null) {
      const rounded = Math.round(number);
      return Math.abs(number % 1) === 0.5 ? 2 * Math.round(number / 2) : rounded;
    }
    const places = numValue(digits);
    let roundedValue;
    if (places < 0) {
      const factor = 10 ** -places;
      roundedValue = Math.round(number / factor) * factor;
    } else {
      const absValue = Math.abs(number),
        longText = absValue.toFixed(Math.min(100, places + 30)),
        [wholePart, fractionPart = ""] = longText.split("."),
        rest = fractionPart.slice(places);
      if (/^50*$/.test(rest)) {
        const truncated = +(wholePart + (places > 0 ? "." + fractionPart.slice(0, places) : "")),
          lastDigit = +(places > 0 ? fractionPart[places - 1] : wholePart[wholePart.length - 1]);
        roundedValue =
          lastDigit % 2 == 0 ? truncated : +(truncated + 10 ** -places).toFixed(places);
      } else roundedValue = +absValue.toFixed(places);
      if (number < 0) roundedValue = -roundedValue;
    }
    return value instanceof PyFloat || numValue(digits) > 0
      ? new PyFloat(roundedValue)
      : roundedValue;
  },
  range(start, stop, step) {
    [start, stop, step].forEach((arg) => {
      if (arg !== undefined && typeof arg != "number")
        throw new PyError("TypeError", `range() needs whole numbers, not '${typeName(arg)}'`);
    });
    if (stop === undefined) {
      stop = start;
      start = 0;
    }
    step = step ?? 1;
    if (step == 0) throw new PyError("ValueError", "range() step must not be zero");
    const numbers = [];
    if (step > 0) for (let number = start; number < stop; number += step) numbers.push(number);
    else for (let backwards = start; backwards > stop; backwards += step) numbers.push(backwards);
    if (numbers.length > 1e6) throw new PyError("MemoryError", "that range is too big");
    return numbers;
  },
  min(...args) {
    const items = args.length == 1 ? toSeq(args[0]) : args;
    if (!items.length) throw new PyError("ValueError", "min() arg is an empty sequence");
    return items.reduce((smallest, item) => (pyCompare("<", item, smallest) ? item : smallest));
  },
  max(...args) {
    const items = args.length == 1 ? toSeq(args[0]) : args;
    if (!items.length) throw new PyError("ValueError", "max() arg is an empty sequence");
    return items.reduce((largest, item) => (pyCompare(">", item, largest) ? item : largest));
  },
  sum(items, start) {
    const values = toSeq(items);
    /* Like Python 3.12 and later, decimals are added with a running correction, so
       sum([0.1] * 10) gives 1.0 rather than 0.9999999999999999. */
    if (
      values.some((item) => item instanceof PyFloat) &&
      values.every(isNumber) &&
      (start === undefined || isNumber(start))
    ) {
      let total = 0,
        correction = 0;
      for (const item of [start ?? 0, ...values]) {
        const value = numValue(item),
          next = total + value;
        correction +=
          Math.abs(total) >= Math.abs(value) ? total - next + value : value - next + total;
        total = next;
      }
      return new PyFloat(total + correction);
    }
    return values.reduce((total, item) => arithmetic("+", total, item), start ?? 0);
  },
  list(value) {
    return value === undefined ? [] : toSeq(value).slice();
  },
  tuple(value) {
    return makeTuple(value === undefined ? [] : toSeq(value).slice());
  },
  dict() {
    return new PyDict();
  },
  enumerate(value, start) {
    return toSeq(value).map((item, index) =>
      makeTuple([index + (start ? numValue(start) : 0), item]),
    );
  },
  zip(...sequences) {
    const lists = sequences.map(toSeq),
      shortest = lists.length ? Math.min(...lists.map((list) => list.length)) : 0;
    return Array.from({ length: shortest }, (unused, index) =>
      makeTuple(lists.map((list) => list[index])),
    );
  },
  reversed(value) {
    return toSeq(value).slice().reverse();
  },
  ord(char) {
    if (typeof char != "string" || [...char].length != 1)
      throw new PyError("TypeError", "ord() expected a single character");
    return char.codePointAt(0);
  },
  chr(code) {
    if (typeof code != "number") throw new PyError("TypeError", "chr() needs a whole number");
    return String.fromCodePoint(code);
  },
  pow(base, exponent) {
    return arithmetic("**", base, exponent);
  },
  divmod(dividend, divisor) {
    return makeTuple([arithmetic("//", dividend, divisor), arithmetic("%", dividend, divisor)]);
  },
  type(value) {
    return `<class '${typeName(value)}'>`;
  },
  repr(value) {
    return pyRepr(value);
  },
  format(value, spec) {
    return applyFormatSpec(value, spec === undefined ? "" : pyStr(spec));
  },
};
/** The functions from Python's random module. */
function randomFn(fnName, args) {
  if (fnName == "randint") {
    const [low, high] = args.map(numValue);
    return low + Math.floor(Math.random() * (high - low + 1));
  }
  if (fnName == "random") return new PyFloat(Math.random());
  if (fnName == "choice") {
    const items = toSeq(args[0]);
    if (!items.length) throw new PyError("IndexError", "cannot choose from an empty sequence");
    return items[Math.floor(Math.random() * items.length)];
  }
  if (fnName == "randrange") {
    const numbers = BUILTINS.range(...args);
    if (!numbers.length) throw new PyError("ValueError", "empty range for randrange()");
    return numbers[Math.floor(Math.random() * numbers.length)];
  }
  if (fnName == "shuffle") {
    const list = args[0];
    for (let index = list.length - 1; index > 0; index--) {
      const swapWith = Math.floor(Math.random() * (index + 1));
      [list[index], list[swapWith]] = [list[swapWith], list[index]];
    }
    return null;
  }
  if (fnName == "uniform") {
    const [uniformLow, uniformHigh] = args.map(numValue);
    return new PyFloat(uniformLow + Math.random() * (uniformHigh - uniformLow));
  }
  throw new PyError("AttributeError", `module 'random' has no attribute '${fnName}'`);
}
/** The functions from Python's math module. */
function mathFn(fnName, args) {
  const FUNCTIONS = {
    sqrt: Math.sqrt,
    floor: (value) => Math.floor(value),
    ceil: (value) => Math.ceil(value),
    sin: Math.sin,
    cos: Math.cos,
    tan: Math.tan,
    log: Math.log,
    fabs: Math.abs,
  };
  if (!FUNCTIONS[fnName])
    throw new PyError("AttributeError", `module 'math' has no attribute '${fnName}'`);
  const mathArg = numValue(needNumber(fnName, args[0]));
  if (fnName == "sqrt" && mathArg < 0) throw new PyError("ValueError", "math domain error");
  const result = FUNCTIONS[fnName](mathArg);
  return fnName == "floor" || fnName == "ceil" ? result : new PyFloat(result);
}
/** List and dictionary methods that change the object, so the trace table shows the new value. */
const MUTATING_METHODS = new Set([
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
/** Python's str.format(): fills {} placeholders. */
function pyFormat(template, args, kwargs) {
  let auto = 0;
  return template.replace(
    /\{\{|\}\}|\{([^{}:!]*)(?:![rs])?(?::([^{}]*))?\}/g,
    (match, field, spec) => {
      if (match == "{{") return "{";
      if (match == "}}") return "}";
      const value =
        field === "" ? args[auto++] : /^\d+$/.test(field) ? args[+field] : kwargs[field];
      if (value === undefined) throw new PyError("IndexError", "format() is missing a value");
      return applyFormatSpec(value, spec);
    },
  );
}
/** Runs a method on a string, list, dictionary or file, such as upper(), append() or split(). */
function callMethod(target, method, args, kwargs) {
  if (target instanceof PyFile) return fileMethod(target, method, args);
  /** The first argument, which must be a string. */
  const stringArg = () => {
    const arg = args[0];
    if (typeof arg != "string")
      throw new PyError("TypeError", `${method}() needs a string, not '${typeName(arg)}'`);
    return arg;
  };
  if (typeof target == "string")
    switch (method) {
      case "upper":
        return target.toUpperCase();
      case "lower":
        return target.toLowerCase();
      case "strip":
      case "lstrip":
      case "rstrip": {
        const chars = args.length && args[0] !== null ? stringArg() : null,
          charClass = chars ? "[" + chars.replace(/[\\\]^-]/g, "\\$&") + "]" : "\\s";
        return method == "lstrip"
          ? target.replace(new RegExp("^" + charClass + "+"), "")
          : method == "rstrip"
            ? target.replace(new RegExp(charClass + "+$"), "")
            : target.replace(new RegExp("^" + charClass + "+|" + charClass + "+$", "g"), "");
      }
      case "isdigit":
      case "isnumeric":
      case "isdecimal":
        return /^\d+$/.test(target);
      case "isalpha":
        return /^[A-Za-z\u00c0-\uffff]+$/.test(target);
      case "isalnum":
        return /^[A-Za-z0-9\u00c0-\uffff]+$/.test(target);
      case "isupper":
        return /[A-Z]/.test(target) && target == target.toUpperCase();
      case "islower":
        return /[a-z]/.test(target) && target == target.toLowerCase();
      case "isspace":
        return /^\s+$/.test(target);
      case "replace":
        return target.split(stringArg()).join(pyStr(args[1]));
      case "split": {
        const limit = args.length > 1 ? numValue(args[1]) : -1;
        if (args.length && args[0] !== null) {
          const separator = stringArg(),
            parts = target.split(separator);
          return limit < 0 || parts.length <= limit + 1
            ? parts
            : [...parts.slice(0, limit), parts.slice(limit).join(separator)];
        }
        const words = target.trim().split(/\s+/).filter(Boolean);
        if (limit < 0 || words.length <= limit + 1) return words;
        /* With a limit, the last part keeps the rest of the text as it was. */
        let rest = target.trimStart();
        const result = [];
        for (let count = 0; count < limit; count++) {
          const match = /^(\S+)\s+/.exec(rest);
          result.push(match[1]);
          rest = rest.slice(match[0].length);
        }
        return [...result, rest.trimEnd()];
      }
      case "count":
        return target.split(stringArg()).length - 1;
      case "find":
      case "index": {
        /* find(text, start, end) and index(text, start, end) look only between start and end. */
        const length = target.length,
          clampIndex = (value, fallback) => {
            if (value === undefined || value === null) return fallback;
            const index = numValue(value);
            return index < 0 ? Math.max(0, index + length) : Math.min(index, length);
          },
          from = clampIndex(args[1], 0),
          to = clampIndex(args[2], length),
          wanted = stringArg(),
          found = target.slice(0, to).indexOf(wanted, from),
          position = found >= 0 && found + wanted.length <= to && from <= to ? found : -1;
        if (method == "find") return position;
        if (position < 0) throw new PyError("ValueError", "substring not found");
        return position;
      }
      case "startswith":
        return target.startsWith(stringArg());
      case "endswith":
        return target.endsWith(stringArg());
      case "title":
        return target
          .toLowerCase()
          .replace(
            /(^|[^A-Za-z])([a-z])/g,
            (match, before, letter) => before + letter.toUpperCase(),
          );
      case "capitalize":
        return target.charAt(0).toUpperCase() + target.slice(1).toLowerCase();
      case "swapcase":
        return [...target]
          .map((char) => (char == char.toUpperCase() ? char.toLowerCase() : char.toUpperCase()))
          .join("");
      case "center": {
        const width = numValue(args[0]),
          fillChar = args[1] ?? " ";
        if (target.length >= width) return target;
        const leftPad = Math.floor((width - target.length) / 2);
        return fillChar.repeat(leftPad) + target + fillChar.repeat(width - target.length - leftPad);
      }
      case "zfill":
        return target.padStart(numValue(args[0]), "0");
      case "ljust":
        return target.padEnd(numValue(args[0]), args[1] ?? " ");
      case "rjust":
        return target.padStart(numValue(args[0]), args[1] ?? " ");
      case "format":
        return pyFormat(target, args, kwargs);
      case "join":
        return toSeq(args[0])
          .map((item) => {
            if (typeof item != "string")
              throw new PyError(
                "TypeError",
                `sequence item: expected str instance, ${typeName(item)} found`,
              );
            return item;
          })
          .join(target);
    }
  if (target instanceof PyDict)
    switch (method) {
      case "keys":
        return target.keys();
      case "values":
        return target.vals();
      case "items":
        return target.items();
      case "get":
        return target.has(args[0]) ? target.get(args[0]) : args.length > 1 ? args[1] : null;
      case "pop":
        if (target.has(args[0])) {
          const value = target.get(args[0]);
          target.del(args[0]);
          return value;
        }
        if (args.length > 1) return args[1];
        throw new PyError("KeyError", pyRepr(args[0]));
      case "clear":
        target.m.clear();
        return null;
      case "update": {
        if (!(args[0] instanceof PyDict))
          throw new PyError("TypeError", "update() needs a dictionary");
        args[0].items().forEach(([key, value]) => target.set(key, value));
        return null;
      }
      case "copy": {
        const copy = new PyDict();
        target.items().forEach(([key, value]) => copy.set(key, value));
        return copy;
      }
    }
  if (Array.isArray(target)) {
    if (method == "count") return target.filter((item) => pyEquals(item, args[0])).length;
    if (method == "index") {
      const foundAt = target.findIndex((item) => pyEquals(item, args[0]));
      if (foundAt < 0)
        throw new PyError("ValueError", `${pyRepr(args[0])} is not in ${typeName(target)}`);
      return foundAt;
    }
    if (!target.tup)
      switch (method) {
        case "append":
          target.push(args[0]);
          return null;
        case "extend":
          target.push(...toSeq(args[0]));
          return null;
        case "pop": {
          if (!target.length) throw new PyError("IndexError", "pop from empty list");
          if (args.length) {
            let popAt = numValue(args[0]);
            if (popAt < 0) popAt += target.length;
            if (popAt < 0 || popAt >= target.length)
              throw new PyError("IndexError", "pop index out of range");
            return target.splice(popAt, 1)[0];
          }
          return target.pop();
        }
        case "insert": {
          let insertAt = numValue(args[0]);
          if (insertAt < 0) insertAt = Math.max(0, target.length + insertAt);
          target.splice(Math.min(insertAt, target.length), 0, args[1]);
          return null;
        }
        case "remove": {
          const removeAt = target.findIndex((item) => pyEquals(item, args[0]));
          if (removeAt < 0) throw new PyError("ValueError", "list.remove(x): x not in list");
          target.splice(removeAt, 1);
          return null;
        }
        case "sort":
          target.sort(sortKey);
          if (kwargs.reverse && truthy(kwargs.reverse)) target.reverse();
          return null;
        case "reverse":
          target.reverse();
          return null;
        case "clear":
          target.length = 0;
          return null;
        case "copy":
          return target.slice();
      }
  }
  throw new PyError("AttributeError", `'${typeName(target)}' object has no attribute '${method}'`);
}
/**
 * Python's "general" number format, used by {:.3} and {:g}: the given number of significant
 * figures, switching to e-notation for very small or large numbers. keepPoint is for {:.3}, which
 * keeps a ".0" on whole numbers (and uses e-notation if that would need too many figures).
 */
function formatGeneral(number, precision, keepPoint) {
  if (!isFinite(number)) return formatFloat(number);
  precision = Math.max(1, precision);
  if (number == 0) return (Object.is(number, -0) ? "-" : "") + (keepPoint ? "0.0" : "0");
  const stripZeros = (text) => (text.includes(".") ? text.replace(/\.?0+$/, "") : text);
  const exponent = +number.toExponential(precision - 1).split("e")[1];
  let useExponent = exponent < -4 || exponent >= precision,
    text = "";
  if (!useExponent) {
    text = stripZeros(toFixedPython(number, precision - 1 - exponent));
    if (keepPoint && !text.includes(".")) {
      if (exponent >= precision - 1) useExponent = true;
      else text += ".0";
    }
  }
  if (useExponent) {
    let mantissa = toFixedPython(number / 10 ** exponent, precision - 1);
    if (Math.abs(parseFloat(mantissa)) >= 10)
      mantissa = number.toExponential(precision - 1).split("e")[0];
    text =
      stripZeros(mantissa) +
      "e" +
      (exponent < 0 ? "-" : "+") +
      String(Math.abs(exponent)).padStart(2, "0");
  }
  return text;
}
/** Formats a value with a format spec, as in f"{x:.2f}" or "{:>5}".format(x). */
function applyFormatSpec(value, spec) {
  if (!spec) return pyStr(value);
  const match = /^(.?[<>^=])?([+ -]?)(0?)(\d*)(,?)(?:\.(\d+))?([fdeEs%gn]?)$/.exec(spec);
  if (!match) return pyStr(value);
  let [, align, sign, zeroPad, widthText, commas, precision, type] = match;
  let padChar = " ",
    alignment = "";
  if (align) {
    if (align.length == 2) {
      padChar = align[0];
      alignment = align[1];
    } else alignment = align;
  }
  let text;
  if (
    isNumber(value) &&
    (type == "g" || type == "n" || (type == "" && precision && value instanceof PyFloat))
  )
    text = formatGeneral(numValue(value), precision ? +precision : 6, type == "");
  else if (typeof value == "string" && precision && (type == "" || type == "s"))
    text = value.slice(0, +precision);
  else if (isNumber(value) && (type == "f" || type == "%")) {
    let number = numValue(value);
    if (type == "%") number *= 100;
    text = toFixedPython(number, precision ? +precision : 6);
  } else if (isNumber(value) && (type == "f" || type == "%"))
    text = toFixedPython(numValue(value), precision ? +precision : 6);
  else if (isNumber(value) && (type == "e" || type == "E")) {
    text = numValue(value)
      .toExponential(precision ? +precision : 6)
      .replace(/e([+-])(\d)$/, "e$10$2");
    if (type == "E") text = text.toUpperCase();
  } else if (typeof value == "bigint" && (type == "d" || type == "n" || type == ""))
    text = value.toString();
  else if (isNumber(value) && type == "d") text = String(Math.trunc(numValue(value)));
  else text = pyStr(value);
  if (commas && isNumber(value)) {
    const [wholePart, decimals] = text.split(".");
    text =
      wholePart.replace(/\B(?=(\d{3})+(?!\d))/g, ",") +
      (decimals !== undefined ? "." + decimals : "");
  }
  if (type == "%") text += "%";
  if (sign == "+" && isNumber(value) && numValue(value) >= 0) text = "+" + text;
  if (widthText) {
    const width = +widthText;
    if (zeroPad && !align) {
      padChar = "0";
      alignment = "=";
    }
    alignment = alignment || (isNumber(value) ? ">" : "<");
    if (text.length < width) {
      const padCount = width - text.length;
      text =
        alignment == "<"
          ? text + padChar.repeat(padCount)
          : alignment == ">"
            ? padChar.repeat(padCount) + text
            : alignment == "="
              ? text[0] == "-" || text[0] == "+"
                ? text[0] + padChar.repeat(padCount) + text.slice(1)
                : padChar.repeat(padCount) + text
              : padChar.repeat(Math.floor(padCount / 2)) +
                text +
                padChar.repeat(Math.ceil(padCount / 2));
    }
  }
  return text;
}
