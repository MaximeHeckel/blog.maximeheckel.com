import type { Point2 } from '../../GlobalIllumination/diagrams/shared/geometry';

export const CENTER = 400;
export const ATMOSPHERE = 115;
export const PLANET = 82;

// The viewer is at the origin, looking within 30° of the positive x axis.
// Intersect a sphere in the plane containing the ray and the sphere center.
export function intersect(angle: number, planet: boolean) {
  const radians = (angle * Math.PI) / 180;
  const x = Math.cos(radians);
  const y = -Math.sin(radians);
  const closest = CENTER * x;
  const offset = CENTER * y;
  const point = (distance: number): Point2 => [distance * x, distance * y];

  function hits(radius: number) {
    const discriminant = radius ** 2 - offset ** 2;
    if (discriminant < 0) return null;

    const halfChord = Math.sqrt(discriminant);
    return { near: closest - halfChord, far: closest + halfChord };
  }

  const atmosphere = hits(ATMOSPHERE);
  const ground = planet ? hits(PLANET) : null;

  return { point, closest, atmosphere, ground };
}
