import { useId, useState } from 'react';

import {
  DiagramCard,
  DiagramHatch,
  DiagramStage,
  ISOMETRIC_CAMERA,
  createProjection,
  type Point2,
} from '@core/components/Diagram';
import { Slider } from '@core/components/Slider';

import { MotionLayout } from './MotionDiagram.styles';

const blue = 'var(--accent)',
  sky = 'var(--motion-blue)',
  gold = 'var(--motion-gold)',
  card = 'var(--card-bg)',
  edge = 'var(--diagram-edge)',
  ink = 'var(--text-secondary)';

const each = <T,>(n: number, fn: (i: number) => T) =>
  Array.from({ length: n }, (_, i) => fn(i));

const text = (
  x: number,
  y: number,
  label: string,
  fill = ink,
  anchor: 'start' | 'middle' = 'middle'
) => (
  <text x={x} y={y} fill={fill} textAnchor={anchor} dominantBaseline="middle">
    {label}
  </text>
);

const dot = (x: number, y: number, r: number, fill: string) => (
  <circle cx={x} cy={y} r={r} fill={fill} />
);

const ghost = (x: number, y: number, r: number) => (
  <circle cx={x} cy={y} r={r} stroke={ink} strokeDasharray="2 3" fill="none" />
);

type OrbitPoint = (angle: number) => Point2;

function Sphere({
  cx,
  cy,
  r,
  pattern,
}: {
  cx: number;
  cy: number;
  r: number;
  pattern: string;
}) {
  return (
    <g transform={`translate(${cx} ${cy})`}>
      {dot(0, 0, r, 'var(--background)')}
      <circle
        r={r}
        fill={blue}
        fillOpacity=".19"
        stroke={sky}
        strokeWidth="1.2"
      />
      <path
        d={`M${-r},0a${r} ${r} 0 0 0 ${r * 2} 0Q0 ${r * 0.46} ${-r} 0`}
        fill={`url(#${pattern})`}
      />
      <ellipse
        rx={r}
        ry={0.5 * r}
        stroke={sky}
        strokeOpacity=".5"
        fill="none"
        transform="rotate(-18)"
      />
      <ellipse
        rx={0.43 * r}
        ry={r}
        stroke={sky}
        strokeOpacity=".5"
        fill="none"
        transform="rotate(-18)"
      />
    </g>
  );
}

function orbitGeometry(x: number, y: number, r: number): OrbitPoint {
  const { project } = createProjection(
    { width: 2 * r + 36, height: 2 * r + 56 },
    { ...ISOMETRIC_CAMERA, span: [2, 2], target: [0, 0, 0] }
  );
  const [ox, oy] = project([0, 0, 0]);
  const at: OrbitPoint = (deg) => {
    const a = ((deg + 45) * Math.PI) / 180;
    const [aX, aY] = project([-Math.sin(a), 0, Math.cos(a)]);
    return [x + aX - ox, y + aY - oy];
  };
  return at;
}

function ArcArrow({
  at,
  begin,
  delta,
  color,
}: {
  at: OrbitPoint;
  begin: number;
  delta: number;
  color: string;
}) {
  const points = each(100, (i) => at(begin + (delta * i) / 99));
  const tangent =
    (Math.atan2(points[51][1] - points[49][1], points[51][0] - points[49][0]) *
      180) /
    Math.PI;
  return (
    <g>
      <polyline
        points={points.map((p) => p.join(',')).join(' ')}
        fill="none"
        stroke={color}
        strokeWidth={1.6}
      />
      <g transform={`translate(${points[50].join(' ')}) rotate(${tangent})`}>
        <path fill={color} d="M1 0L-8 -4V4Z" />
      </g>
    </g>
  );
}

function Orbit({ at }: { at: OrbitPoint }) {
  return (
    <polyline
      fill="none"
      stroke={edge}
      strokeDasharray="2 4"
      points={each(121, (i) => at(i * 3).join(',')).join(' ')}
    />
  );
}

export function WagonWheelDiagram() {
  const [degrees, setDegrees] = useState(270);
  const pattern = useId();
  const apparent = degrees > 180 ? degrees - 360 : degrees;
  return (
    <MotionLayout scene="wheel">
      <DiagramCard>
        <DiagramStage
          label="Continuous orbit and sampled motion"
          description={`A clockwise rotation of ${degrees} degrees per frame looks like ${degrees === 180 ? 'either direction' : Math.abs(apparent) + ' degrees ' + (apparent < 0 ? 'counterclockwise' : 'clockwise')} between samples.`}
        >
          {({ width: w, height: h }) => {
            const compact = w < 507;
            const r = Math.min(122, compact ? w * 0.34 : w * 0.184),
              firstY = compact ? 128 : 161,
              firstX = compact ? w * 0.5 : w * 0.255,
              secondY = compact ? 367 : firstY,
              secondX = compact ? w * 0.5 : w * 0.745;
            const angle = 45;
            return (
              <>
                <DiagramHatch id={pattern} />
                {each(2, (i) => {
                  const cx = i ? secondX : firstX,
                    cy = i ? secondY : firstY,
                    at = orbitGeometry(cx, cy, r),
                    turn = i ? apparent : degrees,
                    c = i ? gold : sky;
                  const [sx, sy] = at(angle),
                    [ex, ey] = at(angle + degrees);
                  return (
                    <g key={i}>
                      {text(
                        cx,
                        cy - r * 0.58 - 34,
                        i ? 'Apparent motion' : 'Actual motion',
                        c
                      )}
                      <Orbit at={at} />
                      <ArcArrow at={at} begin={angle} delta={turn} color={c} />
                      {i === 1 && degrees === 180 && (
                        <ArcArrow
                          at={at}
                          begin={angle}
                          delta={-180}
                          color={c}
                        />
                      )}
                      {!i &&
                        Math.abs(turn) > 70 &&
                        each(11, (j) => (
                          <g key={j}>
                            {dot(
                              ...at(angle + (degrees * (j + 1)) / 12),
                              2.35,
                              c
                            )}
                          </g>
                        ))}
                      {dot(sx, sy, r * 0.133, card)}
                      {ghost(sx, sy, r * 0.133)}
                      <Sphere cx={ex} cy={ey} r={r * 0.145} pattern={pattern} />
                      {text(
                        cx,
                        cy + r * 0.58 + 35,
                        i === 1 && degrees === 180
                          ? '180° · Either way'
                          : Math.abs(turn) +
                              '° ' +
                              (turn < 0 ? 'Counterclockwise' : 'Clockwise'),
                        c
                      )}
                    </g>
                  );
                })}

                {ghost(w / 2 - 104, h - 33, 8)}
                {text(w / 2 - 85, h - 32, 'Frame N', ink, 'start')}
                <Sphere cx={w / 2 + 21} cy={h - 33} r={9} pattern={pattern} />
                {text(w / 2 + 42, h - 32, 'Frame N+1', ink, 'start')}
              </>
            );
          }}
        </DiagramStage>
      </DiagramCard>
      <Slider
        label="Rotation per frame"
        min={30}
        max={330}
        step={5}
        value={degrees}
        labelValue={degrees + '°'}
        hideDots
        onChange={setDegrees}
      />
    </MotionLayout>
  );
}

export function ObjectSmearDiagram() {
  const angle = 90;
  const [spread, setSpread] = useState(160);
  const pattern = useId();
  return (
    <MotionLayout scene="smear">
      <DiagramCard>
        <DiagramStage
          label="Sampling a circular trajectory during exposure"
          description={
            spread
              ? 'Copies of the sphere span ' +
                spread +
                ' degrees of the orbit and fade at both ends.'
              : 'A single sphere with no smear.'
          }
        >
          {({ width: w, height: h }) => {
            const compact = w < 507;
            const x = w / 2,
              y = h / 2,
              r = Math.min(w * 0.377, compact ? 143 : 198),
              at = orbitGeometry(x, y, r),
              radius = r * 0.158;
            const n = spread === 0 ? 0 : 17,
              weight = (i: number) =>
                (1 - Math.cos(((i + 0.5) / n) * Math.PI * 2)) / 2;

            return (
              <>
                <DiagramHatch id={pattern} />
                <Orbit at={at} />
                {each(n, (i) => {
                  const [a, b] = at(angle + (i / (n - 1) - 0.5) * spread);
                  return (
                    <circle
                      key={i}
                      cx={a}
                      cy={b}
                      r={radius}
                      fill={blue}
                      stroke={sky}
                      opacity={weight(i) * 0.35 * Math.min(1, spread / 120)}
                    />
                  );
                })}
                <Sphere
                  cx={at(angle)[0]}
                  cy={at(angle)[1]}
                  r={radius}
                  pattern={pattern}
                />
              </>
            );
          }}
        </DiagramStage>
      </DiagramCard>
      <Slider
        label="Smear"
        min={0}
        max={280}
        step={1}
        value={spread}
        labelValue={spread + '°'}
        hideDots
        onChange={setSpread}
      />
    </MotionLayout>
  );
}
