/**
 * Fire flicker in [0.75, 1.0]: three sines at unrelated frequencies with amplitudes summing to 1,
 * so the result never leaves its range. `seed` shifts the phases so each flame moves on its own.
 */
export function flicker(t: number, seed = 0): number {
  const s = seed * 1.618
  const n = Math.sin(t * 7.3 + s) * 0.5 + Math.sin(t * 13.1 + s * 2.3) * 0.3 + Math.sin(t * 23.7 + s * 3.7) * 0.2
  return 0.875 + n * 0.125
}

export const FLICKER_MIN = 0.75
export const FLICKER_MAX = 1
