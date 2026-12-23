import type { ArticleNode } from 'lib/articleMap';
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
  type KeyboardEvent,
} from 'react';

import styles from './ArticleMap.module.css';
import {
  CARD_WIDTH,
  edgePath,
  placeArticles,
  type PlacedArticle,
} from './layout';

interface Props {
  articles: ArticleNode[];
}
interface Camera {
  x: number;
  y: number;
  k: number;
}
interface Point {
  x: number;
  y: number;
}
const clamp = (v: number, lo: number, hi: number) =>
  Math.min(hi, Math.max(lo, v));
const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);
const center = (a: Point, b: Point) => ({
  x: (a.x + b.x) / 2,
  y: (a.y + b.y) / 2,
});

export default function ArticleMap({ articles }: Props) {
  const nodes = useMemo(() => placeArticles(articles), [articles]);
  const byId = useMemo(() => new Map(nodes.map((n) => [n.id, n])), [nodes]);
  const edges = useMemo(
    () =>
      nodes.flatMap((a) =>
        a.references.flatMap((r, i) => {
          const b = byId.get(r.target);
          return b
            ? [
                {
                  source: a.id,
                  target: b.id,
                  color: b.color,
                  ...edgePath(a, b, i),
                },
              ]
            : [];
        })
      ),
    [nodes, byId]
  );
  const bounds = useMemo(
    () => ({
      w: Math.max(1, ...nodes.map((n) => n.x + CARD_WIDTH + 160)),
      h: Math.max(1, ...nodes.map((n) => n.y + n.height)),
    }),
    [nodes]
  );
  const viewport = useRef<HTMLDivElement>(null);
  const [camera, setCamera] = useState<Camera>({ x: 0, y: 0, k: 0.13 });
  const cameraRef = useRef(camera);
  const animation = useRef(0);
  const points = useRef(new Map<number, Point>());
  const [selected, setSelected] = useState<string | null>(null);
  const [hovered, setHovered] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [ready, setReady] = useState(false);
  const [dragging, setDragging] = useState(false);
  const active = hovered ?? selected;
  const distant = camera.k < 0.49;
  const apply = useCallback((c: Camera) => {
    cameraRef.current = c;
    setCamera(c);
  }, []);
  const stop = useCallback(() => cancelAnimationFrame(animation.current), []);
  const animate = useCallback(
    (to: Camera) => {
      stop();
      const from = cameraRef.current;
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        apply(to);
        return;
      }
      const start = performance.now();
      const frame = (now: number) => {
        const p = clamp((now - start) / 650, 0, 1);
        const t = p * p * (3 - 2 * p);
        const k = from.k * Math.pow(to.k / from.k, t);
        // Interpolate the world position under the screen centre, not just pixels.
        const cx = (viewport.current?.clientWidth ?? 0) / 2,
          cy = (viewport.current?.clientHeight ?? 0) / 2;
        const wx =
          ((cx - from.x) / from.k) * (1 - t) + ((cx - to.x) / to.k) * t;
        const wy =
          ((cy - from.y) / from.k) * (1 - t) + ((cy - to.y) / to.k) * t;
        apply({ k, x: cx - wx * k, y: cy - wy * k });
        if (p < 1) animation.current = requestAnimationFrame(frame);
      };
      animation.current = requestAnimationFrame(frame);
    },
    [apply, stop]
  );
  const fit = useCallback(
    (instant = false) => {
      const el = viewport.current;
      if (!el) return;
      const k = Math.min(
        (el.clientWidth - 34) / bounds.w,
        (el.clientHeight - 124) / bounds.h,
        0.7
      );
      const c = {
        k,
        x: (el.clientWidth - bounds.w * k) / 2,
        y: (el.clientHeight - bounds.h * k) / 2 + 15,
      };
      setSelected(null);
      if (instant) apply(c);
      else animate(c);
    },
    [apply, animate, bounds]
  );
  const focus = useCallback(
    (node: PlacedArticle) => {
      const el = viewport.current;
      if (!el) return;
      const k = clamp(
        (el.clientWidth - 52) / (CARD_WIDTH + (el.clientWidth > 760 ? 150 : 0)),
        0.38,
        1.14
      );
      setSelected(node.id);
      setHovered(null);
      setQuery('');
      animate({
        k,
        x: el.clientWidth / 2 - (node.x + CARD_WIDTH / 2) * k,
        y: (el.clientWidth < 650 ? 152 : 88) - node.y * k,
      });
    },
    [animate]
  );
  const zoom = useCallback(
    (factor: number, p: Point) => {
      stop();
      const c = cameraRef.current;
      const k = clamp(c.k * factor, 0.025, 1.6);
      if (k < 0.17) setSelected(null);
      apply({
        k,
        x: p.x - ((p.x - c.x) * k) / c.k,
        y: p.y - ((p.y - c.y) * k) / c.k,
      });
    },
    [apply, stop]
  );
  useEffect(() => {
    const el = viewport.current;
    if (!el) return;
    fit(true);
    setReady(true);
    const wheel = (e: WheelEvent) => {
      if ((e.target as HTMLElement).closest('[data-map-ui]')) return;
      e.preventDefault();
      zoom(Math.exp(-e.deltaY * (e.deltaMode === 1 ? 0.06 : 0.002)), {
        x: e.clientX,
        y: e.clientY,
      });
    };
    el.addEventListener('wheel', wheel, { passive: false });
    const resize = () => fit(true);
    window.addEventListener('resize', resize);
    return () => {
      el.removeEventListener('wheel', wheel);
      window.removeEventListener('resize', resize);
      stop();
    };
  }, [fit, zoom, stop]);
  const onDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (
      e.button !== 0 ||
      (e.target as HTMLElement).closest('button,a,input,[data-map-ui]')
    )
      return;
    stop();
    e.currentTarget.setPointerCapture(e.pointerId);
    points.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    setDragging(true);
  };
  const onMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const old = points.current.get(e.pointerId);
    if (!old) return;
    const oldPoints = [...points.current.values()];
    const next = { x: e.clientX, y: e.clientY };
    points.current.set(e.pointerId, next);
    const c = cameraRef.current;
    if (oldPoints.length === 2) {
      const nextPoints = [...points.current.values()];
      const a = center(oldPoints[0], oldPoints[1]),
        b = center(nextPoints[0], nextPoints[1]);
      const k = clamp(
        (c.k * distance(nextPoints[0], nextPoints[1])) /
          Math.max(1, distance(oldPoints[0], oldPoints[1])),
        0.032,
        1.6
      );
      apply({
        k,
        x: b.x - ((a.x - c.x) * k) / c.k,
        y: b.y - ((a.y - c.y) * k) / c.k,
      });
    } else if (oldPoints.length === 1)
      apply({ ...c, x: c.x + next.x - old.x, y: c.y + next.y - old.y });
  };
  const onUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    points.current.delete(e.pointerId);
    if (!points.current.size) setDragging(false);
  };
  const zoomMiddle = (factor: number) => {
    const el = viewport.current;
    if (el) zoom(factor, { x: el.clientWidth / 2, y: el.clientHeight / 2 });
  };
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.target !== e.currentTarget) return;
    const c = cameraRef.current;
    if (e.key === '+' || e.key === '=') zoomMiddle(1.3);
    else if (e.key === '-') zoomMiddle(1 / 1.3);
    else if (e.key === 'Escape' || e.key === '0') fit();
    else if (
      ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)
    ) {
      stop();
      apply({
        ...c,
        x:
          c.x + (e.key === 'ArrowLeft' ? 80 : e.key === 'ArrowRight' ? -80 : 0),
        y: c.y + (e.key === 'ArrowUp' ? 80 : e.key === 'ArrowDown' ? -80 : 0),
      });
    } else return;
    e.preventDefault();
  };
  const results = query.trim()
    ? nodes
        .filter((n) =>
          (n.title + ' ' + n.subtitle)
            .toLowerCase()
            .includes(query.trim().toLowerCase())
        )
        .slice(0, 8)
    : [];
  const grid = (camera.k < 0.16 ? 480 : 120) * camera.k;
  const gridStyle = {
    backgroundSize: `${grid}px ${grid}px, ${grid}px ${grid}px, ${grid * 4}px ${grid * 4}px, ${grid * 4}px ${grid * 4}px`,
    backgroundPosition: `${camera.x}px ${camera.y}px`,
  } as CSSProperties;
  return (
    <main
      className={styles.main}
      ref={viewport}
      tabIndex={0}
      aria-label="Interactive article map"
      onKeyDown={onKey}
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerCancel={onUp}
      onLostPointerCapture={onUp}
      data-dragging={dragging || undefined}
      style={gridStyle}
    >
      <div className={styles.toolbar} data-map-ui>
        <a href="/" className={styles.home}>
          Maxime Heckel<span> / </span>Article map
        </a>
        <div className={styles.search}>
          <input
            aria-label="Find an article"
            placeholder="Find an article…"
            value={query}
            onChange={(e) => setQuery(e.currentTarget.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && results[0]) focus(results[0]);
              if (e.key === 'Escape') setQuery('');
            }}
          />
          {query.trim() && (
            <div className={styles.results}>
              {results.length ? (
                results.map((n) => (
                  <button key={n.id} onClick={() => focus(n)}>
                    {n.title}
                  </button>
                ))
              ) : (
                <small>No matching articles</small>
              )}
            </div>
          )}
        </div>
        <div className={styles.tools}>
          <button onClick={() => zoomMiddle(1 / 1.35)} aria-label="Zoom out">
            −
          </button>
          <button onClick={() => zoomMiddle(1.35)} aria-label="Zoom in">
            +
          </button>
          <button onClick={() => fit()} aria-label="Fit all articles">
            Fit
          </button>
        </div>
      </div>
      <div
        className={styles.world}
        style={{
          width: bounds.w,
          height: bounds.h,
          transform: `translate3d(${camera.x}px,${camera.y}px,0) scale(${camera.k})`,
          visibility: ready ? 'visible' : 'hidden',
        }}
      >
        <svg
          className={styles.wires}
          width={bounds.w}
          height={bounds.h}
          aria-hidden="true"
        >
          <g>
            {edges.map((e) => {
              const highlight = active === e.source || active === e.target;
              return (
                <g
                  key={`${e.source}:${e.target}`}
                  opacity={active ? (highlight ? 1 : 0.22) : 0.85}
                >
                  <path
                    d={e.d}
                    stroke={e.color}
                    strokeWidth={
                      (highlight ? 1.8 : camera.k < 0.14 ? 0.85 : 1) / camera.k
                    }
                    strokeDasharray={
                      highlight ? 'none' : `${3.5 / camera.k} ${2 / camera.k}`
                    }
                    fill="none"
                  />
                  <circle
                    cx={e.x1}
                    cy={e.y1}
                    r={(highlight ? 2.8 : 1.9) / camera.k}
                    fill={e.color}
                  />
                  <circle
                    cx={e.x2}
                    cy={e.y2}
                    r={(highlight ? 2.8 : 1.9) / camera.k}
                    fill={e.color}
                  />
                </g>
              );
            })}
          </g>
        </svg>
        {nodes.map((n) => (
          <article
            key={n.id}
            className={styles.node}
            data-distant={distant || undefined}
            data-selected={n.id === active || undefined}
            style={
              {
                left: n.x,
                top: n.y,
                width: CARD_WIDTH,
                height: n.height,
                '--article-color': n.color,
                '--inverse-zoom': 1 / camera.k,
                '--label-width': `${Math.min(210, Math.max(26, 860 * camera.k))}px`,
              } as CSSProperties
            }
            onPointerEnter={(e) => {
              if (e.pointerType === 'mouse' && camera.k > 0.16)
                setHovered(n.id);
            }}
            onPointerLeave={() => setHovered(null)}
          >
            <button
              className={styles.label}
              onClick={() => focus(n)}
              aria-label={`Focus ${n.title}`}
              title={n.title}
            >
              {n.title}
            </button>
            <div className={styles.document}>
              <div className={styles.prose}>
                <div className={styles.eyebrow}>
                  ARTICLE · {n.date.slice(0, 10)}
                </div>
                <h2>{n.title}</h2>
                <p className={styles.subtitle}>{n.subtitle}</p>
                <p className={styles.intro}>{n.intro}</p>
                <a className={styles.read} href={`/posts/${n.id}/`}>
                  Read article ↗
                </a>
              </div>
              <div className={styles.skeleton} aria-hidden="true">
                <i style={{ width: '31%' }} />
                {Array.from(
                  { length: Math.max(1, Math.ceil(n.title.length / 32)) },
                  (_, i) => (
                    <b
                      key={`title-${i}`}
                      style={{
                        width: `${Math.min(96, Math.max(20, (n.title.length - i * 32) * 3))}%`,
                      }}
                    />
                  )
                )}
                {Array.from(
                  { length: Math.max(1, Math.ceil(n.subtitle.length / 64)) },
                  (_, i) => (
                    <i
                      key={`subtitle-${i}`}
                      style={{
                        width: `${Math.min(96, Math.max(20, (n.subtitle.length - i * 64) * 1.5))}%`,
                      }}
                    />
                  )
                )}
                {Array.from(
                  { length: Math.max(1, Math.ceil(n.intro.length / 90)) },
                  (_, i) => (
                    <i
                      key={`intro-${i}`}
                      style={{
                        width: `${Math.min(96, Math.max(14, (n.intro.length - i * 90) * 1.08))}%`,
                      }}
                    />
                  )
                )}
                {n.headings.slice(0, 3).map((heading, i) => (
                  <b
                    key={`heading-${i}`}
                    style={{
                      width: `${Math.min(96, Math.max(14, heading.length * 2))}%`,
                      height: 7,
                      marginTop: 16,
                    }}
                  />
                ))}
              </div>
              <div className={styles.references}>
                <div className={styles.eyebrow}>
                  REFERENCES OUT · {n.references.length}
                </div>
                {n.references.length ? (
                  n.references.map((r) => (
                    <div
                      className={styles.referenceRow}
                      key={r.target}
                      style={
                        {
                          '--link-color': byId.get(r.target)?.color ?? n.color,
                        } as CSSProperties
                      }
                    >
                      <button
                        className={styles.reference}
                        title={r.section + ': ' + r.label}
                        onClick={() => {
                          const target = byId.get(r.target);
                          if (target) focus(target);
                        }}
                      >
                        <span>{byId.get(r.target)?.title ?? r.label}</span>
                      </button>
                      <a
                        href={r.href}
                        aria-label={`Read linked article: ${byId.get(r.target)?.title ?? r.label}`}
                        title="Open the original reference"
                      >
                        ↗
                      </a>
                    </div>
                  ))
                ) : (
                  <p className={styles.empty}>No links to other articles.</p>
                )}
              </div>
            </div>
            <aside className={styles.meta}>
              <div>
                DATE
                <br />
                <b>{n.date.slice(0, 10)}</b>
              </div>
              <div>
                LINKS OUT
                <br />
                <b>{n.references.length}</b>
              </div>
              <div>
                LINKS IN
                <br />
                <b>{n.incoming}</b>
              </div>
              {n.headings.slice(0, 5).map((h, i) => (
                <div className={styles.heading} key={i}>
                  {h}
                </div>
              ))}
            </aside>
          </article>
        ))}
      </div>
      <div className={styles.status} data-map-ui>
        <span>
          {nodes.length} articles · {edges.length} connections
        </span>
        <span>{Math.round(camera.k * 100)}%</span>
        <span className={styles.hint}>
          Drag to pan · Scroll or pinch to zoom
        </span>
      </div>
    </main>
  );
}
