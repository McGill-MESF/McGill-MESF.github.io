// Numbers behind the drawings on the two research pages. A fixed seed gives the same picture at every build.
export function random(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Draws from a normal distribution (Box-Muller). */
export function normal(seed: number) {
  const u = random(seed);
  return () => Math.sqrt(-2 * Math.log(1 - u())) * Math.cos(2 * Math.PI * u());
}

/** Simulated prices: geometric Brownian motion over one year, starting at 100. */
export function pricePaths(count: number, steps: number, drift: number, volatility: number, seed: number) {
  const z = normal(seed);
  return Array.from({ length: count }, () => {
    let log = 0;
    return [100, ...Array.from({ length: steps }, () => {
      log += (drift - volatility ** 2 / 2) / steps + volatility * Math.sqrt(1 / steps) * z();
      return 100 * Math.exp(log);
    })];
  });
}

export const line = (points: [number, number][]) => 'M' + points.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L');
