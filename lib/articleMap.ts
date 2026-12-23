import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';

import matter from 'gray-matter';
import { serialize } from 'next-mdx-remote/serialize';

export interface ArticleReference {
  target: string;
  href: string;
  label: string;
  section: string;
}

export interface ArticleNode {
  id: string;
  title: string;
  date: string;
  subtitle: string;
  intro: string;
  headings: string[];
  references: ArticleReference[];
}

interface AstNode {
  type: string;
  value?: string;
  url?: string;
  identifier?: string;
  depth?: number;
  name?: string;
  children?: AstNode[];
  attributes?: { type: string; name?: string; value?: unknown }[];
}

const origin = 'https://blog.maximeheckel.com';

export function internalArticle(
  href: string,
  source: string,
  ids: Set<string>
) {
  try {
    const url = new URL(href, `${origin}/posts/${source}/`);
    if (url.origin !== origin) return null;
    const match = url.pathname.match(/^\/posts\/([^/]+)\/?$/);
    if (!match) return null;
    const id = decodeURIComponent(match[1]);
    if (id === source || !ids.has(id)) return null;
    return { target: id, href: `/posts/${id}/${url.hash}` };
  } catch {
    return null;
  }
}

const plain = (node: AstNode): string =>
  node.type === 'text' || node.type === 'inlineCode'
    ? (node.value ?? '')
    : (node.children ?? []).map(plain).join('');

export async function inspectArticle(
  content: string,
  source: string,
  ids: Set<string>
) {
  const references = new Map<string, ArticleReference>();
  const headings: string[] = [];
  let intro = '';
  let section = 'Introduction';
  await serialize(content, {
    blockJS: false,
    blockDangerousJS: false,
    mdxOptions: {
      remarkPlugins: [
        () => (root: AstNode) => {
          const definitions = new Map<string, string>();
          const scanDefinitions = (node: AstNode) => {
            if (node.type === 'definition' && node.identifier && node.url) {
              definitions.set(node.identifier, node.url);
            }
            node.children?.forEach(scanDefinitions);
          };
          scanDefinitions(root);
          const visit = (node: AstNode) => {
            if (node.type === 'heading') {
              section = plain(node).trim();
              if (section) headings.push(section);
            }
            if (node.type === 'paragraph' && !intro) {
              const text = plain(node).trim();
              if (text.length > 65)
                intro =
                  text.length > 360
                    ? text.slice(0, 360).replace(/\s+\S*$/, '') + '…'
                    : text;
            }
            let href: string | undefined;
            if (node.type === 'link') href = node.url;
            if (node.type === 'linkReference' && node.identifier)
              href = definitions.get(node.identifier);
            if (
              (node.type === 'mdxJsxTextElement' ||
                node.type === 'mdxJsxFlowElement') &&
              ['a', 'Anchor', 'Link'].includes(node.name ?? '')
            ) {
              const value = node.attributes?.find(
                (a) => a.type === 'mdxJsxAttribute' && a.name === 'href'
              )?.value;
              if (typeof value === 'string') href = value;
            }
            if (href) {
              const actual = internalArticle(href, source, ids);
              if (actual && !references.has(actual.target)) {
                references.set(actual.target, {
                  ...actual,
                  label: plain(node).trim(),
                  section,
                });
              }
            }
            node.children?.forEach(visit);
          };
          visit(root);
        },
      ],
    },
  });
  return { intro, headings, references: [...references.values()] };
}

export async function buildArticleMap(): Promise<ArticleNode[]> {
  const directory = path.join(process.cwd(), 'content');
  const files = (await readdir(directory))
    .filter((file) => file.endsWith('.mdx'))
    .sort();
  const posts = await Promise.all(
    files.map(async (file) =>
      matter(await readFile(path.join(directory, file), 'utf8'))
    )
  );
  const ids = new Set(posts.map(({ data }) => String(data.slug)));
  return Promise.all(
    posts
      .sort((a, b) => String(b.data.date).localeCompare(String(a.data.date)))
      .map(async ({ data, content }) => ({
        id: String(data.slug),
        title: String(data.title),
        date: String(data.date),
        subtitle: typeof data.subtitle === 'string' ? data.subtitle : '',
        ...(await inspectArticle(content, String(data.slug), ids)),
      }))
  );
}
