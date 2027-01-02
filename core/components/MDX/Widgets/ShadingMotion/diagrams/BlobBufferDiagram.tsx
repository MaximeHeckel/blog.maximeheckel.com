import { DiagramCard, DiagramStage } from '@core/components/Diagram';

import { MotionLayout } from './MotionDiagram.styles';

const fields = ['X', 'Y', 'Size', 'Conf.'];

const slots = [
  [0.28, 0.91, 0.56, 0.43],
  [0.96, 0.75, 0.38, 0.21],
];

export function BlobBufferDiagram() {
  return (
    <MotionLayout scene="slots">
      <DiagramCard>
        <DiagramStage
          label="Blob storage buffer"
          description="Each slot stores X, Y, size and confidence as four 32-bit floats. Slot 00 passes the 0.30 confidence threshold at 0.43. Slot 01 is discarded at 0.21. Twelve slots use 192 bytes."
        >
          {({ width, height }) => {
            const inset = width < 440 ? 12 : 24;
            const length = width - 2 * inset;
            const cell = length / 8;
            const top = height / 2 - 39;
            const ruler = top + 108;
            return (
              <g
                transform={`translate(${inset} 0)`}
                fill="var(--text-secondary)"
                textAnchor="middle"
                dominantBaseline="middle"
              >
                {slots.map((values, i) => {
                  const keep = values[3] >= 0.3;
                  const color = keep
                    ? 'var(--motion-mint)'
                    : 'var(--motion-gold)';
                  return (
                    <g key={i} transform={`translate(${i * 4 * cell} ${top})`}>
                      <text
                        x={2 * cell}
                        y={-39}
                        style={{ fontSize: width < 350 ? 10 : 12 }}
                      >
                        Slot 0{i}
                        <tspan fill={color}>
                          {' '}
                          · {keep ? 'Keep' : 'Discard'}
                        </tspan>
                      </text>
                      <path
                        d={`M0 -10v-9H${4 * cell}v9`}
                        fill="none"
                        stroke="var(--diagram-edge)"
                      />
                      {values.map((v, j) => {
                        const tint =
                          j === 3
                            ? color
                            : j === 2
                              ? 'var(--text-secondary)'
                              : 'var(--motion-blue)';
                        const fontSize = Math.min(12, cell / 3.3);
                        return (
                          <g
                            key={fields[j]}
                            transform={`translate(${j * cell} 0)`}
                            fill={tint}
                          >
                            <rect
                              width={cell}
                              height={54}
                              fillOpacity={j === 3 ? 0.14 : 0.05}
                              stroke={tint}
                              strokeOpacity={0.54}
                            />
                            <text x={cell / 2} y={27} style={{ fontSize }}>
                              {v.toFixed(2)}
                            </text>
                            <text x={cell / 2} y={75} style={{ fontSize }}>
                              {fields[j]}
                            </text>
                          </g>
                        );
                      })}
                    </g>
                  );
                })}
                <g transform={`translate(0 ${ruler})`}>
                  <path
                    d={`M0 -6V6M0 0H${length}M${length} -6V6`}
                    stroke="var(--diagram-edge)"
                    fill="none"
                  />
                  <text
                    x={length / 2}
                    y={width < 376 ? 19 : 0}
                    style={{
                      paintOrder: 'stroke',
                      stroke: 'var(--card-bg)',
                      strokeWidth: 10,
                      strokeLinejoin: 'round',
                      fontSize: width < 360 ? 11 : 12,
                    }}
                  >
                    12 slots × 16 bytes = 192 bytes
                  </text>
                </g>
              </g>
            );
          }}
        </DiagramStage>
      </DiagramCard>
    </MotionLayout>
  );
}
