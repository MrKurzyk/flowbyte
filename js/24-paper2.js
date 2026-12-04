/* FlowByte: GCSE Paper 2 practice: exam-style questions without flowcharts, in the style of OCR J277 Paper 2. */

/*
  HOW A PAPER 2 QUESTION IS WRITTEN
    id       unique id                 topic   "alg", "prog", "rob" or "logic"
    t        short title               marks   marks available
    q        the question (may contain simple <b>, <code> and <i> tags)
    code     optional code shown with the question: { lang: "erl" or "py", text }
    table    optional data shown with the question: { name, cols, rows }
    type     how it is answered and marked:
      "mc"       choose one option: opts = [...], a = index of the right option
      "short"    typed answers: blanks = [{ label, accept: [...] }], one mark each.
                 An accepted answer starting with "/" is a regular expression.
      "grid"     a table to complete: cols = [...], rows = [[cell, ...]]
                 a cell is fixed text, { a: answer } to type, or { a: answer, opts: [...] } to choose.
                 a can be a list of accepted answers. Marks go to fully correct rows.
      "code"     write Python, marked by running it: starter, model,
                 tests = [{ in: [inputs], call: "code to add", has: [expected output], not: [...] }]
      "sql"      write an SQL query, marked by running it on the table: model
      "explain"  a written answer, self-marked against the mark scheme: points = [...]
    why      an explanation shown with the answer
*/
const PAPER2_TOPICS = [
  ["alg", "Algorithms"],
  ["prog", "Programming"],
  ["rob", "Robust programs"],
  ["logic", "Logic and languages"],
];

/** The pupils table used by the SQL questions. */
const PUPILS_TABLE = {
  name: "Pupils",
  cols: ["PupilID", "FirstName", "Surname", "Form", "Age"],
  rows: [
    [1, "Amira", "Khan", "10A", 15],
    [2, "Ben", "Lewis", "10B", 14],
    [3, "Chloe", "Smith", "10B", 15],
    [4, "Dev", "Patel", "10A", 14],
    [5, "Ella", "Jones", "11C", 16],
    [6, "Finn", "Brown", "10B", 15],
  ],
};

const PAPER2_QUESTIONS = [
  /* ---------- Algorithms ---------- */
  {
    id: "a1",
    topic: "alg",
    t: "Choosing a search",
    marks: 1,
    type: "mc",
    q: "Which search algorithm only works if the data is sorted first?",
    opts: ["Linear search", "Binary search", "Bubble sort", "Merge sort"],
    a: 1,
    why: "A binary search looks at the middle item and throws away the half that cannot hold the item, which only works when the list is in order.",
  },
  {
    id: "a2",
    topic: "alg",
    t: "Linear search comparisons",
    marks: 1,
    type: "short",
    q: "A linear search is used to find <b>25</b> in this list. State how many items are checked before 25 is found (including 25 itself).",
    code: { lang: "py", text: "data = [3, 8, 12, 19, 25, 31, 40]" },
    blanks: [{ label: "Number of items checked", accept: ["5", "five"] }],
    why: "A linear search checks each item in turn from the start: 3, 8, 12, 19, 25. That is 5 items.",
  },
  {
    id: "a3",
    topic: "alg",
    t: "Bubble sort passes",
    marks: 3,
    type: "grid",
    q: "A bubble sort puts this list into ascending order. Complete the table to show the list after each pass.",
    code: { lang: "py", text: "[5, 2, 8, 1, 9]" },
    cols: ["Pass", "List after the pass"],
    rows: [
      ["1", { a: "2, 5, 1, 8, 9" }],
      ["2", { a: "2, 1, 5, 8, 9" }],
      ["3", { a: "1, 2, 5, 8, 9" }],
    ],
    why: "In each pass, neighbouring pairs are compared and swapped if they are in the wrong order, so the largest unsorted item 'bubbles' to the end.",
  },
  {
    id: "a4",
    topic: "alg",
    t: "Binary search trace",
    marks: 4,
    type: "grid",
    q: "A binary search looks for <b>31</b> in the list below. The middle position is found with <code>mid = (low + high) DIV 2</code>, and positions start at 0. Complete the trace table.",
    code: { lang: "py", text: "data = [3, 8, 12, 19, 25, 31, 40]" },
    cols: ["low", "high", "mid", "data[mid]"],
    rows: [
      [{ a: "0" }, { a: "6" }, { a: "3" }, { a: "19" }],
      [{ a: "4" }, { a: "6" }, { a: "5" }, { a: "31" }],
    ],
    why: "19 is less than 31, so low becomes mid + 1 = 4. The new middle is (4 + 6) DIV 2 = 5, and data[5] is 31, so it is found.",
  },
  {
    id: "a5",
    topic: "alg",
    t: "Insertion sort",
    marks: 3,
    type: "grid",
    q: "An insertion sort puts this list into ascending order. Show the list after each item has been inserted into the sorted part.",
    code: { lang: "py", text: "[6, 3, 7, 1]" },
    cols: ["Item inserted", "List afterwards"],
    rows: [
      ["3", { a: "3, 6, 7, 1" }],
      ["7", { a: "3, 6, 7, 1" }],
      ["1", { a: "1, 3, 6, 7" }],
    ],
    why: "Each item is taken in turn and moved left until it is in the right place in the sorted part. 7 is already in place, so nothing moves.",
  },
  {
    id: "a6",
    topic: "alg",
    t: "Merge sort",
    marks: 4,
    type: "explain",
    q: "Describe how a merge sort would sort a list of numbers into ascending order.",
    points: [
      "The list is split in half (divided) repeatedly…",
      "…until each sub-list contains only one item",
      "Pairs of sub-lists are merged back together…",
      "…comparing the items so each merged list is in order",
      "This repeats until there is one sorted list",
    ],
  },
  {
    id: "a7",
    topic: "alg",
    t: "Trace an algorithm",
    marks: 4,
    type: "grid",
    q: "Complete the trace table for this algorithm. Leave a cell empty if nothing is output on that row.",
    code: {
      lang: "erl",
      text: "total = 0\nfor i = 1 to 4\n    if i MOD 2 == 0 then\n        total = total + i\n    endif\nnext i\nprint(total)",
    },
    cols: ["i", "total", "Output"],
    rows: [
      ["1", { a: "0" }, { a: "" }],
      ["2", { a: "2" }, { a: "" }],
      ["3", { a: "2" }, { a: "" }],
      ["4", { a: "6" }, { a: "6" }],
    ],
    why: "Only the even values of i (2 and 4) are added, so total goes 0, 2, 2, 6. The print happens once, after the loop.",
  },
  {
    id: "a8",
    topic: "alg",
    t: "Decomposition",
    marks: 1,
    type: "mc",
    q: "Which term describes breaking a problem down into smaller sub-problems?",
    opts: ["Abstraction", "Decomposition", "Iteration", "Validation"],
    a: 1,
  },
  {
    id: "a9",
    topic: "alg",
    t: "Abstraction",
    marks: 2,
    type: "explain",
    q: "A route-planning app shows roads and junctions but not buildings or trees. Explain how this is an example of abstraction.",
    points: [
      "Abstraction means removing (hiding) unnecessary detail",
      "Buildings and trees are not needed to plan a route, so they are left out / only the roads and junctions that matter are kept",
    ],
  },
  {
    id: "a10",
    topic: "alg",
    t: "Linear search facts",
    marks: 1,
    type: "mc",
    q: "Which statement about a linear search is true?",
    opts: [
      "It needs the list to be sorted",
      "It can be used on an unsorted list",
      "It always checks the middle item first",
      "It is always faster than a binary search",
    ],
    a: 1,
  },
  {
    id: "a11",
    topic: "alg",
    t: "Merge sort or bubble sort",
    marks: 2,
    type: "explain",
    q: "A school sorts a list of 2,000 pupil names. Give one advantage of using a merge sort instead of a bubble sort, and one advantage of using a bubble sort.",
    points: [
      "Merge sort: faster / more efficient, especially for large lists",
      "Bubble sort: simpler to write (code) / uses less memory (sorts in place)",
    ],
  },
  {
    id: "a12",
    topic: "alg",
    t: "Write a linear search",
    marks: 5,
    type: "code",
    q: "Write a program that asks the user for a name and searches the list <code>names</code> using a linear search. Output <b>Found</b> if the name is in the list, or <b>Not found</b> if it is not.",
    starter: 'names = ["Ava", "Jay", "Mo", "Zoe"]\n',
    model:
      'names = ["Ava", "Jay", "Mo", "Zoe"]\ntarget = input("Name: ")\nfound = False\nfor name in names:\n    if name == target:\n        found = True\nif found:\n    print("Found")\nelse:\n    print("Not found")\n',
    tests: [
      { in: ["Mo"], has: ["found"], not: ["not found"] },
      { in: ["Ava"], has: ["found"], not: ["not found"] },
      { in: ["Sam"], has: ["not found"] },
    ],
  },

  /* ---------- Programming ---------- */
  {
    id: "p1",
    topic: "prog",
    t: "Ticket cost",
    marks: 3,
    type: "code",
    q: "Cinema tickets cost £4 each. Write a program that asks how many tickets are wanted and outputs the total cost.",
    model: 'tickets = int(input("How many tickets? "))\nprint(tickets * 4)\n',
    tests: [
      { in: ["3"], has: ["12"] },
      { in: ["10"], has: ["40"] },
      { in: ["0"], has: ["0"] },
    ],
  },
  {
    id: "p2",
    topic: "prog",
    t: "Password check",
    marks: 3,
    type: "code",
    q: "Write a program that asks the user to enter a password. If the password is <b>Secret1</b> it outputs <b>Access granted</b>, otherwise it outputs <b>Access denied</b>.",
    model:
      'password = input("Password: ")\nif password == "Secret1":\n    print("Access granted")\nelse:\n    print("Access denied")\n',
    tests: [
      { in: ["Secret1"], has: ["granted"], not: ["denied"] },
      { in: ["secret1"], has: ["denied"], not: ["granted"] },
      { in: ["hello"], has: ["denied"], not: ["granted"] },
    ],
  },
  {
    id: "p3",
    topic: "prog",
    t: "Total of five numbers",
    marks: 4,
    type: "code",
    q: "Write a program that uses a loop to ask the user for five numbers, then outputs the total of the numbers.",
    model:
      'total = 0\nfor i in range(5):\n    total = total + int(input("Number: "))\nprint(total)\n',
    tests: [
      { in: ["1", "2", "3", "4", "5"], has: ["15"] },
      { in: ["10", "0", "0", "0", "7"], has: ["17"] },
      { in: ["6", "6", "6", "6", "6"], has: ["30"] },
    ],
  },
  {
    id: "p4",
    topic: "prog",
    t: "A function with a return value",
    marks: 3,
    type: "code",
    q: "Write a function called <code>addVat</code> that takes a price as a parameter and <b>returns</b> the price with 20% VAT added (the price multiplied by 1.2).",
    model: "def addVat(price):\n    return price * 1.2\n",
    tests: [
      { call: "print(addVat(10))", has: ["12"] },
      { call: "print(addVat(50))", has: ["60"] },
      { call: "print(addVat(0))", has: ["0"] },
    ],
  },
  {
    id: "p5",
    topic: "prog",
    t: "String handling",
    marks: 3,
    type: "code",
    q: "Write a program that asks the user for their name, then outputs the number of characters in the name and the name in upper case.",
    model: 'name = input("Name: ")\nprint(len(name))\nprint(name.upper())\n',
    tests: [
      { in: ["sam"], has: ["3", "SAM"], caseSensitive: true },
      { in: ["Priya"], has: ["5", "PRIYA"], caseSensitive: true },
      { in: ["Jo"], has: ["2", "JO"], caseSensitive: true },
    ],
  },
  {
    id: "p6",
    topic: "prog",
    t: "Highest score",
    marks: 4,
    type: "code",
    q: "Write a program that asks for four test scores and outputs the highest score. Do <b>not</b> use the <code>max</code> function.",
    model:
      'highest = int(input("Score: "))\nfor i in range(3):\n    score = int(input("Score: "))\n    if score > highest:\n        highest = score\nprint(highest)\n',
    tests: [
      { in: ["12", "45", "7", "30"], has: ["45"] },
      { in: ["9", "3", "2", "1"], has: ["9"] },
      { in: ["1", "2", "3", "50"], has: ["50"] },
    ],
    banned: ["max("],
  },
  {
    id: "p7",
    topic: "prog",
    t: "Writing to a file",
    marks: 4,
    type: "code",
    q: "Write a program that writes the names <b>Ali</b>, <b>Bea</b> and <b>Cal</b> to a file called <code>names.txt</code>, one name per line. It should then open the file again, read it and output each name.",
    model:
      'f = open("names.txt", "w")\nf.write("Ali\\n")\nf.write("Bea\\n")\nf.write("Cal\\n")\nf.close()\nf = open("names.txt", "r")\nfor line in f:\n    print(line.strip())\nf.close()\n',
    tests: [{ in: [], has: ["Ali", "Bea", "Cal"], file: ["names.txt", "Ali\nBea\nCal"] }],
  },
  {
    id: "p8",
    topic: "prog",
    t: "Fix the times table",
    marks: 2,
    type: "code",
    q: "This program should output the first ten multiples of a number (for 3: 3, 6, 9 … 30), but it has a logic error. Find and fix the error.",
    starter: 'n = int(input("Number: "))\nfor i in range(1, 10):\n    print(n * i)\n',
    model: 'n = int(input("Number: "))\nfor i in range(1, 11):\n    print(n * i)\n',
    tests: [
      { in: ["3"], has: ["3", "27", "30"] },
      { in: ["7"], has: ["70"] },
      { in: ["1"], has: ["9", "10"] },
    ],
  },
  {
    id: "p9",
    topic: "prog",
    t: "Data types",
    marks: 5,
    type: "grid",
    q: "Choose the most suitable data type for each item of data.",
    cols: ["Data", "Data type"],
    rows: [
      [
        "The number of pupils in a class",
        { a: "Integer", opts: ["Integer", "Real", "Boolean", "Character", "String"] },
      ],
      [
        "The price of a drink, e.g. 1.25",
        { a: "Real", opts: ["Integer", "Real", "Boolean", "Character", "String"] },
      ],
      [
        "Whether a pupil has paid",
        { a: "Boolean", opts: ["Integer", "Real", "Boolean", "Character", "String"] },
      ],
      ["A postcode", { a: "String", opts: ["Integer", "Real", "Boolean", "Character", "String"] }],
      [
        "A single grade letter, A to E",
        { a: ["Character", "String"], opts: ["Integer", "Real", "Boolean", "Character", "String"] },
      ],
    ],
    why: "A postcode contains letters and spaces, so it is a string. A single letter can be stored as a character.",
  },
  {
    id: "p10",
    topic: "prog",
    t: "Casting",
    marks: 2,
    type: "short",
    q: "State the value of <code>y</code> and of <code>z</code> after this code runs.",
    code: { lang: "py", text: 'x = "7"\ny = int(x) * 2\nz = x + "7"' },
    blanks: [
      { label: "y", accept: ["14"] },
      { label: "z", accept: ["77", '"77"'] },
    ],
    why: 'int(x) turns the string "7" into the number 7, so y is 14. x + "7" joins two strings, so z is "77".',
  },
  {
    id: "p11",
    topic: "prog",
    t: "String manipulation (ERL)",
    marks: 3,
    type: "short",
    q: "In OCR Exam Reference Language, string positions start at 0. State what each line outputs.",
    code: {
      lang: "erl",
      text: 'word = "COMPUTER"\nprint(word.length)\nprint(word.left(4))\nprint(word.substring(3, 3))',
    },
    blanks: [
      { label: "Line 2", accept: ["8"] },
      { label: "Line 3", accept: ["COMP"], exact: true },
      { label: "Line 4", accept: ["PUT"], exact: true },
    ],
    why: "substring(3, 3) starts at position 3 (the P, counting C as 0) and takes 3 characters: PUT.",
  },
  {
    id: "p12",
    topic: "prog",
    t: "2D arrays",
    marks: 2,
    type: "short",
    q: "State what each print statement outputs.",
    code: {
      lang: "py",
      text: "grid = [[4, 7, 2],\n        [9, 1, 5]]\nprint(grid[1][2])\nprint(grid[0][1])",
    },
    blanks: [
      { label: "First print", accept: ["5"] },
      { label: "Second print", accept: ["7"] },
    ],
    why: "grid[1] is the second row [9, 1, 5], and [2] picks its third item, 5.",
  },
  {
    id: "p13",
    topic: "prog",
    t: "SQL: choosing fields",
    marks: 3,
    type: "sql",
    q: "Write an SQL statement to show the <b>FirstName</b> and <b>Surname</b> of every pupil in form <b>10B</b>.",
    table: PUPILS_TABLE,
    model: "SELECT FirstName, Surname FROM Pupils WHERE Form = '10B'",
  },
  {
    id: "p14",
    topic: "prog",
    t: "SQL: all fields",
    marks: 3,
    type: "sql",
    q: "Write an SQL statement to show <b>all the fields</b> for pupils who are <b>15 or older</b>.",
    table: PUPILS_TABLE,
    model: "SELECT * FROM Pupils WHERE Age >= 15",
  },
  {
    id: "p15",
    topic: "prog",
    t: "SQL: two conditions",
    marks: 3,
    type: "sql",
    q: "Write an SQL statement to show the <b>Surname</b> of pupils who are in form <b>10A</b> <b>and</b> are aged <b>14</b>.",
    table: PUPILS_TABLE,
    model: "SELECT Surname FROM Pupils WHERE Form = '10A' AND Age = 14",
  },
  {
    id: "p16",
    topic: "prog",
    t: "Random numbers",
    marks: 2,
    type: "short",
    q: "A dice game uses this line of code. State the smallest and the largest number it can produce.",
    code: { lang: "py", text: "import random\nroll = random.randint(1, 6)" },
    blanks: [
      { label: "Smallest", accept: ["1"] },
      { label: "Largest", accept: ["6"] },
    ],
  },
  {
    id: "p17",
    topic: "prog",
    t: "Why use subprograms",
    marks: 3,
    type: "explain",
    q: "Give three reasons why programmers use subprograms (functions and procedures).",
    points: [
      "Code can be reused / called many times without writing it again",
      "The program is easier to read / understand / maintain",
      "Each subprogram can be tested and debugged on its own",
      "A large problem is broken into smaller parts (decomposition), which different programmers can work on",
    ],
  },
  {
    id: "p18",
    topic: "prog",
    t: "Local and global variables",
    marks: 2,
    type: "explain",
    q: "Explain the difference between a local variable and a global variable.",
    points: [
      "A local variable can only be used inside the subprogram where it is declared",
      "A global variable can be used anywhere in the program",
    ],
  },

  /* ---------- Robust programs ---------- */
  {
    id: "r1",
    topic: "rob",
    t: "Test data",
    marks: 4,
    type: "grid",
    q: "A program accepts whole-number ages from <b>11</b> to <b>16</b> inclusive. Choose the type of test data for each value.",
    cols: ["Test data", "Type of test data"],
    rows: [
      ["13", { a: "Normal", opts: ["Normal", "Boundary", "Invalid", "Erroneous"] }],
      ["16", { a: "Boundary", opts: ["Normal", "Boundary", "Invalid", "Erroneous"] }],
      ["20", { a: "Invalid", opts: ["Normal", "Boundary", "Invalid", "Erroneous"] }],
      ['"eleven"', { a: "Erroneous", opts: ["Normal", "Boundary", "Invalid", "Erroneous"] }],
    ],
    why: "Invalid data is the right data type but should be rejected (20). Erroneous data is the wrong data type (text instead of a number).",
  },
  {
    id: "r2",
    topic: "rob",
    t: "Validation checks",
    marks: 5,
    type: "grid",
    q: "Choose the validation check described by each rule.",
    cols: ["Rule", "Validation check"],
    rows: [
      [
        "Age must be between 11 and 18",
        {
          a: "Range check",
          opts: ["Range check", "Presence check", "Length check", "Format check", "Type check"],
        },
      ],
      [
        "The surname must not be left blank",
        {
          a: "Presence check",
          opts: ["Range check", "Presence check", "Length check", "Format check", "Type check"],
        },
      ],
      [
        "A password must have at least 8 characters",
        {
          a: "Length check",
          opts: ["Range check", "Presence check", "Length check", "Format check", "Type check"],
        },
      ],
      [
        "An email address must contain an @",
        {
          a: "Format check",
          opts: ["Range check", "Presence check", "Length check", "Format check", "Type check"],
        },
      ],
      [
        "The quantity must be a whole number",
        {
          a: "Type check",
          opts: ["Range check", "Presence check", "Length check", "Format check", "Type check"],
        },
      ],
    ],
  },
  {
    id: "r3",
    topic: "rob",
    t: "Password length",
    marks: 4,
    type: "code",
    q: "Write a program that keeps asking the user for a new password until they enter one with <b>at least 8 characters</b>. It then outputs <b>Password accepted</b>.",
    model:
      'password = input("New password: ")\nwhile len(password) < 8:\n    password = input("Too short. New password: ")\nprint("Password accepted")\n',
    tests: [
      { in: ["abc", "abcdefgh"], has: ["accepted"] },
      { in: ["12345678"], has: ["accepted"] },
      { in: ["a", "bb", "1234567", "long enough"], has: ["accepted"] },
    ],
  },
  {
    id: "r4",
    topic: "rob",
    t: "Types of error",
    marks: 4,
    type: "grid",
    q: "State whether each mistake is a syntax error or a logic error.",
    cols: ["Mistake", "Type of error"],
    rows: [
      ['<code>pritn("Hello")</code>', { a: "Syntax error", opts: ["Syntax error", "Logic error"] }],
      [
        "An average is worked out by dividing by 3 instead of 4",
        { a: "Logic error", opts: ["Syntax error", "Logic error"] },
      ],
      [
        "The colon is missing after an if statement",
        { a: "Syntax error", opts: ["Syntax error", "Logic error"] },
      ],
      [
        "A loop runs one time fewer than it should",
        { a: "Logic error", opts: ["Syntax error", "Logic error"] },
      ],
    ],
    why: "A syntax error breaks the rules of the language, so the program will not run. A logic error runs but gives the wrong result.",
  },
  {
    id: "r5",
    topic: "rob",
    t: "Authentication",
    marks: 2,
    type: "explain",
    q: "Describe one way a program can authenticate a user.",
    points: [
      "Names a method, e.g. a username and password / two-factor authentication / a PIN / biometrics",
      "Describes it, e.g. the details entered are checked against those stored, and access is only given if they match",
    ],
  },
  {
    id: "r6",
    topic: "rob",
    t: "Maintainability",
    marks: 3,
    type: "explain",
    q: "Give three ways a programmer can make their code easier to maintain.",
    points: [
      "Comments to explain what the code does",
      "Meaningful (sensible) names for variables and subprograms",
      "Indentation / white space to show the structure",
      "Using subprograms",
      "Using constants for values that do not change",
    ],
  },
  {
    id: "r7",
    topic: "rob",
    t: "Which error stops a program",
    marks: 1,
    type: "mc",
    q: "Which type of error stops a program from being translated and run?",
    opts: ["Logic error", "Syntax error", "Rounding error", "Boundary error"],
    a: 1,
  },
  {
    id: "r8",
    topic: "rob",
    t: "Test data for marks",
    marks: 2,
    type: "short",
    q: "A program accepts exam marks from 0 to 100. Give an example of <b>boundary</b> test data and an example of <b>erroneous</b> test data.",
    blanks: [
      { label: "Boundary", accept: ["0", "100", "-1", "101"] },
      { label: "Erroneous", accept: ["/[a-z]/i", "/^\\d+\\.\\d+$/"] },
    ],
    why: 'Boundary data is at the edge of the allowed range, such as 0 or 100. Erroneous data is the wrong type, such as "ten".',
  },
  {
    id: "r9",
    topic: "rob",
    t: "Iterative and final testing",
    marks: 2,
    type: "explain",
    q: "Explain the difference between iterative testing and final (terminal) testing.",
    points: [
      "Iterative testing happens during development: each part is tested as it is written and fixed before moving on",
      "Final testing happens at the end: the whole program is tested together once it is finished",
    ],
  },
  {
    id: "r10",
    topic: "rob",
    t: "Anticipating misuse",
    marks: 2,
    type: "explain",
    q: "A login screen is being designed. Describe two ways the program could anticipate misuse.",
    points: [
      "Limit the number of login attempts / lock the account after too many tries",
      "Validate input so unexpected data does not crash the program",
      "Hide the password as it is typed",
    ],
  },

  /* ---------- Logic and languages ---------- */
  {
    id: "l1",
    topic: "logic",
    t: "AND gate",
    marks: 1,
    type: "mc",
    q: "Which logic gate only outputs 1 when both of its inputs are 1?",
    opts: ["AND", "OR", "NOT", "None of these"],
    a: 0,
  },
  {
    id: "l2",
    topic: "logic",
    t: "Truth table: NOT (A AND B)",
    marks: 4,
    type: "grid",
    q: "Complete the truth table for <b>P = NOT (A AND B)</b>.",
    cols: ["A", "B", "P"],
    rows: [
      ["0", "0", { a: "1", opts: ["0", "1"] }],
      ["0", "1", { a: "1", opts: ["0", "1"] }],
      ["1", "0", { a: "1", opts: ["0", "1"] }],
      ["1", "1", { a: "0", opts: ["0", "1"] }],
    ],
  },
  {
    id: "l3",
    topic: "logic",
    t: "Truth table: three inputs",
    marks: 4,
    type: "grid",
    q: "Complete the truth table for <b>P = (A OR B) AND NOT C</b>.",
    cols: ["A", "B", "C", "P"],
    rows: [
      ["0", "0", "0", { a: "0", opts: ["0", "1"] }],
      ["0", "0", "1", { a: "0", opts: ["0", "1"] }],
      ["0", "1", "0", { a: "1", opts: ["0", "1"] }],
      ["0", "1", "1", { a: "0", opts: ["0", "1"] }],
      ["1", "0", "0", { a: "1", opts: ["0", "1"] }],
      ["1", "0", "1", { a: "0", opts: ["0", "1"] }],
      ["1", "1", "0", { a: "1", opts: ["0", "1"] }],
      ["1", "1", "1", { a: "0", opts: ["0", "1"] }],
    ],
    why: "P is only 1 when at least one of A and B is 1 and C is 0.",
  },
  {
    id: "l4",
    topic: "logic",
    t: "Working out an output",
    marks: 2,
    type: "short",
    q: "A circuit has the expression <b>Q = (A AND B) OR (NOT C)</b>. State the value of Q for each set of inputs.",
    blanks: [
      { label: "A = 1, B = 0, C = 1", accept: ["0"] },
      { label: "A = 1, B = 1, C = 1", accept: ["1"] },
    ],
  },
  {
    id: "l5",
    topic: "logic",
    t: "Truth table: A AND NOT B",
    marks: 4,
    type: "grid",
    q: "Complete the truth table for <b>P = A AND NOT B</b>.",
    cols: ["A", "B", "P"],
    rows: [
      ["0", "0", { a: "0", opts: ["0", "1"] }],
      ["0", "1", { a: "0", opts: ["0", "1"] }],
      ["1", "0", { a: "1", opts: ["0", "1"] }],
      ["1", "1", { a: "0", opts: ["0", "1"] }],
    ],
  },
  {
    id: "l6",
    topic: "logic",
    t: "Compiler or interpreter",
    marks: 4,
    type: "grid",
    q: "State whether each statement describes a compiler or an interpreter.",
    cols: ["Statement", "Translator"],
    rows: [
      [
        "Translates the whole program in one go",
        { a: "Compiler", opts: ["Compiler", "Interpreter"] },
      ],
      [
        "Stops when it reaches the first error",
        { a: "Interpreter", opts: ["Compiler", "Interpreter"] },
      ],
      ["Produces an executable file", { a: "Compiler", opts: ["Compiler", "Interpreter"] }],
      [
        "Translates and runs the code one line at a time",
        { a: "Interpreter", opts: ["Compiler", "Interpreter"] },
      ],
    ],
  },
  {
    id: "l7",
    topic: "logic",
    t: "Compilers and interpreters",
    marks: 4,
    type: "explain",
    q: "Describe two differences between a compiler and an interpreter.",
    points: [
      "A compiler translates the whole program at once; an interpreter translates one line at a time",
      "A compiler produces an executable file; an interpreter does not",
      "A compiler reports all errors at the end; an interpreter stops at the first error",
      "Compiled code runs faster / the interpreter is needed every time the code is run",
    ],
  },
  {
    id: "l8",
    topic: "logic",
    t: "High-level languages",
    marks: 1,
    type: "mc",
    q: "Why do most programmers write in a high-level language rather than a low-level language?",
    opts: [
      "It runs directly on the CPU without translation",
      "It is easier to read, write and debug",
      "It gives direct control of the hardware",
      "It always produces smaller programs",
    ],
    a: 1,
  },
  {
    id: "l9",
    topic: "logic",
    t: "Low-level languages",
    marks: 1,
    type: "short",
    q: "Name the type of low-level language that uses short words (mnemonics) such as <code>LDA</code> and <code>ADD</code>.",
    blanks: [
      {
        label: "Language",
        accept: ["assembly", "assembly language", "assembly code", "assembler"],
      },
    ],
  },
  {
    id: "l10",
    topic: "logic",
    t: "IDE features",
    marks: 4,
    type: "explain",
    q: "Describe two features of an IDE that help a programmer find and fix errors.",
    points: [
      "Names a feature, e.g. error diagnostics / breakpoints / stepping through code / variable watch / a trace",
      "Describes how it helps, e.g. highlights the line where the error is / pauses the program to inspect it",
      "Names a second feature",
      "Describes how the second feature helps",
    ],
  },
  /* ---------- More questions (second set) ---------- */
  {
    id: "a13",
    topic: "alg",
    t: "Merge sort: merging",
    marks: 3,
    type: "grid",
    q: "A merge sort has split the list <code>[7, 3, 9, 2]</code> into single items. Complete the table to show each merge.",
    cols: ["Merge", "Result"],
    rows: [
      ["7 and 3", { a: "3, 7" }],
      ["9 and 2", { a: "2, 9" }],
      ["The two lists from above", { a: "2, 3, 7, 9" }],
    ],
    why: "Each merge compares the first items of the two lists and takes the smaller one each time, so every merged list is in order.",
  },
  {
    id: "a14",
    topic: "alg",
    t: "Binary search on names",
    marks: 3,
    type: "grid",
    q: "A binary search looks for <b>Kim</b> in this alphabetical list, using <code>mid = (low + high) DIV 2</code>. Complete the trace table.",
    code: { lang: "py", text: 'names = ["Ali", "Ben", "Dan", "Eve", "Kim", "Leo", "Sam"]' },
    cols: ["low", "high", "mid", "names[mid]"],
    rows: [
      [{ a: "0" }, { a: "6" }, { a: "3" }, { a: "Eve" }],
      [{ a: "4" }, { a: "6" }, { a: "5" }, { a: "Leo" }],
      [{ a: "4" }, { a: "4" }, { a: "4" }, { a: "Kim" }],
    ],
    why: "Eve comes before Kim, so low becomes 4. Leo comes after Kim, so high becomes 4. The middle of 4 and 4 is 4, which is Kim.",
  },
  {
    id: "a15",
    topic: "alg",
    t: "Nested loops",
    marks: 2,
    type: "short",
    q: "State the two numbers this algorithm outputs, in order.",
    code: {
      lang: "erl",
      text: "for i = 1 to 2\n    for j = 1 to 3\n        if j == i then\n            print(i * 10 + j)\n        endif\n    next j\nnext i",
    },
    blanks: [
      { label: "First output", accept: ["11"] },
      { label: "Second output", accept: ["22"] },
    ],
    why: "The inner loop runs three times for each value of i, but only prints when j equals i: when i = 1, j = 1 gives 11, and when i = 2, j = 2 gives 22.",
  },
  {
    id: "p19",
    topic: "prog",
    t: "2D array totals",
    marks: 3,
    type: "code",
    q: "The 2D array <code>marks</code> holds the test marks for two pupils (row 0 and row 1), three tests each. Write a program that asks for a pupil number (0 or 1) and outputs the total of that pupil's marks.",
    starter: "marks = [[56, 72, 64],\n         [81, 45, 90]]\n",
    model:
      'marks = [[56, 72, 64],\n         [81, 45, 90]]\npupil = int(input("Pupil number: "))\ntotal = 0\nfor mark in marks[pupil]:\n    total = total + mark\nprint(total)\n',
    tests: [
      { in: ["0"], has: ["192"] },
      { in: ["1"], has: ["216"] },
    ],
  },
  {
    id: "p20",
    topic: "prog",
    t: "String slicing (Python)",
    marks: 3,
    type: "short",
    q: "State what each print statement outputs.",
    code: {
      lang: "py",
      text: 'word = "Computer"\nprint(word[0:3])\nprint(word[-2:])\nprint(word[3])',
    },
    blanks: [
      { label: "First print", accept: ["Com"], exact: true },
      { label: "Second print", accept: ["er"], exact: true },
      { label: "Third print", accept: ["p"], exact: true },
    ],
    why: "word[0:3] takes positions 0, 1 and 2. word[-2:] takes the last two characters. word[3] is the fourth character, p.",
  },
  {
    id: "p21",
    topic: "prog",
    t: "SQL: either form",
    marks: 3,
    type: "sql",
    q: "Write an SQL statement to show the <b>FirstName</b> of every pupil who is in form <b>10A</b> <b>or</b> form <b>11C</b>.",
    table: PUPILS_TABLE,
    model: "SELECT FirstName FROM Pupils WHERE Form = '10A' OR Form = '11C'",
  },
  {
    id: "p22",
    topic: "prog",
    t: "SQL: not in a form",
    marks: 3,
    type: "sql",
    q: "Write an SQL statement to show the <b>FirstName</b> and <b>Age</b> of every pupil who is <b>not</b> in form <b>10B</b>.",
    table: PUPILS_TABLE,
    model: "SELECT FirstName, Age FROM Pupils WHERE Form <> '10B'",
  },
  {
    id: "p23",
    topic: "prog",
    t: "Counting vowels",
    marks: 4,
    type: "code",
    q: "Write a program that asks the user for a word and outputs how many vowels (a, e, i, o, u) it contains. Count upper-case vowels too.",
    model:
      'word = input("Word: ")\ncount = 0\nfor letter in word.lower():\n    if letter in "aeiou":\n        count = count + 1\nprint(count)\n',
    tests: [
      { in: ["banana"], has: ["3"] },
      { in: ["sky"], has: ["0"] },
      { in: ["EDUCATION"], has: ["5"] },
    ],
  },
  {
    id: "p24",
    topic: "prog",
    t: "A function that returns True or False",
    marks: 3,
    type: "code",
    q: "Write a function called <code>isEven</code> that takes a whole number as a parameter and returns <code>True</code> if it is even, or <code>False</code> if it is not.",
    model: "def isEven(number):\n    return number % 2 == 0\n",
    tests: [
      { call: "print(isEven(4))", has: ["True"], caseSensitive: true },
      { call: "print(isEven(7))", has: ["False"], caseSensitive: true },
      { call: "print(isEven(0))", has: ["True"], caseSensitive: true },
    ],
  },
  {
    id: "p25",
    topic: "prog",
    t: "Trace a function",
    marks: 4,
    type: "grid",
    q: "Complete the trace table for <code>mystery(352)</code>. The first row shows the values before the loop starts; add one row for each time round the loop.",
    code: {
      lang: "py",
      text: "def mystery(n):\n    total = 0\n    while n > 0:\n        total = total + n % 10\n        n = n // 10\n    return total",
    },
    cols: ["n", "total"],
    rows: [
      ["352", "0"],
      [{ a: "35" }, { a: "2" }],
      [{ a: "3" }, { a: "7" }],
      [{ a: "0" }, { a: "10" }],
    ],
    why: "n % 10 is the last digit and n // 10 removes it, so the function adds up the digits: 2 + 5 + 3 = 10.",
  },
  {
    id: "r11",
    topic: "rob",
    t: "Validation or authentication",
    marks: 4,
    type: "grid",
    q: "State whether each check is an example of validation or authentication.",
    cols: ["Check", "Type"],
    rows: [
      [
        "Checking a password matches the one stored for that user",
        { a: "Authentication", opts: ["Validation", "Authentication"] },
      ],
      [
        "Checking an age is between 11 and 18",
        { a: "Validation", opts: ["Validation", "Authentication"] },
      ],
      [
        "Asking for a code that was sent to the user's phone",
        { a: "Authentication", opts: ["Validation", "Authentication"] },
      ],
      [
        "Rejecting a surname that has been left blank",
        { a: "Validation", opts: ["Validation", "Authentication"] },
      ],
    ],
    why: "Validation checks that data is sensible. Authentication checks that a user is who they say they are.",
  },
  {
    id: "r12",
    topic: "rob",
    t: "Range check loop",
    marks: 4,
    type: "code",
    q: "Write a program that asks for an exam mark. While the mark is less than 0 or more than 100 it outputs <b>Invalid</b> and asks again. When a valid mark is entered it outputs <b>Saved</b>.",
    model:
      'mark = int(input("Mark: "))\nwhile mark < 0 or mark > 100:\n    print("Invalid")\n    mark = int(input("Mark: "))\nprint("Saved")\n',
    tests: [
      { in: ["150", "-5", "50"], has: ["Invalid", "Invalid", "Saved"] },
      { in: ["0"], has: ["Saved"], not: ["Invalid"] },
      { in: ["100"], has: ["Saved"], not: ["Invalid"] },
      { in: ["101", "100"], has: ["Invalid", "Saved"] },
    ],
  },
  {
    id: "l11",
    topic: "logic",
    t: "Boolean expressions",
    marks: 2,
    type: "short",
    q: "<code>x</code> is 5 and <code>y</code> is 10. State whether each expression is True or False.",
    blanks: [
      { label: "(x > 3) AND (y < 5)", accept: ["false", "f", "0"] },
      { label: "NOT (x == 5) OR (y == 10)", accept: ["true", "t", "1"] },
    ],
    why: "y < 5 is False, so the AND is False. NOT (x == 5) is False, but y == 10 is True, so the OR is True.",
  },
  {
    id: "l12",
    topic: "logic",
    t: "Truth table: NOT A OR B",
    marks: 4,
    type: "grid",
    q: "Complete the truth table for <b>P = (NOT A) OR B</b>.",
    cols: ["A", "B", "P"],
    rows: [
      ["0", "0", { a: "1", opts: ["0", "1"] }],
      ["0", "1", { a: "1", opts: ["0", "1"] }],
      ["1", "0", { a: "0", opts: ["0", "1"] }],
      ["1", "1", { a: "1", opts: ["0", "1"] }],
    ],
  },
];

/* ---- marking ---- */
/** Tidies a typed answer for comparing: lower case, single spaces, and lists written the same way. */
const paper2Tidy = (text) => {
  const tidy = String(text ?? "").trim();
  /* A decimal is compared by value, so 3.0 = 3 and 2.50 = 2.5 (binary like 0101 is left alone). */
  if (/^-?\d+\.\d+$/.test(tidy)) return String(+tidy);
  /* A list of numbers can be written with commas, spaces or brackets: "[2, 5, 1]" = "2 5 1". */
  if (/^[\[(]?\s*-?\d+(\.\d+)?([\s,]+-?\d+(\.\d+)?)+\s*[\])]?$/.test(tidy))
    return tidy.match(/-?\d+(\.\d+)?/g).join(", ");
  return tidy
    .toLowerCase()
    .replace(/^["'\[(]+|["'\])]+$/g, "")
    .replace(/\s*,\s*/g, ", ")
    .replace(/\s+/g, " ");
};
/** True if a typed answer matches one of the accepted answers. */
function paper2Accepts(typed, accepted) {
  const answers = Array.isArray(accepted) ? accepted : [accepted];
  return answers.some((answer) => {
    if (typeof answer == "string" && answer.length > 1 && answer.startsWith("/")) {
      const end = answer.lastIndexOf("/");
      return new RegExp(answer.slice(1, end), answer.slice(end + 1)).test(String(typed).trim());
    }
    return paper2Tidy(typed) == paper2Tidy(answer);
  });
}
/** True if the program's output contains every expected piece in order (numbers must match exactly). */
function outputHas(output, expected, caseSensitive) {
  const text = caseSensitive ? output : output.toLowerCase();
  let from = 0;
  for (const piece of expected) {
    const wanted = caseSensitive ? piece : piece.toLowerCase(),
      escaped = wanted.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
      pattern = /^-?\d+(\.\d+)?$/.test(wanted)
        ? /* A number on its own: 5 matches 5 or 5.0 (2.5 matches 2.50), but not 15, 5.5 or -5. */
          new RegExp(
            "(?<![\\d.])" +
              (wanted[0] == "-" ? "" : "(?<!(?:^|[^\\d])-)") +
              escaped +
              (wanted.includes(".") ? "0*" : "(\\.0+)?") +
              "(?!\\d|\\.\\d)",
            "g",
          )
        : new RegExp(escaped, "g");
    pattern.lastIndex = from;
    const found = pattern.exec(text);
    if (!found) return false;
    from = found.index + found[0].length;
  }
  return true;
}
/** Runs the student's Python for one test. Returns { output, files } or { error }. */
function runPaper2Test(src, test) {
  const program = test.call ? src.replace(/\s*$/, "\n") + test.call + "\n" : src;
  try {
    const result = runPracticeProgram(program, test.in || [], "code");
    return { output: result.lines.join("\n"), files: result.files };
  } catch (error) {
    const message = (error && error.message) || String(error);
    return {
      error: /more input/.test(message)
        ? "It asked for more input than the test gives (" + (test.in || []).join(", ") + ")."
        : /too long/.test(message)
          ? "It ran for too long. Is there a loop that never ends?"
          : (error.ln ? "Line " + error.ln + ": " : "") + message,
    };
  }
}
/** Marks a code question by running every test. Returns { got, feedback }. */
function markCode(question, src) {
  if (!src.trim()) return { got: 0, feedback: "Write your program first." };
  const banned = (question.banned || []).find((word) => src.includes(word));
  if (banned)
    return { got: 0, feedback: "The question says not to use " + banned.replace("(", "") + "." };
  let passed = 0,
    firstFail = "";
  for (const test of question.tests) {
    const run = runPaper2Test(src, test);
    let ok = !run.error && outputHas(run.output, test.has, test.caseSensitive);
    if (ok && test.not) ok = !test.not.some((word) => outputHas(run.output, [word], false));
    if (ok && test.file) {
      const [fileName, contents] = test.file,
        saved = run.files && run.files[fileName];
      ok = saved !== undefined && saved.trim() == contents.trim();
    }
    if (ok) passed++;
    else if (!firstFail) {
      const given = test.call
        ? "When your code runs " + test.call
        : test.in && test.in.length
          ? "When the user types " + test.in.join(", then ")
          : "When your program runs";
      firstFail = run.error
        ? given + ": " + run.error
        : test.file && !(run.files && run.files[test.file[0]] !== undefined)
          ? "The file " + test.file[0] + " was not written."
          : given +
            ", the output is “" +
            (run.output.trim() || "nothing").replace(/\n/g, " / ") +
            "”, but it should include “" +
            test.has.join(" … ") +
            "”" +
            (test.not ? " and not “" + test.not.join("”, “") + "”" : "") +
            ".";
    }
  }
  const got = Math.floor((question.marks * passed) / question.tests.length);
  return {
    got,
    feedback:
      passed == question.tests.length
        ? "All " + passed + " tests passed."
        : passed + " of " + question.tests.length + " tests passed. " + firstFail,
  };
}

/* ---- a small SQL engine for SELECT … FROM … WHERE … ORDER BY ---- */
/** Runs a simple SQL SELECT statement on a table. Returns { cols, rows } or throws an Error with a friendly message. */
function runSql(query, table) {
  const tokens = [],
    TOKEN_RE =
      /\s*(?:(\d+(?:\.\d+)?)|'([^']*)'|"([^"]*)"|(<=|>=|<>|!=|=|<|>|\*|,|\(|\)|;)|([A-Za-z_]\w*(?:\.[A-Za-z_]\w*)?))/y;
  let position = 0;
  const text = query.trim();
  while (position < text.length) {
    TOKEN_RE.lastIndex = position;
    const match = TOKEN_RE.exec(text);
    if (!match) {
      if (/^\s*$/.test(text.slice(position))) break;
      throw Error("I can’t read “" + text.slice(position).trim().slice(0, 12) + "”.");
    }
    position = TOKEN_RE.lastIndex;
    if (match[1] !== undefined) tokens.push({ k: "num", v: +match[1] });
    else if (match[2] !== undefined || match[3] !== undefined)
      tokens.push({ k: "str", v: match[2] ?? match[3] });
    else if (match[4] !== undefined) tokens.push({ k: "op", v: match[4] });
    else tokens.push({ k: "word", v: match[5], up: match[5].toUpperCase() });
  }
  let index = 0;
  const peek = () => tokens[index],
    isWord = (word) => peek() && peek().k == "word" && peek().up == word,
    expectWord = (word) => {
      if (!isWord(word))
        throw Error("Expected " + word + (peek() ? " before “" + peek().v + "”." : " at the end."));
      index++;
    },
    fieldIndex = (name) => {
      /* A field can be written with its table name in front, as in Pupils.Surname. */
      const dot = name.indexOf(".");
      if (dot >= 0) {
        if (name.slice(0, dot).toLowerCase() != table.name.toLowerCase())
          throw Error(
            "There is no table called “" +
              name.slice(0, dot) +
              "”. The table is " +
              table.name +
              ".",
          );
        name = name.slice(dot + 1);
      }
      const found = table.cols.findIndex((col) => col.toLowerCase() == name.toLowerCase());
      if (found < 0) throw Error("There is no field called “" + name + "” in " + table.name + ".");
      return found;
    };
  expectWord("SELECT");
  let fields = [];
  if (peek() && peek().v == "*") {
    index++;
    fields = table.cols.map((col, column) => column);
  } else
    for (;;) {
      const token = peek();
      if (!token || token.k != "word") throw Error("Expected a field name after SELECT.");
      fields.push(fieldIndex(token.v));
      index++;
      if (peek() && peek().v == ",") index++;
      else break;
    }
  expectWord("FROM");
  if (!peek() || peek().k != "word") throw Error("Expected a table name after FROM.");
  if (peek().v.toLowerCase() != table.name.toLowerCase())
    throw Error("There is no table called “" + peek().v + "”. The table is " + table.name + ".");
  index++;
  /** Reads a value: a field, a number or a string. */
  const readValue = () => {
    const token = peek();
    if (!token) throw Error("The condition is not finished.");
    index++;
    if (token.k == "num" || token.k == "str") return () => token.v;
    if (token.k == "word") {
      const column = fieldIndex(token.v);
      return (row) => row[column];
    }
    throw Error("Unexpected “" + token.v + "” in the condition.");
  };
  /** Reads one comparison, NOT, or a bracketed condition. */
  const readComparison = () => {
    if (isWord("NOT")) {
      index++;
      const inner = readComparison();
      return (row) => !inner(row);
    }
    if (peek() && peek().v == "(") {
      index++;
      const inner = readOr();
      if (!peek() || peek().v != ")") throw Error("A bracket is not closed.");
      index++;
      return inner;
    }
    const left = readValue();
    /* Field IN (value, value, …), or NOT IN. */
    const notIn =
      isWord("NOT") &&
      tokens[index + 1] &&
      tokens[index + 1].k == "word" &&
      tokens[index + 1].up == "IN";
    if (notIn) index++;
    if (isWord("IN")) {
      index++;
      if (!peek() || peek().v != "(") throw Error("Put the values after IN in brackets.");
      index++;
      const choices = [];
      for (;;) {
        choices.push(readValue());
        if (peek() && peek().v == ",") index++;
        else break;
      }
      if (!peek() || peek().v != ")") throw Error("A bracket is not closed.");
      index++;
      const tidy = (value) => (typeof value == "string" ? value.toLowerCase() : value);
      return (row) => notIn != choices.some((choice) => tidy(choice(row)) == tidy(left(row)));
    }
    if (isWord("LIKE")) {
      index++;
      const right = readValue();
      return (row) =>
        new RegExp(
          "^" +
            String(right(row))
              .replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
              .replace(/%/g, ".*")
              .replace(/_/g, ".") +
            "$",
          "i",
        ).test(String(left(row)));
    }
    const operator = peek() && peek().k == "op" ? peek().v : null;
    if (!["=", "<", ">", "<=", ">=", "<>", "!="].includes(operator))
      throw Error("Expected a comparison such as = or > in the WHERE condition.");
    index++;
    const right = readValue();
    return (row) => {
      let first = left(row),
        second = right(row);
      if (typeof first == "string" && typeof second == "string") {
        first = first.toLowerCase();
        second = second.toLowerCase();
      }
      switch (operator) {
        case "=":
          return first == second;
        case "<":
          return first < second;
        case ">":
          return first > second;
        case "<=":
          return first <= second;
        case ">=":
          return first >= second;
        default:
          return first != second;
      }
    };
  };
  /** Reads comparisons joined with AND. */
  const readAnd = () => {
    let condition = readComparison();
    while (isWord("AND")) {
      index++;
      const first = condition,
        second = readComparison();
      condition = (row) => first(row) && second(row);
    }
    return condition;
  };
  /** Reads conditions joined with OR. */
  const readOr = () => {
    let condition = readAnd();
    while (isWord("OR")) {
      index++;
      const first = condition,
        second = readAnd();
      condition = (row) => first(row) || second(row);
    }
    return condition;
  };
  let where = () => true;
  if (isWord("WHERE")) {
    index++;
    where = readOr();
  }
  let rows = table.rows.filter(where);
  if (isWord("ORDER")) {
    index++;
    expectWord("BY");
    const column = fieldIndex(peek() ? peek().v : "");
    index++;
    let descending = false;
    if (isWord("DESC")) {
      descending = true;
      index++;
    } else if (isWord("ASC")) index++;
    rows = [...rows].sort(
      (first, second) =>
        (first[column] > second[column] ? 1 : first[column] < second[column] ? -1 : 0) *
        (descending ? -1 : 1),
    );
  }
  if (peek() && peek().v == ";") index++;
  if (peek()) throw Error("I don’t understand “" + peek().v + "” here.");
  return {
    cols: fields.map((column) => table.cols[column]),
    rows: rows.map((row) => fields.map((column) => row[column])),
  };
}
/** The HTML for a small results table. */
const resultTableHtml = (result) =>
  `<table class="p2t"><thead><tr>${result.cols.map((col) => `<th>${escapeHtml(col)}</th>`).join("")}</tr></thead><tbody>${
    result.rows.length
      ? result.rows
          .map((row) => `<tr>${row.map((cell) => `<td>${escapeHtml(cell)}</td>`).join("")}</tr>`)
          .join("")
      : `<tr><td colspan="${result.cols.length}" class="mut">No records</td></tr>`
  }</tbody></table>`;
/** Marks an SQL question: the student's query must give the same records and fields as the model answer. */
function markSql(question, query) {
  if (!query.trim()) return { got: 0, feedback: "Write your SQL statement first." };
  const wanted = runSql(question.model, question.table);
  let result;
  try {
    result = runSql(query, question.table);
  } catch (error) {
    return { got: 0, feedback: "Your SQL has a problem: " + error.message };
  }
  const key = (columns, rows) =>
    JSON.stringify(
      rows
        .map((row) =>
          columns
            .map((col, column) => [col.toLowerCase(), row[column]])
            .sort((first, second) => (first[0] < second[0] ? -1 : 1)),
        )
        .map((row) => JSON.stringify(row))
        .sort(),
    );
  const sameFields =
      [...result.cols]
        .map((col) => col.toLowerCase())
        .sort()
        .join() ==
      [...wanted.cols]
        .map((col) => col.toLowerCase())
        .sort()
        .join(),
    sameRows = result.rows.length == wanted.rows.length,
    correct = sameFields && key(result.cols, result.rows) == key(wanted.cols, wanted.rows);
  return {
    got: correct ? question.marks : sameFields || sameRows ? 1 : 0,
    feedback:
      (correct
        ? "Your query gives exactly the right records."
        : !sameFields
          ? "Your query shows different fields from the ones asked for."
          : "Your query shows the right fields but not the right records. Check the WHERE condition.") +
      resultTableHtml(result),
    html: true,
  };
}

/* ---- the Paper 2 screen ---- */
/** The question showing, the chosen topic, whether only auto-marked questions are shown, and each question's result this visit. */
let paper2Index = 0,
  paper2Topic = "alg",
  paper2AutoOnly = false;
/** Each question's marked result ({ got, feedback, ... }) and what the student has typed, by question id. Kept only while the page is open. */
const paper2Results = {},
  paper2Drafts = {};
/** Remembers what the student has typed for the question showing, before moving away from it. */
function savePaper2Draft() {
  const question = paper2QuestionsIn(paper2Topic)[paper2Index];
  if (question && $("#p2main .p2card")) paper2Drafts[question.id] = readPaper2Answer(question);
}
/** The questions in a topic, taking the "Auto-marked only" filter into account. */
const paper2QuestionsIn = (topic) =>
  PAPER2_QUESTIONS.filter(
    (question) => question.topic == topic && !(paper2AutoOnly && question.type == "explain"),
  );
/** Opens the Paper 2 practice screen. */
function openPaper2() {
  document.body.classList.remove("home");
  document.body.classList.add("p2mode");
  $("#p2").hidden = false;
  renderPaper2();
}
/** Closes the Paper 2 screen and goes back to the home screen. */
function closePaper2() {
  document.body.classList.remove("p2mode");
  $("#p2").hidden = true;
  goHome();
}
/** The total marks scored and available in a topic (or in every topic). */
function paper2Score(topic) {
  const questions = PAPER2_QUESTIONS.filter((question) => !topic || question.topic == topic);
  let got = 0,
    tried = 0;
  questions.forEach((question) => {
    const result = paper2Results[question.id];
    if (result && (result.feedback || result.showScheme)) {
      got += result.got;
      tried += question.marks;
    }
  });
  return { got, tried, total: questions.reduce((sum, question) => sum + question.marks, 0) };
}
/** Draws the topic list on the left. */
function renderPaper2Nav() {
  const list = paper2QuestionsIn(paper2Topic);
  $("#p2nav").innerHTML =
    PAPER2_TOPICS.map(([topic, name]) => {
      const score = paper2Score(topic),
        questions = paper2QuestionsIn(topic);
      return `<button class="p2topic${topic == paper2Topic ? " on" : ""}" data-topic="${topic}" aria-pressed="${topic == paper2Topic}"><b>${escapeHtml(name)}</b><span>${questions.length} questions${score.tried ? ` · ${score.got}/${score.tried} marks` : ""}</span></button>`;
    }).join("") +
    `<div class="p2qs" role="list" aria-label="Questions">${list
      .map((question, position) => {
        const result = paper2Results[question.id],
          state =
            !result || !(result.feedback || result.showScheme)
              ? ""
              : result.got == question.marks
                ? " full"
                : result.got
                  ? " part"
                  : " zero";
        return `<button role="listitem" class="p2qn${position == paper2Index ? " on" : ""}${state}" data-index="${position}" title="${escapeHtml(question.t)}">${position + 1}</button>`;
      })
      .join("")}</div>`;
  document.querySelectorAll(".p2topic").forEach(
    (button) =>
      (button.onclick = () => {
        savePaper2Draft();
        paper2Topic = button.dataset.topic;
        paper2Index = 0;
        renderPaper2();
      }),
  );
  document.querySelectorAll(".p2qn").forEach(
    (button) =>
      (button.onclick = () => {
        savePaper2Draft();
        paper2Index = +button.dataset.index;
        renderPaper2();
      }),
  );
  const total = paper2Score();
  $("#p2score").textContent = total.tried
    ? `Score: ${total.got} / ${total.tried} marks`
    : `${PAPER2_QUESTIONS.length} questions · ${total.total} marks`;
}
/** The code or data shown with a question. */
function paper2StemHtml(question) {
  let html = "";
  if (question.code)
    html += `<div class="p2code"><span class="p2lang">${question.code.lang == "erl" ? "OCR Exam Reference Language" : "Python"}</span><pre>${
      question.code.lang == "erl"
        ? highlightErl(question.code.text)
        : highlightPython(question.code.text)
    }</pre></div>`;
  if (question.table)
    html += `<div class="p2data"><span class="p2lang">Table: ${escapeHtml(question.table.name)}</span>${resultTableHtml(question.table)}</div>`;
  return html;
}
/** The answer area for a question, filled with what the student typed last time. */
function paper2AnswerHtml(question, saved) {
  saved = saved || {};
  switch (question.type) {
    case "mc":
      return `<div class="p2mc" role="radiogroup">${question.opts
        .map(
          (option, index) =>
            `<label class="p2opt"><input type="radio" name="p2mc" value="${index}"${saved.choice == index ? " checked" : ""}><span>${escapeHtml(option)}</span></label>`,
        )
        .join("")}</div>`;
    case "short":
      return `<div class="p2short">${question.blanks
        .map(
          (blank, index) =>
            `<label><span>${escapeHtml(blank.label)}</span><input data-blank="${index}" autocomplete="off" spellcheck="false" value="${escapeHtml((saved.blanks || [])[index] || "")}"></label>`,
        )
        .join("")}</div>`;
    case "grid":
      return `<div class="p2gridw"><table class="p2t p2grid"><thead><tr>${question.cols
        .map((col) => `<th>${escapeHtml(col)}</th>`)
        .join("")}</tr></thead><tbody>${question.rows
        .map(
          (row, rowIndex) =>
            `<tr>${row
              .map((cell, cellIndex) => {
                if (typeof cell == "string") return `<td>${cell}</td>`;
                const key = rowIndex + "_" + cellIndex,
                  value = (saved.cells || {})[key] || "";
                return cell.opts
                  ? `<td><select data-cell="${key}" aria-label="${escapeHtml(question.cols[cellIndex])}, row ${rowIndex + 1}"><option value="">–</option>${cell.opts
                      .map(
                        (option) =>
                          `<option${value == option ? " selected" : ""}>${escapeHtml(option)}</option>`,
                      )
                      .join("")}</select></td>`
                  : `<td><input data-cell="${key}" autocomplete="off" spellcheck="false" aria-label="${escapeHtml(question.cols[cellIndex])}, row ${rowIndex + 1}" value="${escapeHtml(value)}"></td>`;
              })
              .join("")}</tr>`,
        )
        .join("")}</tbody></table></div>`;
    case "code":
      return `<div class="p2ed"><span class="p2lang">Your Python</span><textarea id="p2src" class="p2src" spellcheck="false" autocapitalize="off" autocomplete="off" aria-label="Your Python code">${escapeHtml(saved.src ?? question.starter ?? "")}</textarea></div>
        <details class="p2try"><summary>Try it out</summary><label>Inputs, one per line <textarea id="p2in" rows="3" spellcheck="false">${escapeHtml(saved.tryIn || "")}</textarea></label><button id="p2run">▶ Run my code</button><pre id="p2out" class="p2out" aria-live="polite"></pre></details>`;
    case "sql":
      return `<div class="p2ed"><span class="p2lang">Your SQL</span><textarea id="p2src" class="p2src p2sql" rows="3" spellcheck="false" autocapitalize="off" autocomplete="off" aria-label="Your SQL statement">${escapeHtml(saved.src || "")}</textarea></div>`;
    case "explain":
      return `<textarea id="p2txt" class="p2txt" rows="5" aria-label="Your answer" placeholder="Write your answer here, as you would in the exam.">${escapeHtml(saved.text || "")}</textarea>`;
  }
  return "";
}
/** Reads what the student has entered for the question showing. */
function readPaper2Answer(question) {
  const answer = {};
  if (question.type == "mc") {
    const chosen = document.querySelector('input[name="p2mc"]:checked');
    answer.choice = chosen ? +chosen.value : null;
  } else if (question.type == "short")
    answer.blanks = [...document.querySelectorAll("[data-blank]")].map((input) => input.value);
  else if (question.type == "grid") {
    answer.cells = {};
    document
      .querySelectorAll("[data-cell]")
      .forEach((input) => (answer.cells[input.dataset.cell] = input.value));
  } else if (question.type == "code" || question.type == "sql") {
    answer.src = $("#p2src").value;
    if ($("#p2in")) answer.tryIn = $("#p2in").value;
  } else if (question.type == "explain") answer.text = $("#p2txt").value;
  return answer;
}
/** Marks the question showing and remembers the result. */
function checkPaper2() {
  const question = paper2QuestionsIn(paper2Topic)[paper2Index],
    answer = readPaper2Answer(question),
    previous = paper2Results[question.id] || {};
  paper2Drafts[question.id] = answer;
  let result;
  if (question.type == "mc") {
    if (answer.choice == null) return showPaper2Result({ note: "Choose an answer first." });
    const right = answer.choice == question.a;
    result = {
      got: right ? question.marks : 0,
      feedback: right ? "Correct." : "Not quite. The answer is: " + question.opts[question.a] + ".",
    };
  } else if (question.type == "short") {
    const right = question.blanks.map((blank, index) =>
      blank.exact
        ? blank.accept.includes(
            String(answer.blanks[index] || "")
              .trim()
              .replace(/^["']|["']$/g, ""),
          )
        : paper2Accepts(answer.blanks[index], blank.accept),
    );
    result = {
      got: Math.min(question.marks, right.filter(Boolean).length),
      feedback: right.every(Boolean)
        ? "All correct."
        : question.blanks
            .map((blank, index) => (right[index] ? "" : blank.label + ": not quite."))
            .filter(Boolean)
            .join(" "),
      marks: right,
    };
  } else if (question.type == "grid") {
    const answerRows = question.rows.filter((row) => row.some((cell) => typeof cell != "string"));
    let rightRows = 0;
    const wrongCells = [];
    question.rows.forEach((row, rowIndex) => {
      let rowRight = true;
      row.forEach((cell, cellIndex) => {
        if (typeof cell == "string") return;
        const key = rowIndex + "_" + cellIndex;
        if (!paper2Accepts(answer.cells[key], cell.a)) {
          rowRight = false;
          wrongCells.push(key);
        }
      });
      if (rowRight && row.some((cell) => typeof cell != "string")) rightRows++;
    });
    result = {
      got: Math.floor((question.marks * rightRows) / answerRows.length),
      feedback:
        rightRows == answerRows.length
          ? "Every row is correct."
          : rightRows +
            " of " +
            answerRows.length +
            " rows are correct. The wrong cells are marked.",
      wrongCells,
    };
  } else if (question.type == "code") result = markCode(question, answer.src);
  else if (question.type == "sql") result = markSql(question, answer.src);
  else if (question.type == "explain") {
    paper2Results[question.id] = { ...previous, showScheme: true, got: previous.got || 0 };
    renderPaper2();
    return;
  }
  paper2Results[question.id] = { ...result, shown: previous.shown };
  renderPaper2();
}
/** Shows a short message under the answer without marking (e.g. "Choose an answer first"). */
function showPaper2Result(result) {
  $("#p2res").className = "p2res";
  $("#p2res").textContent = result.note;
  $("#p2res").hidden = false;
}
/** Fills in the model answer for the question showing. */
function showPaper2Answer() {
  const question = paper2QuestionsIn(paper2Topic)[paper2Index],
    answer = {};
  if (question.type == "mc") answer.choice = question.a;
  else if (question.type == "short")
    answer.blanks = question.blanks.map((blank) => blank.accept[0]);
  else if (question.type == "grid") {
    answer.cells = {};
    question.rows.forEach((row, rowIndex) =>
      row.forEach((cell, cellIndex) => {
        if (typeof cell != "string")
          answer.cells[rowIndex + "_" + cellIndex] = Array.isArray(cell.a) ? cell.a[0] : cell.a;
      }),
    );
  } else if (question.type == "code" || question.type == "sql") answer.src = question.model;
  paper2Drafts[question.id] = answer;
  paper2Results[question.id] = { got: 0, shown: true, justShown: true };
  renderPaper2();
}
/** Draws the Paper 2 screen: topics, question list and the question showing. */
function renderPaper2() {
  const list = paper2QuestionsIn(paper2Topic);
  if (paper2Index >= list.length) paper2Index = 0;
  renderPaper2Nav();
  const question = list[paper2Index];
  if (!question) {
    $("#p2main").innerHTML = `<p class="mut">No questions here with this filter.</p>`;
    return;
  }
  const result = paper2Results[question.id],
    saved = paper2Drafts[question.id],
    topicName = PAPER2_TOPICS.find(([topic]) => topic == question.topic)[1],
    isSelf = question.type == "explain",
    marked = result && (result.feedback || result.showScheme);
  let resultHtml = "";
  if (result && result.feedback && !isSelf) {
    const full = result.got == question.marks;
    resultHtml = `<div class="p2res ${full ? "ok" : result.got ? "part" : "no"}"><b>${full ? "✅" : result.got ? "🟡" : "❌"} ${result.got} / ${question.marks} mark${question.marks == 1 ? "" : "s"}</b> ${result.html ? result.feedback : escapeHtml(result.feedback)}${question.why && full ? `<p class="p2why">${escapeHtml(question.why)}</p>` : ""}${result.shown ? `<p class="mut p2why">You looked at the answer for this one.</p>` : ""}</div>`;
  }
  if (result && result.justShown)
    resultHtml = `<div class="p2res info"><b>The model answer is filled in.</b> ${escapeHtml(question.why || "")}</div>`;
  if (isSelf && result && result.showScheme) {
    const ticked = result.ticks || [];
    resultHtml = `<div class="p2scheme"><b>Mark scheme</b> <span class="mut">Tick each point your answer makes. Up to ${question.marks} mark${question.marks == 1 ? "" : "s"}.</span><ul>${question.points
      .map(
        (point, index) =>
          `<li><label><input type="checkbox" data-tick="${index}"${ticked[index] ? " checked" : ""}> ${escapeHtml(point)}</label></li>`,
      )
      .join(
        "",
      )}</ul><p class="p2self"><b id="p2selfscore">${result.got} / ${question.marks}</b> <span class="mut">(self-marked)</span></p></div>`;
  }
  $("#p2main").innerHTML = `<article class="p2card">
    <div class="p2head"><span class="p2crumb">${escapeHtml(topicName)} · Question ${paper2Index + 1} of ${list.length}</span><span class="p2marks">[${question.marks} mark${question.marks == 1 ? "" : "s"}]</span></div>
    <h2>${escapeHtml(question.t)}${isSelf ? ` <span class="p2badge" title="You mark this yourself using the mark scheme">Self-marked</span>` : ""}</h2>
    <p class="p2qtext">${question.q}</p>
    ${paper2StemHtml(question)}
    ${paper2AnswerHtml(question, saved)}
    <div id="p2res" hidden></div>
    ${resultHtml}
    <div class="p2btns">
      ${isSelf && marked ? "" : `<button class="pri" id="p2chk">${isSelf ? "Show mark scheme" : "Check my answer"}</button>`}
      ${isSelf ? "" : `<button id="p2show">Show answer</button>`}
      <span class="sp"></span>
      <button id="p2prev" aria-label="Previous question">← Previous</button><button id="p2next" aria-label="Next question">Next →</button>
    </div>
  </article>`;
  /* Show which grid cells were wrong. */
  if (result && result.wrongCells)
    result.wrongCells.forEach((key) => {
      const cell = document.querySelector(`[data-cell="${key}"]`);
      if (cell) cell.classList.add("bad");
    });
  if (result && result.marks)
    result.marks.forEach((right, index) => {
      const input = document.querySelector(`[data-blank="${index}"]`);
      if (input) input.classList.add(right ? "good" : "bad");
    });
  /* Editing an answer clears its red marks. */
  document
    .querySelectorAll("[data-cell],[data-blank]")
    .forEach((input) =>
      input.addEventListener("input", () => input.classList.remove("bad", "good")),
    );
  /* Ticking mark-scheme points updates the self-marked score. */
  document.querySelectorAll("[data-tick]").forEach(
    (box) =>
      (box.onchange = () => {
        const ticks = [...document.querySelectorAll("[data-tick]")].map((tick) => tick.checked),
          got = Math.min(question.marks, ticks.filter(Boolean).length);
        paper2Results[question.id] = { ...paper2Results[question.id], ticks, got };
        $("#p2selfscore").textContent = got + " / " + question.marks;
        renderPaper2Nav();
      }),
  );
  /* Tab in a code box types four spaces instead of leaving the box. */
  const codeBox = $("#p2src");
  if (codeBox)
    codeBox.addEventListener("keydown", (event) => {
      if (event.key != "Tab" || event.shiftKey) return;
      event.preventDefault();
      const start = codeBox.selectionStart;
      codeBox.setRangeText("    ", start, codeBox.selectionEnd, "end");
    });
  if ($("#p2run"))
    $("#p2run").onclick = () => {
      const run = runPaper2Test($("#p2src").value, {
        in: $("#p2in")
          .value.split("\n")
          .filter((line, index, all) => line !== "" || index < all.length - 1),
      });
      $("#p2out").textContent = run.error ? "⚠ " + run.error : run.output || "(no output)";
    };
  if ($("#p2chk")) $("#p2chk").onclick = checkPaper2;
  if ($("#p2show")) $("#p2show").onclick = showPaper2Answer;
  $("#p2prev").onclick = () => movePaper2(-1);
  $("#p2next").onclick = () => movePaper2(1);
}
/** Moves to the previous or next question, carrying on into the next topic at the end. */
function movePaper2(step) {
  savePaper2Draft();
  let topicNumber = PAPER2_TOPICS.findIndex(([topic]) => topic == paper2Topic),
    index = paper2Index + step;
  if (index < 0 || index >= paper2QuestionsIn(paper2Topic).length) {
    topicNumber = (topicNumber + (step > 0 ? 1 : PAPER2_TOPICS.length - 1)) % PAPER2_TOPICS.length;
    paper2Topic = PAPER2_TOPICS[topicNumber][0];
    index = step > 0 ? 0 : paper2QuestionsIn(paper2Topic).length - 1;
  }
  paper2Index = index;
  renderPaper2();
  $("#p2main").scrollTop = 0;
}
$("#p2auto").onchange = () => {
  savePaper2Draft();
  paper2AutoOnly = $("#p2auto").checked;
  paper2Index = 0;
  renderPaper2();
};
$("#p2hm").onclick = closePaper2;
$("#p2info").onclick = () => $("#infod").showModal();
