import { type PointerEvent, useState, useMemo, useRef } from 'react';

import {
  DiagramCard,
  DiagramStage,
  type Point2,
  type Viewport,
} from '@core/components/Diagram';
import { Select } from '@core/components/Select';

import { DotGrid, gridLayout, unit } from './Grid';
import {
  MotionLayout,
  DrawingSurface,
  FlowMode,
  FlowTools,
} from './MotionDiagram.styles';

type Cell = {
  key: number;
  d: number;
  x: number;
  y: number;
  alpha: number;
  g: number;
  b: number;
};

interface FieldProps extends Viewport {
  path: Point2[];
  vertical: boolean;
  backwards: boolean;
  mode: Mode;
}

const modes = ['Mask', 'Flow map', 'Vectors'] as const;

type Mode = (typeof modes)[number];

const directions = ['Left', 'Right', 'Up', 'Down'].map((label) => ({
  label,
  value: label,
}));

const isVerticalDirection = (value: string) =>
  value === 'Up' || value === 'Down';

const wave: Point2[] = Array.from({ length: 101 }, (_, i) => {
  const t = i / 100;
  return [0.105 + 0.79 * t, 0.5 - 0.235 * Math.sin(2.3 * Math.PI * t - 0.52)];
});

// Sample the local motion of a soft spot. A quadratic brightness profile keeps
// the four comparisons continuous as a stroke turns between the grid axes.

function flowSample(dx: number, dy: number) {
  const length = Math.hypot(dx, dy);
  const x = dx / length,
    y = -dy / length;
  const luma = 0.4;
  const delta = (a: number, b: number) =>
    Math.abs(luma - luma * unit(1 - ((x + a) ** 2 + (y + b) ** 2) / 4));
  const rawX = delta(1, 0) - delta(-1, 0);
  const rawY = delta(0, 1) - delta(0, -1);
  const mag = Math.hypot(rawX, rawY);
  const g = 0.5 + (0.5 * rawX) / mag,
    b = 0.5 + (0.5 * rawY) / mag;
  return {
    g,
    b,
  };
}

// Paint the estimate along the stroke. Hold persistence fixed while comparing
// the three views, so reversing the same path preserves its motion mask.

function makeField(path: Point2[], w: number, h: number, vertical: boolean) {
  const { pitch, cols, rows, x0, y0 } = gridLayout(w, h);
  const radius = pitch * (w < 430 ? 2.6 : 3.25);
  const points = path.map(([u, v]) =>
    vertical ? [v * w, u * h] : [u * w, v * h]
  );
  const cells = new Map<number, Cell>();
  for (let k = 1; k < points.length; k++) {
    const [x, y] = points[k - 1],
      [X, Y] = points[k];
    const dx = X - x,
      dy = Y - y,
      l2 = dx * dx + dy * dy;
    if (l2 < 0.001) continue;
    const sample = flowSample(dx, dy);
    const i0 = Math.max(0, Math.ceil((Math.min(x, X) - radius - x0) / pitch));
    const i1 = Math.min(
      cols - 1,
      Math.floor((Math.max(x, X) + radius - x0) / pitch)
    );
    const j0 = Math.max(0, Math.ceil((Math.min(y, Y) - radius - y0) / pitch));
    const j1 = Math.min(
      rows - 1,
      Math.floor((Math.max(y, Y) + radius - y0) / pitch)
    );
    for (let j = j0; j <= j1; j++) {
      for (let i = i0; i <= i1; i++) {
        const key = j * cols + i,
          px = x0 + i * pitch,
          py = y0 + j * pitch;
        const along = unit(((px - x) * dx + (py - y) * dy) / l2);
        const d = Math.hypot(px - x - along * dx, py - y - along * dy) / radius;
        if (d >= 1 || (cells.get(key)?.d ?? 1) <= d) continue;
        cells.set(key, { key, d, x: px, y: py, alpha: 1 - d * d, ...sample });
      }
    }
  }
  return { layout: { pitch, x0, y0, cols, rows }, cells: [...cells.values()] };
}

function Field({
  width: w,
  height: h,
  path,
  vertical,
  backwards,
  mode,
}: FieldProps) {
  const { layout, cells } = useMemo(
    () => makeField(path, w, h, vertical),
    [path, w, h, vertical]
  );

  return (
    <>
      <DotGrid layout={layout} />
      {cells.map(({ key, x, y, g, b, alpha }) => {
        const green = backwards ? 1 - g : g;
        const blue = backwards ? 1 - b : b;
        const rgb =
          'rgb(102 ' +
          Math.round(255 * green) +
          ' ' +
          Math.round(255 * blue) +
          ')';
        const size = layout.pitch - 1.5;
        if (mode !== 'Vectors')
          return (
            <rect
              key={key}
              x={x - size / 2}
              y={y - size / 2}
              width={size}
              height={size}
              rx={1.5}
              fill={mode === 'Mask' ? 'var(--text-primary)' : rgb}
              opacity={alpha}
            />
          );
        const theta = (Math.atan2(1 - 2 * blue, 2 * green - 1) * 180) / Math.PI;
        const scale = (layout.pitch / 18) * (0.45 + 0.55 * alpha);
        return (
          <path
            key={key}
            d="M-6.4 0H6.4M2 -4.2L6.4 0L2 4.2"
            transform={`translate(${x} ${y}) rotate(${theta}) scale(${scale})`}
            stroke={`color-mix(in oklch,${rgb} 70%, var(--text-primary))`}
            strokeWidth={1.65}
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity={0.2 + 0.8 * alpha}
            fill="none"
          />
        );
      })}
    </>
  );
}

export function OpticalFlowDiagram() {
  const [mode, setMode] = useState<Mode>('Vectors');
  const [path, setPath] = useState(wave);
  const [direction, setDirection] = useState('Right');
  const drag = useRef<{ pointerId: number; points: Point2[] } | null>(null);

  const backwards = direction === 'Left' || direction === 'Up';
  const vertical = isVerticalDirection(direction);

  const chooseDirection = (value: string | null) => {
    if (!value) return;
    // Reversing preserves a drawn path. Changing axes restores the wave.
    if (vertical !== isVerticalDirection(value)) setPath(wave);
    setDirection(value);
  };

  const position = (e: PointerEvent<HTMLDivElement>): Point2 => {
    const rect = e.currentTarget.getBoundingClientRect();
    return [
      unit((e.clientX - rect.left) / rect.width),
      unit((e.clientY - rect.top) / rect.height),
    ];
  };

  const move = (e: PointerEvent<HTMLDivElement>) => {
    const track = drag.current;
    if (!track || e.pointerId !== track.pointerId) return;
    const point = position(e);
    const last = track.points[track.points.length - 1];
    if (Math.hypot(point[0] - last[0], point[1] - last[1]) < 0.009) return;
    track.points.push(point);
    if (track.points.length > 400) track.points.shift();
    const [startX, startY] = track.points[0];
    const dx = point[0] - startX,
      dy = point[1] - startY;
    const isVertical = Math.abs(dy) > Math.abs(dx);
    const reverse = (isVertical ? dy : dx) < 0;
    const next = track.points.map<Point2>(([a, b]) =>
      isVertical ? [b, a] : [a, b]
    );
    setPath(reverse ? next.reverse() : next);
    setDirection(
      isVertical ? (reverse ? 'Up' : 'Down') : reverse ? 'Left' : 'Right'
    );
  };

  const end = (e: PointerEvent<HTMLDivElement>) => {
    if (drag.current?.pointerId !== e.pointerId) return;
    drag.current = null;
  };
  return (
    <MotionLayout>
      <DiagramCard>
        <DrawingSurface
          onPointerDown={(e) => {
            if (!e.isPrimary || e.button !== 0) return;
            e.currentTarget.setPointerCapture(e.pointerId);
            drag.current = { pointerId: e.pointerId, points: [position(e)] };
          }}
          onPointerMove={move}
          onPointerUp={end}
          onPointerCancel={end}
          onLostPointerCapture={end}
        >
          <DiagramStage
            label="Optical flow"
            description="Drag to draw a path or select a motion direction. Compare the same path as a motion mask, a texture encoding X in green and Y in blue, and a field of decoded arrows."
          >
            {(viewport) => (
              <Field
                {...viewport}
                path={path}
                vertical={vertical}
                backwards={backwards}
                mode={mode}
              />
            )}
          </DiagramStage>
        </DrawingSurface>
        <FlowTools>
          <div role="group" aria-label="View">
            {modes.map((value) => (
              <FlowMode
                key={value}
                type="button"
                aria-pressed={mode === value}
                onClick={() => setMode(value)}
              >
                {value}
              </FlowMode>
            ))}
          </div>
          <Select
            label="Motion direction"
            items={directions}
            value={direction}
            onChange={chooseDirection}
            minWidth={96}
          />
        </FlowTools>
      </DiagramCard>
    </MotionLayout>
  );
}
