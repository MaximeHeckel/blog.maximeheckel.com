import { styled } from 'styled-system/jsx';

import {
  Point2,
  arrowPaths,
} from '../../GlobalIllumination/diagrams/shared/geometry';

export const Root = styled('div', {
  base: {
    display: 'flex',
    flexDirection: 'column',
    gap: 'var(--space-5)',
    '& svg[role="img"] text': {
      paintOrder: 'stroke',
      stroke: 'var(--card-bg)',
      strokeWidth: '4px',
      strokeLinejoin: 'round',
    },
  },
});

export function Hatch({ id }: { id: string }) {
  return (
    <defs>
      <pattern
        id={id}
        width={3}
        height={6}
        patternUnits="userSpaceOnUse"
        patternTransform="rotate(-30)"
      >
        <path d="M0 0V6" stroke="var(--gi-edge)" strokeWidth={0.75} />
      </pattern>
    </defs>
  );
}

export function Arrow({
  from,
  to,
  color,
}: {
  from: Point2;
  to: Point2;
  color: string;
}) {
  const { shaft, head } = arrowPaths(from, to);

  return (
    <>
      <path d={shaft} stroke={color} strokeWidth={1.3} fill="none" />
      <path d={head} fill={color} />
    </>
  );
}

export function Marker({
  at: [x, y],
  color = 'var(--accent)',
}: {
  at: Point2;
  color?: string;
}) {
  return (
    <>
      <circle
        cx={x}
        cy={y}
        r={5}
        fill="var(--background)"
        stroke={color}
        strokeWidth={1.2}
      />
      <circle cx={x} cy={y} r={2} fill={color} />
    </>
  );
}
