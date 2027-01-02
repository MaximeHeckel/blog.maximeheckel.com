import type { ReactNode } from 'react';

import {
  Diagram,
  type DiagramStep,
  type Point2,
} from '@core/components/Diagram';

import { DotGrid, gridLayout, unit } from './Grid';
import { MotionLayout, Caption, FrameKey } from './MotionDiagram.styles';

const blue = 'var(--accent)',
  card = 'var(--card-bg)',
  ink = 'var(--text-secondary)',
  mint = 'var(--motion-mint)',
  sky = 'var(--motion-blue)';

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

const dot = (x: number, y: number, r: number, c = blue, amount = 1) => (
  <circle cx={x} cy={y} r={r} fill={c} opacity={amount} />
);

const ghost = (x: number, y: number, r: number, c = ink) => (
  <circle cx={x} cy={y} r={r} stroke={c} strokeDasharray="2 3" fill="none" />
);

const disk = (x: number, y: number, r: number) =>
  `M${x - r} ${y}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${-r * 2} 0Z`;

const difference = (
  x: number,
  y: number,
  X: number,
  Y: number,
  r: number,
  color = blue
) => <path d={disk(x, y, r) + disk(X, Y, r)} fillRule="evenodd" fill={color} />;

type Phase = { phase: number };

type Step = DiagramStep<Phase>;

interface WalkthroughProps {
  label: string;
  steps: readonly [Step, ...Step[]];
  caption: (step: number) => ReactNode;
  children: (
    cx: number,
    cy: number,
    unitSize: number,
    radius: number,
    t: number
  ) => ReactNode;
}

function Walkthrough({ label, steps, caption, children }: WalkthroughProps) {
  return (
    <MotionLayout scene="masks">
      <Diagram
        label={label}
        steps={steps}
        renderCaption={({ phase }) => (
          <Caption>{caption(Math.round(phase))}</Caption>
        )}
      >
        {({ phase }, { width, height }) => {
          const layout = gridLayout(width, height);
          const unitSize = (width - 48) / 16;
          const cy = layout.y0 + ((layout.rows - 1) * layout.pitch) / 2;
          return (
            <>
              <DotGrid layout={layout} />
              {children(width / 2, cy, unitSize, unitSize * 1.7, phase)}
            </>
          );
        }}
      </Diagram>
    </MotionLayout>
  );
}

function differenceCaption(step: number) {
  if (step === 0) return <span style={{ color: sky }}>Frame N−1</span>;
  if (step === 1 || step === 3)
    return (
      <>
        <FrameKey previous>{step === 1 ? 'Frame N−1' : 'Frame N'}</FrameKey>
        <FrameKey>{step === 1 ? 'Frame N' : 'Frame N+1'}</FrameKey>
      </>
    );
  return (
    <span style={{ color: sky }}>
      {step === 2 ? 'Mask = |L(N) − L(N−1)|' : 'Mask = |L(N+1) − L(N)|'}
    </span>
  );
}

const differenceSteps = [
  {
    title: 'Start with one frame',
    description:
      'Save the brightness of each pixel. This is the reference for the next frame.',
    state: { phase: 0 },
  },
  {
    title: 'Move the disk',
    description:
      'The disk moves up and to the right. The dotted outline shows where it was.',
    state: { phase: 1 },
  },
  {
    title: 'Subtract the frames',
    description:
      'Only the pixels that changed stay blue. The overlap disappears because its brightness stayed the same.',
    state: { phase: 2 },
  },
  {
    title: 'Advance one frame',
    description:
      'The last position becomes the reference. The disk now moves down and to the right.',
    state: { phase: 3 },
  },
  {
    title: 'Update the mask',
    description:
      'Compare the two most recent positions. The first position no longer contributes.',
    state: { phase: 4 },
  },
] as const;

export function FrameDifferenceDiagram() {
  return (
    <Walkthrough
      label="Frame differencing"
      steps={differenceSteps}
      caption={differenceCaption}
    >
      {(cx, cy, unitSize, radius, t) => {
        const distance = unitSize * 2;

        // The two displacements have equal length and different directions.
        const initial: Point2 = [cx - 0.88 * distance, cy - 0.02 * distance];
        const middle: Point2 = [cx + 0.08 * distance, cy - 0.3 * distance];
        const end: Point2 = [cx + 0.88 * distance, cy + 0.3 * distance];

        // Return to the current disk before comparing it with the next frame.
        const second = t >= 2.32;
        const previous = second ? middle : initial;
        const target = second ? end : middle;
        const progress = second ? unit((t - 2.32) / 0.68) : unit(t);
        const mask = second
          ? unit(t - 3)
          : unit(t - 1) * unit((2.32 - t) / 0.32);
        const trail = second
          ? unit(progress * 4)
          : unit(t * 4) * unit((2.32 - t) / 0.32);
        const x = lerp(previous[0], target[0], progress);
        const y = lerp(previous[1], target[1], progress);

        return (
          <>
            <g opacity={1 - mask}>
              {dot(...previous, radius, blue, 0.18 * trail)}
              {dot(x, y, radius)}
              <g opacity={trail}>{ghost(...previous, radius, ink)}</g>
            </g>
            {mask > 0 && (
              <g opacity={mask}>{difference(...previous, x, y, radius)}</g>
            )}
          </>
        );
      }}
    </Walkthrough>
  );
}

const decaySteps = [
  {
    title: 'Start with the motion mask',
    description:
      'The previous trail is empty, so only fresh motion appears in blue.',
    state: { phase: 0 },
  },
  {
    title: 'Fade the previous mask',
    description:
      'Multiply the previous trail by the decay factor. Mint shows the result before adding new motion.',
    state: { phase: 1 },
  },
  {
    title: 'Add the new motion',
    description:
      'Keep the brighter value at each pixel. Fresh motion wins in blue. The older trail stays mint.',
    state: { phase: 2 },
  },
  {
    title: 'Use the result again',
    description:
      'Save the combined mask for the next frame, then fade it and add the next motion mask.',
    state: { phase: 3 },
  },
  {
    title: 'Watch the trail fade',
    description: 'The older parts of the trail become dimmer with each frame.',
    state: { phase: 4 },
  },
] as const;

function decayCaption(step: number) {
  // Steps 2 and 3 isolate the decay and merge for the same frame.
  const [previous, current] = [
    ['N−1', 'N'],
    ['N', 'N+1'],
    ['N', 'N+1'],
    ['N+1', 'N+2'],
    ['N+4', 'N+5'],
  ][step];
  const prefix = `T(${current}) = max(`;

  return (
    <>
      <span>{prefix}</span>
      <span>
        <span
          style={{ color: step === 0 ? ink : mint }}
        >{`T(${previous}) × decay`}</span>
        , <span style={{ color: step === 1 ? ink : sky }}>motion</span>)
      </span>
    </>
  );
}

const decay = 0.8;

export function TemporalDecayDiagram() {
  return (
    <Walkthrough
      label="Temporal decay"
      steps={decaySteps}
      caption={decayCaption}
    >
      {(cx, y, u, r, t) => {
        const age = t <= 1 ? t : t <= 2 ? 1 : t <= 3 ? t - 1 : 2 + (t - 3) * 3;
        const head = t < 2 ? unit(t - 1) : age;
        return (
          <>
            {Array.from({ length: 6 }, (_, k) => {
              const x = cx + u * (2 * k - 4),
                a = Math.max(0, age - k);
              const light = decay ** a;
              const reveal = k === 0 ? 1 : unit(head - k + 1);
              if (!reveal) return null;
              return (
                <g key={k} opacity={reveal}>
                  {difference(x - 2 * u, y, x, y, r, card)}
                  <g opacity={light}>
                    {difference(x - 2 * u, y, x, y, r, mint)}
                    <g opacity={unit(1 - a)}>
                      {difference(x - 2 * u, y, x, y, r, blue)}
                    </g>
                  </g>
                </g>
              );
            })}
          </>
        );
      }}
    </Walkthrough>
  );
}
