import { buildArticleMap, type ArticleNode } from 'lib/articleMap';
import type { GetStaticProps, InferGetStaticPropsType } from 'next';
import Head from 'next/head';

import ArticleMap from '@core/features/ArticleMap';

export const getStaticProps = (async () => ({
  props: { articles: await buildArticleMap() },
})) satisfies GetStaticProps<{ articles: ArticleNode[] }>;

export default function ArticleMapPage({
  articles,
}: InferGetStaticPropsType<typeof getStaticProps>) {
  return (
    <>
      <Head>
        <title>Article map — Maxime Heckel</title>
        <meta
          name="description"
          content="Explore the actual links between articles on Maxime Heckel’s blog."
        />
        <meta name="robots" content="noindex,follow" />
      </Head>
      <ArticleMap articles={articles} />
    </>
  );
}
