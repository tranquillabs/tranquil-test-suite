// Runs smoke suites as the steps of one test, in one isolated app launch. With suite ids after
// the task's name (`deno task test workbook-tabs sdk-guards`), only those run, in the list's
// order; a name that isn't a suite fails before the app is launched, listing the ones there are.
import type { Suite } from "../suite-list.ts";
import { connectAtom } from "./cdp.ts";
import { launch } from "./launch.ts";

/** The suites of `all` a run takes: those named in `wanted`, or all of them when none is named. */
export function chosen(all: Suite[], wanted: string[]): Suite[] {
  if (wanted.length === 0) return all;
  const unknown = wanted.filter((id) => !all.some((suite) => suite.id === id));
  if (unknown.length) {
    throw new Error(`No smoke suite named ${unknown.join(", ")}. This run has: ${all.map((suite) => suite.id).join(", ")}`);
  }
  return all.filter((suite) => wanted.includes(suite.id));
}

/** Registers one test, `name`, whose steps are `suites`, or just those named on the command line. */
export function smokeTest(name: string, suites: Suite[]): void {
  Deno.test(name, async (t) => {
    const run = chosen(suites, Deno.args);
    const app = await launch();
    try {
      const cdp = await connectAtom();
      try {
        for (const suite of run) await t.step(suite.title, () => suite.run(cdp));
      } finally {
        cdp.close();
      }
    } finally {
      await app.teardown();
    }
  });
}
