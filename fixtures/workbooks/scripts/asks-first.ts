// Tranquil automation. Rules for writing and changing it: ~/.tranquil/llm/writing-automations.md
// @permissions none
// A workbook step that asks before it acts, then says what it did
// (fixtures/workbooks/sample.workbook.md). The question and the notice show in the step's card,
// as written: no bold and no link. It waits three seconds before asking, which leaves time to
// scroll away or switch tabs and see the workbook bring the question back into view, and three
// more at the end, so the notice can be read before the output replaces it.
import { ui } from "tranquil/automation";

const pause = () => new Promise((done) => setTimeout(done, 3000));

await pause();
const yes = await ui.confirm("Send the **sample** order to <b>Acme</b>?", { timeout: 20_000 });
await ui.notify(yes ? "Sent the [sample](https://example.com) order" : "Nothing was sent", {
  level: yes ? "success" : "warning",
});
await pause();
