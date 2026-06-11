/**
 * Deterministic variant assignment.
 *
 * Assignment is a pure function of the experiment and a stable visitor id, so
 * it needs no server and produces a consistent bucketing on every render.
 */

import type { Experiment, Variant } from "./types";

/**
 * FNV-1a 32-bit hash, returned as an unsigned integer. Small, fast, and stable
 * across browsers — good enough for evenly spreading visitors across buckets.
 */
export function hashString(input: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    // 32-bit FNV prime multiply via shifts to stay in integer range.
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

/** Maps a hash to a stable float in the half-open interval [0, 1). */
export function hashToUnitInterval(input: string): number {
  return hashString(input) / 0x100000000;
}

/**
 * Picks a variant for a visitor using cumulative, weight-normalised buckets.
 * Deterministic: identical (experiment, visitorId) pairs always resolve to the
 * same variant.
 */
export function assignVariant(
  experiment: Experiment,
  visitorId: string,
): Variant {
  const variants = experiment.variants;
  if (!variants || variants.length === 0) {
    throw new Error(`Experiment "${experiment.id}" has no variants`);
  }

  if (experiment.enabled === false) {
    return variants[0];
  }

  const weights = variants.map((v) =>
    typeof v.weight === "number" && v.weight > 0 ? v.weight : 1,
  );
  const total = weights.reduce((sum, w) => sum + w, 0);

  // Salt the hash with the experiment id so a visitor is not correlated across
  // experiments (otherwise the same person lands in the same relative bucket
  // for every test).
  const point = hashToUnitInterval(`${experiment.id}:${visitorId}`) * total;

  let cumulative = 0;
  for (let i = 0; i < variants.length; i++) {
    cumulative += weights[i];
    if (point < cumulative) {
      return variants[i];
    }
  }

  // Floating-point guard: fall back to the last variant.
  return variants[variants.length - 1];
}
