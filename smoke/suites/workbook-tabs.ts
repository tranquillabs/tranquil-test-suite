// A workbook's browser steps work in the pane to its right (workbooks step 3c), through the real
// run card and the real runner:
//   - a browser step's card opens its page beside the workbook, without taking focus, and offers
//     Run only once a page its script may act on shows there;
//   - the run acts on that tab, and a tab the script opens lands in the same pane, in front, with
//     focus still on the workbook; tabs.all() sees that pane's tabs only;
//   - the pane control swaps the workbook tab to its Markdown (Edit) and back (Agent) in place,
//     and the Markdown preview control stays off a workbook's editor.
import { assert, assertEquals, assertStringIncludes } from "@std/assert";
import type { Cdp } from "../lib/cdp.ts";
import { serveFixtures } from "../lib/fixture-server.ts";
import { approve } from "../lib/sdk.ts";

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

    // The workbook view's pane, and a step's card and buttons inside the view's shadow root.
    const VIEW = `atom.workspace.getPaneItems().find((i) => !atom.workspace.isTextEditor(i) && typeof i.getURI === "function" && i.getURI() === ${JSON.stringify(doc)})`;
    const card = (script: string) =>
      `[...(${VIEW}).element.shadowRoot.querySelectorAll(".card")].find((c) => c.querySelector(".font-mono")?.textContent === ${JSON.stringify(script)})`;
    const button = (script: string, label: string) =>
      `[...((${card(script)})?.querySelectorAll("button") ?? [])].find((b) => b.textContent.trim() === ${JSON.stringify(label)})`;
    const click = async (script: string, label: string) => {
      await cdp.waitFor(`(() => { const b = ${button(script, label)}; return !!b && !b.disabled; })()`);
      await cdp.evalInAtom(`((${button(script, label)}).click(), true)`);
    };
    const layout = () =>
      cdp.evalInAtom<string>(`(() => {
        const name = (i) => (i && ((i.getURL && i.getURL()) || (i.getPath && i.getPath()) || i.constructor.name)) || "";
        const panes = atom.workspace.getCenter().getPanes();
        return JSON.stringify({
          panes: panes.map((p) => ({ items: p.getItems().map(name), active: name(p.getActiveItem()) })),
          activePane: panes.indexOf(atom.workspace.getCenter().getActivePane()),
        });
      })()`).then((json): Layout => JSON.parse(json));
    const outputOf = async (stepId: string) => {
      const mark = `${fence}output ${stepId} `;
      for (let i = 0; i < 150; i++) {
        const text = await Deno.readTextFile(doc);
        const at = text.indexOf(mark);
        if (at >= 0) return text.slice(at, text.indexOf(`\n${fence}\n`, at));
        await new Promise((r) => setTimeout(r, 200));
      }
      throw new Error(`no output for ${stepId} after 30 s:\n${await Deno.readTextFile(doc)}`);
    };

    // Nothing to the right yet: the card says so, offers its page, and Run is off.
    const openLabel = `Open ${new URL(page).host}/forms/text.html`;
    await cdp.waitFor(`!!(${button("scripts/reads-form.ts", openLabel)})`);
    assertEquals(await cdp.evalInAtom<boolean>(`(${button("scripts/reads-form.ts", "Run")}).disabled`), true);
    assertStringIncludes(
      await cdp.evalInAtom<string>(`(${card("scripts/reads-form.ts")}).textContent`),
      "This step uses the browser. Open its page with the button above.",
    );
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
  } finally {
    // Close what this opened, so later suites start from one pane.
    await cdp.evalInAtom(`(async () => {
      for (const pane of atom.workspace.getCenter().getPanes()) {
        for (const item of pane.getItems()) {
          const uri = (item.getURL && item.getURL()) || (item.getPath && item.getPath()) || "";
          if (uri.startsWith(${JSON.stringify(server.page)}) || uri.startsWith(${JSON.stringify(dir)})) await pane.destroyItem(item, true);
        }
      }
      return true;
    })()`).catch(() => {});
    await server.close();
    await Deno.remove(dir, { recursive: true });
  }
}
