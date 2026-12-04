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
/**
 * "Complete the flowchart" questions, written in the style of OCR J277 exam questions.
 * c is the correct program; the blocks whose text is in "blanks" are left empty for the student to fill in.
 * tests are the inputs used to check the finished flowchart.
 */
const FLOWCHART_QUESTIONS = [
  {
    t: "Cinema tickets",
    q: "A cinema charges £5 for anyone under 16 and £8 for everyone else. The flowchart inputs an age and outputs the price. Complete the two dashed blocks.",
    c: 'age = int(input("Enter age: "))\nif age < 16:\n    price = 5\nelse:\n    price = 8\nprint(price)\n',
    blanks: ["age < 16", "price = 8"],
    tests: [["10"], ["16"], ["40"]],
    h: "The decision needs to check the age. The No side sets the price for everyone who is 16 or over.",
  },
  {
    t: "Running total",
    q: "The flowchart adds up numbers entered by the user. Entering 0 stops the input, then the total is output. Complete the two dashed blocks.",
    c: 'total = 0\nnum = int(input("Number: "))\nwhile num != 0:\n    total = total + num\n    num = int(input("Number: "))\nprint(total)\n',
    blanks: ["num != 0", "total = total + num"],
    tests: [["5", "3", "0"], ["0"], ["10", "-4", "2", "0"]],
    h: "The loop carries on while the number is not 0. Inside the loop, add the number to the total.",
  },
  {
    t: "Times table",
    q: "The flowchart inputs a number and outputs its first five multiples (for 3: 3, 6, 9, 12, 15). Complete the two dashed blocks.",
    c: 'n = int(input("Number: "))\ncount = 1\nwhile count <= 5:\n    print(n * count)\n    count = count + 1\n',
    blanks: ["count <= 5", "count = count + 1"],
    tests: [["3"], ["7"]],
    h: "count starts at 1. The loop should stop after count reaches 5, and count must go up each time round.",
  },
  {
    t: "Test grades",
    q: "A mark of 70 or more is grade A, 50 to 69 is grade B, and anything lower is grade C. Complete the two dashed blocks so the flowchart outputs the grade.",
    c: 'mark = int(input("Mark: "))\nif mark >= 70:\n    grade = "A"\nelif mark >= 50:\n    grade = "B"\nelse:\n    grade = "C"\nprint(grade)\n',
    blanks: ["mark >= 50", 'grade = "C"'],
    tests: [["85"], ["70"], ["55"], ["50"], ["12"]],
    h: "The second decision is only reached when the mark is below 70. What is the lowest mark for a B?",
  },
  {
    t: "Input validation",
    q: 'The flowchart asks for a number from 1 to 10. While the number is out of range it outputs "Invalid" and asks again. Then it outputs "Accepted". Complete the two dashed blocks.',
    c: 'num = int(input("Enter 1 to 10: "))\nwhile num < 1 or num > 10:\n    print("Invalid")\n    num = int(input("Enter 1 to 10: "))\nprint("Accepted")\n',
    blanks: ["num < 1 or num > 10", 'print("Invalid")'],
    tests: [["5"], ["0", "11", "10"], ["1"]],
    h: "The decision should be true when the number is too small OR too big.",
  },
  {
    t: "Car park charges",
    q: "A car park charges £3 for up to 2 hours, then £2 for every extra hour. Complete the two dashed blocks so the flowchart outputs the charge.",
    c: 'hours = int(input("Hours: "))\nif hours <= 2:\n    charge = 3\nelse:\n    charge = 3 + (hours - 2) * 2\nprint(charge)\n',
    blanks: ["hours <= 2", "charge = 3 + (hours - 2) * 2"],
    tests: [["1"], ["2"], ["5"]],
    h: "For 5 hours the charge is £3 for the first 2 hours plus £2 for each of the other 3.",
  },
  {
    t: "Highest number",
    q: "The flowchart inputs four whole numbers (all 1 or more) and outputs the largest. Complete the two dashed blocks.",
    c: 'largest = 0\ncount = 0\nwhile count < 4:\n    num = int(input("Number: "))\n    if num > largest:\n        largest = num\n    count = count + 1\nprint(largest)\n',
    blanks: ["num > largest", "largest = num"],
    tests: [
      ["3", "9", "2", "5"],
      ["1", "2", "3", "4"],
      ["8", "1", "1", "1"],
    ],
    h: "Compare each number with the largest so far. If it is bigger, it becomes the new largest.",
  },
  {
    t: "Counting even numbers",
    q: "The flowchart inputs five numbers and outputs how many of them are even. Complete the two dashed blocks.",
    c: 'evens = 0\ncount = 0\nwhile count < 5:\n    num = int(input("Number: "))\n    if num % 2 == 0:\n        evens = evens + 1\n    count = count + 1\nprint(evens)\n',
    blanks: ["num % 2 == 0", "evens = evens + 1"],
    tests: [
      ["1", "2", "3", "4", "5"],
      ["2", "4", "6", "8", "10"],
      ["1", "1", "1", "1", "1"],
    ],
    h: "A number is even when the remainder after dividing by 2 (num MOD 2) is 0.",
  },
  {
    t: "Guess the number",
    q: 'The secret number is 7. The user keeps guessing. For a wrong guess the flowchart outputs "Too low" or "Too high". When the guess is right it outputs "Correct". Complete the two dashed blocks.',
    c: 'secret = 7\nguess = int(input("Guess: "))\nwhile guess != secret:\n    if guess < secret:\n        print("Too low")\n    else:\n        print("Too high")\n    guess = int(input("Guess: "))\nprint("Correct")\n',
    blanks: ["guess < secret", 'print("Too high")'],
    tests: [["3", "9", "7"], ["7"], ["10", "1", "7"]],
    h: 'Which way round is the comparison if the Yes side outputs "Too low"?',
  },
  {
    t: "Pass or fail",
    q: 'The flowchart inputs three test scores and works out the average. An average of 50 or more outputs "Pass", otherwise "Fail". Complete the two dashed blocks.',
    c: 'total = 0\ncount = 0\nwhile count < 3:\n    score = int(input("Score: "))\n    total = total + score\n    count = count + 1\naverage = total / 3\nif average >= 50:\n    print("Pass")\nelse:\n    print("Fail")\n',
    blanks: ["average = total / 3", "average >= 50"],
    tests: [
      ["50", "60", "70"],
      ["10", "20", "30"],
      ["50", "50", "50"],
    ],
    h: "The average is the total divided by the number of scores.",
  },
  {
    t: "Discount",
    q: "A shop takes 10% off any order that costs more than £100. Complete the two dashed blocks so the flowchart outputs the cost to pay.",
    c: 'cost = float(input("Total cost: "))\nif cost > 100:\n    cost = cost * 0.9\nprint(cost)\n',
    blanks: ["cost > 100", "cost = cost * 0.9"],
    tests: [["50"], ["200"], ["100"]],
    h: "Taking 10% off leaves 90% of the cost.",
  },
  {
    t: "Password attempts",
    q: 'The user has three attempts to enter the password "secret". The flowchart then outputs "Access granted" or "Locked out". Complete the two dashed blocks.',
    c: 'attempts = 0\npassword = ""\nwhile password != "secret" and attempts < 3:\n    password = input("Password: ")\n    attempts = attempts + 1\nif password == "secret":\n    print("Access granted")\nelse:\n    print("Locked out")\n',
    blanks: ["attempts = attempts + 1", 'password == "secret"'],
    tests: [["secret"], ["a", "secret"], ["a", "b", "c"]],
    h: "Count each attempt inside the loop. After the loop, check whether the last password entered was right.",
  },
];
/* Add the "Complete the flowchart" questions to the main list. */
PRACTICE_QUESTIONS.push(
  ...FLOWCHART_QUESTIONS.map((question) => ({ ...question, k: "flow", v: "chart" })),
);

/**
 * "Draw the flowchart" questions: the student builds the whole flowchart from a written task.
 * c is a model program (shown by Show answer); each test gives inputs and words the output must contain.
 */
const DRAW_QUESTIONS = [
  {
    t: "Speed check",
    q: 'Draw a flowchart that inputs a car\'s speed. If the speed is more than 30 it outputs "Too fast", otherwise it outputs "OK".',
    c: 'speed = int(input("Speed: "))\nif speed > 30:\n    print("Too fast")\nelse:\n    print("OK")\n',
    tests: [
      { in: ["40"], has: ["Too fast"], not: ["ok"] },
      { in: ["25"], has: ["OK"], not: ["too fast"] },
      { in: ["30"], has: ["OK"], not: ["too fast"] },
    ],
    h: "You need an input block, a decision with a Yes and a No side, and an output block on each side.",
  },
  {
    t: "Even or odd",
    q: 'Draw a flowchart that inputs a whole number and outputs "Even" if it is even or "Odd" if it is odd.',
    c: 'number = int(input("Number: "))\nif number % 2 == 0:\n    print("Even")\nelse:\n    print("Odd")\n',
    tests: [
      { in: ["8"], has: ["Even"], not: ["odd"] },
      { in: ["7"], has: ["Odd"], not: ["even"] },
      { in: ["0"], has: ["Even"], not: ["odd"] },
    ],
    h: "A number is even when number MOD 2 (number % 2) is 0.",
  },
  {
    t: "Countdown",
    q: 'Draw a flowchart that outputs the numbers 5, 4, 3, 2, 1 (one per line) and then "Lift off".',
    c: 'count = 5\nwhile count > 0:\n    print(count)\n    count = count - 1\nprint("Lift off")\n',
    tests: [{ in: [], has: ["5", "4", "3", "2", "1", "Lift off"] }],
    h: "Use a variable that starts at 5. Loop back while it is more than 0, taking 1 off each time.",
  },
  {
    t: "Bigger number",
    q: "Draw a flowchart that inputs two numbers and outputs the bigger one. If they are the same, output either.",
    c: 'first = int(input("First: "))\nsecond = int(input("Second: "))\nif first > second:\n    print(first)\nelse:\n    print(second)\n',
    tests: [
      { in: ["3", "9"], has: ["9"], not: ["3"] },
      { in: ["8", "2"], has: ["8"], not: ["2"] },
      { in: ["5", "5"], has: ["5"] },
    ],
  },
  {
    t: "Age groups",
    q: 'Draw a flowchart that inputs an age and outputs "Child" for under 13, "Teen" for 13 to 19, and "Adult" for 20 or over.',
    c: 'age = int(input("Age: "))\nif age < 13:\n    print("Child")\nelif age <= 19:\n    print("Teen")\nelse:\n    print("Adult")\n',
    tests: [
      { in: ["10"], has: ["Child"], not: ["teen", "adult"] },
      { in: ["13"], has: ["Teen"], not: ["child", "adult"] },
      { in: ["19"], has: ["Teen"], not: ["child", "adult"] },
      { in: ["20"], has: ["Adult"], not: ["child", "teen"] },
    ],
    h: "Use two decisions: the second one is only reached when the age is 13 or more.",
  },
  {
    t: "Adding up to n",
    q: "Draw a flowchart that inputs a whole number n and outputs the total of all the numbers from 1 to n (for 4: 1 + 2 + 3 + 4 = 10).",
    c: 'n = int(input("n: "))\ntotal = 0\ncount = 1\nwhile count <= n:\n    total = total + count\n    count = count + 1\nprint(total)\n',
    tests: [
      { in: ["4"], has: ["10"] },
      { in: ["10"], has: ["55"] },
      { in: ["1"], has: ["1"] },
    ],
    h: "You need a total that starts at 0 and a counter that starts at 1. Loop while the counter is not more than n.",
  },
  {
    t: "Password",
    q: 'Draw a flowchart that keeps asking for the password until the user types "letmein", then outputs "Welcome".',
    c: 'password = input("Password: ")\nwhile password != "letmein":\n    password = input("Password: ")\nprint("Welcome")\n',
    tests: [
      { in: ["letmein"], has: ["Welcome"] },
      { in: ["abc", "LETMEIN", "letmein"], has: ["Welcome"] },
    ],
    h: "After the input, a decision checks the password. The wrong side loops back to the input.",
  },
  {
    t: "Average of three",
    q: "Draw a flowchart that inputs three numbers and outputs their average (mean).",
    c: 'a = int(input("First: "))\nb = int(input("Second: "))\nc = int(input("Third: "))\nprint((a + b + c) / 3)\n',
    tests: [
      { in: ["3", "6", "9"], has: ["6"] },
      { in: ["10", "20", "30"], has: ["20"] },
      { in: ["1", "2", "3"], has: ["2"] },
    ],
  },
];
PRACTICE_QUESTIONS.push(
  ...DRAW_QUESTIONS.map((question) => ({ ...question, k: "draw", v: "chart" })),
);

/** A second set of practice questions, in every category. */
const MORE_PRACTICE_QUESTIONS = [
  /* Predict the output */
  {
    k: "pred",
    v: "code",
    t: "While loops",
    q: "Look at the program. What will it output?",
    c: "x = 10\nwhile x > 1:\n    x = x // 2\n    print(x)\n",
  },
  {
    k: "pred",
    v: "chart",
    t: "String handling",
    q: "Look at the flowchart. What will it output?",
    c: 'word = "flow"\nprint(word.upper())\nprint(len(word) * 2)\n',
  },
  {
    k: "pred",
    v: "chart",
    t: "Selection",
    q: "Look at the flowchart. What will it output?",
    c: 'n = 7\nif n % 2 == 0:\n    print("even")\nelif n > 5:\n    print("big odd")\nelse:\n    print("small odd")\n',
  },
  {
    k: "pred",
    v: "code",
    t: "Lists",
    q: "Look at the program. What will it output?",
    c: "nums = [4, 9, 2]\nnums.append(7)\nprint(nums[1] + nums[3])\nprint(len(nums))\n",
  },
  {
    k: "pred",
    v: "code",
    t: "Functions",
    q: "Look at the program. What will it output?",
    c: "def double(x):\n    return x * 2\n\nprint(double(3) + double(4))\n",
  },
  {
    k: "pred",
    v: "chart",
    t: "Counting down",
    q: "Look at the flowchart. What will it output?",
    c: "for i in range(3, 0, -1):\n    print(i * i)\n",
  },

  /* Trace table */
  {
    k: "trace",
    v: "chart",
    t: "Condition-controlled loops",
    q: "Complete the trace table for the flowchart.",
    c: "count = 0\nn = 13\nwhile n > 0:\n    n = n - 5\n    count = count + 1\nprint(count)\n",
  },
  {
    k: "trace",
    v: "code",
    t: "Repeated squaring",
    q: "Complete the trace table for the program.",
    c: "x = 2\nfor i in range(3):\n    x = x * x\nprint(x)\n",
  },
  {
    k: "trace",
    v: "chart",
    t: "Repeated subtraction",
    q: "Complete the trace table for the flowchart.",
    c: "a = 10\nb = 3\nwhile a >= b:\n    a = a - b\nprint(a)\n",
  },
  {
    k: "trace",
    v: "code",
    t: "Running products",
    q: "Complete the trace table for the program.",
    c: "total = 1\nfor i in range(1, 5):\n    total = total * i\nprint(total)\n",
  },

  /* Fill the gap */
  {
    k: "fill",
    v: "code",
    t: "Count-controlled loops",
    q: "Type the missing line so the program prints the even numbers 2, 4, 6, 8 and 10.",
    c: "for i in range(2, 11, 2):\n    print(i)\n",
    gap: 1,
    tests: [[]],
  },
  {
    k: "fill",
    v: "code",
    t: "Selection",
    q: "Type the missing line so the program prints the bigger of the two numbers.",
    c: 'a = int(input("a: "))\nb = int(input("b: "))\nif a > b:\n    print(a)\nelse:\n    print(b)\n',
    gap: 3,
    tests: [
      ["3", "9"],
      ["8", "2"],
    ],
  },
  {
    k: "fill",
    v: "code",
    t: "Condition-controlled loops",
    q: 'Type the missing line so the program keeps asking until the password "open" is typed, then prints In.',
    c: 'pw = input("Password: ")\nwhile pw != "open":\n    pw = input("Password: ")\nprint("In")\n',
    gap: 2,
    tests: [["open"], ["x", "y", "open"]],
  },
  {
    k: "fill",
    v: "code",
    t: "Running totals",
    q: "Type the missing line so the program prints the average of three numbers.",
    c: 'total = 0\nfor i in range(3):\n    total = total + int(input("n: "))\nprint(total / 3)\n',
    gap: 3,
    tests: [
      ["1", "2", "3"],
      ["3", "6", "9"],
    ],
  },
  {
    k: "fill",
    v: "code",
    t: "Functions",
    q: "Type the missing line so the function works out the area of a rectangle and the program prints 12.",
    c: "def area(width, height):\n    return width * height\n\nprint(area(3, 4))\n",
    gap: 2,
    tests: [[]],
  },
  {
    k: "fill",
    v: "code",
    t: "Lists",
    q: "Type the missing line so the program says hello to everyone in the list.",
    c: 'names = ["Ann", "Bob", "Cat"]\nfor name in names:\n    print("Hello " + name)\n',
    gap: 3,
    tests: [[]],
  },

  /* Find the error */
  {
    k: "error",
    v: "code",
    t: "Logic errors",
    q: "This program has one mistake. It should print Adult for anyone aged 18 or over, but an 18-year-old is told they are a Child. Give the line number and the corrected line.",
    c: 'age = int(input("Age: "))\nif age >= 18:\n    print("Adult")\nelse:\n    print("Child")\n',
    b: 'age = int(input("Age: "))\nif age > 18:\n    print("Adult")\nelse:\n    print("Child")\n',
    bad: 2,
    tests: [["18"], ["10"], ["30"]],
  },
  {
    k: "error",
    v: "code",
    t: "Data types",
    q: "This program should double the number typed in, but for 4 it prints 44 instead of 8. Give the line number and the corrected line.",
    c: 'x = int(input("x: "))\nprint(x * 2)\n',
    b: 'x = input("x: ")\nprint(x * 2)\n',
    bad: 1,
    tests: [["4"], ["10"]],
  },
  {
    k: "error",
    v: "code",
    t: "Logic errors",
    q: "This program should count down 3, 2, 1, but it also prints 0. Give the line number and the corrected line.",
    c: "n = 3\nwhile n > 0:\n    print(n)\n    n = n - 1\n",
    b: "n = 3\nwhile n >= 0:\n    print(n)\n    n = n - 1\n",
    bad: 2,
    tests: [[]],
  },
  {
    k: "error",
    v: "code",
    t: "Running totals",
    q: "This program should print the total of the list (10), but it prints 2. Give the line number and the corrected line.",
    c: "nums = [3, 5, 2]\ntotal = 0\nfor n in nums:\n    total = total + n\nprint(total)\n",
    b: "nums = [3, 5, 2]\ntotal = 0\nfor n in nums:\n    total = n\nprint(total)\n",
    bad: 4,
    tests: [[]],
  },
  {
    k: "error",
    v: "code",
    t: "Syntax and naming",
    q: "This program stops with an error instead of saying hello. Give the line number and the corrected line.",
    c: 'name = input("Name: ")\nprint("Hello " + name)\n',
    b: 'name = input("Name: ")\nprint("Hello " + Name)\n',
    bad: 2,
    tests: [["Sam"]],
  },

  /* Write the code */
  {
    k: "write",
    v: "chart",
    t: "Calculations",
    q: "Write a program that asks for the width and height of a rectangle (whole numbers) and prints its area.",
    c: 'width = int(input("Width: "))\nheight = int(input("Height: "))\nprint(width * height)\n',
    tests: [
      ["3", "4"],
      ["10", "2"],
    ],
  },
  {
    k: "write",
    v: "chart",
    t: "Selection",
    q: "Write a program that asks for a mark. It prints Pass if the mark is 40 or more, otherwise it prints Fail.",
    c: 'mark = int(input("Mark: "))\nif mark >= 40:\n    print("Pass")\nelse:\n    print("Fail")\n',
    tests: [["40"], ["39"], ["80"]],
  },
  {
    k: "write",
    v: "chart",
    t: "Count-controlled loops",
    q: "Write a program that asks for a whole number n and prints the numbers from 1 to n, one per line.",
    c: 'n = int(input("n: "))\nfor i in range(1, n + 1):\n    print(i)\n',
    tests: [["3"], ["5"]],
  },
  {
    k: "write",
    v: "chart",
    t: "Condition-controlled loops",
    q: "Write a program that asks for a whole number and uses a while loop to count down from it to 1, one number per line.",
    c: 'n = int(input("Start: "))\nwhile n > 0:\n    print(n)\n    n = n - 1\n',
    tests: [["3"], ["5"]],
  },
  {
    k: "write",
    v: "chart",
    t: "String handling",
    q: "Write a program that asks for a word and prints it backwards.",
    c: 'word = input("Word: ")\nprint(word[::-1])\n',
    tests: [["flow"], ["level"]],
  },

  /* Draw the flowchart */
  {
    k: "draw",
    v: "chart",
    t: "Discount",
    q: "Draw a flowchart that inputs a price. If the price is more than 50 it outputs the price with 10% off (price × 0.9), otherwise it outputs the price unchanged.",
    c: 'price = int(input("Price: "))\nif price > 50:\n    print(price * 0.9)\nelse:\n    print(price)\n',
    tests: [
      { in: ["100"], has: ["90"] },
      { in: ["40"], has: ["40"] },
      { in: ["50"], has: ["50"], not: ["45"] },
    ],
  },
  {
    k: "draw",
    v: "chart",
    t: "Freezing",
    q: 'Draw a flowchart that inputs a temperature. If it is below 0 it outputs "Freezing", otherwise it outputs "Not freezing".',
    c: 'temp = int(input("Temperature: "))\nif temp < 0:\n    print("Freezing")\nelse:\n    print("Not freezing")\n',
    tests: [
      { in: ["-3"], has: ["Freezing"], not: ["not"] },
      { in: ["0"], has: ["Not freezing"] },
      { in: ["12"], has: ["Not freezing"] },
    ],
  },
  {
    k: "draw",
    v: "chart",
    t: "First three multiples",
    q: "Draw a flowchart that inputs a number n and outputs n, 2 × n and 3 × n, one per line.",
    c: 'n = int(input("n: "))\ncount = 1\nwhile count <= 3:\n    print(n * count)\n    count = count + 1\n',
    tests: [
      { in: ["4"], has: ["4", "8", "12"] },
      { in: ["7"], has: ["7", "14", "21"] },
    ],
    h: "You can use three output blocks, or a loop with a counter that goes from 1 to 3.",
  },
  {
    k: "draw",
    v: "chart",
    t: "Even numbers",
    q: "Draw a flowchart that outputs the even numbers 2, 4, 6, 8 and 10, one per line, using a loop.",
    c: "number = 2\nwhile number <= 10:\n    print(number)\n    number = number + 2\n",
    tests: [{ in: [], has: ["2", "4", "6", "8", "10"], not: ["12"] }],
    h: "Start a variable at 2 and add 2 each time round the loop.",
  },
];
PRACTICE_QUESTIONS.push(...MORE_PRACTICE_QUESTIONS);

/** The practice categories, in the order shown, with their names. */
const PRACTICE_CATEGORIES = [
  ["pred", "Predict the output"],
  ["trace", "Trace table"],
  ["flow", "Complete the flowchart"],
  ["draw", "Draw the flowchart"],
  ["fill", "Fill the gap"],
  ["error", "Find the error"],
  ["write", "Write the code"],
];
/** The global numbers of the questions in one category. */
const questionsIn = (kind) =>
  PRACTICE_QUESTIONS.map((question, index) => (question.k == kind ? index : -1)).filter(
    (index) => index >= 0,
  );

/** The open practice question, its correct run, and any files it uses. */
let practiceIndex = -1,
  /** The result of the last Check: { ok, message }, or null. */
  practiceResult = null,
  /** The files a file-handling question starts with. */
  practiceFiles = null;
/** The question's code with the gap line replaced by the given line. */
const gapCode = (question, line) => {
  const lines = question.c.split("\n");
  lines[question.gap - 1] = lines[question.gap - 1].match(/^\s*/)[0] + line;
  return lines.join("\n");
};
/**
 * True if a student's output matches the model answer's. It must have the same number of lines,
 * and each line must contain the expected text as a whole word or number (same capitals), so
 * "Total: 7" matches 7 and "Grade: A" matches A, but "17", "Grade: B" or an extra line do not.
 */
function practiceOutputMatches(actual, want) {
  const clean = (lines) => lines.map((line) => line.trim()).filter(Boolean),
    got = clean(actual),
    expected = clean(want);
  if (got.length != expected.length) return false;
  return expected.every((line, index) => {
    if (got[index] == line) return true;
    const isNumber = /^-?\d+(\.\d+)?$/.test(line),
      escaped = line.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return new RegExp(
      "(?<![\\w.])" +
        (isNumber && line[0] != "-" ? "(?<!-)" : "") +
        escaped +
        (isNumber ? (line.includes(".") ? "0*" : "(\\.0+)?") : "") +
        "(?![\\w]|\\.\\d)",
    ).test(got[index]);
  });
}
/** Runs a Python program quietly with the given inputs and returns its output lines and trace table. Used to mark practice answers. */
function runPracticeProgram(src, inputs, mode, givenCharts) {
  const savedEnv = pyEnv,
    savedTrace = traceTable,
    savedRun = gcseRun,
    savedFiles = FILES;
  FILES = JSON.parse(JSON.stringify(practiceFiles || savedFiles));
  traceTable = { cols: [], rows: [] };
  const printed = [];
  try {
    const charts = givenCharts || codeToCharts(parsePython(src), src).charts;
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
  } catch (error) {
    throw friendlyJsError(error);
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
  practiceResult = ["write", "fill", "error", "flow", "draw"].includes(question.k)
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
    } catch {}
  if (!drew) {
    flow.n = [{ id: "s", t: "gT", tx: "Start", x: 30, y: 40 }];
    flow.e = [];
    flow.cs = {};
    routeCache.k = "";
    draw();
  }
  if (question.k == "flow") {
    /* Empty the chosen blocks and remember their answers. */
    flow.n.forEach((block) => {
      if (block.t[0] == "g" && question.blanks.includes((block.tx || "").trim())) {
        block.answer = block.tx;
        block.tx = "";
        block.blank = true;
      }
    });
    routeCache.k = "";
    draw();
  }
  if (question.k == "draw") {
    /* Start with an empty main program: just Start and End. */
    flow.n = [
      { id: "s", t: "gT", tx: "Start", x: 60, y: 40 },
      { id: "e", t: "gT", e: 1, tx: "End", x: 60, y: 520 },
    ];
    flow.e = [];
    flow.cs = {};
    routeCache.k = "";
    draw();
  }
  if (question.k == "write" || question.k == "flow" || question.k == "draw") {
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
  document.body.classList.toggle(
    "prev",
    ["write", "fill", "error", "flow", "draw"].includes(question.k),
  );
  $("#pbox").hidden = false;
  renderPractice();
  const inCategory = questionsIn(question.k);
  setStatus(
    PRACTICE_CATEGORIES.find(([kind]) => kind == question.k)[1] +
      ": question " +
      (inCategory.indexOf(practiceIndex) + 1) +
      " of " +
      inCategory.length +
      ".",
  );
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
  const inCategory = questionsIn(question.k),
    number = inCategory.indexOf(practiceIndex) + 1;
  let html = `<div class="pcats" role="tablist" aria-label="Question types">${PRACTICE_CATEGORIES.map(([kind, name]) => `<button role="tab" data-k="${kind}" aria-selected="${kind == question.k}"${kind == question.k ? ' class="on"' : ""}>${name} <span class="mut">${questionsIn(kind).length}</span></button>`).join("")}</div><select id="psel" aria-label="Choose a question">${inCategory.map((index, position) => `<option value="${index}"${index == practiceIndex ? " selected" : ""}>${position + 1}. ${escapeHtml(PRACTICE_QUESTIONS[index].t || "")}</option>`).join("")}</select><p class="pq"><b>Q${number}.</b> ${escapeHtml(question.q)}${question.k == "write" ? " <span class='mut'>The flowchart shows one way to do it. Write your Python in the Python box, run it to test it, then press Check.</span>" : question.k == "flow" ? " <span class='mut'>Click a dashed block to type in it. Use Run to try your flowchart, then press Check.</span>" : question.k == "draw" ? " <span class='mut'>Add blocks from the Shapes bar, type in them and join them between Start and End. You can write the blocks in Python or as INPUT / OUTPUT. Use Run to try it, then press Check.</span>" : question.v == "code" && !["fill", "error"].includes(question.k) ? " <span class='mut'>(The program is in the Python box.)</span>" : ""}</p>${(question.k == "flow" || question.k == "draw") && question.h ? `<details class="phint"><summary>Hint</summary>${escapeHtml(question.h)}</details>` : ""}`;
  if (question.k == "write" || question.k == "flow" || question.k == "draw") {
    /* The answer is typed into the Python box or built on the flowchart itself. */
  } else if (question.k == "fill") {
    const lines = question.c.replace(/\n$/, "").split("\n");
    html += `<pre class="pcode">${lines.map((line, index) => (index == question.gap - 1 ? `<span class="ln">${index + 1}</span>${escapeHtml(line.match(/^\s*/)[0])}<input id="pgap" spellcheck="false" autocomplete="off" aria-label="Missing line ${index + 1}" placeholder="type the missing line">` : `<span class="ln">${index + 1}</span>${highlightPython(line).replace(/\n+$/, "")}`)).join("\n")}</pre>`;
  } else if (question.k == "error") {
    html += `<div class="perr"><label>Line <input id="pline" type="number" min="1" inputmode="numeric" aria-label="Line number with the mistake"></label><label class="grow">Corrected line <input id="pfix" spellcheck="false" autocomplete="off" aria-label="Corrected line"></label></div><p class="mut" style="margin:0;font-size:12.5px">The program is in the Python box. You can run it to see what goes wrong.</p>`;
  } else if (question.k == "pred")
    html += `<textarea id="pans" rows="4" spellcheck="false" placeholder="Type the output exactly as it would appear, one line at a time" aria-label="Your predicted output"></textarea>`;
  else {
    const cols = [...result.tr.cols, "OUTPUT"];
    html += `<div class="ptw"><table class="pt"><thead><tr>${cols.map((column) => `<th>${escapeHtml(column == "OUTPUT" ? "Output" : column)}</th>`).join("")}</tr></thead><tbody>${Array.from({ length: Math.max(result.tr.rows.length + 2, 4) }, (row, rowIndex) => `<tr>${cols.map((heading, columnIndex) => `<td><input data-r="${rowIndex}" data-c="${columnIndex}" aria-label="${escapeHtml(heading)} row ${rowIndex + 1}" autocomplete="off"></td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
  }
  html += `<p id="pres" class="pres" hidden></p><div class="pf"><button class="pri" id="pchk">Check</button><button id="pshow">Show answer</button><span class="sp"></span><button id="pprev" aria-label="Previous question">← Previous</button><button id="pnext">Next →</button></div>`;
  $("#pbody").innerHTML = html;
  $("#ptit").textContent =
    PRACTICE_CATEGORIES.find(([kind]) => kind == question.k)[1] +
    " · " +
    number +
    " of " +
    inCategory.length;
  document
    .querySelectorAll(".pcats button")
    .forEach((button) => (button.onclick = () => openPractice(questionsIn(button.dataset.k)[0])));
  $("#psel").onchange = (event) => openPractice(+event.target.value);
  $("#pchk").onclick = checkPractice;
  $("#pshow").onclick = showPracticeAnswer;
  /* Previous and next stay inside the current category. */
  const step = (by) =>
    openPractice(inCategory[(number - 1 + by + inCategory.length) % inCategory.length]);
  $("#pprev").onclick = () => step(-1);
  $("#pnext").onclick = () => step(1);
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
    if (!practiceOutputMatches(actual, want))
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
  if (question.k == "draw") return checkDrawnFlowchart(question);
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
  if (question.k == "flow") {
    if (flow.n.some((block) => block.blank && !(block.tx || "").trim()))
      return showPracticeResult(false, "Fill in every dashed block first.");
    for (const testInputs of question.tests) {
      const want = runPracticeProgram(question.c, testInputs, "code").lines;
      let actual;
      try {
        actual = runPracticeProgram(null, testInputs, "chart", allCharts()).lines;
      } catch (error) {
        const message = (error && error.message) || String(error);
        return showPracticeResult(
          false,
          "❌ " +
            (/more input/.test(message)
              ? "The flowchart asked for more input than this test gives" +
                (testInputs.length ? " (" + testInputs.join(", ") + ")" : "") +
                "."
              : /too long/.test(message)
                ? "The flowchart ran for too long. Is there a loop that never ends?"
                : "The flowchart has a problem: " + message),
        );
      }
      if (!practiceOutputMatches(actual, want))
        return showPracticeResult(
          false,
          "❌ Not quite. When the user types " +
            testInputs.join(", then ") +
            ", your flowchart outputs " +
            (actual.filter((line) => line !== "").length
              ? "“" + actual.join(" / ") + "”"
              : "nothing") +
            ", but it should output “" +
            want.join(" / ") +
            "”.",
        );
    }
    return showPracticeResult(
      true,
      question.tests.length == 1
        ? "✅ Correct! Your flowchart passed the test."
        : "✅ Correct! Your flowchart passed all " + question.tests.length + " tests.",
    );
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
      if (!practiceOutputMatches(actual, want))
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
/** Marks a "Draw the flowchart" question by running the student's flowchart on each test. */
function checkDrawnFlowchart(question) {
  if (!flow.n.some((block) => /^g(P|IO|D|F)$/.test(block.t)))
    return showPracticeResult(false, "Add some blocks between Start and End first.");
  if (flow.n.some((block) => /^g(P|IO|D)$/.test(block.t) && !(block.tx || "").trim()))
    return showPracticeResult(false, "One of your blocks is empty. Click it and type in it.");
  for (const test of question.tests) {
    let lines;
    try {
      lines = runPracticeProgram(null, test.in, "chart", allCharts()).lines;
    } catch (error) {
      const message = (error && error.message) || String(error);
      return showPracticeResult(
        false,
        "❌ " +
          (/more input/.test(message)
            ? "Your flowchart asked for more input than this test gives" +
              (test.in.length ? " (" + test.in.join(", ") + ")" : "") +
              "."
            : /too long/.test(message)
              ? "Your flowchart ran for too long. Is there a loop that never ends?"
              : "Your flowchart has a problem: " + message),
      );
    }
    const output = lines.join("\n");
    if (
      !outputHas(output, test.has, false) ||
      (test.not || []).some((word) => outputHas(output, [word], false))
    )
      return showPracticeResult(
        false,
        "❌ Not quite. " +
          (test.in.length ? "When the user types " + test.in.join(", then ") + ", y" : "Y") +
          "our flowchart outputs " +
          (output.trim() ? "“" + output.trim().replace(/\n/g, " / ") + "”" : "nothing") +
          ", but it should output " +
          test.has.map((word) => "“" + word + "”").join(", ") +
          ".",
      );
  }
  return showPracticeResult(
    true,
    question.tests.length == 1
      ? "✅ Correct! Your flowchart passed the test."
      : "✅ Correct! Your flowchart passed all " + question.tests.length + " tests.",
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
  if (question.k == "draw") {
    codeToCanvas(question.c, parsePython(question.c));
    return showPracticeResult(true, "Here’s one way to draw it. Run it to see it work.");
  }
  if (question.k == "flow") {
    flow.n.forEach((block) => block.blank && (block.tx = block.answer));
    routeCache.k = "";
    draw();
    return showPracticeResult(
      true,
      "Here are the missing blocks. Run the flowchart to see it work.",
    );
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

/* Practice button: opens or closes practice mode. */
$("#prb").onclick = () => (practiceIndex < 0 ? openPractice(0) : closePractice());
/* The ✕ on the practice panel. */
$("#pcl").onclick = closePractice;
