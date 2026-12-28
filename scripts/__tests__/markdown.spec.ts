// @vitest-environment node
import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
  existsSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

import {
  getRewrittenUrl,
  unstable_doesMiddlewareMatch,
} from 'next/experimental/testing/server';
import { NextRequest } from 'next/server';
import { expect, it } from 'vitest';

import { config, proxy } from '../../proxy';
import { articleMarkdown, generateMarkdown } from '../generate-markdown.js';

const article = {
  title: 'The Sky',
  url: '/posts/the-sky/',
  publishedAt: '2026-05-12T08:00:00.000Z',
  description: 'Learn about atmospheric scattering.',
};
const url = 'https://blog.maximeheckel.com/posts/the-sky';
const coffee = 'https://www.buymeacoffee.com/maximeheckel';

it('lists the Markdown files and credits the original article before the body', () => {
  const root = mkdtempSync(path.join(tmpdir(), 'blog-markdown-'));
  try {
    mkdirSync(path.join(root, 'content'));
    writeFileSync(
      path.join(root, 'content/the-sky.mdx'),
      'An introduction.\n\n<SupportCallout />'
    );
    generateMarkdown(root, [article]);

    const index = readFileSync(path.join(root, 'public/llms.txt'), 'utf8');
    expect(index).toContain(coffee);
    expect(index).toContain(`- [The Sky](${url}.md): ${article.description}`);
    const file = path.join(root, 'public/posts/the-sky.md');
    const text = readFileSync(file, 'utf8');
    expect(text).toMatch(/^# The Sky\n\nBy Maxime Heckel/);
    expect(text).toContain(`[Original article](${url}/)`);
    expect(text.split(coffee)).toHaveLength(2);
    expect(text.indexOf(coffee)).toBeLessThan(text.indexOf('An introduction.'));
    expect(text).not.toContain('SupportCallout');

    generateMarkdown(root, []);
    expect(existsSync(file)).toBe(false);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

it('preserves code and prose, resolves links and points demos to their section', () => {
  const example = '```tsx\nconst demo = <Demo x={1} />;\n```';
  const text = articleMarkdown(
    article,
    `## Render a sky

<Callout label="Sources">

See [this](/posts/other/) and {<Anchor href="/about/">Maxime</Anchor>} <FootnoteRef id="1" />.

</Callout>

<Image src="blog/sky.webp" alt="Sunset" width={500} />

<Demo x={1} />

${example}

<FootnotesList notes={[{ id: 1, content: <p>A <a href="/reference/">reference</a>.</p> }]} />`
  );
  expect(text).toContain(example);
  expect(text).toContain('**Sources**');
  expect(text).toContain('[this](https://blog.maximeheckel.com/posts/other/)');
  expect(text).toContain('[Maxime](https://blog.maximeheckel.com/about/) [^1]');
  expect(text).toContain(
    '![Sunset](https://cdn.maximeheckel.com/images/blog/sky.webp)'
  );
  expect(text).toContain(`[View the interactive demo](${url}/#render-a-sky)`);
  expect(text).toContain(
    '[^1]: A [reference](https://blog.maximeheckel.com/reference/).'
  );
});

it.each([
  ['text/markdown', true],
  ['text/markdown, text/html;q=0.5', true],
  ['text/markdown;q=0, */*', false],
  ['text/html, text/markdown;q=0.5', false],
  ['text/html, */*', false],
  ['*/*', false],
] as const)('negotiates Accept %s on article URLs only', (accept, markdown) => {
  const headers = { accept };
  const matches = (url: string) =>
    unstable_doesMiddlewareMatch({ config, url, headers });
  expect(matches(url + '.md')).toBe(false);
  expect(matches('/glossary/')).toBe(false);
  const request = new NextRequest(url + '/?from=feed', { headers });
  const result = matches(request.url) ? getRewrittenUrl(proxy(request)) : null;
  expect(result).toBe(markdown ? url + '.md?from=feed' : null);
});
