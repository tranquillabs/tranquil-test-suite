// The example scripts people copy (tranquil-examples, tranquil-ops-demo) must be ones the runner
// accepts, and an example's README must quote its script's header as the script has it. The
// runner's parser, tranquil-automations' lib/permissions.js, is the one source; this holds the
// copies to it. Both example repos are user-facing, so the check lives here rather than in them.
import { assert, assertEquals } from "@std/assert";
import { basename, fromFileUrl } from "@std/path";
import { createRequire } from "node:module";
import type { PermissionsModule } from "tranquil-test-suite/lint/types/permissions.ts";

const require = createRequire(import.meta.url);
const permissions: PermissionsModule = require(
  fromFileUrl(import.meta.resolve("tranquil-automations/lib/permissions.js")),
);
const EXAMPLES = fromFileUrl(import.meta.resolve("tranquil-repos/tranquil-examples/"));
const OPS_DEMO = fromFileUrl(import.meta.resolve("tranquil-repos/tranquil-ops-demo/automations/"));

/**
 * The automations directly in `dir`: `.ts` files that import the SDK. That leaves out
 * files-example's sample.ts, a plain TypeScript file shown for its icon.
 */
function scriptsIn(dir: string): string[] {
  return [...Deno.readDirSync(dir)]
    .filter((e) => e.isFile && e.name.endsWith(".ts"))
    .map((e) => `${dir}${e.name}`)
    .filter((file) => Deno.readTextFileSync(file).includes('from "tranquil/automation"'));
}

/** Each example's folder, with a trailing slash. */
const exampleDirs = [...Deno.readDirSync(EXAMPLES)]
  .filter((e) => e.isDirectory && !e.name.startsWith("."))
  .map((e) => `${EXAMPLES}${e.name}/`);

/** A script's header lines: `// @permissions …` in its leading comment block. */
function headerLines(source: string): string[] {
  const lines = [];
  for (const raw of source.split("\n")) {
    const line = raw.trim();
    if (line === "") continue;
    if (!line.startsWith("//")) break;
    if (line.startsWith("// @permissions ")) lines.push(line);
  }
  return lines;
}

Deno.test("every example script's header is one the runner accepts", () => {
  const scripts = [...exampleDirs.flatMap(scriptsIn), ...scriptsIn(OPS_DEMO)];
  assert(scripts.length > 10, "found the example scripts");
  const refused = scripts.flatMap((file) => {
    try {
      permissions.parseHeader(Deno.readTextFileSync(file));
      return [];
    } catch (e) {
      return [`${file}: ${(e as Error).message}`];
    }
  });
  assertEquals(refused, []);
});

Deno.test("every header an example's README quotes is its script's", () => {
  let quoted = 0;
  for (const dir of exampleDirs) {
    const readme = Deno.readTextFileSync(`${dir}README.md`);
    // Inline, as `// @permissions …`, or alone on a line in a code block.
    const quotes = [...readme.matchAll(/^(?:.*`)?(\/\/ @permissions [^`\n]+)/gm)].map((m) => m[1].trim());
    const actual = scriptsIn(dir).flatMap((file) => headerLines(Deno.readTextFileSync(file)));
    for (const quote of quotes) {
      quoted++;
      assert(actual.includes(quote), `${basename(dir)}/README.md quotes "${quote}"; the script has "${actual.join('", "')}"`);
    }
  }
  assert(quoted > 5, "found the READMEs' quoted headers");
});
