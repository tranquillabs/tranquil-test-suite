// Deterministic GUI smoke tests for Tranquil.
//
// Launches a fully isolated Tranquil instance (throwaway ATOM_HOME +
// user-data-dir, opens only this repo as the project via TRANQUIL_VERIFY),
// drives it over CDP, and tears it down. Run:  deno task test
// For just some suites, name them:  deno task test workbook-tabs sdk-guards
//
// Requires the sibling tranquil-client checkout (../tranquil-client) with
// node_modules installed. No node is invoked: Electron is spawned directly.
// The suites are listed once, in smoke/suite-list.ts.
import { smokeTest } from "./lib/run-suites.ts";
import { SUITES } from "./suite-list.ts";

smokeTest("Tranquil UI smoke", SUITES);
