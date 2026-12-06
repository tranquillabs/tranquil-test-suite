// Tranquil automation. Rules for writing and changing it: ~/.tranquil/llm/writing-automations.md
// @permissions read=../data/plan.json
// A workbook step that needs a permission approved before its first run
// (fixtures/workbooks/sample.workbook.md). The question shows in the step's card.
const plan = JSON.parse(await Deno.readTextFile(new URL("../data/plan.json", import.meta.url)));
console.log(`The plan has ${plan.steps.length} steps`);
