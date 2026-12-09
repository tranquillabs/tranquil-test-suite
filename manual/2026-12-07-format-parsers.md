# Manual tests: the workbook format on parsers (`05b-book/format-parsers`)

What to try by hand before this branch is committed. A workbook is now parsed once, by a
Markdown parser, and its front matter is read by a YAML library; the view draws the same parse
(ADR-0033). Nothing should look or behave differently, except where section 3 says so. So this
checklist is mostly "the same as before", on a workbook that uses every kind of block.

Everything here is in **Tranquil Studio**, started with `yarn start` in tranquil-client.

## Setup

- [ ] **Window: Reload** (⌃⌥⌘L), so the changed package code loads.
- [ ] Work on a fresh copy. In a terminal:
  `rm -rf ~/Desktop/workbooks-parsers && cp -R ~/Documents/Tranquil/Repos/tranquil-test-suite/fixtures/workbooks ~/Desktop/workbooks-parsers`
- [ ] **File > Add Project Folder…** `~/Desktop/workbooks-parsers`.
- [ ] Double-click `sample.workbook.md` in the file explorer.

## 1. The sample workbook draws as before

- [ ] The title is **Sample workbook**. Headings, paragraphs, bold text and `code` read as
  before, and nothing from the front matter (`rules: …`) shows.
- [ ] A box at the top says **This workbook has problems**, with exactly two lines. Both are
  meant: the sample's last two steps are written wrongly on purpose.
  - **line 96: this run block has no step id. Write one after "run", as in "run read-form".**
  - **line 100: step id "hello" is already used on line 13**
- [ ] Each numbered step has its run card, with the script's path, its permissions and
  **Run**. The steps under **Steps that must not run** each say why they can't, as before.
- [ ] Under **Blocks that only Tranquil may write**, the hand-typed output and message show as
  plain boxes labelled **not written by Tranquil**.
- [ ] Under **9. Data a step wrote**, `data/plan.json` shows as a one-line row that opens, and
  `data/not-written-yet.json` says **not written yet**.

## 2. Running, ticking and messaging still write the file

- [ ] Click **Run** on **1. A step that needs no permissions**. An output appears directly under
  the step: **ok**, with **hello from a workbook step**.
- [ ] Click **Run** on it again: the output is replaced, not added to.
- [ ] Tick a checkbox in the workbook. It stays ticked. Untick it.
- [ ] Click in the box at the bottom and type `hix`. Press **Backspace**: it reads `hi`. Press
  **←**, then **Delete** (fn-Backspace): it reads `h`.
- [ ] Type a message in the box at the bottom and send it (⌘↩). It appears at the end of the
  workbook as **You**, open.
- [ ] Click **Ask about this step** on step 1, send a message: it appears under that step's
  output, not at the end.
- [ ] Click the pencil, **Edit Workbook**. The file's text is as you would expect: your output,
  messages and tick are the only changes, and every other line is as it was. Click **Show
  Workbook**.

## 3. What reads differently on purpose

- [ ] In Edit mode, add these lines at the end of the file, save (⌘S), and click **Show
  Workbook**:

  ````text
  <div>
  ```run inside-html
  scripts/hello.ts
  ```
  </div>
  ````

  No run card appears for it: a fence inside an HTML block is that block's text. (Before, it
  was a step.)
- [ ] Click the pencil, **Edit Workbook**. The file starts with these three lines:

  ```text
  ---
  rules: ~/.tranquil/llm/workbooks.md
  ---
  ```

  Replace line 2, the whole line, so the file starts:

  ```text
  ---
  rules: [unclosed
  ---
  ```

- [ ] Save (⌘S) and click **Show Workbook**. The problems box at the top gains a line starting
  **front matter, line 2:**. The rest of the workbook still draws.
- [ ] Click the pencil again, put line 2 back to `rules: ~/.tranquil/llm/workbooks.md`, save, and
  click **Show Workbook**. That line is gone from the box.

## 4. A template's comments survive

- [ ] Double-click `new-task.workbook.md`. It is a template: its form's three fields each have a
  thin outline and end inside the box. What you type in the form is never written into this
  file; it goes into the new workbook made from it.
- [ ] Type `Acme` in **Customer name** and click **New Workbook**, the button under the fields. A
  new tab opens in front, named for today's date and `Acme`, such as
  `2026-12-09-Acme.workbook.md`.
- [ ] In that new tab, not the template's, click the pencil. Its front matter starts with the comment
  `# Where an LLM working in this workbook finds its guide.`, then `rules:`, `from:`,
  `from-hash:`, `customer: Acme`, `priority: high` and `note: ""`. There is no `template:`, `name:`
  or `inputs:`. Click **Show Workbook**.
- [ ] Go back to the template's tab. **Customer name** is empty again (`required: true` in the
  template only means it must be filled in; it is not a value). Type the word `true` in it, as
  if that were the customer's name, and click **New Workbook**.
- [ ] In the new tab, click the pencil. The line reads `customer: "true"`, in quotes, so it reads
  back as the text you typed and not as yes. The workbook's heading is **New task: true**.

## 5. A workbook sets how much of an output it keeps

- [ ] In `sample.workbook.md`, click the pencil and insert `output-limit: 20` as line 3, so the
  file starts:

  ```text
  ---
  rules: ~/.tranquil/llm/workbooks.md
  output-limit: 20
  ---
  ```

  Save (⌘S) and click **Show Workbook**. The problems box still has only its two lines from
  section 1.
- [ ] Click **Run** on step 1. Its output is now cut: it keeps a little of its start and more
  of its end, with a line between them that says how many characters were cut.
- [ ] Click the pencil, change line 3 to `output-limit: lots`, save, and click **Show Workbook**.
  The problems box gains the line **output-limit: must be a whole number of characters above
  zero. Using 16000.** Run step 1 again: its output is whole.
- [ ] Click the pencil, delete line 3, save, and click **Show Workbook**. That line is gone from
  the box.

## 6. Step 5's checklist, on this code

- [ ] Run [2026-12-07-templates.md](2026-12-07-templates.md) from its Setup. Everything in it
  should hold as written.

## Cleanup

- [ ] Close the tabs this opened. Right-click `workbooks-parsers` in the file explorer and
  choose **Remove Project Folder**.
- [ ] Delete `~/Desktop/workbooks-parsers`.
