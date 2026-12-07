# Manual tests: a workbook in the file explorer (`fix/workbook-in-tree`)

What to try by hand before the fix is committed. A `*.workbook.md` file had the Markdown icon in
the file explorer, and its context menu offered **Markdown Preview**, which drew the workbook as
plain Markdown. A workbook now has an icon of its own, a purple checklist, which its tab shows
too, and the **Markdown Preview** item is gone from workbook files. Plain Markdown files are
unchanged.

Everything here is in **Tranquil Studio**, started with `yarn start` in tranquil-client.

## Setup

- [ ] **Window: Reload** (⌃⌥⌘L), so the changed package code and styles load.
- [ ] Make a folder with a workbook and a plain Markdown file. In a terminal:
  `cp -R ~/Documents/Tranquil/Repos/tranquil-test-suite/fixtures/workbooks ~/Desktop/workbooks-tree && printf '# Notes\n' > ~/Desktop/workbooks-tree/notes.md`
- [ ] **File > Add Project Folder…** `~/Desktop/workbooks-tree`, and expand it in the file
  explorer.

## 1. The icon in the file explorer

- [ ] `sample.workbook.md` has a checklist icon (three ticked lines), in purple. `notes.md`
  beside it still has the gray Markdown icon.
- [ ] In **Settings > Themes**, switch the UI theme between the light and the dark Tranquil
  Business theme: the checklist is purple in both, a lighter purple on dark, and reads clearly
  against the background. Switch back.

## 2. The icon on the tab

- [ ] Double-click `sample.workbook.md`. The workbook opens, and its tab shows the same
  checklist icon.
- [ ] Click the pencil pane control, **Edit Workbook**: the tab, now a text editor on the file,
  still shows the checklist. Click **Show Workbook** to go back.
- [ ] Double-click `notes.md`: its tab has the Markdown icon, as before.

## 3. The context menu

- [ ] Right-click `sample.workbook.md` in the file explorer. The menu has no **Markdown Preview**
  item, and no gap or doubled separator where it was.
- [ ] Right-click `notes.md`. **Markdown Preview** is there; click it, and the preview of
  `notes.md` opens as before.

## Cleanup

- [ ] Close the tabs this opened. Right-click `workbooks-tree` in the file explorer and choose
  **Remove Project Folder**.
- [ ] Delete `~/Desktop/workbooks-tree`.
