// Helpers for the workbook suites: a workbook's step cards, reached inside the view's shadow root
// and clicked as a person would, and a step's output as the workbook file holds it.
import type { Cdp } from "./cdp.ts";

const FENCE = "```";

/** A workbook open in the app, by its file. `script` names a step by its run block's path. */
export function workbookCards(cdp: Cdp, doc: string) {
  /** The workbook view's pane item: the view, not a text editor on the file. */
  const view =
    `atom.workspace.getPaneItems().find((i) => !atom.workspace.isTextEditor(i) && typeof i.getURI === "function" && i.getURI() === ${JSON.stringify(doc)})`;
  /** A step's run card. */
  const card = (script: string) =>
    `[...(${view}).element.shadowRoot.querySelectorAll(".card")].find((c) => c.querySelector(".font-mono")?.textContent === ${JSON.stringify(script)})`;
  /** A button in a step's card, by its label. */
  const button = (script: string, label: string) =>
    `[...((${card(script)})?.querySelectorAll("button") ?? [])].find((b) => b.textContent.trim() === ${JSON.stringify(label)})`;
  return {
    view,
    card,
    button,
    /** Everything a step's card says, its script's source included. */
    text: (script: string) => cdp.evalInAtom<string>(`(${card(script)}).textContent`),
    /** What a step's card is asking: the text of its questions, title, detail and buttons. */
    asking: (script: string) =>
      cdp.evalInAtom<string>(`[...(${card(script)}).querySelectorAll("[data-prompt]")].map((p) => p.textContent).join("\\n")`),
    /** What a step's run has told the person: the text of each notice in its card. */
    notices: (script: string) =>
      cdp.evalInAtom<string>(`JSON.stringify([...(${card(script)}).querySelectorAll("[data-notice]")].map((p) => p.textContent))`)
        .then((json): string[] => JSON.parse(json)),
    /** Clicks a button in a step's card, once it is there and enabled. */
    async click(script: string, label: string): Promise<void> {
      await cdp.waitFor(`(() => { const b = ${button(script, label)}; return !!b && !b.disabled; })()`);
      await cdp.evalInAtom(`((${button(script, label)}).click(), true)`);
    },
    /** A step's output block, once the file holds one containing `text` (any, by default). */
    async output(stepId: string, text = ""): Promise<string> {
      const mark = `${FENCE}output ${stepId} `;
      for (let i = 0; i < 150; i++) {
        const now = await Deno.readTextFile(doc);
        const at = now.indexOf(mark);
        const block = at >= 0 ? now.slice(at, now.indexOf(`\n${FENCE}\n`, at)) : "";
        if (block.includes(text) && block) return block;
        await new Promise((r) => setTimeout(r, 200));
      }
      throw new Error(`no output for ${stepId} holding ${JSON.stringify(text)} after 30 s:\n${await Deno.readTextFile(doc)}`);
    },
  };
}

/** Closes every center tab whose address or path starts with one of `prefixes`, without asking. */
export async function closeTabs(cdp: Cdp, prefixes: string[]): Promise<void> {
  await cdp.evalInAtom(`(async () => {
    const prefixes = ${JSON.stringify(prefixes)};
    for (const pane of atom.workspace.getCenter().getPanes()) {
      for (const item of pane.getItems()) {
        const uri = (item.getURL && item.getURL()) || (item.getPath && item.getPath()) || "";
        if (prefixes.some((p) => uri.startsWith(p))) await pane.destroyItem(item, true);
      }
    }
    return true;
  })()`).catch(() => {});
}
