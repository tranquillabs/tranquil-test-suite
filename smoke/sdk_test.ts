// The automation SDK suites alone, in one isolated app launch: `deno task test:sdk`, or
// `deno task test:sdk <suite>…` for just the ones named. smoke/main_test.ts runs the same suites
// as part of the full smoke run. The suites are listed once, in smoke/suite-list.ts.
import { smokeTest } from "./lib/run-suites.ts";
import { SUITES } from "./suite-list.ts";

smokeTest("Automation SDK", SUITES.filter((suite) => suite.sdk));
