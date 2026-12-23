import { describe, expect, it } from 'vitest';

import {
  CARD_WIDTH,
  placeArticles,
} from '../../core/features/ArticleMap/layout';
import {
  buildArticleMap,
  inspectArticle,
  internalArticle,
} from '../articleMap';

const ids = new Set(['a', 'b', 'c', 'd']);

describe('article map', () => {
  it('resolves only existing internal article targets and keeps anchors', () => {
    expect(
      internalArticle('https://blog.maximeheckel.com/posts/b#detail', 'a', ids)
    ).toEqual({ target: 'b', href: '/posts/b/#detail' });
    expect(internalArticle('../c/', 'a', ids)?.target).toBe('c');
    for (const href of [
      '#heading',
      '/posts/a',
      '/posts/missing',
      'https://other.example/posts/b',
      '/',
    ]) {
      expect(internalArticle(href, 'a', ids)).toBeNull();
    }
  });
  it('takes actual Markdown, reference and MDX links, not snippets or images', async () => {
    const result = await inspectArticle(
      '## Context\n\n[one](/posts/b/) and [duplicate](/posts/b/#heading).\n\n<Anchor href="/posts/c/">three</Anchor>\n\n[four][ref]\n\n[ref]: /posts/d/#four\n\n```js\nconst href = "/posts/a/"\n```\n\n![image](/posts/c/)\n',
      'a',
      ids
    );
    expect(result.references.map((r) => [r.target, r.section, r.href])).toEqual(
      [
        ['b', 'Context', '/posts/b/'],
        ['c', 'Context', '/posts/c/'],
        ['d', 'Context', '/posts/d/#four'],
      ]
    );
  });
  it('builds the real catalog and includes Shading Motion crosslinks', async () => {
    const posts = await buildArticleMap();
    expect(posts.length).toBeGreaterThan(50);
    const nodes = placeArticles(posts);
    expect(nodes.reduce((count, n) => count + n.references.length, 0)).toBe(
      nodes.reduce((count, n) => count + n.incoming, 0)
    );
    for (const [i, a] of nodes.entries())
      for (const b of nodes.slice(i + 1)) {
        expect(
          a.x + CARD_WIDTH <= b.x ||
            b.x + CARD_WIDTH <= a.x ||
            a.y + a.height <= b.y ||
            b.y + b.height <= a.y
        ).toBe(true);
      }
    expect(
      posts
        .find((p) => p.id === 'shading-motion')
        ?.references.map((r) => r.target)
    ).toContain('shades-of-halftone');
  }, 30000);
});
