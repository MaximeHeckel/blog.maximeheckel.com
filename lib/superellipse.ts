// Set --corner-radius to the original round radius. A superellipse with
// exponent n meets the diagonal at r * (1 - 0.5^(1/n)). Preserve that inset
// as the curve changes. https://x.com/diegohaz/status/2136072237145104403
export const superellipse = {
  borderRadius: 'var(--corner-radius)',
  '@supports (corner-shape: superellipse(2)) and (width: calc(1px * pow(2, 2)))':
    {
      '--corner-n': 'pow(2, var(--corner-k, 2))',
      '--corner-factor':
        'calc((1 - pow(0.5, 1 / 2)) / (1 - pow(0.5, 1 / var(--corner-n))))',
      cornerShape: 'superellipse(var(--corner-k, 2))',
      borderRadius: 'calc(var(--corner-radius) * var(--corner-factor))',
    },
} as const;
