---
rules: ~/.tranquil/llm/workbooks.md
template: true
name: "{{date}}-{{customer}}"
inputs:
  - id: customer
    label: Customer name
    required: true
  - id: plan
    label: Plan
    choices: [basic, pro]
    default: pro
  - id: note
    label: Note
---

# New task: {{customer}}

A template for trying **Workbook: New** by hand. Its form, above, asks for what its front matter
declares. A workbook made from it has the answers filled in: the customer is {{customer}}, on the
{{plan}} plan, and it was made on {{date}} at {{time}}. Note: {{note}}

## 1. Print the answers

The step reads them from `inputs.json` in the workbook's data folder. It needs your approval
the first time, since it reads a file.

```run print-answers
scripts/reads-inputs.ts
```

## 2. By hand

- [ ] Check the answers above
