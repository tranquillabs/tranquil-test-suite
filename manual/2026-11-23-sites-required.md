# Manual tests: `sites=` required (`03b-book/sites-required`)

What to try by hand before branch 3b is committed. A script whose header grants the browser
(`tabs`, `forms`, `page-js`, `submit` or `browser`) must now say where with `sites=`. Without it the
script is refused before it runs. `sites=*` is the explicit way to allow any web page, and it goes
on its own. Plan: `~/Documents/Tranquil/Plans/2026-11-23-workbooks-step-3.md`, branch 3b.

Everything here is in **Tranquil Studio**, started with `yarn start` in tranquil-client.

## Setup

- [ ] **Window: Reload** (⌃⌥⌘L), so the changed package code loads.
- [ ] Save this as `~/Desktop/sites-check.ts`, outside the repos, and open it in Tranquil Studio:

  ```ts
  // Tranquil automation. Rules for writing and changing it: ~/.tranquil/llm/writing-automations.md
  // Names the page showing beside it, without changing anything.
  // @permissions tabs
  import { tabs, ui } from "tranquil/automation";

  const tab = await tabs.active();
  await ui.notify(`Acting on: ${await tab.title()}`);
  ```

- [ ] Press **⌘T** for a new browser tab and go to `https://example.com`. With that tab active,
  palette **Pane: Split Right And Move Active Item**: example.com shows on the right,
  `sites-check.ts` on the left.
- [ ] **Open the Runs panel:** palette, **SDK: Toggle Runs Panel**.

## 1. No `sites=` is refused before the run

- [ ] Click into `sites-check.ts` and press **⌘⇧R**.
- [ ] No permissions prompt. An error notification, **Bad permissions header in sites-check.ts**,
  says `@permissions grants the browser but no sites=: add the sites it works on
  (sites=example.com) or sites=* for any web page`.
- [ ] Click its **Show Runs** button: the run is listed as **failed**, with the same message.

## 2. `*` with a site is refused as ambiguous

- [ ] Change the header line to `// @permissions tabs sites=*,example.com`, save, and press
  **⌘⇧R**.
- [ ] The error notification says `@permissions sites=*,example.com is ambiguous: write sites=* for
  any web page, or only the sites it works on`.

## 3. `sites=*` runs on any web page

- [ ] Change the header line to `// @permissions tabs sites=*`, save, and press **⌘⇧R**.
- [ ] The permissions prompt has the line **On any web page (sites=*)**. Approve it.
- [ ] A notification says **Acting on: Example Domain**.
- [ ] In the example.com tab, go to `https://www.iana.org/`. Click into `sites-check.ts` and press
  **⌘⇧R**: no prompt this time, and the notification names the iana.org page's title.

## 4. Named sites still refuse other sites

- [ ] Change the header line to `// @permissions tabs sites=example.com`, save, and press **⌘⇧R**
  (iana.org still showing on the right).
- [ ] The permissions prompt appears again, since the grant changed, with **Only on these sites:
  example.com**. Approve it.
- [ ] The run **failed**: its output in the Runs panel includes `tab.title(): this script may act
  only on example.com, and the page is on www.iana.org.`
- [ ] Go back to `https://example.com` in the right-hand tab, click into `sites-check.ts` and press
  **⌘⇧R**: **Acting on: Example Domain**.

## 5. The examples run as their READMEs say

- [ ] **File > Open…**
  `~/Documents/Tranquil/Repos/tranquil-examples/count-elements/count-elements.ts`, click into it
  (example.com still showing on the right) and press **⌘⇧R**.
- [ ] The permissions prompt appears again, since the header gained `sites=*`, with **On any web
  page (sites=*)**. Approve it: **This page has 2 paragraph(s).**
- [ ] **File > Open…** `~/Documents/Tranquil/Repos/tranquil-examples/fetch-titles/fetch-titles.ts`
  and press **⌘⇧R**.
- [ ] The prompt says **Only on these sites: example.com, example.org, example.net**. Approve it:
  `titles.tsv` opens with three rows, one per site.

## 6. Map Custom Parts still runs

- [ ] In a terminal, `cd ~/Documents/Tranquil/Repos/tranquil-test-suite && deno task
  serve:fixtures`, and leave it running.
- [ ] In the right-hand tab, go to `http://localhost:8710/forms/select.html?parts`, and click inside
  the page.
- [ ] Palette **SDK: Map Custom Parts**. The first time on this branch, the permissions prompt
  appears, since the built-in script's header gained `sites=*`, with **On any web page
  (sites=\*)**. Approve it. Later runs don't ask again.
- [ ] A new untitled tab opens in the pane that has focus. It starts with the comment `// Custom
  parts for localhost, drafted by SDK: Map Custom Parts.` and holds
  `import type { CustomPartsMap } from "tranquil/automation";` and
  `export const customParts: CustomPartsMap = {` with an `open:` line. On this untouched page
  the fields are empty, so `value` is listed under **Not mapped**, which is correct.
- [ ] The untitled tab scrolls, down to the fields' markup at the end of the draft (about 110
  lines). It didn't before: the editor grew to the height of its text and the pane cut it off.
- [ ] No error notification, and the Runs panel lists `map-custom-parts.ts` as **succeeded**.
- [ ] Close the untitled tab without saving. If it opened in front of the page, running the
  command again before closing it fails with `tabs.active(): no web page was showing when the run
  started`, which is 3a's rule and not a fault.
- [ ] Stop the fixture server with ⌃C. If `deno.lock` shows as changed, discard it.

## 7. Pane controls after a first save

Not part of `sites=`; found while setting up this checklist. A tab's pane controls didn't appear
when a new file was first saved as `.ts`, only after reopening it or reloading the window.

- [ ] Press **⌘N** for a new untitled file: no pane controls on its tab bar.
- [ ] Press **⌘S** and save it as `~/Desktop/controls-check.ts`.
- [ ] Right away, without reopening or reloading, the tab bar shows the three automation buttons:
  run, the runs panel toggle and debug.
- [ ] Press **⌘N** again and save it as `~/Desktop/controls-check.md`: the Markdown preview toggle
  appears right away.
- [ ] With `controls-check.ts` active, press **⌘⇧S** (Save As) and save it as
  `~/Desktop/controls-check.txt`: its automation buttons go away.

## Cleanup

- [ ] Delete `~/Desktop/sites-check.ts`, and `controls-check.ts`, `controls-check.md` and
  `controls-check.txt` from the Desktop.
- [ ] Delete `~/Documents/Tranquil/Repos/tranquil-examples/fetch-titles/titles.tsv`.
- [ ] Close the extra browser tabs and panes.
