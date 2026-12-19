import type { Place } from "./places";

// A place plus each friend's travel time to it, in seconds.
export type TimedPlace = Place & { times: number[] };

// The difference between the slowest and the fastest friend.
export function getGap(times: number[]): number {
  const slowest = Math.max(...times);
  const fastest = Math.min(...times);
  return slowest - fastest;
}

// Everyone's travel time added together.
export function getTotal(times: number[]): number {
  let total = 0;
  for (const time of times) {
    total += time;
  }
  return total;
}

// Fairest first: smallest gap, then shortest total time.
export function rankByFairness(places: TimedPlace[]): TimedPlace[] {
  return [...places].sort((a, b) => {
    const gapDifference = getGap(a.times) - getGap(b.times);
    if (gapDifference !== 0) {
      return gapDifference;
    }
    return getTotal(a.times) - getTotal(b.times);
  });
}
