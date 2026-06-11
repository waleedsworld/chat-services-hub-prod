/**
 * React bindings for the A/B testing harness.
 *
 * Wrap the app in `<AbTestingProvider>` once, then read assignments with
 * `useVariant` and emit analytics with `useAbTracker`.
 */

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  type ReactNode,
} from "react";

import { assignVariant } from "./assignment";
import { experimentsById } from "./config";
import { getUrlOverrides, getVisitorId } from "./storage";
import type { AbEvent, AbEventSink, Experiment } from "./types";

interface AbTestingContextValue {
  visitorId: string;
  overrides: Record<string, string>;
  track: (
    name: string,
    properties?: Record<string, unknown>,
    attribution?: { experimentId?: string; variantId?: string },
  ) => void;
}

const AbTestingContext = createContext<AbTestingContextValue | null>(null);

/** Default sink: emits to the console in dev and to `window.dataLayer` if present. */
function defaultSink(event: AbEvent): void {
  if (typeof window !== "undefined") {
    const dataLayer = (window as unknown as { dataLayer?: unknown[] }).dataLayer;
    if (Array.isArray(dataLayer)) {
      dataLayer.push({ event: event.name, ...event });
    }
  }
  if (import.meta.env?.DEV) {
    console.debug("[ab]", event.name, event);
  }
}

export interface AbTestingProviderProps {
  children: ReactNode;
  /** Optional custom analytics sink. Falls back to `defaultSink`. */
  onEvent?: AbEventSink;
  /**
   * Optional forced assignments (e.g. from a feature-flag service), keyed by
   * experiment id. Takes precedence over hashing but not over URL overrides.
   */
  forcedVariants?: Record<string, string>;
}

export function AbTestingProvider({
  children,
  onEvent,
  forcedVariants,
}: AbTestingProviderProps) {
  const visitorId = useMemo(() => getVisitorId(), []);

  const overrides = useMemo(() => {
    const search =
      typeof window !== "undefined" ? window.location.search : "";
    return { ...forcedVariants, ...getUrlOverrides(search) };
  }, [forcedVariants]);

  // Keep the sink in a ref so `track` stays referentially stable.
  const sinkRef = useRef<AbEventSink>(onEvent ?? defaultSink);
  sinkRef.current = onEvent ?? defaultSink;

  const track = useCallback<AbTestingContextValue["track"]>(
    (name, properties, attribution) => {
      sinkRef.current({
        name,
        experimentId: attribution?.experimentId,
        variantId: attribution?.variantId,
        properties,
        timestamp: Date.now(),
      });
    },
    [],
  );

  const value = useMemo<AbTestingContextValue>(
    () => ({ visitorId, overrides, track }),
    [visitorId, overrides, track],
  );

  return (
    <AbTestingContext.Provider value={value}>
      {children}
    </AbTestingContext.Provider>
  );
}

function useAbContext(): AbTestingContextValue {
  const ctx = useContext(AbTestingContext);
  if (!ctx) {
    throw new Error(
      "useVariant/useAbTracker must be used within an <AbTestingProvider>",
    );
  }
  return ctx;
}

function resolveVariantId(
  experiment: Experiment,
  visitorId: string,
  overrides: Record<string, string>,
): string {
  const override = overrides[experiment.id];
  if (override && experiment.variants.some((v) => v.id === override)) {
    return override;
  }
  return assignVariant(experiment, visitorId).id;
}

/**
 * Returns the assigned variant id for an experiment. Unknown experiment ids
 * resolve to `"control"` so a missing config never crashes the UI.
 *
 * @example
 * const variant = useVariant("hero-cta-copy");
 * return <Button>{variant === "explore" ? "Explore" : "Get Started"}</Button>;
 */
export function useVariant(experimentId: string): string {
  const { visitorId, overrides, track } = useAbContext();
  const experiment = experimentsById[experimentId];

  const variantId = experiment
    ? resolveVariantId(experiment, visitorId, overrides)
    : "control";

  // Record a single exposure per (experiment, variant) mount.
  useEffect(() => {
    if (!experiment) return;
    track("experiment_exposure", undefined, { experimentId, variantId });
  }, [experiment, experimentId, variantId, track]);

  return variantId;
}

/** Returns a stable `track(name, properties, attribution?)` function. */
export function useAbTracker(): AbTestingContextValue["track"] {
  return useAbContext().track;
}
