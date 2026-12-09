# Manual tests: workbook templates (`05-book/templates`)

What to try by hand before step 5 is committed. A workbook whose front matter has
`template: true` is a template: its view shows a New Workbook form, one field per input it
declares, and its steps don't run. The form makes a new workbook from it, with the answers
filled in, a data folder and an `inputs.json`, and leaves the template as it was. Each workbook
says which template it was made from, and when that template has changed since. **Workbook:
New** in the palette lists the project's templates. Plan:
`~/Documents/Tranquil/Plans/2026-11-02-workbooks.md`, step 5.

Everything here is in **Tranquil Studio**, started with `yarn start` in tranquil-client.

## Setup

- [ ] **Window: Reload** (⌃⌥⌘L), so the changed package code loads.
- [ ] Work on a fresh copy. In a terminal:
  `rm -rf ~/Desktop/workbooks-templates && cp -R ~/Documents/Tranquil/Repos/tranquil-test-suite/fixtures/workbooks ~/Desktop/workbooks-templates`
- [ ] **File > Add Project Folder…** `~/Desktop/workbooks-templates`, and expand it in the file
  explorer. **Workbook: New** looks for templates in the project's folders.
- [ ] **If this checklist was run before:** run the palette's **SDK: Revoke All Permissions**,
  so the step in section 5 asks for approval again.

## 1. A template shows its form, and its steps don't run

- [ ] Double-click `new-task.workbook.md` in the file explorer. At the top is a box, **This is a
  template**, with three fields and a **New Workbook** button:
  - **Customer name**, empty, marked with a red `*`;
  - **Priority**, a list offering **low** and **high**, with **high** chosen;
  - **Note**, empty.
- [ ] Each of the three fields has a thin outline, so you can see where it is, and ends inside
  the box, level with the others. Click in one: its outline takes the theme's accent color.
- [ ] The heading under it reads `New task: {{customer}}`, with the braces showing.
- [ ] The card for `scripts/reads-inputs.ts` shows **reads files** and its **source**, and has no
  **Run** and no **Ask about this step** button.
- [ ] There is no message box at the bottom of the tab.
- [ ] Click the checkbox beside **Check the answers above**: it doesn't tick.

## 2. Typing in the fields

- [ ] Click in **Customer name** and type `Acme Ltdd`. Press **Backspace**: it reads `Acme Ltd`.
- [ ] Press **←** three times and type `X`: it reads `Acme XLtd`. Press **⌘A** and type `Acme`:
  the field holds only `Acme`.
- [ ] Press **⌘A**, **⌘C**, then **Tab** twice: focus goes to **Priority**, then **Note**. Press
  **⌘V**: **Note** reads `Acme`. Press **⇧Tab** twice: focus is back in **Customer name**.
- [ ] With the cursor in a field, press **⌘⇧P**: the command palette opens. Press **Esc**.

## 3. A missing answer is refused

- [ ] Clear **Customer name** and click **New Workbook**. Beside the button it says **Customer
  name is required.** No file appears in the file explorer.

## 4. Making a workbook

- [ ] Type `Acme` in **Customer name**, choose **low** in **Priority**, set **Note** to `first`,
  and click **New Workbook**.
- [ ] A new tab opens in front, named for today's date and the customer, such as
  `2026-12-07-Acme.workbook.md`. It is the rendered workbook, with a pencil pane control.
- [ ] At its top: **Made from new-task · template unchanged**. Its heading is **New task: Acme**,
  and its text says the customer is Acme, the priority is low, with today's date and the time, and
  **Note: first**.
- [ ] In the file explorer, beside the new file, is a folder of the same name holding
  `inputs.json`. Double-click it: it holds `customer`, `priority` and `note` with your answers.
- [ ] Click the pencil, **Edit Workbook**, on the new workbook. Its front matter has `from:`,
  `from-hash:`, `customer:`, `priority:` and `note:`, and no `template:`, `name:` or `inputs:`.
  Click **Show Workbook**.
- [ ] Go back to the `new-task.workbook.md` tab: it is still open, still a template, and its
  heading still reads `New task: {{customer}}`. Its fields are back as they started.

## 5. The new workbook's step runs

- [ ] In the Acme workbook, click **Run** on `scripts/reads-inputs.ts`. A yellow box asks for
  permission to read files. Click **Approve and Run**. The output is **ok**, with:

  ```text
  customer: Acme
  priority: low
  note: first
  ```

## 6. A name already taken

- [ ] In the template's tab, type `Acme` in **Customer name** again and press **Enter**. The new
  workbook's name ends in `-Acme-2.workbook.md`, with its own `-Acme-2` folder.

## 7. Workbook: New

- [ ] Palette **Workbook: New**. A panel opens with a field, the cursor in it, and a list under
  it holding **new-task** and, under that name, `new-task.workbook.md`. (Templates in your other
  project folders are listed too.) Press **Esc**: the panel closes and nothing opens.
- [ ] **Workbook: New** again. Type `zzz`: the list is replaced by **No template matches.**
  Clear the field and type `new-t`: **new-task** is listed and highlighted. With more than one
  row, **↓** and **↑** move the highlight.
- [ ] Press **Enter**: the panel closes and the template's tab comes to the front, with its
  form.
- [ ] **Workbook: New** once more, and click anywhere outside the panel: it closes.

## 8. The template changes

- [ ] In the template's tab, click the pencil, add a line of text anywhere below the front
  matter, save (**⌘S**), and click **Show Workbook**.
- [ ] Go to the first Acme workbook's tab. Its top now has a yellow box: **Made from new-task.
  The template has changed since this workbook was made.**, with **Open template**. Click it:
  the template's tab comes to the front.
- [ ] Make one more workbook from the template, with any customer name. It says **template
  unchanged**: it was made from the template as it is now.
- [ ] In the file explorer, delete `new-task.workbook.md`. The Acme workbook's top line reads
  **Made from new-task, which is no longer there.**
- [ ] **Workbook: New** again: **new-task** from `workbooks-templates` is no longer listed. If
  none of your project folders holds a template, a notice says **No workbook templates in this
  project**.

## Cleanup

- [ ] Close the tabs this opened. Right-click `workbooks-templates` in the file explorer and
  choose **Remove Project Folder**.
- [ ] Delete `~/Desktop/workbooks-templates`.
