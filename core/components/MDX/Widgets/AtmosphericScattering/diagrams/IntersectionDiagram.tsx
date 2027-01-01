import { useId, useState } from 'react';

import {
  Diagram,
  DiagramArrow,
  DiagramHatch,
  DiagramLayout,
  DiagramMarker,
  type DiagramStep,
  type Point2,
  type Viewport,
} from '@core/components/Diagram';
import { Slider } from '@core/components/Slider';

import { ATMOSPHERE, CENTER, PLANET, intersect } from './intersection';

type IntersectionState = { construction: number; march: number };
type Step = DiagramStep<IntersectionState>;

function intersectionSteps(planet: boolean): [Step, Step, Step] {
  return [
    {
      title: 'Cast a view ray',
      description:
        'Change the ray angle to see where the ray enters and exits the atmosphere, or misses it entirely.',
      state: { construction: 0, march: 0 },
    },
    {
      title: planet ? 'Test the planet' : 'Find the closest point',
      description: planet
        ? 'If the ray intersects the planet, the first ground intersection ends the visible segment.'
        : 'Project the sphere center C onto the ray. The ray intersects the atmosphere when this distance is less than the radius.',
      state: { construction: 1, march: 0 },
    },
    {
      title: 'Sample the visible segment',
      description: planet
        ? 'March from the atmospheric entry to the ground or the atmospheric exit, whichever comes first.'
        : 'Only march between the two intersections. A ray that misses the atmosphere needs no samples.',
      state: { construction: 0, march: 1 },
    },
  ];
}

const atmosphereSteps = intersectionSteps(false);
const planetSteps = intersectionSteps(true);

function Sphere({ radius, planet }: { radius: number; planet: boolean }) {
  const hatch = useId();

  return (
    <g stroke="var(--diagram-edge)" fill="none">
      {planet ? (
        <>
          <DiagramHatch id={hatch} />
          <circle r={radius} fill="var(--background)" />
          <path
            d={`M0 ${-radius} A${radius} ${radius} 0 0 1 0 ${radius} A${radius * 0.42} ${radius} 0 0 0 0 ${-radius}`}
            transform="rotate(30)"
            fill={`url(#${hatch})`}
            stroke="none"
          />
        </>
      ) : null}
      <circle r={radius} />
      {[0, 90].map((rotation) => (
        <g
          key={rotation}
          transform={`rotate(${rotation - 18})`}
          strokeWidth={0.8}
        >
          {[-1, 1].map((side) => (
            <path
              key={side}
              d={`M${-radius} 0 A${radius} ${radius * 0.32} 0 0 ${side === 1 ? 0 : 1} ${radius} 0`}
              strokeDasharray={side === 1 ? undefined : '2 4'}
              opacity={side === 1 ? 0.7 : 0.4}
            />
          ))}
        </g>
      ))}
    </g>
  );
}

interface IntersectionSceneProps {
  angle: number;
  planet: boolean;
  viewport: Viewport;
  state: IntersectionState;
}

function IntersectionScene({
  angle,
  planet,
  viewport,
  state,
}: IntersectionSceneProps) {
  const { point, closest, atmosphere, ground } = intersect(angle, planet);
  const { width, height } = viewport;
  const { construction, march } = state;
  // Push in on the sphere for the construction and marching steps.
  // Keep the closest point in frame even when the ray misses the sphere.
  const zoom = construction + march;
  const wide = (width - 84) / 560;
  const close = Math.min(
    (width - 128) / (2 * ATMOSPHERE),
    (height - 110) / (2 * ATMOSPHERE),
    (height / 2 - 56) / Math.max(1, Math.abs(point(closest)[1]))
  );
  const scale = wide + (Math.max(wide, close) - wide) * zoom;
  const cx = width / 2 + (CENTER - 280) * wide * (1 - zoom);
  const ox = cx - CENTER * scale;
  const oy = height / 2;
  const radius = ATMOSPHERE * scale;
  const at = (distance: number): Point2 => {
    const [x, y] = point(distance);
    return [ox + x * scale, oy + y * scale];
  };
  const [hx, hy] = at(closest);
  const [dx, dy] = point(1);
  const length = Math.min(
    (width - 26 - ox) / (dx * scale),
    (height / 2 - 24) / (scale * Math.abs(dy))
  );
  const entry = atmosphere ? at(atmosphere.near) : null;
  const exit = atmosphere ? at(atmosphere.far) : null;
  const stop = ground?.near ?? atmosphere?.far;
  const side = angle < 0 ? -1 : 1;
  const labelY = oy + side * (radius + 34);
  const accent = 'var(--accent)';
  const neutral = 'var(--text-secondary)';

  const sampleCount =
    stop && atmosphere
      ? Math.max(
          1,
          Math.min(8, Math.floor(((stop - atmosphere.near) * scale) / 8))
        )
      : 0;

  return (
    <g>
      <g transform={`translate(${cx} ${oy})`}>
        <Sphere radius={radius} planet={false} />
        {planet ? <Sphere radius={PLANET * scale} planet /> : null}
      </g>

      <g fill={neutral} textAnchor="middle" dominantBaseline="middle">
        <path
          d={`M${cx} ${oy + side * radius}v${side * 18}`}
          stroke="var(--diagram-edge)"
        />
        <text x={cx} y={labelY}>
          Atmosphere
        </text>
        {planet ? (
          <>
            <path
              d={`M${cx - PLANET * scale * 0.8} ${oy + side * PLANET * scale * 0.6} L${cx - radius - 19} ${oy + side * radius}`}
              stroke="var(--diagram-edge)"
            />
            <text
              x={Math.max(36, cx - radius - 24)}
              y={oy + side * (radius + 12)}
            >
              Planet
            </text>
          </>
        ) : null}
      </g>

      {!planet ? (
        <g opacity={construction} fill={neutral}>
          <path
            d={`M${ox} ${oy}H${cx}L${hx} ${hy}`}
            fill="none"
            stroke={neutral}
            strokeDasharray="2 4"
          />
          <circle cx={cx} cy={oy} r={3} />
          <text x={cx + 9} y={oy + side * 18}>
            C
          </text>
          {Math.abs(hy - oy) > 10 ? (
            <>
              <circle cx={hx} cy={hy} r={3} />
              <text
                x={hx}
                y={hy - side * 20}
                dominantBaseline="middle"
                textAnchor="middle"
              >
                H
              </text>
            </>
          ) : null}
        </g>
      ) : null}

      <g opacity={1 - march * 0.6}>
        <DiagramArrow from={[ox, oy]} to={at(length)} color={neutral} />
      </g>
      <g opacity={1 - zoom}>
        <DiagramMarker at={[ox, oy]} color={neutral} />
        <text x={ox} y={oy - 20} textAnchor="middle" fill={neutral}>
          Viewer
        </text>
      </g>
      {entry && exit && atmosphere && stop !== undefined ? (
        <g fill={accent}>
          <path
            d={`M${entry.join(' ')}L${at(stop).join(' ')}`}
            stroke={accent}
            strokeWidth={1.8 - march}
          />
          {ground ? (
            <path
              d={`M${at(ground.near).join(' ')}L${at(ground.far).join(' ')}`}
              stroke={accent}
              strokeDasharray="3 4"
              opacity={construction}
            />
          ) : null}
          <DiagramMarker at={entry} />
          <text
            x={entry[0] - 8}
            y={entry[1] - side * 21}
            dominantBaseline="middle"
            textAnchor="end"
          >
            Entry
          </text>
          <g opacity={ground ? 0.4 + 0.6 * construction : 1}>
            <DiagramMarker at={exit} />
            <text
              x={exit[0] + 8}
              y={exit[1] - side * 21}
              dominantBaseline="middle"
            >
              Exit
            </text>
          </g>
          {ground ? (
            <g>
              <DiagramMarker at={at(ground.near)} />
              <text
                x={at(ground.near)[0]}
                y={at(ground.near)[1] + side * 22}
                dominantBaseline="middle"
                textAnchor="middle"
              >
                Ground
              </text>
              <circle
                cx={at(ground.far)[0]}
                cy={at(ground.far)[1]}
                r={3}
                opacity={construction}
              />
            </g>
          ) : null}
          {Array.from({ length: sampleCount }, (_, i) => {
            const [x, y] = at(
              atmosphere.near +
                ((stop - atmosphere.near) * (i + 1)) / (sampleCount + 1)
            );
            return (
              <circle
                key={i}
                cx={x}
                cy={y}
                r={2.5}
                opacity={Math.min(1, Math.max(0, sampleCount * march - i))}
              />
            );
          })}
        </g>
      ) : null}
    </g>
  );
}

function IntersectionDiagram({ planet }: { planet: boolean }) {
  const [angle, setAngle] = useState(10);

  return (
    <DiagramLayout outlineLabels>
      <Diagram
        label={
          planet
            ? 'View ray through the atmosphere and planet'
            : 'View ray through the atmosphere'
        }
        steps={planet ? planetSteps : atmosphereSteps}
      >
        {(state, viewport) => (
          <IntersectionScene
            angle={angle}
            planet={planet}
            state={state}
            viewport={viewport}
          />
        )}
      </Diagram>
      <Slider
        label="Ray Angle"
        min={-30}
        max={30}
        step={0.1}
        value={angle}
        labelValue={`${angle.toFixed(1)}°`}
        onChange={setAngle}
      />
    </DiagramLayout>
  );
}

export function RaySphereIntersect() {
  return <IntersectionDiagram planet={false} />;
}

export function RaySphereIntersectPlanet() {
  return <IntersectionDiagram planet />;
}
