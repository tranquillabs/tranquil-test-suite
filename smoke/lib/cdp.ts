// Minimal Chrome DevTools Protocol client over Deno's native WebSocket.
//
// Just enough to evaluate JavaScript inside the Tranquil editor window's
// `atom` global — no external dependencies.

// The smoke instance runs on its own CDP port (via TRANQUIL_CDP_PORT in launch.ts) so tests
// never contend with a running dev instance on :9222. Override with TRANQUIL_TEST_CDP_PORT.
export const CDP_PORT = Number(Deno.env.get("TRANQUIL_TEST_CDP_PORT") ?? "9223");

type CdpTarget = {
  type: string;
  url: string;
  title: string;
  webSocketDebuggerUrl: string;
};

type EvalResult = {
  result?: { value?: unknown };
  exceptionDetails?: { text?: string; exception?: { description?: string } };
};

/** The keys `press` knows by name: each one's code, its virtual key code, and the text it types. */
const KEYS = {
  Backspace: { code: "Backspace", vk: 8, text: undefined },
  Tab: { code: "Tab", vk: 9, text: undefined },
  Enter: { code: "Enter", vk: 13, text: "\r" },
  ArrowLeft: { code: "ArrowLeft", vk: 37, text: undefined },
} as const;
export type Key = keyof typeof KEYS;

/** Is a Tranquil dev instance answering on the CDP port? */
export async function cdpAlive(): Promise<boolean> {
  try {
    const res = await fetch(`http://localhost:${CDP_PORT}/json/version`, {
      signal: AbortSignal.timeout(2000),
    });
    return res.ok;
  } catch {
    return false;
  }
}

async function listTargets(): Promise<CdpTarget[]> {
  const res = await fetch(`http://localhost:${CDP_PORT}/json`, {
    signal: AbortSignal.timeout(3000),
  });
  return await res.json();
}

/** A connected CDP session to a single page target. */
export class Cdp {
  #ws: WebSocket;
  #id = 0;
  #pending = new Map<
    number,
    { resolve: (v: unknown) => void; reject: (e: Error) => void }
  >();

  private constructor(ws: WebSocket) {
    this.#ws = ws;
    ws.onmessage = (ev) => {
      const msg = JSON.parse(ev.data as string);
      if (msg.id == null) return; // event, not a command reply
      const p = this.#pending.get(msg.id);
      if (!p) return;
      this.#pending.delete(msg.id);
      if (msg.error) p.reject(new Error(JSON.stringify(msg.error)));
      else p.resolve(msg.result);
    };
  }

  static async open(wsUrl: string): Promise<Cdp> {
    const ws = new WebSocket(wsUrl);
    await new Promise<void>((resolve, reject) => {
      ws.onopen = () => resolve();
      ws.onerror = () => reject(new Error(`WS failed: ${wsUrl}`));
    });
    return new Cdp(ws);
  }

  #send<R>(method: string, params: unknown): Promise<R> {
    const id = ++this.#id;
    return new Promise<R>((resolve, reject) => {
      this.#pending.set(id, {
        resolve: resolve as (v: unknown) => void,
        reject,
      });
      this.#ws.send(JSON.stringify({ id, method, params }));
    });
  }

  /** Evaluate an expression in the page and return its value (awaits promises). */
  async evalInAtom<T = unknown>(expression: string): Promise<T> {
    const result = await this.#send<EvalResult>("Runtime.evaluate", {
      expression,
      awaitPromise: true,
      returnByValue: true,
    });
    if (result.exceptionDetails) {
      const d = result.exceptionDetails;
      throw new Error(
        `evalInAtom threw: ${d.exception?.description ?? d.text}`,
      );
    }
    return result.result?.value as T;
  }

  /**
   * Presses a key in the window as the keyboard would, so the app's keymap sees it before
   * whatever has focus does. `key` is one of KEYS or a single character.
   */
  async press(key: Key | string): Promise<void> {
    const named = Object.hasOwn(KEYS, key) ? KEYS[key as Key] : null;
    if (!named && [...key].length !== 1) throw new Error(`press: no key named ${key}`);
    const event = named
      ? { key, code: named.code, windowsVirtualKeyCode: named.vk, nativeVirtualKeyCode: named.vk, text: named.text }
      : { key, text: key };
    await this.#send("Input.dispatchKeyEvent", { type: "keyDown", ...event });
    await this.#send("Input.dispatchKeyEvent", { type: "keyUp", ...event, text: undefined });
  }

  /**
   * Makes the page behave as it does with the window in front, or stops. Without it, focus
   * events fire only while the test window happens to be the front one, so a check that depends
   * on them passes or fails by what else is on screen. Turn it off again when done.
   */
  async focusPage(on: boolean): Promise<void> {
    await this.#send("Emulation.setFocusEmulationEnabled", { enabled: on });
  }

  /** Types `text`, a key press for each character. */
  async type(text: string): Promise<void> {
    for (const char of text) await this.press(char);
  }

  /** Poll `expression` until it returns a truthy value (or throw on timeout). */
  async waitFor<T = unknown>(
    expression: string,
    { timeout = 8000, interval = 200 } = {},
  ): Promise<T> {
    const deadline = Date.now() + timeout;
    let last: T;
    while (Date.now() < deadline) {
      last = await this.evalInAtom<T>(expression);
      if (last) return last;
      await new Promise((r) => setTimeout(r, interval));
    }
    throw new Error(`waitFor timed out (${timeout}ms): ${expression}`);
  }

  close() {
    try {
      this.#ws.close();
    } catch { /* ignore */ }
  }
}

/**
 * Connect to the editor window — the page target whose `atom` global has a
 * loaded project. Retries while the app is still booting.
 */
export async function connectAtom(
  { timeout = 30000 } = {},
): Promise<Cdp> {
  const deadline = Date.now() + timeout;
  while (Date.now() < deadline) {
    let targets: CdpTarget[] = [];
    try {
      targets = (await listTargets()).filter((t) => t.type === "page");
    } catch {
      // CDP not ready yet
    }
    for (const target of targets) {
      let cdp: Cdp | undefined;
      try {
        cdp = await Cdp.open(target.webSocketDebuggerUrl);
        const ready = await cdp.evalInAtom<boolean>(
          "typeof atom !== 'undefined' && !!atom.workspace && atom.project.getPaths().length > 0",
        );
        if (ready) return cdp;
        cdp.close();
      } catch {
        cdp?.close();
      }
    }
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error(
    "connectAtom: no editor window with a loaded project appeared",
  );
}
