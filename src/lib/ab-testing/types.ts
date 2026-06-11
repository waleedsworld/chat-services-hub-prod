/**
 * Type definitions for the lightweight A/B testing harness.
 *
 * The harness is intentionally dependency-free: variant assignment is a pure
 * function of a stable per-visitor id, so the same visitor always sees the same
 * variant without any server round-trip.
 */

/** A single variant within an experiment. */
export interface Variant {
  /** Stable identifier, unique within the experiment (e.g. "control"). */
  id: string;
  /**
   * Relative traffic weight. Weights do not need to sum to any particular
   * number — they are normalised at assignment time. Defaults to 1.
   */
  weight?: number;
}

/** A running experiment (a set of mutually exclusive variants). */
export interface Experiment {
  /** Stable identifier, unique across all experiments. */
  id: string;
  /** Human-readable description, for documentation only. */
  description?: string;
  /** The variants a visitor can be bucketed into. Must be non-empty. */
  variants: Variant[];
  /**
   * When false the experiment is disabled: every visitor is forced onto the
   * first variant and no assignment is persisted. Defaults to true.
   */
  enabled?: boolean;
}

/** A tracked analytics event emitted from the app. */
export interface AbEvent {
  /** Event name, e.g. "cta_click" or "experiment_exposure". */
  name: string;
  /** Experiment this event is attributed to, when applicable. */
  experimentId?: string;
  /** Variant the visitor was assigned to, when applicable. */
  variantId?: string;
  /** Arbitrary structured metadata. */
  properties?: Record<string, unknown>;
  /** Epoch milliseconds at which the event was created. */
  timestamp: number;
}

/** A sink that receives tracked events (analytics, logging, etc.). */
export type AbEventSink = (event: AbEvent) => void;
