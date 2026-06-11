/**
 * Central registry of active experiments.
 *
 * Add or remove experiments here. Nothing else in the app needs to know about
 * an experiment until it calls `useVariant("<id>")`.
 */

import type { Experiment } from "./types";

export const experiments: Experiment[] = [
  {
    id: "hero-cta-copy",
    description:
      "Homepage hero primary call-to-action wording. Tests whether an " +
      'action-oriented label ("Explore Services") converts better than the ' +
      'neutral "Get Started".',
    variants: [
      { id: "control", weight: 1 }, // "Get Started"
      { id: "explore", weight: 1 }, // "Explore Services"
    ],
  },
];

/** Fast lookup by id, built once at module load. */
export const experimentsById: Record<string, Experiment> = Object.fromEntries(
  experiments.map((experiment) => [experiment.id, experiment]),
);
