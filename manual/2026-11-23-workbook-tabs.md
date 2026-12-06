# Manual tests: workbook tabs (`03c-book/workbook-tabs`)

What to try by hand before branch 3c is committed. A workbook's browser steps now work in the pane
to the workbook's right: a step's card opens its page there, offers Run only while a page it may
act on shows there, and the run acts on that tab. A workbook tab also has two modes, Agent (the
rendered workbook) and Edit (its Markdown), swapped by one pane control. Plan:
`~/Documents/Tranquil/Plans/2026-11-23-workbooks-step-3.md`, branch 3c.

Everything here is in **Tranquil Studio**, started with `yarn start` in tranquil-client.

## Setup

- [ ] **Window: Reload** (⌃⌥⌘L), so the changed package code loads.
- [ ] Each run writes its output into the workbook, so work on a copy. In a terminal:
  `cp -R ~/Documents/Tranquil/Repos/tranquil-test-suite/fixtures/workbooks ~/Desktop/workbooks-check`
- [ ] In another terminal, `cd ~/Documents/Tranquil/Repos/tranquil-test-suite && deno task
  serve:fixtures`, and leave it running.
- [ ] Close every browser tab and extra pane, so the window has one pane.
- [ ] **File > Open…** `~/Desktop/workbooks-check/sample.workbook.md`.

## 1. Opening a workbook opens nothing else

- [ ] The workbook opens as the rendered view, in one pane. No browser tab and no second pane
  appear.

## 2. Edit and Agent modes

- [ ] The workbook's tab bar has one pane control, a pencil, titled **Edit Workbook**. Click it.
- [ ] The same tab, in the same place, now shows the file's Markdown in a text editor. Its pane
  control is now the preview icon, titled **Show Workbook**, and there is no **Toggle Markdown
  Preview** control beside it.
- [ ] Type a character anywhere, without saving, and click **Show Workbook**. Tranquil asks whether
  to save. Choose **Cancel**: the editor stays in front, with your change.
- [ ] Click **Show Workbook** again and choose **Don't Save**: the rendered workbook is back, in
  the same place, without the change.
- [ ] Click **Edit Workbook**, then **Window: Reload** (⌃⌥⌘L): the tab is still the Markdown
  editor. Click **Show Workbook** to go back.

## 3. A step with no browser grant runs with nothing to its right

- [ ] Under **1. A step that needs no permissions**, the card has no Open button. Click **Run**:
  an output appears under it, **hello.ts · ok**.
- [ ] Under **5. A step that hands back a table**, click **Run**: a table of two customers.

## 4. A browser step opens its site to the right

- [ ] Under **2. A step that reads web pages**, the card has an **Open example.com** button.
  **Run** is greyed out, and the card says **This step uses the browser. Open its page with the
  button above.**
- [ ] Click **Open example.com**. The window splits: example.com opens to the workbook's right.
  The workbook keeps focus (its tab stays highlighted as the active one).
- [ ] **Run** is now enabled and the message is gone. Click **Run** and approve the permissions
  prompt (**Only on these sites: example.com**). The output says **0 fields on the page**.
- [ ] Click **Open example.com** again: no second tab opens.

## 5. Run follows the page to the right

- [ ] In the right-hand tab, go to `https://www.iana.org/`. Back in the workbook, step 2's **Run**
  is greyed out, and the card says **This step works on example.com. Open it with the button
  above.**
- [ ] Press **⌘T** with the right-hand pane focused, for a blank browser tab there. Step 2's
  **Run** stays greyed out, with the same message.
- [ ] Click **Open example.com**: the example.com tab comes back to the front of the right-hand
  pane (still no new tab if you left it open; a new one if you navigated it away), and **Run** is
  enabled.

## 6. A step that names its page

- [ ] Under **3. A step that names its page**, the button is **Open
  localhost:8710/forms/text.html**. Click it: that page opens in the right-hand pane, beside the
  other tabs there.
- [ ] Click **Run** and approve the prompt (**Only on these sites: localhost**). The output starts
  with the page's title and a number of fields.
- [ ] Step 2's **Run** is greyed out again, since the page in front on the right is now on
  localhost.
- [ ] Under **Steps that must not run**, the card for `scripts/reads-pages.ts` with
  `page=https://example.org/` has no Open button and says **This step's page is on example.org,
  and its script may act only on example.com.** Its **Run** is greyed out.

## 7. A step acts on the right-hand tab, wherever focus was

- [ ] Click into the right-hand pane and bring the example.com tab to the front. Then open
  `https://example.org/` in a new tab in the **left** pane (click the workbook's pane, **⌘T**,
  type the address). The workbook is now behind it: click the workbook's tab to bring it back.
- [ ] Run step 2. The output is example.com's (**0 fields on the page**), and the Runs panel's
  actions for this run are on `example.com`, not `example.org`.

## 8. A tab the script opens lands on the right

- [ ] With example.com in front on the right, under **4. A step that opens a second page** click
  **Run** and approve the prompt (**Only on these sites: example.com, example.org**).
- [ ] example.org opens as a new tab in the **right-hand** pane and comes to the front. The
  workbook keeps focus.
- [ ] The output says **Opened https://example.org/** and counts the tabs to the workbook's
  right, not the example.org tab in the left pane.

## 9. The split survives a reload

- [ ] **Window: Reload** (⌃⌥⌘L). The workbook is still on the left and the browser tabs on the
  right, and the cards' Open buttons and Run follow the page in front on the right as before.

## Cleanup

- [ ] Stop the fixture server with ⌃C. If `deno.lock` shows as changed, discard it.
- [ ] Close the browser tabs and the right-hand pane.
- [ ] Delete `~/Desktop/workbooks-check`.
