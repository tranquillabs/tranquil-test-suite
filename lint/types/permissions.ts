// What tranquil-automations' lib/permissions.js exports, as far as lint/examples_contract_test.ts
// uses it. The module is plain JavaScript, so its shapes are declared here for the TypeScript that
// loads it. Types only.

export interface PermissionsModule {
  /** Reads a script's `@permissions` header; throws on one the runner refuses. */
  parseHeader(source: string): { grants: { sites: string[] }; timeoutMs: number | null };
}
