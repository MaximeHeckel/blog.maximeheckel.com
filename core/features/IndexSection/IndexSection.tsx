import dynamic from 'next/dynamic';

import Box from '@core/components/Box';
import Flex from '@core/components/Flex';
import Grid from '@core/components/Grid';
import Headline from '@core/components/Headline';
import Text from '@core/components/Typography';

const Scene = dynamic(() => import('./Scene').then((mod) => mod.Scene), {
  ssr: false,
});

const IndexSection = () => {
  return (
    <>
      <Scene />
      <Grid.Item
        col={2}
        justifySelf="center"
        css={{
          display: 'flex',
          alignItems: 'end',
          justifyContent: 'center',
          minHeight: 'clamp(400px, 70dvh, 600px)',

          // Safari's expanding toolbar must not move the headline during scroll.
          '@media (hover: none) and (pointer: coarse)': {
            minHeight: 'clamp(400px, 70svh, 600px)',
          },
        }}
      >
        <Box
          id="index"
          css={{
            position: 'absolute',
            top: 'var(--home-hero-overscan, 0px)',
            left: 0,
          }}
        />
      </Grid.Item>
      <Grid.Item col={2}>
        <Flex
          alignItems="start"
          css={{
            display: 'grid',
            gridTemplateColumns: '1fr',
            gap: 'var(--space-4)',
            padding: '0 var(--space-4)',

            '@media (min-width: 663px)': {
              gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
              gap: 'var(--space-4)',
            },
          }}
        >
          <Flex
            css={{
              flexDirection: 'column',
              gap: 'var(--space-5)',
              alignItems: 'start',
              justifyContent: 'space-between',
            }}
          >
            <Headline>Experiments and essays on the modern web.</Headline>
            <Text
              as="p"
              css={{
                textAlign: 'left',
                letterSpacing: '-0.25px',
              }}
              variant="secondary"
              size="3"
              weight="3"
            >
              Hi I&rsquo;m{' '}
              <Text as="span" variant="primary" weight="4" size="3">
                Maxime
              </Text>
              , and this is my blog. In here, you&rsquo;ll find all the articles
              I wished I had when I was learning about{' '}
              <Text as="span" variant="primary" weight="4" size="3">
                web development, shaders, real-time 3D on the web
              </Text>
              , and more.
            </Text>
          </Flex>
          <Text
            as="p"
            css={{
              textAlign: 'left',
              letterSpacing: '-0.25px',
            }}
            variant="secondary"
            size="3"
            weight="3"
          >
            Each piece I write aims to dive deep into the topics I&rsquo;m
            passionate about, while also making complex topics more accessible
            through{' '}
            <Text as="span" style={{ fontStyle: 'italic' }} weight="3" size="3">
              interactive playgrounds, visualization, and detailed walkthroughs
            </Text>
            . My goal is to give you the tools and intuition to explore further
            on your own.
          </Text>
        </Flex>
      </Grid.Item>
    </>
  );
};

export { IndexSection };
