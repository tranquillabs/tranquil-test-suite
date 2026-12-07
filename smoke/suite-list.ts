// Every smoke suite, once, in the order a full run takes them. smoke/main_test.ts runs them all
// and smoke/sdk_test.ts those marked `sdk`; either runs only the suites named after the task
// (`deno task test workbook-tabs`). A suite's id is its file's name in smoke/suites/.
import type { Cdp } from "./lib/cdp.ts";
import { adr0012 } from "./suites/adr-0012-vertical-tabs.ts";
import { adr0013 } from "./suites/adr-0013-ui-variables.ts";
import { settingsTab } from "./suites/settings-default-tab.ts";
import { browserUserAgent } from "./suites/browser-user-agent.ts";
import { browserZoom } from "./suites/browser-zoom.ts";
import { urlBookmarkSave } from "./suites/url-bookmark-save.ts";
import { focusCtrlTabCenter } from "./suites/focus-ctrl-tab-center.ts";
import { focusTreeviewKeepSelection } from "./suites/focus-treeview-keep-selection.ts";
import { focusBackgroundTab } from "./suites/focus-background-tab.ts";
import { rpcWebviewInjection } from "./suites/rpc-webview-injection.ts";
import { debuggerBreakpoints } from "./suites/debugger-breakpoints.ts";
import { mainThreadPerf } from "./suites/main-thread-perf.ts";
import { markdownPreviewToggle } from "./suites/markdown-preview-toggle.ts";
import { treeViewEmptyProjectControls } from "./suites/tree-view-empty-project-controls.ts";
import { browserToggleEmptyPane } from "./suites/browser-toggle-empty-pane.ts";
import { sdkFormsText } from "./suites/sdk-forms-text.ts";
import { sdkFormsMore } from "./suites/sdk-forms-more.ts";
import { sdkPermissions } from "./suites/sdk-permissions.ts";
import { sdkGuards } from "./suites/sdk-guards.ts";
import { sdkCustomParts } from "./suites/sdk-custom-parts.ts";
import { workbookTabs } from "./suites/workbook-tabs.ts";
import { workbookPrompts } from "./suites/workbook-prompts.ts";
import { workbookTemplates } from "./suites/workbook-templates.ts";

export interface Suite {
  /** Its file's name in smoke/suites/, without `.ts`: what a run is narrowed to by. */
  id: string;
  /** What it checks, as the run prints it. */
  title: string;
  /** One of the automation SDK suites, which `deno task test:sdk` runs. */
  sdk?: true;
  run(cdp: Cdp): Promise<void>;
}

export const SUITES: Suite[] = [
  { id: "adr-0012-vertical-tabs", title: "ADR-0012 vertical tab panel", run: adr0012 },
  { id: "adr-0013-ui-variables", title: "ADR-0013 ui-variables", run: adr0013 },
  { id: "settings-default-tab", title: "Settings default tab", run: settingsTab },
  { id: "browser-user-agent", title: "Configurable browser User-Agent (ADR-0019)", run: browserUserAgent },
  { id: "browser-zoom", title: "Browser zoom on the font-size commands, editor font size untouched", run: browserZoom },
  { id: "url-bookmark-save", title: "Save browser tab as .url bookmark", run: urlBookmarkSave },
  { id: "focus-ctrl-tab-center", title: "Ctrl+Tab cycles the center from a focused dock", run: focusCtrlTabCenter },
  { id: "focus-treeview-keep-selection", title: "Tree-view keeps selection on pathless tabs", run: focusTreeviewKeepSelection },
  { id: "focus-background-tab", title: "Background tab open doesn't steal focus", run: focusBackgroundTab },
  { id: "rpc-webview-injection", title: "tranquil-rpc injects trusted webviews only", run: rpcWebviewInjection },
  { id: "main-thread-perf", title: "Badges measure-then-place; Runs panel coalesces and streams intact", run: mainThreadPerf },
  { id: "markdown-preview-toggle", title: "Markdown preview toggles in place, both directions", run: markdownPreviewToggle },
  { id: "tree-view-empty-project-controls", title: "Tree-view tab-bar buttons hide with no project open", run: treeViewEmptyProjectControls },
  { id: "browser-toggle-empty-pane", title: "BUG REPRO: browser toggle with a browser tab already open", run: browserToggleEmptyPane },
  // After the suites above on purpose: this one PAUSES the app at a breakpoint and waits up to
  // 45s for it. A paused Electron window is indistinguishable from a hung one, so they should
  // already have reported by the time it starts.
  { id: "debugger-breakpoints", title: "Breakpoints bind to the right TypeScript line (ADR-0025)", run: debuggerBreakpoints },
  { id: "sdk-forms-text", title: "Automation SDK: fields() and text fill() on a form-library page", sdk: true, run: sdkFormsText },
  { id: "sdk-forms-more", title: "Automation SDK: selects, choices, uploads, frames, lifecycle", sdk: true, run: sdkFormsMore },
  { id: "sdk-permissions", title: "Automation SDK: tabs / forms / page-js grants are enforced", sdk: true, run: sdkPermissions },
  {
    id: "sdk-guards",
    title: "Automation SDK: guard rails (submit, sites, reading, confirm, action log, parts check)",
    sdk: true,
    run: sdkGuards,
  },
  { id: "sdk-custom-parts", title: "Automation SDK: custom parts maps, Check Custom Parts, Map Custom Parts", sdk: true, run: sdkCustomParts },
  {
    id: "workbook-tabs",
    title: "Workbooks: a browser step works in the pane to the right; Edit and Agent modes; a workbook in the file explorer",
    sdk: true,
    run: workbookTabs,
  },
  {
    id: "workbook-prompts",
    title: "Workbooks: a step's permissions prompt, ui.confirm and ui.notify show in its card",
    sdk: true,
    run: workbookPrompts,
  },
  {
    id: "workbook-templates",
    title: "Workbooks: a template's form takes typing, makes a workbook, and Workbook: New lists templates",
    sdk: true,
    run: workbookTemplates,
  },
];
