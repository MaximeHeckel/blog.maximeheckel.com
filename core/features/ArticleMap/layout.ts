import type { ArticleNode } from 'lib/articleMap';

export const CARD_WIDTH = 560;
export const LINK_TOP = 452;
export const LINK_HEIGHT = 34;
const CELL_X = 950;
const CELL_Y = 1100;

export interface PlacedArticle extends ArticleNode {
  x: number;
  y: number;
  height: number;
  color: string;
  incoming: number;
}

const colors = [
  '#416f98',
  '#a4532d',
  '#537347',
  '#885b9e',
  '#a34a68',
  '#956f22',
  '#247d76',
  '#6e6f80',
];

// A deterministic graph layout. Keep linked documents nearby without overlapping
// their editorial previews. Swapping grid slots reduces the actual link lengths.
export function placeArticles(articles: ArticleNode[]) {
  const n = articles.length;
  const index = new Map(articles.map((a, i) => [a.id, i]));
  const adjacency = articles.map(() => new Set<number>());
  const incoming = articles.map(() => 0);
  for (const [i, a] of articles.entries())
    for (const r of a.references) {
      const j = index.get(r.target);
      if (j === undefined) continue;
      adjacency[i].add(j);
      adjacency[j].add(i);
      incoming[j]++;
    }
  const components: number[][] = [];
  const seen = new Set<number>();
  for (let i = 0; i < n; i++) {
    if (seen.has(i)) continue;
    const group = [i];
    seen.add(i);
    for (let k = 0; k < group.length; k++)
      for (const j of adjacency[group[k]])
        if (!seen.has(j)) {
          seen.add(j);
          group.push(j);
        }
    components.push(group);
  }
  components.sort((a, b) => b.length - a.length || a[0] - b[0]);
  const order = components.flat();
  const columns = Math.max(1, Math.ceil(Math.sqrt(n * 1.48)));
  const slots = articles.map((_, k) => ({
    x: (k % columns) * CELL_X + (Math.floor(k / columns) % 2) * 120,
    y: Math.floor(k / columns) * CELL_Y + (k % 3) * 80,
  }));
  const assigned = Array<number>(n);
  order.forEach((v, k) => {
    assigned[v] = k;
  });
  const distance = (i: number, j: number) => {
    const a = slots[assigned[i]],
      b = slots[assigned[j]];
    return Math.hypot((a.x - b.x) / CELL_X, (a.y - b.y) / CELL_Y);
  };
  const cost = (a: number, b: number) =>
    [...adjacency[a]].reduce((sum, j) => sum + distance(a, j), 0) +
    [...adjacency[b]].reduce((sum, j) => sum + distance(b, j), 0);
  for (let pass = 0; pass < 6; pass++)
    for (let i = 0; i < n; i++)
      for (let j = i + 1; j < n; j++) {
        const old = cost(i, j);
        [assigned[i], assigned[j]] = [assigned[j], assigned[i]];
        if (cost(i, j) >= old - 0.01)
          [assigned[i], assigned[j]] = [assigned[j], assigned[i]];
      }
  return articles.map(
    (a, i): PlacedArticle => ({
      ...a,
      ...slots[assigned[i]],
      height: Math.max(
        620,
        LINK_TOP + Math.max(a.references.length, 1) * LINK_HEIGHT + 55
      ),
      color:
        colors[
          (i + components.findIndex((g) => g.includes(i)) * 3) % colors.length
        ],
      incoming: incoming[i],
    })
  );
}

export function edgePath(
  source: PlacedArticle,
  target: PlacedArticle,
  row: number
) {
  const right = target.x >= source.x;
  const x1 = source.x + (right ? CARD_WIDTH : 0),
    y1 = source.y + LINK_TOP + row * LINK_HEIGHT + LINK_HEIGHT / 2;
  const x2 = target.x + (right ? 0 : CARD_WIDTH),
    y2 = target.y + 65;
  const bend = Math.max(160, Math.abs(x2 - x1) * 0.52);
  return {
    d: `M ${x1} ${y1} C ${x1 + (right ? bend : -bend)} ${y1}, ${x2 - (right ? bend : -bend)} ${y2}, ${x2} ${y2}`,
    x1,
    y1,
    x2,
    y2,
  };
}
