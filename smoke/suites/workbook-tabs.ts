// A workbook's browser steps work in the pane to its right (workbooks step 3c), through the real
// run card and the real runner:
//   - a browser step's card opens its page beside the workbook, without taking focus, and offers
//     Run only once a page its script may act on shows there;
//   - the run acts on that tab, and a tab the script opens lands in the same pane, in front, with
//     focus still on the workbook; tabs.all() sees that pane's tabs only;
//   - the pane control swaps the workbook tab to its Markdown (Edit) and back (Agent) in place,
//     and the Markdown preview control stays off a workbook's editor;
//   - in the file explorer a workbook has its own icon, which its tab shows too, and no Markdown
//     Preview item in its context menu.
import { assert, assertEquals, assertStringIncludes } from "@std/assert";
import type { Cdp } from "../lib/cdp.ts";
import { serveFixtures } from "../lib/fixture-server.ts";
import { approve } from "../lib/sdk.ts";
import { closeTabs, workbookCards } from "../lib/workbook.ts";

const HEADER = "// Tranquil automation. Rules for writing and changing it: ~/.tranquil/llm/writing-automations.md\n";

/** What the suite reads of the window: each center pane's tabs, and which pane has focus. */
type Layout = { panes: { items: string[]; active: string }[]; activePane: number };

export async function workbookTabs(cdp: Cdp): Promise<void> {
  const server = serveFixtures();
  const dir = await Deno.makeTempDir({ prefix: "tq-workbook-tabs-" });
  const page = `${server.page}/forms/text.html`;
  const second = `${server.page}/forms/choice.html`;
  const doc = `${dir}/try.workbook.md`;
  const fence = "```";
  try {
    await Deno.mkdir(`${dir}/scripts`);
    await Deno.writeTextFile(
      `${dir}/scripts/reads-form.ts`,
      `${HEADER}// @permissions tabs sites=localhost\nimport { tabs } from "tranquil/automation";\n\n` +
        "const tab = await tabs.triggered();\nconsole.log(`on ${await tab.url}`);\n",
    );
    await Deno.writeTextFile(
      `${dir}/scripts/opens-page.ts`,
      `${HEADER}// @permissions tabs sites=localhost\nimport { tabs } from "tranquil/automation";\n\n` +
        `const opened = await tabs.open(${JSON.stringify(second)});\n` +
        "console.log(`opened ${await opened.url}, ${(await tabs.all()).length} tabs`);\n",
    );
    await Deno.writeTextFile(
      doc,
      [
        "# Try",
        "",
        `${fence}run read-form page=${page}`,
        "scripts/reads-form.ts",
        fence,
        "",
        `${fence}run open-page page=${page}`,
        "scripts/opens-page.ts",
        fence,
        "",
      ].join("\n"),
    );
    await approve(cdp, `${dir}/scripts/reads-form.ts`);
    await approve(cdp, `${dir}/scripts/opens-page.ts`);

    // A browser tab elsewhere, in the workbook's own pane, that no step should ever act on.
    await cdp.evalInAtom(`atom.workspace.open(${JSON.stringify(`${server.page}/forms/upload.html`)}).then(() => true)`);
    await cdp.evalInAtom(`atom.workspace.open(${JSON.stringify(doc)}).then(() => true)`);

    const { button, click, text: cardText, output: outputOf } = workbookCards(cdp, doc);
    const layout = () =>
      cdp.evalInAtom<string>(`(() => {
        const name = (i) => (i && ((i.getURL && i.getURL()) || (i.getPath && i.getPath()) || i.constructor.name)) || "";
        const panes = atom.workspace.getCenter().getPanes();
        return JSON.stringify({
          panes: panes.map((p) => ({ items: p.getItems().map(name), active: name(p.getActiveItem()) })),
          activePane: panes.indexOf(atom.workspace.getCenter().getActivePane()),
        });
      })()`).then((json): Layout => JSON.parse(json));

    // Nothing to the right yet: the card says so, offers its page, and Run is off.
    const openLabel = `Open ${new URL(page).host}/forms/text.html`;
    await cdp.waitFor(`!!(${button("scripts/reads-form.ts", openLabel)})`);
    assertEquals(await cdp.evalInAtom<boolean>(`(${button("scripts/reads-form.ts", "Run")}).disabled`), true);
    assertStringIncludes(await cardText("scripts/reads-form.ts"), "This step uses the browser. Open its page with the button above.");
    const before = await layout();
    assertEquals(before.panes.length, 1, "one pane to start with");

    // The button opens the page in a new pane to the right; focus stays on the workbook.
    await click("scripts/reads-form.ts", openLabel);
    await cdp.waitFor(`atom.workspace.getCenter().getPanes().length === 2`);
    await click("scripts/reads-form.ts", "Run"); // waits for Run to be offered: the page is showing
    assertStringIncludes(await outputOf("read-form"), `on ${page}`, "it ran on the tab to the right, not the one beside it");
    const opened = await layout();
    assertEquals(opened.panes[1], { items: [page], active: page });
    assertEquals([opened.activePane, opened.panes[0].active], [0, doc], "the workbook kept focus");

    // The same button again shows the tab already there: no second one.
    await click("scripts/reads-form.ts", openLabel);
    await new Promise((r) => setTimeout(r, 500));
    assertEquals((await layout()).panes[1].items, [page]);

    // A tab the script opens lands to the right, in front, and tabs.all() counts that pane only.
    await click("scripts/opens-page.ts", "Run");
    assertStringIncludes(await outputOf("open-page"), `opened ${second}, 2 tabs`);
    const after = await layout();
    assertEquals(after.panes[1], { items: [page, second], active: second });
    assertEquals([after.activePane, after.panes[0].active], [0, doc], "the workbook kept focus");

    // Edit and Agent: the pane control swaps the tab in place, both ways.
    const control = (title: string) =>
      `atom.workspace.getCenter().getPanes()[0].getElement().querySelector('.tab-bar .tranquil-pane-controls-item[title="${title}"]')`;
    const press = async (title: string) => {
      await cdp.waitFor(`!!(${control(title)})`);
      await cdp.evalInAtom(`((${control(title)}).click(), true)`);
    };
    const front = () =>
      cdp.evalInAtom<string>(`(() => {
        const pane = atom.workspace.getCenter().getPanes()[0];
        const item = pane.getActiveItem();
        return JSON.stringify([atom.workspace.isTextEditor(item), item.getPath(), pane.getItems().indexOf(item), pane.getItems().length]);
      })()`).then((json) => JSON.parse(json));
    const [, , index, count] = await front();
    await press("Edit Workbook");
    await cdp.waitFor(`atom.workspace.isTextEditor(atom.workspace.getCenter().getPanes()[0].getActiveItem())`);
    assertEquals(await front(), [true, doc, index, count], "Edit: a text editor on the file, in the same place");
    assertEquals(await cdp.evalInAtom<boolean>(`!(${control("Toggle Markdown Preview")})`), true, "one toggle, not two");
    assertStringIncludes(await cdp.evalInAtom<string>(`atom.workspace.getCenter().getPanes()[0].getActiveItem().getText()`), "run read-form page=");
    await press("Show Workbook");
    await cdp.waitFor(`!atom.workspace.isTextEditor(atom.workspace.getCenter().getPanes()[0].getActiveItem())`);
    assertEquals(await front(), [false, doc, index, count], "Agent: the workbook view, in the same place");
    assert(await cdp.evalInAtom<boolean>(`!!(${control("Edit Workbook")})`));

    // In the file explorer a workbook isn't a Markdown document. It has an icon of its own, which
    // its tab shows too. The explorer's icons are tranquil-theme-icons', which repeats the name
    // rule tranquil-automations opened this file by, so this holds the two together.
    const plain = `${dir}/notes.md`;
    const iconOf = (file: string) =>
      cdp.evalInAtom<string>(
        `atom.packages.getActivePackage("tranquil-theme-icons").mainModule.provideFileIcons().iconClassForPath(${JSON.stringify(file)})`,
      );
    assertEquals([await iconOf(doc), await iconOf(plain)], ["icon-workbook", "icon-markdown"]);
    assertEquals(
      await cdp.evalInAtom<boolean>(
        `atom.workspace.getCenter().getPanes()[0].getElement().querySelector(".tab-bar .tab.active .title").classList.contains("icon-workbook")`,
      ),
      true,
      "the workbook's tab has the same icon",
    );

    // An element shaped like an explorer row for a file, in the window: how its icon is drawn,
    // and whether each Markdown Preview item in its context menu would show.
    type Row = { font: string; color: string; preview: boolean[] };
    const explorerRow = async (file: string): Promise<Row> => {
      const icon = await iconOf(file);
      return JSON.parse(
        await cdp.evalInAtom<string>(`(() => {
          const tree = document.createElement("div");
          tree.className = "tree-view";
          const entry = document.createElement("li");
          entry.className = "file";
          const row = document.createElement("span");
          row.className = ${JSON.stringify(`name icon ${icon}`)};
          row.dataset.name = ${JSON.stringify(file.split("/").pop())};
          entry.append(row);
          tree.append(entry);
          atom.views.getView(atom.workspace).append(tree);
          try {
            const drawn = getComputedStyle(row, "::before");
            const items = atom.contextMenu.templateForElement(row).filter((i) => i.label === "Markdown Preview");
            return JSON.stringify({
              font: drawn.fontFamily,
              color: drawn.color,
              preview: items.map((i) => i.visible !== false),
            });
          } finally {
            tree.remove();
          }
        })()`),
      );
    };
    const [workbookRow, plainRow] = [await explorerRow(doc), await explorerRow(plain)];
    // Drawn from the icon font, so the stylesheet knows the workbook's class, and in a color that
    // isn't Markdown's gray. Which glyph and which color are looks, left to the manual checklist.
    assertStringIncludes(workbookRow.font, "codicon");
    assert(workbookRow.color !== plainRow.color, `a color of its own, not ${plainRow.color}`);
    // And no Markdown Preview in its context menu, which would draw it as plain Markdown.
    assertEquals(workbookRow.preview, [false], "hidden on a workbook");
    assertEquals(plainRow.preview, [true], "still offered on plain Markdown");
  } finally {
    // Close what this opened, so later suites start from one pane.
    await closeTabs(cdp, [server.page, dir]);
    await server.close();
    await Deno.remove(dir, { recursive: true });
  }
}
