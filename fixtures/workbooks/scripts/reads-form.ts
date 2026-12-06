// Tranquil automation. Rules for writing and changing it: ~/.tranquil/llm/writing-automations.md
// @permissions tabs sites=localhost
// A workbook step whose run block names its page with page= (fixtures/workbooks/sample.workbook.md).
// tabs.triggered() is the tab showing to the workbook's right, as tabs.active() is.
import { tabs } from "tranquil/automation";

const tab = await tabs.triggered();
console.log(`${await tab.title()}: ${(await tab.fields()).length} fields`);
