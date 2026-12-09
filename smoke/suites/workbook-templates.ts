// Workbook templates (workbooks step 5), the parts that exist only in the running app:
//   - a template's view has the New Workbook form and no Run on its steps;
//   - a field of the form takes real key presses, Backspace and Tab included: the form is in the
//     view's shadow root, where the app's keymap would otherwise take them (ui/common/mount.js);
//   - New Workbook says why it can't, then makes the workbook and opens it, in front, as a
//     workbook; its message box takes Backspace, which the form's key handling must leave to
//     the editor; the workbook says it was made from the template, and when that has changed;
//   - Workbook: New lists the project's templates in a panel; typing narrows the list, and Enter
//     opens the one picked.
// What a template may declare, how a workbook is stamped from it and where its files go are unit
// tests in tranquil-automations (test/ui/workbook/).
import { assertEquals, assertStringIncludes } from "@std/assert";
import { fromFileUrl } from "@std/path";
import type { Cdp } from "../lib/cdp.ts";
import { closeTabs, workbookCards } from "../lib/workbook.ts";

const FENCE = "```";
const TEMPLATE = `---
template: true
name: "{{customer}}"
inputs:
  - id: customer
    label: Customer
    required: true
  - id: note
    label: Note
---

# {{customer}}

${FENCE}run hello
scripts/hello.ts
${FENCE}
`;
// The template in this repo's fixtures, which is in the isolated instance's project.
const FIXTURE = fromFileUrl(import.meta.resolve("tranquil-test-suite/fixtures/workbooks/new-task.workbook.md"));

export async function workbookTemplates(cdp: Cdp): Promise<void> {
  const dir = await Deno.makeTempDir({ prefix: "tq-workbook-templates-" });
  const template = `${dir}/new.workbook.md`;
  const made = `${dir}/Acme.workbook.md`;
  try {
    await Deno.mkdir(`${dir}/scripts`);
    await Deno.writeTextFile(`${dir}/scripts/hello.ts`, "// @permissions none\nconsole.log('hi');\n");
    await Deno.writeTextFile(template, TEMPLATE);
    // Focus events reach the page as they do for a person at the window, whichever app is in front.
    await cdp.focusPage(true);
    await cdp.evalInAtom(`atom.workspace.open(${JSON.stringify(template)}).then(() => true)`);

    const view = workbookCards(cdp, template);
    const root = `(${view.view}).element.shadowRoot`;
    const field = (id: string) => `${root}.querySelector('[data-input="${id}"]')`;
    const formButton = `[...${root}.querySelectorAll("[data-template] button")].find((b) => b.textContent.trim() === "New Workbook")`;
    await cdp.waitFor(`!!(${formButton})`);
    assertEquals(await cdp.evalInAtom<boolean>(`!(${view.button("scripts/hello.ts", "Run")})`), true, "a template's step has no Run");

    // The required field is empty: the form says so, and nothing is made.
    await cdp.evalInAtom(`((${formButton}).click(), true)`);
    await cdp.waitFor(`!!${root}.querySelector("[data-problem]")`);
    assertEquals(await cdp.evalInAtom<string>(`${root}.querySelector("[data-problem]").textContent`), "Customer is required.");

    // Typing, as a person does: letters, Backspace, and Tab to the next field.
    await cdp.evalInAtom(`((${field("customer")}).focus(), true)`);
    await cdp.type("Acmee");
    await cdp.press("Backspace");
    await cdp.press("Tab");
    await cdp.type("hi");
    assertEquals(
      await cdp.evalInAtom<string>(`JSON.stringify([(${field("customer")}).value, (${field("note")}).value])`),
      JSON.stringify(["Acme", "hi"]),
    );

    // New Workbook: the workbook is made, and is the tab in front, as a workbook.
    await cdp.evalInAtom(`((${formButton}).click(), true)`);
    const madeView = workbookCards(cdp, made);
    await cdp.waitFor(`atom.workspace.getActivePaneItem() === (${madeView.view})`);
    assertStringIncludes(await Deno.readTextFile(made), "# Acme\n");
    assertEquals(JSON.parse(await Deno.readTextFile(`${dir}/Acme/inputs.json`)), { customer: "Acme", note: "hi" });
    assertEquals(await Deno.readTextFile(template), TEMPLATE, "the template is as it was");
    await cdp.waitFor(`!!(${madeView.button("scripts/hello.ts", "Run")})`); // its steps run

    // Its message box, a Pulsar editor slotted into the view, takes Backspace: the form's fields
    // get the browser's keys, and the editor must not.
    const composer = `(${madeView.view}).element.querySelector(".tranquil-workbook-composer atom-text-editor")`;
    await cdp.evalInAtom(`((${composer}).focus(), true)`);
    await cdp.type("hix");
    await cdp.press("Backspace");
    assertEquals(await cdp.evalInAtom<string>(`(${composer}).getModel().getText()`), "hi");
    await cdp.evalInAtom(`((${composer}).getModel().setText(""), true)`);

    // It says where it came from, and notices when the template changes.
    const origin = `(${madeView.view}).element.shadowRoot.querySelector("[data-origin]")`;
    await cdp.waitFor(`(${origin})?.dataset.origin === "unchanged"`);
    await Deno.writeTextFile(template, TEMPLATE + "\nOne more line.\n");
    await cdp.waitFor(`(${origin})?.dataset.origin === "changed"`);

    // Workbook: New lists the project's templates, with the cursor in its field. Typing narrows
    // the list, and Enter opens the one picked.
    await cdp.evalInAtom(`(atom.commands.dispatch(atom.views.getView(atom.workspace), "tranquil-automations:new-workbook"), true)`);
    const picker = `document.querySelector(".tranquil-new-workbook")?.shadowRoot`;
    const rows = `[...(${picker}?.querySelectorAll("[data-template-row]") ?? [])].map((row) => [...row.querySelectorAll("span")].map((s) => s.textContent))`;
    await cdp.waitFor(`${rows}.length > 0`);
    await cdp.type("new-task");
    assertEquals(await cdp.evalInAtom<string>(`${picker}.querySelector("input").value`), "new-task");
    assertEquals(
      await cdp.evalInAtom<string>(`JSON.stringify(${rows})`),
      JSON.stringify([["new-task", "fixtures/workbooks/new-task.workbook.md"]]),
    );
    await cdp.press("Enter");
    await cdp.waitFor(`atom.workspace.getActivePaneItem() === (${workbookCards(cdp, FIXTURE).view})`);
    assertEquals(await cdp.evalInAtom<boolean>(`!document.querySelector(".tranquil-new-workbook")`), true, "the list is gone");
  } finally {
    await cdp.focusPage(false);
    await closeTabs(cdp, [dir, FIXTURE]);
    await Deno.remove(dir, { recursive: true });
  }
}
