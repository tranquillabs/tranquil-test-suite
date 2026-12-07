// What a workbook step's run asks and tells the person shows in the step's card, not as toasts
// (workbooks step 4), through the real run card and the real runner:
//   - a step never approved shows its permissions in the card; Cancel leaves it not started,
//     Approve and Run runs it, and the next run doesn't ask;
//   - a script's ui.confirm shows in the card, as text; with another tab in front of the
//     workbook, the workbook comes back to the front for it; Allow goes on record in the output;
//   - a script's ui.notify shows in the card while the step runs;
//   - none of it raises a toast.
import { assert, assertEquals, assertStringIncludes } from "@std/assert";
import type { Cdp } from "../lib/cdp.ts";
import { closeTabs, workbookCards } from "../lib/workbook.ts";

const HEADER = "// Tranquil automation. Rules for writing and changing it: ~/.tranquil/llm/writing-automations.md\n";
const QUESTION = "Send <b>the</b> order?";

export async function workbookPrompts(cdp: Cdp): Promise<void> {
  const dir = await Deno.makeTempDir({ prefix: "tq-workbook-prompts-" });
  const doc = `${dir}/try.workbook.md`;
  const fence = "```";
  try {
    await Deno.mkdir(`${dir}/scripts`);
    await Deno.writeTextFile(`${dir}/note.txt`, "a note\n");
    await Deno.writeTextFile(
      `${dir}/scripts/reads-note.ts`,
      `${HEADER}// @permissions read=../note.txt\n` +
        `console.log(await Deno.readTextFile(new URL("../note.txt", import.meta.url)));\n`,
    );
    // The waits leave time to put another tab in front before it asks, and to read the notice
    // in the card before the run ends.
    await Deno.writeTextFile(
      `${dir}/scripts/asks-first.ts`,
      `${HEADER}// @permissions none\nimport { ui } from "tranquil/automation";\n\n` +
        "await new Promise((r) => setTimeout(r, 1000));\n" +
        `const yes = await ui.confirm(${JSON.stringify(QUESTION)});\n` +
        'await ui.notify(yes ? "Sent **it**" : "Not sent");\n' +
        "await new Promise((r) => setTimeout(r, 1500));\n",
    );
    await Deno.writeTextFile(
      doc,
      ["# Try", "", `${fence}run read-note`, "scripts/reads-note.ts", fence, "", `${fence}run asks-first`, "scripts/asks-first.ts", fence, ""]
        .join("\n"),
    );
    await cdp.evalInAtom(`atom.workspace.open(${JSON.stringify(doc)}).then(() => true)`);
    const { view, card, button, click, asking, notices, output } = workbookCards(cdp, doc);
    const toasts = () => cdp.evalInAtom<string>(`JSON.stringify(atom.notifications.getNotifications().map((n) => n.getMessage()))`);
    const before = await toasts();

    // Never approved: the card asks. Cancel leaves the step not started.
    await click("scripts/reads-note.ts", "Run");
    await click("scripts/reads-note.ts", "Cancel");
    assertStringIncludes(await output("read-note", "Permissions not approved"), "state=not-started");
    await cdp.waitFor(`!(${button("scripts/reads-note.ts", "Cancel")})`); // the question goes once it's answered

    // Approve and Run runs it, and the approval is kept: the next run doesn't ask.
    await click("scripts/reads-note.ts", "Run");
    await cdp.waitFor(`!!(${button("scripts/reads-note.ts", "Approve and Run")})`);
    const permissions = await asking("scripts/reads-note.ts");
    assertStringIncludes(permissions, "Automation requests extra permissions");
    assertStringIncludes(permissions, "reads-note.ts declares:");
    await click("scripts/reads-note.ts", "Approve and Run");
    const first = await output("read-note", "a note");
    await click("scripts/reads-note.ts", "Run");
    let second = first;
    for (let i = 0; i < 100 && second === first; i++) {
      await new Promise((r) => setTimeout(r, 200));
      second = await output("read-note", "a note");
    }
    assert(second !== first, "the second run ran without a question");

    // A script's question, asked while another tab is in front of the workbook in its pane: the
    // workbook comes back to the front, and the question is in the card, as text.
    await click("scripts/asks-first.ts", "Run");
    await cdp.evalInAtom(`atom.workspace.open().then(() => true)`); // an untitled editor, in front
    await cdp.waitFor(`!!(${button("scripts/asks-first.ts", "Allow")})`);
    await cdp.waitFor(`atom.workspace.getCenter().getPanes()[0].getActiveItem() === (${view})`);
    const question = await asking("scripts/asks-first.ts");
    assertStringIncludes(question, "asks-first.ts asks:");
    assertStringIncludes(question, QUESTION, "shown as written");
    assertEquals(await cdp.evalInAtom<boolean>(`(${card("scripts/asks-first.ts")}).querySelector("b") === null`), true, "no markup is drawn");

    // Allow: the notice shows in the card while the step runs, and the answer is in the output.
    await click("scripts/asks-first.ts", "Allow");
    await cdp.waitFor(`!!(${card("scripts/asks-first.ts")}).querySelector("[data-notice]")`);
    assertEquals(await notices("scripts/asks-first.ts"), ["Sent **it**"], "shown as written");
    const out = await output("asks-first", "Answer: allowed");
    assertStringIncludes(out, `Asked: ${QUESTION}\nAnswer: allowed`);
    assertStringIncludes(out, "Sent **it**");
    await cdp.waitFor(`!(${card("scripts/asks-first.ts")}).querySelector("[data-notice]")`); // gone with the run

    assertEquals(await toasts(), before, "nothing was shown as a toast");
  } finally {
    await cdp.evalInAtom(`(atom.workspace.getTextEditors().filter((e) => !e.getPath()).forEach((e) => e.destroy()), true)`).catch(() => {});
    await closeTabs(cdp, [dir]);
    await Deno.remove(dir, { recursive: true });
  }
}
