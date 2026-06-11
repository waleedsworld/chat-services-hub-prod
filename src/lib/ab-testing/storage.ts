/**
 * Persistence helpers for the A/B harness.
 *
 * Everything here degrades gracefully when `localStorage` is unavailable
 * (SSR, private browsing quota errors, disabled storage) by falling back to an
 * in-memory value for the current session.
 */

const VISITOR_ID_KEY = "ab.visitor_id";

let memoryVisitorId: string | null = null;

function safeGet(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeSet(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    /* storage unavailable — keep the in-memory value only */
  }
}

/** Generates a random, reasonably-unique visitor id. */
function generateVisitorId(): string {
  const cryptoObj =
    typeof globalThis !== "undefined"
      ? (globalThis.crypto as Crypto | undefined)
      : undefined;
  if (cryptoObj?.randomUUID) {
    return cryptoObj.randomUUID();
  }
  return `v-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

/**
 * Returns a stable per-browser visitor id, creating and persisting one on first
 * use. Used as the seed for deterministic variant assignment.
 */
export function getVisitorId(): string {
  if (memoryVisitorId) {
    return memoryVisitorId;
  }

  const stored = safeGet(VISITOR_ID_KEY);
  if (stored) {
    memoryVisitorId = stored;
    return stored;
  }

  const generated = generateVisitorId();
  memoryVisitorId = generated;
  safeSet(VISITOR_ID_KEY, generated);
  return generated;
}

/**
 * Reads variant overrides from the URL query string, e.g.
 * `?ab_hero-cta-copy=explore`. Handy for QA and screenshots — the override is
 * scoped to the current page load and never persisted.
 */
export function getUrlOverrides(search: string): Record<string, string> {
  const overrides: Record<string, string> = {};
  if (!search) return overrides;

  const params = new URLSearchParams(search);
  params.forEach((value, key) => {
    if (key.startsWith("ab_") && value) {
      overrides[key.slice(3)] = value;
    }
  });
  return overrides;
}
