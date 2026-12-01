/* FlowByte: GCSE exam-style practice questions and their marking. */

/* ---- GCSE exam-style practice ---- */
/** The GCSE practice questions. k is the kind (pred = predict the output, trace = trace table, write, fill = fill the gap, error = find the error), v says whether it is shown as code or a flowchart, q is the question, c is the correct code, and in/tests are the inputs to try. */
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
/** The open practice question, its correct run, and any files it uses. */
let practiceIndex = -1,
  practiceResult = null,
  practiceFiles = null;
/** The question's code with the gap line replaced by the given line. */
const gapCode = (question, line) => {
  const lines = question.c.split("\n");
  lines[question.gap - 1] = lines[question.gap - 1].match(/^\s*/)[0] + line;
  return lines.join("\n");
};
/** Runs a Python program quietly with the given inputs and returns its output lines and trace table. Used to mark practice answers. */
function runPracticeProgram(src, inputs, mode) {
  const savedEnv = pyEnv,
    savedTrace = traceTable,
    savedRun = gcseRun,
    savedFiles = FILES;
  FILES = JSON.parse(JSON.stringify(practiceFiles || savedFiles));
  traceTable = { cols: [], rows: [] };
  const printed = [];
  try {
    const parsed = parsePython(src),
      charts = codeToCharts(parsed, src).charts;
    makePyEnv(charts, mode || "code");
    pyEnv.out = (text) => {
      printed.push(text);
      traceAdd("OUTPUT", text.replace(/\n$/, ""));
    };
    gcseRun = { ln: 0 };
    const stepper = runChart("Main", []),
      answers = [...(inputs || [])];
    let answer,
      steps = 0;
    for (;;) {
      const step = stepper.next(answer);
      answer = undefined;
      if (step.done) break;
      const event = step.value;
      if (event.input !== undefined) {
        const typed = answers.shift();
        if (typed === undefined) throw Error("needs more input");
        answer = typed;
        continue;
      }
      gcseRun.ln = event.ln || 0;
      if (++steps > 200000) throw Error("ran too long");
    }
    return { lines: printed.join("").replace(/\n$/, "").split("\n"), tr: traceTable, files: FILES };
  } finally {
    pyEnv = savedEnv;
    traceTable = savedTrace;
    gcseRun = savedRun;
    FILES = savedFiles;
  }
}
/** Tidies an answer for comparing: trims it, removes quotes and writes numbers the same way. */
const normaliseAnswer = (answer) => {
  answer = String(answer == null ? "" : answer)
    .trim()
    .replace(/^(["'])(.*)\1$/, "$2");
  return /^-?\d+(\.\d+)?$/.test(answer) ? String(+answer) : answer;
};
/** Opens practice question number i: shows its code or flowchart and the answer form. */
function openPractice(number) {
  if (!isGcse) return;
  gcseStop();
  practiceIndex = (number + PRACTICE_QUESTIONS.length) % PRACTICE_QUESTIONS.length;
  const question = PRACTICE_QUESTIONS[practiceIndex];
  practiceFiles = question.files || null;
  if (question.files) {
    FILES = JSON.parse(JSON.stringify(question.files));
    renderFilesBox();
  }
  practiceResult = ["write", "fill", "error"].includes(question.k)
    ? null
    : runPracticeProgram(question.c, question.in, question.v == "chart" ? "chart" : "code");
  const show =
    question.k == "error"
      ? question.b
      : question.k == "fill"
        ? gapCode(question, "# (the missing line goes here)")
        : question.c;
  $("#code").value = show;
  editorSync();
  let drew = false;
  if (question.k != "fill")
    try {
      codeToCanvas(show, parsePython(show));
      drew = true;
    } catch (error) {}
  if (!drew) {
    flow.n = [{ id: "s", t: "gT", tx: "Start", x: 30, y: 40 }];
    flow.e = [];
    flow.cs = {};
    routeCache.k = "";
    draw();
  }
  if (question.k == "write") {
    $("#code").value = "";
    editorSync();
  }
  showErl(false);
  $("#con").textContent = "";
  traceTable = { cols: [], rows: [] };
  traceRender();
  document.body.classList.add("prac");
  $("#prb").classList.add("pri");
  document.body.classList.toggle("pflow", question.v == "chart" && question.k != "write");
  document.body.classList.toggle("prev", ["write", "fill", "error"].includes(question.k));
  $("#pbox").hidden = false;
  renderPractice();
  setStatus("Practice question " + (practiceIndex + 1) + " of " + PRACTICE_QUESTIONS.length + ".");
}
/** Closes the practice panel. */
function closePractice() {
  document.body.classList.remove("prac", "pflow", "prev");
  $("#prb").classList.remove("pri");
  $("#pbox").hidden = true;
  practiceIndex = -1;
  setStatus("Practice closed.");
}
/** Draws the practice panel for the current question: the answer box, gap, error form or trace table. */
function renderPractice() {
  const question = PRACTICE_QUESTIONS[practiceIndex],
    result = practiceResult;
  let html = `<select id="psel" aria-label="Choose a question">${PRACTICE_QUESTIONS.map((item, index) => `<option value="${index}"${index == practiceIndex ? " selected" : ""}>${index + 1}. ${{ pred: "Predict", trace: "Trace", write: "Write", fill: "Fill the gap", error: "Find the error" }[item.k]}: ${escapeHtml(item.t || "")}</option>`).join("")}</select><p class="pq"><b>Q${practiceIndex + 1}.</b> ${escapeHtml(question.q)}${question.k == "write" ? " <span class='mut'>The flowchart shows one way to do it. Write your Python in the Python box, run it to test it, then press Check.</span>" : question.v == "code" && !["fill", "error"].includes(question.k) ? " <span class='mut'>(The program is in the Python box.)</span>" : ""}</p>`;
  if (question.k == "write") {
  } else if (question.k == "fill") {
    const lines = question.c.replace(/\n$/, "").split("\n");
    html += `<pre class="pcode">${lines.map((line, index) => (index == question.gap - 1 ? `<span class="ln">${index + 1}</span>${escapeHtml(line.match(/^\s*/)[0])}<input id="pgap" spellcheck="false" autocomplete="off" aria-label="Missing line ${index + 1}" placeholder="type the missing line">` : `<span class="ln">${index + 1}</span>${highlightPython(line).replace(/\n+$/, "")}`)).join("\n")}</pre>`;
  } else if (question.k == "error") {
    html += `<div class="perr"><label>Line <input id="pline" type="number" min="1" inputmode="numeric" aria-label="Line number with the mistake"></label><label class="grow">Corrected line <input id="pfix" spellcheck="false" autocomplete="off" aria-label="Corrected line"></label></div><p class="mut" style="margin:0;font-size:12.5px">The program is in the Python box. You can run it to see what goes wrong.</p>`;
  } else if (question.k == "pred")
    html += `<textarea id="pans" rows="4" spellcheck="false" placeholder="Type the output here, one line per line" aria-label="Your predicted output"></textarea>`;
  else {
    const cols = [...result.tr.cols, "OUTPUT"];
    html += `<div class="ptw"><table class="pt"><thead><tr>${cols.map((column) => `<th>${escapeHtml(column == "OUTPUT" ? "Output" : column)}</th>`).join("")}</tr></thead><tbody>${Array.from({ length: Math.max(result.tr.rows.length + 2, 4) }, (row, rowIndex) => `<tr>${cols.map((heading, columnIndex) => `<td><input data-r="${rowIndex}" data-c="${columnIndex}" aria-label="${escapeHtml(heading)} row ${rowIndex + 1}" autocomplete="off"></td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
  }
  html += `<p id="pres" class="pres" hidden></p><div class="pf"><button class="pri" id="pchk">Check</button><button id="pshow">Show answer</button><span class="sp"></span><button id="pprev" aria-label="Previous question">←</button><button id="pnext">Next →</button></div>`;
  $("#pbody").innerHTML = html;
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
    }[question.k];
  $("#psel").onchange = (event) => openPractice(+event.target.value);
  $("#pchk").onclick = checkPractice;
  $("#pshow").onclick = showPracticeAnswer;
  $("#pprev").onclick = () => openPractice(practiceIndex - 1);
  $("#pnext").onclick = () => openPractice(practiceIndex + 1);
}
/** Shows a marking message (ok = true for a tick). */
function showPracticeResult(ok, message) {
  const resultBox = $("#pres");
  resultBox.hidden = false;
  resultBox.className = "pres " + (ok ? "ok" : "no");
  resultBox.textContent = message;
  if (ok) document.body.classList.add("prev");
}
/** Runs the student's code against each of the question's tests. Returns a message if one fails, or null if they all pass. */
function runPracticeTests(question, src) {
  for (const testInputs of question.tests) {
    const want = runPracticeProgram(question.c, testInputs, "code").lines;
    let actual;
    try {
      actual = runPracticeProgram(src, testInputs, "code").lines;
    } catch (error) {
      const message = (error && error.message) || String(error);
      return (
        "❌ " +
        (/more input/.test(message)
          ? "The program asked for more input than this test gives."
          : /too long/.test(message)
            ? "The program ran for too long. Is there a loop that never ends?"
            : "That gives an error: " + message + (error.ln ? " (line " + error.ln + ")" : ""))
      );
    }
    if (actual.join("\n").trim() !== want.join("\n").trim())
      return (
        "❌ Not quite. " +
        (testInputs.length
          ? "When the user types " + testInputs.join(", then ") + ", the"
          : "The") +
        " program prints " +
        (actual.filter((line) => line !== "").length ? "“" + actual.join(" / ") + "”" : "nothing") +
        ", but it should print “" +
        want.join(" / ") +
        "”."
      );
  }
  return null;
}
/** Marks the student's answer to the current practice question. */
function checkPractice() {
  const question = PRACTICE_QUESTIONS[practiceIndex],
    result = practiceResult;
  if (question.k == "fill") {
    const typed = $("#pgap").value.trim();
    if (!typed) return showPracticeResult(false, "Type the missing line first.");
    const problem = runPracticeTests(question, gapCode(question, typed));
    if (problem) return showPracticeResult(false, problem);
    $("#code").value = gapCode(question, typed);
    editorSync();
    return showPracticeResult(
      true,
      "✅ Correct! The program now works. It’s in the Python box if you want to run it.",
    );
  }
  if (question.k == "error") {
    const lineNo = +$("#pline").value,
      fix = $("#pfix").value.trim();
    if (!lineNo || !fix)
      return showPracticeResult(false, "Give the line number and the corrected line.");
    if (lineNo != question.bad)
      return showPracticeResult(
        false,
        "❌ The mistake isn’t on line " +
          lineNo +
          ". Look again, or run the program to see what happens.",
      );
    const lines = question.b.split("\n");
    lines[lineNo - 1] = lines[lineNo - 1].match(/^\s*/)[0] + fix;
    const fixed = lines.join("\n"),
      fixProblem = runPracticeTests(question, fixed);
    if (fixProblem)
      return showPracticeResult(false, "Right line, but the fix isn’t right yet. " + fixProblem);
    $("#code").value = fixed;
    editorSync();
    return showPracticeResult(true, "✅ Correct! You found and fixed the mistake.");
  }
  if (question.k == "write") {
    const src = $("#code").value;
    if (!src.trim()) return showPracticeResult(false, "Write your Python in the Python box first.");
    if (question.req && !new RegExp(question.req[0]).test(src))
      return showPracticeResult(false, "❌ " + question.req[1]);
    for (const testInputs of question.tests) {
      let want, actual;
      want = runPracticeProgram(question.c, testInputs, "code").lines;
      try {
        actual = runPracticeProgram(src, testInputs, "code").lines;
      } catch (error) {
        const message = (error && error.message) || String(error);
        return showPracticeResult(
          false,
          "❌ " +
            (/more input/.test(message)
              ? "Your program asked for more input than this test gives" +
                (testInputs.length ? " (" + testInputs.join(", ") + ")" : "") +
                "."
              : /too long/.test(message)
                ? "Your program ran for too long. Is there a loop that never ends?"
                : "Your program has a problem: " +
                  message +
                  (error.ln ? " (line " + error.ln + ")" : "")),
        );
      }
      if (actual.join("\n").trim() !== want.join("\n").trim())
        return showPracticeResult(
          false,
          "❌ Not quite. " +
            (testInputs.length
              ? "When the user types " + testInputs.join(", then ") + ", your"
              : "Your") +
            " program prints " +
            (actual.filter((line) => line !== "").length
              ? "“" + actual.join(" / ") + "”"
              : "nothing") +
            ", but it should print “" +
            want.join(" / ") +
            "”.",
        );
    }
    return showPracticeResult(
      true,
      "✅ Correct! Your program passed all " +
        question.tests.length +
        " test" +
        (question.tests.length == 1 ? "" : "s") +
        ".",
    );
  }
  if (question.k == "pred") {
    const typedLines = $("#pans")
        .value.replace(/\s+$/, "")
        .split("\n")
        .map((line) => line.trim()),
      expected = result.lines.map((line) => line.trim());
    if (!typedLines.join("").trim()) return showPracticeResult(false, "Type your answer first.");
    const ok =
      typedLines.length == expected.length &&
      typedLines.every((typed, index) => typed == expected[index]);
    if (ok) return showPracticeResult(true, "✅ Correct! Run it to see for yourself.");
    const right = typedLines.filter((typed, index) => typed == expected[index]).length;
    return showPracticeResult(
      false,
      "❌ Not quite. " +
        (typedLines.length != expected.length
          ? "The program prints " +
            expected.length +
            " line" +
            (expected.length == 1 ? "" : "s") +
            ". "
          : "") +
        (right ? right + " line" + (right == 1 ? " is" : "s are") + " right. " : "") +
        "Try again, or show the answer.",
    );
  }
  const cols = [...result.tr.cols, "OUTPUT"];
  let wrongColumns = 0;
  cols.forEach((column, columnIndex) => {
    const expected = result.tr.rows
        .map((row) => row.cells[column])
        .filter((cell) => cell !== undefined)
        .map(normaliseAnswer),
      inputs = [...document.querySelectorAll(`#pbody input[data-c="${columnIndex}"]`)],
      typed = inputs.map((input) => normaliseAnswer(input.value)).filter((value) => value !== "");
    const columnOk =
      typed.length == expected.length && typed.every((typed, index) => typed == expected[index]);
    inputs.forEach((input) =>
      input.classList.toggle("bad", !columnOk && input.value.trim() !== ""),
    );
    if (!columnOk) wrongColumns++;
    inputs.forEach((input) =>
      input.classList.toggle("good", columnOk && input.value.trim() !== ""),
    );
  });
  if (!wrongColumns)
    return showPracticeResult(
      true,
      "✅ Correct! Every column matches. Run it to watch the trace table fill in.",
    );
  showPracticeResult(
    false,
    "❌ " +
      wrongColumns +
      " column" +
      (wrongColumns == 1 ? " isn’t" : "s aren’t") +
      " right yet (marked in red). Each column should list its values in order, top to bottom.",
  );
}
/** Fills in the correct answer for the current practice question. */
function showPracticeAnswer() {
  const question = PRACTICE_QUESTIONS[practiceIndex],
    result = practiceResult;
  if (question.k == "write") {
    $("#code").value = question.c;
    editorSync();
    return showPracticeResult(true, "Here’s one way to do it. Run it to see it work.");
  }
  if (question.k == "fill") {
    $("#pgap").value = question.c.split("\n")[question.gap - 1].trim();
    return showPracticeResult(true, "Here’s the missing line.");
  }
  if (question.k == "error") {
    $("#pline").value = question.bad;
    $("#pfix").value = question.c.split("\n")[question.bad - 1].trim();
    return showPracticeResult(true, "Here’s the mistake and how to fix it.");
  }
  if (question.k == "pred") {
    $("#pans").value = result.lines.join("\n");
  } else {
    const cols = [...result.tr.cols, "OUTPUT"];
    result.tr.rows.forEach((row, rowIndex) =>
      cols.forEach((column, columnIndex) => {
        const input = document.querySelector(
          `#pbody input[data-r="${rowIndex}"][data-c="${columnIndex}"]`,
        );
        if (input) {
          input.value = column in row.cells ? row.cells[column] : "";
          input.classList.remove("bad", "good");
        }
      }),
    );
  }
  document.querySelectorAll("#pbody input[data-r]").forEach((input) => {
    if (+input.dataset.r >= result.tr.rows.length) input.value = "";
  });
  showPracticeResult(true, "Here’s the answer. Run the program to see how it works.");
}

$("#prb").onclick = () => (practiceIndex < 0 ? openPractice(0) : closePractice());
$("#pcl").onclick = closePractice;
