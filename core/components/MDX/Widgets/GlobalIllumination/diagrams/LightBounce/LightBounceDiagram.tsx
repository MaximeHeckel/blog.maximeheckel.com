import { useId } from 'react';

import {
  Diagram,
  DiagramArrow,
  DiagramBox,
  DiagramHatch,
  DiagramMarker,
  ISOMETRIC_CAMERA,
  type Point3,
  add,
  createProjection,
  dot,
  multiply,
} from '@core/components/Diagram';

import { CUBE, SLAB } from '../scene';
import {
  BOUNCE_HITS,
  BOUNCE_LIGHT,
  BOUNCE_PATH,
  BOUNCE_SPHERE,
  BOUNCE_STEPS,
  sphereShadowPath,
  growingRay,
} from './lightBounceScene';

export interface LightBounceDiagramProps {
  className?: string;
}

export default function LightBounceDiagram({
  className,
}: LightBounceDiagramProps) {
  const id = useId();
  return (
    <Diagram
      label="Light traveling through multiple diffuse bounces"
      className={className}
      steps={BOUNCE_STEPS}
    >
      {(state, viewport) => {
        const projection = createProjection(viewport, {
          ...ISOMETRIC_CAMERA,
          target: [-0.35, 0.6, 0],
          span: [9.4, 7.2],
        });
        const { project, path, eye, label, right, up } = projection;
        const { center, radius } = BOUNCE_SPHERE;
        const [sx, sy] = project(center);
        const edge = project(add(center, multiply(right, radius)));
        const screenRadius = Math.hypot(edge[0] - sx, edge[1] - sy);
        const [lx, ly] = project(BOUNCE_LIGHT);

        return (
          <>
            <DiagramHatch id={`${id}-hatch`} />
            <defs>
              <clipPath id={`${id}-sphere`}>
                <circle cx={sx} cy={sy} r={screenRadius} />
              </clipPath>
            </defs>
            <DiagramBox
              projection={projection}
              box={SLAB}
              hatchId={`${id}-hatch`}
            />
            <DiagramBox
              projection={projection}
              box={CUBE}
              hatchId={`${id}-hatch`}
            />
            <circle cx={sx} cy={sy} r={screenRadius} fill="var(--background)" />
            <g clipPath={`url(#${id}-sphere)`}>
              <path
                d={sphereShadowPath(eye, right, up, sx, sy, screenRadius)}
                fill={`url(#${id}-hatch)`}
              />
              {(['xy', 'xz'] as const).flatMap((plane) =>
                Array.from({ length: 64 }, (_, i) => {
                  const normal = (angle: number): Point3 =>
                    plane === 'xy'
                      ? [Math.cos(angle), Math.sin(angle), 0]
                      : [Math.cos(angle), 0, Math.sin(angle)];
                  const from = normal((i * Math.PI) / 32);
                  const to = normal(((i + 1) * Math.PI) / 32);
                  const front = dot(from, eye) >= 0;
                  return (
                    <path
                      key={`${plane}-${i}`}
                      d={path([
                        add(center, multiply(from, radius)),
                        add(center, multiply(to, radius)),
                      ])}
                      fill="none"
                      stroke="var(--diagram-edge)"
                      strokeWidth={0.75}
                      opacity={front ? 0.7 : 0.25}
                      strokeDasharray={front ? undefined : '1 3'}
                    />
                  );
                })
              )}
            </g>
            <circle
              cx={sx}
              cy={sy}
              r={screenRadius}
              fill="none"
              stroke="var(--diagram-edge)"
              strokeWidth={1}
            />
            <g
              transform={`translate(${lx} ${ly})`}
              fill="none"
              stroke="#FFD28D"
              strokeWidth={1}
            >
              <circle r={6} />
              {Array.from({ length: 8 }, (_, i) => {
                const a = (i * Math.PI) / 4;
                return (
                  <path
                    key={i}
                    d={`M${Math.cos(a) * 10} ${Math.sin(a) * 10}l${Math.cos(a) * 4} ${Math.sin(a) * 4}`}
                  />
                );
              })}
            </g>
            <text {...label(BOUNCE_LIGHT, 'Light', [20, -4])} fill="#FFD28D">
              Light
            </text>
            {BOUNCE_HITS.map(({ point }, index) => {
              const progress = Math.min(1, Math.max(0, state.progress - index));
              if (progress === 0) return null;
              const { start, end } = growingRay(
                project(BOUNCE_PATH[index]),
                project(point),
                progress,
                index === 0 ? 16 : 8
              );
              const color = index === 0 ? '#FFD28D' : 'var(--accent)';
              return (
                <g key={index}>
                  <DiagramArrow
                    from={start}
                    to={end}
                    color={color}
                    strokeWidth={1.5}
                  />
                  <g opacity={Math.max(0, (progress - 0.9) * 10)}>
                    <DiagramMarker at={project(point)} color={color} />
                  </g>
                </g>
              );
            })}
          </>
        );
      }}
    </Diagram>
  );
}
