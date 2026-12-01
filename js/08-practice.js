/* FlowByte: GCSE exam-style practice questions and their marking. */

/* ---- GCSE exam-style practice ---- */
const PRACTICE_QUESTIONS = [
  {
    k: "pred",
    v: "chart",
    q: "Look at the flowchart. What will it output?",
    c: "total = 0\nfor i in range(1, 5):\n    total = total + i\nprint(total)\n",
    t: "Count-controlled loops",
  },
  {
    k: "pred",
    v: "code",
    q: "What will this program output? Write each line of output on a new line.",
    c: "x = 7\ny = 2\nprint(x // y)\nprint(x % y)\nprint(x / y)\n",
    t: "Arithmetic: DIV and MOD",
  },
  {
    k: "pred",
    v: "chart",
    q: "Look at the flowchart. What will it output? Write each line of output on a new line.",
    c: "n = 1\nwhile n < 20:\n    n = n * 3\n    print(n)\n",
    t: "Condition-controlled loops",
  },
  {
    k: "pred",
    v: "code",
    q: "What will this program output? Write each line of output on a new line.",
    c: 'word = "Python"\nprint(len(word))\nprint(word[0:3])\nprint(word.upper())\n',
    t: "String handling",
  },
  {
    k: "pred",
    v: "chart",
    q: "The user types 15. What will the flowchart output?",
    c: 'age = int(input("Age? "))\nif age >= 18:\n    print("Adult")\nelif age >= 13:\n    print("Teen")\nelse:\n    print("Child")\n',
    in: ["15"],
    t: "Selection",
  },
  {
    k: "pred",
    v: "chart",
    q: "Look at the flowchart. What will it output? Write each line of output on a new line.",
    c: 'x = 10\nif x > 5 and x < 20:\n    print("In range")\nelse:\n    print("Out of range")\n',
    t: "Boolean operators",
  },
  {
    k: "pred",
    v: "code",
    q: "What will this program output? Write each line of output on a new line.",
    c: 'a = "5"\nb = 3\nprint(a * b)\nprint(int(a) + b)\nprint(a + str(b))\n',
    t: "Data types and casting",
  },
  {
    k: "pred",
    v: "chart",
    q: "Look at the flowchart. What will it output? Write each line of output on a new line.",
    c: "count = 0\nfor i in range(1, 11):\n    if i % 3 == 0:\n        count = count + 1\nprint(count)\n",
    t: "Loops with selection",
  },
  {
    k: "pred",
    v: "code",
    q: "What will this program output? Write each line of output on a new line.",
    c: "scores = [12, 7, 19, 3]\nprint(scores[2])\nprint(len(scores))\nscores.append(10)\nprint(scores[-1])\nprint(max(scores))\n",
    t: "Lists (arrays)",
  },
  {
    k: "pred",
    v: "code",
    q: "What will this program output? Write each line of output on a new line.",
    c: 'def area(w, h):\n    return w * h\n\ndef show(n):\n    print("Area is", n)\n\nshow(area(3, 4))\n',
    t: "Functions and procedures",
  },
  {
    k: "pred",
    v: "chart",
    q: "Look at the flowchart. What will it output? Write each line of output on a new line.",
    c: 'for i in range(1, 4):\n    print("*" * i)\n',
    t: "Count-controlled loops",
  },
  {
    k: "pred",
    v: "code",
    q: "The user types 5, then 7, then 0. What will the program output?",
    c: 'total = 0\nnum = int(input("Number: "))\nwhile num != 0:\n    total = total + num\n    num = int(input("Number: "))\nprint(total)\n',
    in: ["5", "7", "0"],
    t: "Condition-controlled loops",
  },
  {
    k: "pred",
    v: "code",
    q: "What will this program output? Write each line of output on a new line.",
    c: 'word = "level"\nbackwards = ""\nfor letter in word:\n    backwards = letter + backwards\nprint(backwards)\nif backwards == word:\n    print("Palindrome")\n',
    t: "String handling",
  },
  {
    k: "pred",
    v: "code",
    q: "What will this program output? Write each line of output on a new line.",
    c: "grid = [[1, 2, 3], [4, 5, 6]]\nprint(grid[1][0])\nprint(grid[0][2] + grid[1][2])\nprint(len(grid))\n",
    t: "2D lists",
  },
  {
    k: "pred",
    v: "chart",
    q: "Look at the flowchart. What will it output? Write each line of output on a new line.",
    c: 'board = [["X", "O", "X"], ["O", "X", "O"]]\nfor row in board:\n    line = ""\n    for cell in row:\n        line = line + cell\n    print(line)\n',
    t: "2D lists",
  },
  {
    k: "pred",
    v: "code",
    q: "The file scores.txt is shown in the Files box. What will this program output?",
    c: 'f = open("scores.txt", "r")\ncount = 0\nfor line in f:\n    count = count + 1\nf.close()\nprint(count)\n',
    files: { "scores.txt": "Ann,12\nBob,7\nCat,19\n" },
    t: "File handling",
  },
  {
    k: "trace",
    v: "chart",
    q: "Complete the trace table for the flowchart.",
    c: "a = 3\nb = 5\ntemp = a\na = b\nb = temp\nprint(a, b)\n",
    t: "Variables and assignment",
  },
  {
    k: "trace",
    v: "code",
    q: "Complete the trace table for this program.",
    c: "count = 0\ntotal = 0\nwhile count < 3:\n    count = count + 1\n    total = total + count * 2\nprint(total)\n",
    t: "Condition-controlled loops",
  },
  {
    k: "trace",
    v: "chart",
    q: "Complete the trace table for the flowchart.",
    c: "score = 0\nn = 2\nwhile n <= 6:\n    if n > 3:\n        score = score + n\n    else:\n        score = score - 1\n    n = n + 2\nprint(score)\n",
    t: "Loops with selection",
  },
  {
    k: "trace",
    v: "code",
    q: "The user enters 4. Complete the trace table.",
    c: 'num = int(input("Number? "))\nresult = 1\nwhile num > 1:\n    result = result * num\n    num = num - 1\nprint(result)\n',
    in: ["4"],
    t: "Condition-controlled loops",
  },
  {
    k: "trace",
    v: "chart",
    q: "Complete the trace table for the flowchart.",
    c: "x = 1\ny = 10\nwhile x < y:\n    x = x * 2\n    y = y - 1\nprint(x, y)\n",
    t: "Condition-controlled loops",
  },
  {
    k: "trace",
    v: "code",
    q: "Complete the trace table for this program.",
    c: "total = 0\nfor num in [3, 8, 5]:\n    if num > 4:\n        total = total + num\nprint(total)\n",
    t: "Lists (arrays)",
  },
  {
    k: "trace",
    v: "chart",
    q: "Complete the trace table for the flowchart.",
    c: "a = 17\nb = 5\nq = a // b\nr = a % b\nprint(q, r)\n",
    t: "Arithmetic: DIV and MOD",
  },
  {
    k: "trace",
    v: "code",
    q: "Complete the trace table for this program.",
    c: 'name = "Sam"\nlength = len(name)\nupper = name.upper()\nfirst = name[0]\nprint(first + str(length))\n',
    t: "String handling",
  },
  {
    k: "write",
    v: "chart",
    q: "Write a program that asks the user for two whole numbers and prints their total.",
    c: 'a = int(input("First number: "))\nb = int(input("Second number: "))\nprint(a + b)\n',
    tests: [
      ["3", "4"],
      ["10", "-2"],
    ],
    t: "Input and output",
  },
  {
    k: "write",
    v: "chart",
    q: 'Write a program that asks for an age. Print "Adult" if it is 18 or over, otherwise print "Child".',
    c: 'age = int(input("Age: "))\nif age >= 18:\n    print("Adult")\nelse:\n    print("Child")\n',
    tests: [["20"], ["18"], ["9"]],
    t: "Selection",
  },
  {
    k: "write",
    v: "chart",
    q: "Write a program that prints the numbers 1 to 5, one per line.",
    c: "for i in range(1, 6):\n    print(i)\n",
    tests: [[]],
    t: "Count-controlled loops",
    req: ["\\b(for|while)\\b", "Use a loop to do this."],
  },
  {
    k: "write",
    v: "chart",
    q: "Write a program that asks for a word and prints how many letters it has.",
    c: 'word = input("Word: ")\nprint(len(word))\n',
    tests: [["hello"], ["a"], ["computer"]],
    t: "String handling",
  },
  {
    k: "write",
    v: "chart",
    q: 'Write a program that keeps asking for a password until the user types secret, then prints "Welcome".',
    c: 'password = input("Password: ")\nwhile password != "secret":\n    password = input("Password: ")\nprint("Welcome")\n',
    tests: [["abc", "123", "secret"], ["secret"]],
    t: "Condition-controlled loops",
    req: ["\\bwhile\\b", "Use a while loop to keep asking."],
  },
  {
    k: "write",
    v: "chart",
    q: "Write a function called double that returns a number multiplied by 2. Then print double(7).",
    c: "def double(n):\n    return n * 2\n\nprint(double(7))\n",
    tests: [[]],
    t: "Functions and procedures",
    req: ["\\bdef\\s+double\\s*\\(", "Write a function called double using def."],
  },
  {
    k: "write",
    v: "chart",
    q: "Write a program that uses a loop to add up the numbers in the list scores = [4, 9, 2] and prints the total.",
    c: "scores = [4, 9, 2]\ntotal = 0\nfor s in scores:\n    total = total + s\nprint(total)\n",
    tests: [[]],
    t: "Lists (arrays)",
    req: ["\\b(for|while)\\b", "Use a loop to do this."],
  },
  {
    k: "write",
    v: "chart",
    q: "Write a program that asks for a mark out of 100 and prints the grade: 70 or more is A, 50 or more is B, anything else is C.",
    c: 'mark = int(input("Mark: "))\nif mark >= 70:\n    print("A")\nelif mark >= 50:\n    print("B")\nelse:\n    print("C")\n',
    tests: [["85"], ["70"], ["55"], ["10"]],
    t: "Selection",
  },
  {
    k: "write",
    v: "chart",
    q: "Write a program that uses nested loops to add up every number in table = [[3, 5], [2, 8], [1, 4]] and prints the total.",
    c: "table = [[3, 5], [2, 8], [1, 4]]\ntotal = 0\nfor row in table:\n    for n in row:\n        total = total + n\nprint(total)\n",
    tests: [[]],
    req: ["\\bfor\\b[\\s\\S]*\\bfor\\b", "Use two loops, one inside the other."],
    t: "2D lists",
  },
  {
    k: "write",
    v: "chart",
    q: "The file names.txt (in the Files box) holds one name per line. Write a program that reads the file and prints each name in capital letters.",
    c: 'f = open("names.txt", "r")\nfor line in f:\n    print(line.strip().upper())\nf.close()\n',
    files: { "names.txt": "amy\nbo\ncharlie\n" },
    tests: [[]],
    req: ["\\bopen\\s*\\(", "Use open() to read the file."],
    t: "File handling",
  },
  {
    k: "write",
    v: "chart",
    q: "Write a program that asks for a name, adds it as a new line at the end of visitors.txt, then prints everything in the file.",
    c: 'name = input("Name: ")\nf = open("visitors.txt", "a")\nf.write(name + "\\n")\nf.close()\nf = open("visitors.txt", "r")\nprint(f.read())\nf.close()\n',
    files: { "visitors.txt": "Ann\n" },
    tests: [["Zoe"], ["Max"]],
    req: [
      "open\\s*\\([^)]*[\\\"']a[\\\"']",
      'Open the file in append mode ("a") so you add to the end.',
    ],
    t: "File handling",
  },
  {
    k: "fill",
    v: "code",
    q: "Type the missing line so the program works. It should add up the numbers 1 to 5 and print 15.",
    c: "total = 0\nfor i in range(1, 6):\n    total = total + i\nprint(total)\n",
    gap: 3,
    tests: [[]],
    t: "Count-controlled loops",
  },
  {
    k: "fill",
    v: "code",
    q: 'Type the missing line so the program works. People aged 18 or over should see "You can vote".',
    c: 'age = int(input("Age: "))\nif age >= 18:\n    print("You can vote")\nelse:\n    print("Too young")\n',
    gap: 2,
    tests: [["18"], ["17"], ["40"]],
    t: "Selection",
  },
  {
    k: "fill",
    v: "code",
    q: "Type the missing line so the program works. It should add up every number in the 2D list and print 10.",
    c: "grid = [[1, 2], [3, 4]]\ntotal = 0\nfor row in grid:\n    for n in row:\n        total = total + n\nprint(total)\n",
    gap: 4,
    tests: [[]],
    t: "2D lists",
  },
  {
    k: "fill",
    v: "code",
    q: "Type the missing line so the program works. It should print the first line of scores.txt (in the Files box).",
    c: 'f = open("scores.txt", "r")\nline = f.readline()\nf.close()\nprint(line.strip())\n',
    gap: 2,
    files: { "scores.txt": "Ann,12\nBob,7\nCat,19\n" },
    tests: [[]],
    t: "File handling",
  },
  {
    k: "error",
    v: "code",
    q: "This program has one mistake. Give the line number and type the corrected line. It should add up 1 to 5 and print 15, but it prints 10.",
    c: "total = 0\nfor i in range(1, 6):\n    total = total + i\nprint(total)\n",
    b: "total = 0\nfor i in range(1, 5):\n    total = total + i\nprint(total)\n",
    bad: 2,
    tests: [[]],
    t: "Logic errors",
  },
  {
    k: "error",
    v: "code",
    q: "This program has one mistake. Give the line number and type the corrected line. It won’t run at all.",
    c: 'name = input("Name: ")\nif name == "Sam":\n    print("Hello Sam")\n',
    b: 'name = input("Name: ")\nif name == "Sam"\n    print("Hello Sam")\n',
    bad: 2,
    tests: [["Sam"], ["Bo"]],
    t: "Syntax errors",
  },
  {
    k: "error",
    v: "code",
    q: "This program has one mistake. Give the line number and type the corrected line. A score of 50 or more should pass, but 50 fails.",
    c: 'score = int(input("Score: "))\nif score >= 50:\n    print("Pass")\nelse:\n    print("Fail")\n',
    b: 'score = int(input("Score: "))\nif score > 50:\n    print("Pass")\nelse:\n    print("Fail")\n',
    bad: 2,
    tests: [["50"], ["49"], ["80"]],
    t: "Logic errors",
  },
  {
    k: "error",
    v: "code",
    q: "This program has one mistake. Give the line number and type the corrected line. It should print all three names, but it crashes.",
    c: 'names = ["Ann", "Bob", "Cat"]\nfor i in range(0, 3):\n    print(names[i])\n',
    b: 'names = ["Ann", "Bob", "Cat"]\nfor i in range(1, 4):\n    print(names[i])\n',
    bad: 2,
    tests: [[]],
    t: "Runtime errors",
  },
  {
    k: "error",
    v: "code",
    q: "This program has one mistake. Give the line number and type the corrected line. It should print 5.",
    c: "grid = [[1, 2, 3], [4, 5, 6]]\nprint(grid[1][1])\n",
    b: "grid = [[1, 2, 3], [4, 5, 6]]\nprint(grid[2][1])\n",
    bad: 2,
    tests: [[]],
    t: "2D lists",
  },
];
let practiceIndex = -1,
  practiceResult = null,
  practiceFiles = null;
const gapCode = (Q, line) => {
  const L = Q.c.split("\n");
  L[Q.gap - 1] = L[Q.gap - 1].match(/^\s*/)[0] + line;
  return L.join("\n");
};
function pracRun(src, inputs, mode) {
  const sENV = pyEnv,
    sTR = traceTable,
    sG = gcseRun,
    sF = FILES;
  FILES = JSON.parse(JSON.stringify(practiceFiles || sF));
  traceTable = { cols: [], rows: [] };
  const outs = [];
  try {
    const P = parsePython(src),
      charts = codeToCharts(P, src).charts;
    makePyEnv(charts, mode || "code");
    pyEnv.out = (t) => {
      outs.push(t);
      traceAdd("OUTPUT", t.replace(/\n$/, ""));
    };
    gcseRun = { ln: 0 };
    const it = runChart("Main", []),
      ins = [...(inputs || [])];
    let pend,
      steps = 0;
    for (;;) {
      const r = it.next(pend);
      pend = undefined;
      if (r.done) break;
      const v = r.value;
      if (v.input !== undefined) {
        const x = ins.shift();
        if (x === undefined) throw Error("needs more input");
        pend = x;
        continue;
      }
      gcseRun.ln = v.ln || 0;
      if (++steps > 200000) throw Error("ran too long");
    }
    return { lines: outs.join("").replace(/\n$/, "").split("\n"), tr: traceTable, files: FILES };
  } finally {
    pyEnv = sENV;
    traceTable = sTR;
    gcseRun = sG;
    FILES = sF;
  }
}
const normaliseAnswer = (s) => {
  s = String(s == null ? "" : s)
    .trim()
    .replace(/^(["'])(.*)\1$/, "$2");
  return /^-?\d+(\.\d+)?$/.test(s) ? String(+s) : s;
};
function pracOpen(i) {
  if (!isGcse) return;
  gcseStop();
  practiceIndex = (i + PRACTICE_QUESTIONS.length) % PRACTICE_QUESTIONS.length;
  const Q = PRACTICE_QUESTIONS[practiceIndex];
  practiceFiles = Q.files || null;
  if (Q.files) {
    FILES = JSON.parse(JSON.stringify(Q.files));
    filesUI();
  }
  practiceResult = ["write", "fill", "error"].includes(Q.k)
    ? null
    : pracRun(Q.c, Q.in, Q.v == "chart" ? "chart" : "code");
  const show =
    Q.k == "error" ? Q.b : Q.k == "fill" ? gapCode(Q, "# (the missing line goes here)") : Q.c;
  $("#code").value = show;
  editorSync();
  let drew = false;
  if (Q.k != "fill")
    try {
      codeToCanvas(show, parsePython(show));
      drew = true;
    } catch (e) {}
  if (!drew) {
    flow.n = [{ id: "s", t: "gT", tx: "Start", x: 30, y: 40 }];
    flow.e = [];
    flow.cs = {};
    routeCache.k = "";
    draw();
  }
  if (Q.k == "write") {
    $("#code").value = "";
    editorSync();
  }
  erlShow(false);
  $("#con").textContent = "";
  traceTable = { cols: [], rows: [] };
  traceRender();
  document.body.classList.add("prac");
  $("#prb").classList.add("pri");
  document.body.classList.toggle("pflow", Q.v == "chart" && Q.k != "write");
  document.body.classList.toggle("prev", ["write", "fill", "error"].includes(Q.k));
  $("#pbox").hidden = false;
  pracUI();
  setStatus("Practice question " + (practiceIndex + 1) + " of " + PRACTICE_QUESTIONS.length + ".");
}
function pracClose() {
  document.body.classList.remove("prac", "pflow", "prev");
  $("#prb").classList.remove("pri");
  $("#pbox").hidden = true;
  practiceIndex = -1;
  setStatus("Practice closed.");
}
function pracUI() {
  const Q = PRACTICE_QUESTIONS[practiceIndex],
    R = practiceResult;
  let h = `<select id="psel" aria-label="Choose a question">${PRACTICE_QUESTIONS.map((q, i) => `<option value="${i}"${i == practiceIndex ? " selected" : ""}>${i + 1}. ${{ pred: "Predict", trace: "Trace", write: "Write", fill: "Fill the gap", error: "Find the error" }[q.k]}: ${escapeHtml(q.t || "")}</option>`).join("")}</select><p class="pq"><b>Q${practiceIndex + 1}.</b> ${escapeHtml(Q.q)}${Q.k == "write" ? " <span class='mut'>The flowchart shows one way to do it. Write your Python in the Python box, run it to test it, then press Check.</span>" : Q.v == "code" && !["fill", "error"].includes(Q.k) ? " <span class='mut'>(The program is in the Python box.)</span>" : ""}</p>`;
  if (Q.k == "write") {
  } else if (Q.k == "fill") {
    const L = Q.c.replace(/\n$/, "").split("\n");
    h += `<pre class="pcode">${L.map((l, i) => (i == Q.gap - 1 ? `<span class="ln">${i + 1}</span>${escapeHtml(l.match(/^\s*/)[0])}<input id="pgap" spellcheck="false" autocomplete="off" aria-label="Missing line ${i + 1}" placeholder="type the missing line">` : `<span class="ln">${i + 1}</span>${highlightPython(l).replace(/\n+$/, "")}`)).join("\n")}</pre>`;
  } else if (Q.k == "error") {
    h += `<div class="perr"><label>Line <input id="pline" type="number" min="1" inputmode="numeric" aria-label="Line number with the mistake"></label><label class="grow">Corrected line <input id="pfix" spellcheck="false" autocomplete="off" aria-label="Corrected line"></label></div><p class="mut" style="margin:0;font-size:12.5px">The program is in the Python box. You can run it to see what goes wrong.</p>`;
  } else if (Q.k == "pred")
    h += `<textarea id="pans" rows="4" spellcheck="false" placeholder="Type the output here, one line per line" aria-label="Your predicted output"></textarea>`;
  else {
    const cols = [...R.tr.cols, "OUTPUT"];
    h += `<div class="ptw"><table class="pt"><thead><tr>${cols.map((c) => `<th>${escapeHtml(c == "OUTPUT" ? "Output" : c)}</th>`).join("")}</tr></thead><tbody>${Array.from({ length: Math.max(R.tr.rows.length + 2, 4) }, (r, ri) => `<tr>${cols.map((c, ci) => `<td><input data-r="${ri}" data-c="${ci}" aria-label="${escapeHtml(c)} row ${ri + 1}" autocomplete="off"></td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
  }
  h += `<p id="pres" class="pres" hidden></p><div class="pf"><button class="pri" id="pchk">Check</button><button id="pshow">Show answer</button><span class="sp"></span><button id="pprev" aria-label="Previous question">←</button><button id="pnext">Next →</button></div>`;
  $("#pbody").innerHTML = h;
  $("#ptit").textContent =
    "Practice " +
    (practiceIndex + 1) +
    " of " +
    PRACTICE_QUESTIONS.length +
    " · " +
    {
      pred: "Predict the output",
      trace: "Trace table",
      write: "Write the code",
      fill: "Fill the gap",
      error: "Find the error",
    }[Q.k];
  $("#psel").onchange = (e) => pracOpen(+e.target.value);
  $("#pchk").onclick = pracCheck;
  $("#pshow").onclick = pracShow;
  $("#pprev").onclick = () => pracOpen(practiceIndex - 1);
  $("#pnext").onclick = () => pracOpen(practiceIndex + 1);
}
function pracSay(ok, m) {
  const r = $("#pres");
  r.hidden = false;
  r.className = "pres " + (ok ? "ok" : "no");
  r.textContent = m;
  if (ok) document.body.classList.add("prev");
}
function runPracticeTests(Q, src) {
  for (const t of Q.tests) {
    const want = pracRun(Q.c, t, "code").lines;
    let got;
    try {
      got = pracRun(src, t, "code").lines;
    } catch (e) {
      const m = (e && e.message) || String(e);
      return (
        "❌ " +
        (/more input/.test(m)
          ? "The program asked for more input than this test gives."
          : /too long/.test(m)
            ? "The program ran for too long. Is there a loop that never ends?"
            : "That gives an error: " + m + (e.ln ? " (line " + e.ln + ")" : ""))
      );
    }
    if (got.join("\n").trim() !== want.join("\n").trim())
      return (
        "❌ Not quite. " +
        (t.length ? "When the user types " + t.join(", then ") + ", the" : "The") +
        " program prints " +
        (got.filter((x) => x !== "").length ? "“" + got.join(" / ") + "”" : "nothing") +
        ", but it should print “" +
        want.join(" / ") +
        "”."
      );
  }
  return null;
}
function pracCheck() {
  const Q = PRACTICE_QUESTIONS[practiceIndex],
    R = practiceResult;
  if (Q.k == "fill") {
    const v = $("#pgap").value.trim();
    if (!v) return pracSay(false, "Type the missing line first.");
    const r = runPracticeTests(Q, gapCode(Q, v));
    if (r) return pracSay(false, r);
    $("#code").value = gapCode(Q, v);
    editorSync();
    return pracSay(
      true,
      "✅ Correct! The program now works. It’s in the Python box if you want to run it.",
    );
  }
  if (Q.k == "error") {
    const ln = +$("#pline").value,
      v = $("#pfix").value.trim();
    if (!ln || !v) return pracSay(false, "Give the line number and the corrected line.");
    if (ln != Q.bad)
      return pracSay(
        false,
        "❌ The mistake isn’t on line " +
          ln +
          ". Look again, or run the program to see what happens.",
      );
    const L = Q.b.split("\n");
    L[ln - 1] = L[ln - 1].match(/^\s*/)[0] + v;
    const fixed = L.join("\n"),
      r = runPracticeTests(Q, fixed);
    if (r) return pracSay(false, "Right line, but the fix isn’t right yet. " + r);
    $("#code").value = fixed;
    editorSync();
    return pracSay(true, "✅ Correct! You found and fixed the mistake.");
  }
  if (Q.k == "write") {
    const src = $("#code").value;
    if (!src.trim()) return pracSay(false, "Write your Python in the Python box first.");
    if (Q.req && !new RegExp(Q.req[0]).test(src)) return pracSay(false, "❌ " + Q.req[1]);
    for (const t of Q.tests) {
      let want, got;
      want = pracRun(Q.c, t, "code").lines;
      try {
        got = pracRun(src, t, "code").lines;
      } catch (e) {
        const m = (e && e.message) || String(e);
        return pracSay(
          false,
          "❌ " +
            (/more input/.test(m)
              ? "Your program asked for more input than this test gives" +
                (t.length ? " (" + t.join(", ") + ")" : "") +
                "."
              : /too long/.test(m)
                ? "Your program ran for too long. Is there a loop that never ends?"
                : "Your program has a problem: " + m + (e.ln ? " (line " + e.ln + ")" : "")),
        );
      }
      if (got.join("\n").trim() !== want.join("\n").trim())
        return pracSay(
          false,
          "❌ Not quite. " +
            (t.length ? "When the user types " + t.join(", then ") + ", your" : "Your") +
            " program prints " +
            (got.filter((x) => x !== "").length ? "“" + got.join(" / ") + "”" : "nothing") +
            ", but it should print “" +
            want.join(" / ") +
            "”.",
        );
    }
    return pracSay(
      true,
      "✅ Correct! Your program passed all " +
        Q.tests.length +
        " test" +
        (Q.tests.length == 1 ? "" : "s") +
        ".",
    );
  }
  if (Q.k == "pred") {
    const got = $("#pans")
        .value.replace(/\s+$/, "")
        .split("\n")
        .map((s) => s.trim()),
      exp = R.lines.map((s) => s.trim());
    if (!got.join("").trim()) return pracSay(false, "Type your answer first.");
    const ok = got.length == exp.length && got.every((g, i) => g == exp[i]);
    if (ok) return pracSay(true, "✅ Correct! Run it to see for yourself.");
    const right = got.filter((g, i) => g == exp[i]).length;
    return pracSay(
      false,
      "❌ Not quite. " +
        (got.length != exp.length
          ? "The program prints " + exp.length + " line" + (exp.length == 1 ? "" : "s") + ". "
          : "") +
        (right ? right + " line" + (right == 1 ? " is" : "s are") + " right. " : "") +
        "Try again, or show the answer.",
    );
  }
  const cols = [...R.tr.cols, "OUTPUT"];
  let bad = 0;
  cols.forEach((c, ci) => {
    const exp = R.tr.rows
        .map((r) => r.cells[c])
        .filter((v) => v !== undefined)
        .map(normaliseAnswer),
      ins = [...document.querySelectorAll(`#pbody input[data-c="${ci}"]`)],
      got = ins.map((x) => normaliseAnswer(x.value)).filter((v) => v !== "");
    const okc = got.length == exp.length && got.every((g, i) => g == exp[i]);
    ins.forEach((x) => x.classList.toggle("bad", !okc && x.value.trim() !== ""));
    if (!okc) bad++;
    ins.forEach((x) => x.classList.toggle("good", okc && x.value.trim() !== ""));
  });
  if (!bad)
    return pracSay(
      true,
      "✅ Correct! Every column matches. Run it to watch the trace table fill in.",
    );
  pracSay(
    false,
    "❌ " +
      bad +
      " column" +
      (bad == 1 ? " isn’t" : "s aren’t") +
      " right yet (marked in red). Each column should list its values in order, top to bottom.",
  );
}
function pracShow() {
  const Q = PRACTICE_QUESTIONS[practiceIndex],
    R = practiceResult;
  if (Q.k == "write") {
    $("#code").value = Q.c;
    editorSync();
    return pracSay(true, "Here’s one way to do it. Run it to see it work.");
  }
  if (Q.k == "fill") {
    $("#pgap").value = Q.c.split("\n")[Q.gap - 1].trim();
    return pracSay(true, "Here’s the missing line.");
  }
  if (Q.k == "error") {
    $("#pline").value = Q.bad;
    $("#pfix").value = Q.c.split("\n")[Q.bad - 1].trim();
    return pracSay(true, "Here’s the mistake and how to fix it.");
  }
  if (Q.k == "pred") {
    $("#pans").value = R.lines.join("\n");
  } else {
    const cols = [...R.tr.cols, "OUTPUT"];
    R.tr.rows.forEach((r, ri) =>
      cols.forEach((c, ci) => {
        const x = document.querySelector(`#pbody input[data-r="${ri}"][data-c="${ci}"]`);
        if (x) {
          x.value = c in r.cells ? r.cells[c] : "";
          x.classList.remove("bad", "good");
        }
      }),
    );
  }
  document.querySelectorAll("#pbody input[data-r]").forEach((x) => {
    if (+x.dataset.r >= R.tr.rows.length) x.value = "";
  });
  pracSay(true, "Here’s the answer. Run the program to see how it works.");
}

$("#prb").onclick = () => (practiceIndex < 0 ? pracOpen(0) : pracClose());
$("#pcl").onclick = pracClose;
