import { describe, expect, it } from 'vitest';
import { createRng } from '../src/core/rng';

describe('createRng', () => {
  it('test_rng_same_seed_produces_identical_sequence', () => {
    const a = createRng(1928);
    const b = createRng(1928);
    const seqA = Array.from({ length: 10 }, () => a.next());
    const seqB = Array.from({ length: 10 }, () => b.next());
    expect(seqA).toEqual(seqB);
  });

  it('test_rng_int_stays_within_inclusive_bounds', () => {
    const rng = createRng(42);
    for (let i = 0; i < 200; i++) {
      const value = rng.int(1, 9);
      expect(value).toBeGreaterThanOrEqual(1);
      expect(value).toBeLessThanOrEqual(9);
    }
  });
});
