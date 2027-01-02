import { useId } from 'react';

export const unit = (value: number) => Math.max(0, Math.min(1, value));

export function gridLayout(w: number, h: number) {
  const pitch = w < 430 ? 15 : 18;
  // The grid ends 12px above the footer, which adds another 4px of optical spacing.
  const lastY = h - 13;
  const cols = Math.floor((w - 24) / pitch),
    rows = 1 + Math.floor((lastY - 16) / pitch);
  const x0 = (w - (cols - 1) * pitch) / 2,
    y0 = lastY - (rows - 1) * pitch;

  return { pitch, cols, rows, x0, y0 };
}

export function DotGrid({
  layout: { pitch, cols, rows, x0, y0 },
}: {
  layout: ReturnType<typeof gridLayout>;
}) {
  const pattern = useId();
  return (
    <>
      <defs>
        <pattern
          id={pattern}
          patternUnits="userSpaceOnUse"
          x={x0 - pitch / 2}
          y={y0 - pitch / 2}
          width={pitch}
          height={pitch}
        >
          <circle
            cx={pitch / 2}
            cy={pitch / 2}
            r={1}
            fill="var(--diagram-edge)"
            opacity={0.52}
          />
        </pattern>
      </defs>
      <rect
        x={x0 - pitch / 2}
        y={y0 - pitch / 2}
        width={cols * pitch}
        height={rows * pitch}
        fill={'url(#' + pattern + ')'}
      />
    </>
  );
}
