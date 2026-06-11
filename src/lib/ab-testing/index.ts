/**
 * Lightweight, dependency-free A/B testing harness.
 *
 * Usage:
 *   1. Wrap the app once:  <AbTestingProvider>...</AbTestingProvider>
 *   2. Read an assignment: const v = useVariant("hero-cta-copy");
 *   3. Track conversions:  const track = useAbTracker(); track("cta_click", ...);
 *
 * Register experiments in ./config.ts. Assignment is deterministic per visitor,
 * so no backend is required. Override any experiment via URL for QA, e.g.
 * `?ab_hero-cta-copy=explore`.
 */

export {
  AbTestingProvider,
  useVariant,
  useAbTracker,
} from "./AbTestingProvider";
export type { AbTestingProviderProps } from "./AbTestingProvider";
export { experiments, experimentsById } from "./config";
export { assignVariant, hashString, hashToUnitInterval } from "./assignment";
export type { AbEvent, AbEventSink, Experiment, Variant } from "./types";
