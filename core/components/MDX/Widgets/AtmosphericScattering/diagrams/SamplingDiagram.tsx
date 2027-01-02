import { useId, useState } from 'react';
import { styled } from 'styled-system/jsx';

import {
  type Box3,
  DiagramArrow,
  DiagramBox,
  DiagramCard,
  DiagramHatch,
  DiagramLayout,
  DiagramMarker,
  DiagramStage,
  ISOMETRIC_CAMERA,
  type Point3,
  type Viewport,
  createProjection,
  mix,
} from '@core/components/Diagram';
import { Slider } from '@core/components/Slider';

import {
  MAX_STEPS,
  densityPixel,
  lightPixel,
  rayleighDensity,
} from './scattering';

const SUN = '#FFD28D';
const viewer: Box3 = {
  min: [-3.85, -0.2, -0.22],
  max: [-3.3, 0.2, 0.22],
};
const cameraLens: Box3 = {
  min: [-3.3, -0.12, -0.14],
  max: [-2.92, 0.12, 0.14],
};
const lens: Point3 = [cameraLens.max[0], 0, 0];
// The isometric lens rim projects past its center. Trim only the drawn ray.
const rayStart: Point3 = [lens[0] + 0.2, 0, 0];
const end: Point3 = [3.8, 0, 0];

const Sliders = styled('div', {
  base: {
    display: 'flex',
    gap: 'var(--space-3)',
    '@media (max-width: 540px)': { flexDirection: 'column' },
  },
});

interface SamplingSceneProps {
  viewport: Viewport;
  altitude: number;
  count: number;
  sunAngle?: number;
}

function SamplingScene({
  viewport,
  altitude,
  count,
  sunAngle,
}: SamplingSceneProps) {
  const hatch = useId();
  const lighting = sunAngle !== undefined;
  const compact = viewport.width < 480;
  const density = rayleighDensity(altitude);
  const projection = createProjection(viewport, {
    ...ISOMETRIC_CAMERA,
    target: [0, lighting ? 0 : -0.28, 0],
    span: [6.3, compact ? 5.5 : 4.9],
    zoom: 1.06,
  });
  const { project, path, label } = projection;

  const radians = ((sunAngle ?? 0) * Math.PI) / 180;
  const sun: Point3 = [2.7 * Math.cos(radians), 2.7 * Math.sin(radians), 0];
  const samples = Array.from({ length: count }, (_, i) =>
    mix(lens, end, (i + 1) / (lighting ? 5 : MAX_STEPS + 1))
  );
  const [sx, sy] = project(sun);
  const pixel = lighting ? lightPixel(sunAngle) : densityPixel(count, altitude);
  const [vx, vy] = project(mix(viewer.min, viewer.max, 0.5));
  const pixelY = vy - (compact ? 94 : 132);
  const focus = samples[Math.min(samples.length - 1, lighting ? 1 : 6)];
  const sampleLabel = compact ? 'Sample' : 'Sample point';

  return (
    <>
      <DiagramHatch id={hatch} />
      <DiagramBox projection={projection} box={cameraLens} hatchId={hatch} />
      <DiagramBox projection={projection} box={viewer} hatchId={hatch} />
      <DiagramArrow
        from={project(rayStart)}
        to={project(end)}
        color="var(--text-secondary)"
      />
      {lighting ? (
        <g fill={SUN}>
          {samples.map((sample, i) => {
            const tip = mix(
              sample,
              sun,
              Math.max(
                0,
                1 -
                  18 /
                    Math.hypot(sx - project(sample)[0], sy - project(sample)[1])
              )
            );
            return (
              <g key={i}>
                <path d={path([sample, tip])} stroke={SUN} opacity={0.65} />
                {Array.from({ length: 4 }, (_, j) => {
                  const [cx, cy] = project(mix(sample, tip, (j + 1) / 5));
                  return <circle key={j} cx={cx} cy={cy} r={2.5} />;
                })}
              </g>
            );
          })}
          <g transform={`translate(${sx} ${sy})`} fill="none" stroke={SUN}>
            <circle r={6} />
            {Array.from({ length: 8 }, (_, i) => (
              <path key={i} d="M0 -10V-14" transform={`rotate(${45 * i})`} />
            ))}
          </g>
          <text {...label(sun, 'Sun', [32, -5], true)}>Sun</text>
        </g>
      ) : null}

      {samples.map((sample, i) => {
        const [cx, cy] = project(sample);
        return (
          <circle
            key={i}
            cx={cx}
            cy={cy}
            r={lighting ? 4.5 : 3 + density * (compact ? 1 : 3)}
            fill="var(--accent)"
          />
        );
      })}

      {focus ? (
        <g fill="var(--accent)">
          <DiagramMarker at={project(focus)} />
          <text {...label(focus, sampleLabel, [-18, 32], true)}>
            {sampleLabel}
          </text>
          {!lighting ? (
            <text
              {...label(focus, 'Density 100%', [-18, 51], true)}
              fill="var(--text-secondary)"
            >
              Density {Math.round(density * 100)}%
            </text>
          ) : null}
        </g>
      ) : null}
      {lighting ? (
        <text
          textAnchor="middle"
          dominantBaseline="middle"
          x={compact ? sx + 18 : (sx + project(samples[0])[0]) / 2 + 48}
          y={compact ? sy - 36 : (sy + project(samples[0])[1]) / 2 - 36}
          fill={SUN}
        >
          Light samples
        </text>
      ) : null}

      <g textAnchor="middle" fill="var(--text-secondary)">
        <text x={vx} y={vy + (compact ? 38 : 58)}>
          Viewer
        </text>
        <path
          d={`M${vx} ${vy - (compact ? 30 : 42)}V${pixelY + 30}`}
          stroke="var(--diagram-edge)"
          strokeDasharray="2 4"
        />
        <rect
          x={vx - 22}
          y={pixelY - 22}
          width={44}
          height={44}
          fill={pixel}
          stroke="var(--diagram-edge)"
        />
        <text x={vx} y={pixelY - 36}>
          Pixel
        </text>
      </g>
      <text
        {...label(end, 'View ray', [-14, compact ? 44 : 32], true)}
        fill="var(--text-secondary)"
      >
        View ray
      </text>
    </>
  );
}

export function Density() {
  const [count, setCount] = useState(MAX_STEPS);
  const [altitude, setAltitude] = useState(3.5);

  return (
    <DiagramLayout outlineLabels>
      <DiagramCard>
        <DiagramStage
          label="Rayleigh scattering along a view ray"
          description={`The viewer samples the air at ${count} points at an altitude of ${altitude.toFixed(1)} km. The pixel shows the accumulated scattered light.`}
        >
          {(viewport) => (
            <SamplingScene
              viewport={viewport}
              count={count}
              altitude={altitude}
            />
          )}
        </DiagramStage>
      </DiagramCard>
      <Sliders>
        <Slider
          label="Raymarch Steps"
          min={0}
          max={MAX_STEPS}
          value={count}
          labelValue={String(count)}
          hideDots
          onChange={setCount}
        />
        <Slider
          label="Altitude"
          min={0}
          max={12}
          step={0.1}
          value={altitude}
          labelValue={`${altitude.toFixed(1)} km`}
          onChange={setAltitude}
        />
      </Sliders>
    </DiagramLayout>
  );
}

export function LightDensity() {
  const [sunAngle, setSunAngle] = useState(35);

  return (
    <DiagramLayout outlineLabels>
      <DiagramCard>
        <DiagramStage
          label="Light marching toward the sun"
          description={`At a sun angle of ${sunAngle.toFixed(1)}°, each of four view samples traces a ray toward the sun. Sample the air four times along each light ray to estimate how much sunlight reaches the view ray.`}
        >
          {(viewport) => (
            <SamplingScene
              viewport={viewport}
              count={4}
              altitude={0}
              sunAngle={sunAngle}
            />
          )}
        </DiagramStage>
      </DiagramCard>
      <Slider
        label="Sun Angle"
        min={10}
        max={90}
        step={0.1}
        value={sunAngle}
        labelValue={`${sunAngle.toFixed(1)}°`}
        onChange={setSunAngle}
      />
    </DiagramLayout>
  );
}
