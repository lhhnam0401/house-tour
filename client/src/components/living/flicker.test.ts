import { describe, it, expect } from 'vitest'
import { flicker, FLICKER_MIN, FLICKER_MAX } from './flicker'

describe('flicker', () => {
  it('stays within [0.75, 1.0]', () => {
    for (let i = 0; i < 5000; i++) {
      const v = flicker(i * 0.0137, i % 11)
      expect(v).toBeGreaterThanOrEqual(FLICKER_MIN)
      expect(v).toBeLessThanOrEqual(FLICKER_MAX)
    }
  })

  it('varies over time and uses most of its range', () => {
    const samples = Array.from({ length: 600 }, (_, i) => flicker(i / 60, 3))
    expect(Math.max(...samples) - Math.min(...samples)).toBeGreaterThan(0.15)
    expect(new Set(samples.map((s) => s.toFixed(3))).size).toBeGreaterThan(50)
  })

  it('is deterministic, and different seeds move independently', () => {
    expect(flicker(1.234, 5)).toBe(flicker(1.234, 5))
    expect(flicker(1.234, 5)).not.toBe(flicker(1.234, 6))
  })
})
