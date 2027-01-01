// Keep the integration distances independent of the diagram's screen size.
const BETA_R = [0.0058, 0.0135, 0.0331];
const STEP_SIZE = 30;
export const MAX_STEPS = 20;
const RAY_LENGTH = (MAX_STEPS + 1) * STEP_SIZE;
const SUN_DISTANCE = 220;
const VIEW_STEPS = 24;

const rgb = (channels: number[]) =>
  `rgb(${channels.map((value) => Math.round(Math.min(value, 1) * 255)).join(' ')})`;

export const rayleighDensity = (altitude: number) => Math.exp(-altitude / 8);

export function densityPixel(steps: number, altitude: number) {
  const density = rayleighDensity(altitude);
  const relativePhase = 1 + 0.5 ** 2;

  return rgb(
    BETA_R.map((beta) => {
      let sum = 0;

      for (let i = 1; i <= steps; i++) {
        const depth = i * density * STEP_SIZE * 0.004;
        sum += density * Math.exp(-beta * depth) * STEP_SIZE;
      }

      return sum * beta * relativePhase * 0.45 * 0.22;
    })
  );
}

const acesFilm = (x: number) =>
  (x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14);

export function lightPixel(angle: number) {
  const radians = (angle * Math.PI) / 180;
  const mu = Math.cos(radians);
  const phase = (3 / (16 * Math.PI)) * (1 + mu * mu);
  const sunX = RAY_LENGTH / 2 + mu * SUN_DISTANCE;
  const sunY = Math.sin(radians) * SUN_DISTANCE;
  const step = RAY_LENGTH / VIEW_STEPS;

  // Four view samples are drawn for clarity. Integrate all 24 for the pixel.
  // In this sea-level approximation density is uniform along both paths.
  return rgb(
    BETA_R.map((beta) => {
      let sum = 0;

      for (let i = 0; i < VIEW_STEPS; i++) {
        const x = (i + 0.5) * step;
        const distance = (i + 1) * step + Math.hypot(sunX - x, sunY);
        sum += Math.exp(-beta * distance * 0.004) * step;
      }

      return acesFilm(10 * phase * beta * sum * 0.35);
    })
  );
}
