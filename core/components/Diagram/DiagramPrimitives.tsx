import {
  type Box3,
  type Point2,
  type Projection,
  arrowPaths,
  visibleBoxFaces,
} from './geometry';

interface DiagramHatchProps {
  id: string;
}

export function DiagramHatch({ id }: DiagramHatchProps) {
  return (
    <defs>
      <pattern
        id={id}
        width={3}
        height={6}
        patternUnits="userSpaceOnUse"
        patternTransform="rotate(-30)"
      >
        <path d="M0 0V6" stroke="var(--diagram-edge)" strokeWidth={0.75} />
      </pattern>
    </defs>
  );
}

interface DiagramBoxProps {
  box: Box3;
  projection: Projection;
  hatchId: string;
  strokeLinecap?: 'round' | 'butt';
  strokeLinejoin?: 'round' | 'miter';
}

/** Hatch the negative Z face and stroke each visible edge once. */
export function DiagramBox({
  box,
  projection: { eye, path, outline },
  hatchId,
  strokeLinecap,
  strokeLinejoin = 'round',
}: DiagramBoxProps) {
  const faces = visibleBoxFaces(box, eye);

  return (
    <g>
      {faces.map((face, index) => {
        const d = path(face, true);
        return (
          <g key={index}>
            <path d={d} fill="var(--background)" />
            {face.every((point) => point[2] === box.min[2]) ? (
              <path d={d} fill={`url(#${hatchId})`} />
            ) : null}
          </g>
        );
      })}
      <path
        d={outline(faces)}
        fill="none"
        stroke="var(--diagram-edge)"
        strokeWidth={1}
        strokeLinecap={strokeLinecap}
        strokeLinejoin={strokeLinejoin}
      />
    </g>
  );
}

interface DiagramArrowProps {
  from: Point2;
  to: Point2;
  color: string;
  strokeWidth?: number;
}

export function DiagramArrow({
  from,
  to,
  color,
  strokeWidth = 1.3,
}: DiagramArrowProps) {
  const { shaft, head } = arrowPaths(from, to);

  return (
    <>
      <path d={shaft} stroke={color} strokeWidth={strokeWidth} fill="none" />
      <path d={head} fill={color} />
    </>
  );
}

interface DiagramMarkerProps {
  at: Point2;
  color?: string;
}

export function DiagramMarker({
  at: [x, y],
  color = 'var(--accent)',
}: DiagramMarkerProps) {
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
