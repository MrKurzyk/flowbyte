# FlowByte

A free, browser-based flowchart editor for KS3 and GCSE Computer Science.

**Use it here: https://sjk42.github.io/flowbyte/**

Students build flowcharts, run them, and watch what they do. It works on school computers and tablets, with nothing to install, no accounts and no data collection.

## What it does

### KS3 Mimics

Students control animated real-life systems with flowcharts, in the style of Flowol.

- **9 mimics:** lighthouse, pedestrian crossing, greenhouse, car park barrier, automatic doors, burglar alarm, washing machine, lift and level crossing.
- **Challenges for every mimic:**
  - 5 main challenges that build up step by step.
  - Bonus challenges using subprograms.
  - "Fix the bug" tasks with a broken flowchart to repair.
- **Automatic marking:** "Check my answer" runs the flowchart in a quick test, explains what's wrong and highlights the blocks to look at.
- **Check button:** finds logic mistakes and anything that would stop the flowchart running.
- **Advanced shapes:** subprograms and variables for students who are ready for them.

### GCSE Python (OCR J277)

- **Two-way conversion:** write Python and see it as a flowchart, or build a flowchart and get the Python.
- **OCR Exam Reference Language:** view the program as OCR ERL, or show Python and ERL side by side.
- **Running programs:** step through programs with a live trace table and console.
- **Supported Python:** `input`/`print`, selection, loops, functions, lists, string methods, `random`/`math`/`time`, and text files (`open`, read/write/append) in a pretend file area.
- **Practice questions in six categories:**
  - Predict the output.
  - Trace table.
  - Complete the flowchart.
  - Fill the gap.
  - Find the error.
  - Write the code.

  The practice questions are original, written in the style of J277 exam questions.

### Everywhere

- **Save link:** puts the whole flowchart into a link. Students can paste it into a document or hand it in, and opening the link loads the work again.
- **Copy image:** copies a clean light-mode picture of the flowchart for worksheets and books.
- **Display:** dark mode by default, with a light mode switch.
- **Editing:** undo and redo, zoom, and Tidy up.
- **Touch:** works on touch screens.
- **Built-in guide:** the ⓘ button opens a short guide for teachers.

## Privacy

FlowByte runs entirely in the browser:

- Nothing is saved on the device (no cookies or local storage).
- Nothing is sent to a server.
- Work is kept only in save links, which the student chooses to copy.
- The app makes no sound.

## Teacher features

- **Teacher answer:** each challenge has a "Teacher answer" button that loads a model answer, locked behind a teacher code.
- **Task links:** a teacher can create a link that opens a chosen mimic with a chosen challenge and a message for the class.

## Running it yourself

There is no build step and there are no dependencies. Either:

- open `index.html` in a browser, or
- host the folder on any static web host (this repo uses GitHub Pages).

## Code layout

```
index.html   page layout: home screen, toolbars, canvas and side panels
style.css    all styling, including light and dark themes
favicon.*    browser tab icons
js/          the app, split into numbered files by job
```

The files in `js/` are plain scripts that share one global scope, so they must load in number order. The order is set by the `<script>` tags at the bottom of `index.html`.

| File | What it does |
| --- | --- |
| `01-setup-and-mimics.js` | Shared setup and the mimic definitions (pictures, inputs, outputs) |
| `02-ks3-editor.js` | Drawing blocks and arrows, editing, the block popup |
| `03-ks3-mimic-and-run.js` | Animating the mimic and running KS3 flowcharts |
| `04-save-links.js` | Save links: compressing a flowchart into a link and loading it back |
| `05-touch.js` | Touch screen support |
| `06-challenge-checks.js` | Automatic challenge marking (runs flowcharts in "virtual time") |
| `07-ocr-erl.js` | Converting Python to OCR Exam Reference Language |
| `08-practice.js` | GCSE practice questions |
| `09-files-and-tasks.js` | The pretend file area and teacher task links |
| `10-answers-and-bugs.js` | Model answers and the "Fix the bug" flowcharts |
| `11-check.js` | The Check button |
| `12-copy-image.js` | Copy image |
| `13-python-parser.js` | Reading Python code |
| `14-python-values.js` | Python values, built-in functions and modules |
| `15-python-interpreter.js` | Running Python |
| `16-gcse-conversion.js` | Converting between Python and flowcharts |
| `17-gcse-run.js` | Running GCSE flowcharts, the trace table and console |
| `18-gcse-mode.js` | Switching between KS3 and GCSE |
| `19-shapes-and-lines.js` | Adding shapes from the toolbar, and line jumps where arrows cross |
| `20-theme.js` | Light and dark mode |
| `21-challenges-panel.js` | The challenges panel |
| `22-zoom-and-undo.js` | Zoom and undo/redo |
| `23-home-and-start.js` | The home screen and starting the app |

## Licence

All rights reserved by the author unless a licence is added to this repository.
