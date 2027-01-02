import { defineUtility } from '@pandacss/dev';

// Preserve the diagonal inset when moving from a circle (exponent 2)
// to superellipse(2) (exponent 4). https://x.com/diegohaz/status/2136072237145104403
const radiusScale = (1 - 0.5 ** (1 / 2)) / (1 - 0.5 ** (1 / 4));

export const smoothRadius = defineUtility({
  className: 'smooth-radius',
  property: 'borderRadius',
  transform(radius) {
    return {
      borderRadius: radius,
      '@supports (corner-shape: superellipse(2))': {
        cornerShape: 'superellipse(2)',
        borderRadius: `calc(${radius} * ${radiusScale})`,
      },
    };
  },
});
