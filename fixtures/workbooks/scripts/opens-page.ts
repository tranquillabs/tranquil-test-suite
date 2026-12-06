// Tranquil automation. Rules for writing and changing it: ~/.tranquil/llm/writing-automations.md
// @permissions tabs sites=example.com,example.org
// A workbook step that opens a second page (fixtures/workbooks/sample.workbook.md). In a workbook
// run the tab opens to the workbook's right, and tabs.all() lists only the tabs in that pane.
import { tabs } from "tranquil/automation";

const opened = await tabs.open("https://example.org/");
console.log(`Opened ${await opened.url}`);
console.log(`${(await tabs.all()).length} tab(s) to the workbook's right`);
