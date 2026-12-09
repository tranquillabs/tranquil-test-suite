// Tranquil automation. Rules for writing and changing it: ~/.tranquil/llm/writing-automations.md
// @permissions read=..
// A step of a workbook made from a template (fixtures/workbooks/new-task.workbook.md). It prints
// the answers the New Workbook form took, from inputs.json in the workbook's own data folder.
import { context } from "tranquil/automation";

const trigger = context.trigger;
if (trigger.kind !== "workbook") throw new Error("Run this as a step of a workbook made from the new-task template.");
const inputs: Record<string, string> = JSON.parse(await Deno.readTextFile(`${trigger.folder}/inputs.json`));
for (const [id, answer] of Object.entries(inputs)) console.log(`${id}: ${answer || "(empty)"}`);
