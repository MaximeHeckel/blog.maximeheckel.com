import { getAllFilesFrontMatter } from 'lib/mdx';
import { Post } from 'types/post';

import Footer from '@core/components/Footer';
import Grid from '@core/components/Grid';
import { Header } from '@core/components/Header';
import { Main } from '@core/components/Main';
import { ArticlesSection } from '@core/features/ArticlesSection';
import { IndexSection } from '@core/features/IndexSection';
import { useHomeHeroOverscan } from '@core/hooks/useHomeHeroOverscan';

interface Props {
  posts: Post[];
}

const NewHome = (props: Props) => {
  const { posts } = props;
  useHomeHeroOverscan();

  return (
    <Main>
      <Header />
      <Grid
        data-ask-list-path="/"
        data-ask-article-list
        css={{
          position: 'relative',
          height: 'auto',
          width: '100%',
          overflow: 'hidden',
          paddingTop: 'var(--home-hero-overscan, 0px)',
          backgroundColor: 'var(--background)',
          borderBottomRightRadius: '4px',
          borderBottomLeftRadius: '4px',
        }}
        gapX={2}
        templateColumns="1fr minmax(auto, 663px) 1fr"
      >
        <IndexSection />
        <ArticlesSection posts={posts} />
      </Grid>
      <Footer />
    </Main>
  );
};

export default NewHome;

export async function getStaticProps() {
  const posts = await getAllFilesFrontMatter();

  return { props: { posts } };
}
