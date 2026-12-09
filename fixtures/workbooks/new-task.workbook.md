---
# Where an LLM working in this workbook finds its guide.
rules: ~/.tranquil/llm/workbooks.md
template: true
name: "{{date}}-{{customer}}"
inputs:
  - id: customer
    label: Customer name
    required: true
  - id: priority
    label: Priority
    choices: [low, high]
    default: high
  - id: note
    label: Note
---

# New task: {{customer}}

A template for trying **Workbook: New** by hand. Its form, above, asks for what its front matter
declares. A workbook made from it has the answers filled in: the customer is {{customer}}, the
priority is {{priority}}, and it was made on {{date}} at {{time}}. Note: {{note}}

## 1. Print the answers

The step reads them from `inputs.json` in the workbook's data folder. It needs your approval
the first time, since it reads a file.

```run print-answers
scripts/reads-inputs.ts
```

## 2. By hand

- [ ] Check the answers above
