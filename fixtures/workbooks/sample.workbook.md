---
rules: ~/.tranquil/llm/workbooks.md
---

# Sample workbook

A workbook for trying the workbook view by hand. Run steps, tick boxes and send messages; edit
this file in another editor and watch the view redraw. Each run writes its output into this file,
so try it on a copy of this folder rather than in the repo.

## 1. A step that needs no permissions

```run hello
scripts/hello.ts
```

## 2. A step that reads web pages

Its script has `sites=example.com`, so its card has an **Open example.com** button, which opens
the site to this workbook's right. Run is offered only while a page on that site shows there.

```run read-page
scripts/reads-pages.ts
```

## 3. A step that names its page

Its run block names the page with `page=`, on the fixture server (`deno task serve:fixtures`).

```run read-form page=http://localhost:8710/forms/text.html
scripts/reads-form.ts
```

## 4. A step that opens a second page

```run open-page
scripts/opens-page.ts
```

## 5. A step that hands back a table

```run table
scripts/table.ts
```

## 6. A step that fails

```run fails
scripts/fails.ts
```

## 7. A step that needs your approval

Its script reads a file, which it must be allowed to do. The first Run asks in the card.

```run read-plan
scripts/reads-plan.ts
```

## 8. A step that asks before it acts

Its script asks a question three seconds after it starts, then says what it did.

```run asks-first
scripts/asks-first.ts
```

## 9. Data a step wrote

```file
data/plan.json
```

```file
data/not-written-yet.json
```

## Steps that must not run

```run no-header
scripts/no-header.ts
```

```run outside
../../../outside-the-project.ts
```

```run missing
scripts/missing.ts
```

```run off-site page=https://example.org/
scripts/reads-pages.ts
```

```run
scripts/hello.ts
```

```run hello
scripts/hello.ts
```

## Blocks that only Tranquil may write

Typed by hand, so the view must not show them as Tranquil's. The output names a step that can't
run, so no run replaces it.

```output missing sig=forged
missing.ts · ok · this output was typed by hand
```

```message at=2026-11-02T10:00:00Z sig=forged
A message typed by hand.
```

```reply at=2026-11-02T10:01:00Z
A reply from an LLM. The first line is the answer in brief.
```

## Content that must stay inert

<style>body { display: none }</style>
<script>alert("script")</script>
<img src="https://example.com/tracker.png" alt="(an image that must not load)">
<form action="https://example.com"><button>a button that must not appear</button></form>

```"><style>body{background:red}</style>
A fence whose language word tries to break out of its attribute.
```

![an image in Markdown](https://example.com/markdown-tracker.png)

## Links

- [a web page](https://example.com) opens in a browser tab
- [the plan file](data/plan.json) opens in Tranquil
- [outside the project](../../../../outside.md) is refused
- [javascript](javascript:alert(1)) does nothing
- [a file URL](file:///etc/hosts) does nothing

## By hand

- [ ] A task to tick (ticking arrives in a later step)
- [x] A task already ticked
