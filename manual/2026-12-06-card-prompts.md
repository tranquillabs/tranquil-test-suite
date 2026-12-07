# Manual tests: prompts and notices in the run card (`04-book/card-prompts`)

What to try by hand before step 4 is committed. What a workbook step's run asks you (the
permissions prompt, a script's `ui.confirm`) and tells you (`ui.notify`) now shows in the step's
card, where it used to be a toast. A question you can't see is brought into view. Every
`ui.confirm` now leaves its question and answer in the run's output. Runs started any other way
keep their toasts. Plan: `~/Documents/Tranquil/Plans/2026-11-02-workbooks.md`, step 4.

Everything here is in **Tranquil Studio**, started with `yarn start` in tranquil-client.

## Setup

- [ ] **Window: Reload** (⌃⌥⌘L), so the changed package code loads.
- [ ] Work on a fresh copy, so none of its scripts is approved yet. In a terminal:
  `rm -rf ~/Desktop/workbooks-prompts && cp -R ~/Documents/Tranquil/Repos/tranquil-test-suite/fixtures/workbooks ~/Desktop/workbooks-prompts`
- [ ] **If this checklist was run before:** an approval is kept by the script's path, and
  outlives the folder, so the steps below would run without asking. Forget the old approvals
  with the palette's **SDK: Revoke All Permissions**. Every script of yours then asks once more
  on its next run.
- [ ] Close every browser tab and extra pane, so the window has one pane.
- [ ] **File > Open…** `~/Desktop/workbooks-prompts/sample.workbook.md`.

## 1. The permissions prompt is in the card

- [ ] Under **7. A step that needs your approval**, click **Run**. The card shows a yellow box
  below its header: **Automation requests extra permissions**, then **reads-plan.ts declares:**
  and a line starting **Read files at:**, with **Approve and Run** and **Cancel** buttons. No
  toast appears in the corner. Run reads **Starting…**.
- [ ] Click **Cancel**. The box goes, and an output appears under the step: **not started**, with
  **Permissions not approved**.
- [ ] Click **Run** again, then **Approve and Run**. The output is **ok**, with
  **The plan has 2 steps**.
- [ ] Click **Run** a third time: it runs without asking.

## 2. A script's question is in the card, and its answer is on record

- [ ] Under **8. A step that asks before it acts**, click **Run** and wait. After three seconds
  the card shows a yellow box: **asks-first.ts asks:**, then
  `Send the **sample** order to <b>Acme</b>?` exactly as typed here (no bold), then
  **(No answer in 20 s counts as Deny.)**, with **Allow** and **Deny**. No toast appears.
- [ ] Click **Allow**. The box goes, and a green line appears in the card:
  `Sent the [sample](https://example.com) order`, as typed (not a link). No toast appears.
- [ ] About three seconds later the output appears and the green line goes. The output holds
  these three lines:

  ```text
  Asked: Send the **sample** order to <b>Acme</b>?
  Answer: allowed
  Sent the [sample](https://example.com) order
  ```

- [ ] **Run** again and click **Deny**. A line **Nothing was sent** shows in the card, and the
  output then has **Answer: not allowed**.
- [ ] **Run** again and don't answer. Twenty seconds after the question appears it goes by
  itself, and the output has **Answer: not allowed**.

## 3. A question you can't see is brought into view

- [ ] Click **Run** on step 8, and at once scroll to the top of the workbook, so the card is out
  of sight. When the question arrives, the workbook scrolls back so the yellow box shows. Answer
  it either way.
- [ ] Click **Run** on step 8, and at once press **⌘N**, for an untitled tab in front of the
  workbook. When the question arrives, the workbook's tab comes back to the front, showing the
  question. Answer it, then close the untitled tab.

## 4. A failing step raises no toast

- [ ] Under **6. A step that fails**, click **Run**. The output is **failed**, with
  **This step fails on purpose**. No **Automation failed** toast appears.

## 5. A browser step asks in its card too

- [ ] Under **2. A step that reads web pages**, click **Open example.com**, then **Run**. The
  card's yellow box lists **Only on these sites: example.com**. Click **Approve and Run**: the
  step runs, and no toast appears.

## 6. Closing the workbook answers no

- [ ] Click **Run** on step 8, and within three seconds close the workbook's tab. Wait ten
  seconds, then open `~/Desktop/workbooks-prompts/sample.workbook.md` again. Step 8's output has
  **Answer: not allowed**, and no toast asked the question.

## 7. Outside a workbook, toasts as before

- [ ] **File > Open…** `~/Desktop/workbooks-prompts/scripts/asks-first.ts`, and with it focused
  press **⌘⇧R**. After three seconds a toast asks **asks-first.ts asks:** with **Allow** and
  **Deny**. Click **Allow**: a second toast says
  `Sent the [sample](https://example.com) order`, as typed.
- [ ] Palette **SDK: Toggle Runs Panel**: that run's output has the **Asked:** and
  **Answer: allowed** lines.

## Cleanup

- [ ] Close the browser tab, the right-hand pane and the script's tab.
- [ ] Delete `~/Desktop/workbooks-prompts`.
