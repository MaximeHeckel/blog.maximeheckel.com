import siteConfig from 'config/site';
import { format } from 'date-fns';
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
} from 'motion/react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { css } from 'styled-system/css';
import { Post, ReadingTime } from 'types/post';

import { SelectionToAsk } from '@core/components/Ask/SelectionToAsk';
import Box from '@core/components/Box';
import { useRegisterAction } from '@core/components/CommandMenu';
import { Dock } from '@core/components/Dock';
import { DynamicTOC } from '@core/components/DynamicTOC';
import Flex from '@core/components/Flex';
import Footer from '@core/components/Footer/Footer';
import Grid from '@core/components/Grid';
import Headline from '@core/components/Headline';
import Icon from '@core/components/Icon';
import { Main } from '@core/components/Main';
import { ScrambledText } from '@core/components/ScrambledText';
import Seo from '@core/components/Seo';
import { useSkipArticlesScrambleWhenLeavingPost } from '@core/hooks/useArticlesScrambleNavigation';

import { Footnote } from './Footnote';

const Header = (props: {
  title: string;
  ids: Array<{ id: string; title: string }>;
}) => {
  const { title, ids } = props;
  const { scrollY } = useScroll();
  const [hidden, setHidden] = useState(false);

  const shouldReduceMotion = useReducedMotion();

  useMotionValueEvent(scrollY, 'change', (latest) => {
    const hasReachedBottom =
      window.innerHeight + window.scrollY >=
      document.documentElement.scrollHeight - 100;

    switch (true) {
      case hasReachedBottom:
        setHidden(false);
        break;
      case latest > 250:
        setHidden(true);
        break;
      default:
        setHidden(false);
    }
  });

  return (
    <Box
      as="header"
      className="site-dock-header"
      css={{
        position: 'fixed',
        pointerEvents: 'none',
        top: 0,
        left: 0,
        right: 0,
        marginTop: '24px',
        zIndex: 100,
        width: '100%',
        marginLeft: 'auto',
        marginRight: 'auto',
      }}
    >
      <Grid templateColumns="auto 1fr auto" gapY={3}>
        <Grid.Item col={2} justifySelf="center">
          <AnimatePresence initial={false} mode="wait">
            {hidden ? (
              <Box
                as={motion.div}
                key="dynamic-island"
                css={{ pointerEvents: 'auto' }}
                variants={{
                  visible: {
                    y: 0,
                    transition: shouldReduceMotion
                      ? {
                          duration: 0,
                        }
                      : {
                          delay: 0.1,
                          type: 'spring',
                          bounce: 0.4,
                        },
                  },
                  hidden: {
                    y: -68,
                    transition: shouldReduceMotion
                      ? {
                          duration: 0,
                        }
                      : {
                          delay: 0.4,
                          type: 'spring',
                          bounce: 0.4,
                        },
                  },
                }}
                exit="hidden"
                initial="hidden"
                animate="visible"
              >
                <DynamicTOC title={title} ids={ids} />
              </Box>
            ) : (
              <Box
                as={motion.div}
                key="dock"
                css={{ pointerEvents: 'auto' }}
                variants={{
                  visible: { y: 0 },
                  hidden: { y: -68 },
                }}
                exit="hidden"
                initial="hidden"
                animate="visible"
                transition={
                  shouldReduceMotion
                    ? {
                        duration: 0,
                      }
                    : {
                        type: 'spring',
                        bounce: 0.4,
                        delay: 0.1,
                      }
                }
              >
                <Dock />
              </Box>
            )}
          </AnimatePresence>
        </Grid.Item>
      </Grid>
    </Box>
  );
};

interface Props {
  children: React.ReactNode;
  frontMatter: Post & { readingTime: ReadingTime };
  ogImage: string;
}

const contentClass = css({
  padding: 'var(--space-8) 0px',
  color: 'var(--text-secondary)',

  '& h3': {
    paddingTop: '2.5rem',
  },

  '& p': {
    fontWeight: 'var(--font-weight-400)',
    letterSpacing: '0.15px',
  },

  '& li': {
    fontWeight: 'var(--font-weight-400)',
  },

  '& section': {
    display: 'flex',
    flexDirection: 'column',
    gap: 'var(--space-5)',
    maxWidth: '700px',
    width: '100%',
  },

  '& .katex-display>.katex>.katex-html>.tag': {
    display: 'none',
  },
});

const BlogPost = ({ children, frontMatter, ogImage }: Props) => {
  const articleRef = useRef<HTMLDivElement>(null);
  const { date, updated, slug, subtitle, title, seoTitle } = frontMatter;
  const router = useRouter();
  const path = `/posts/${slug}/`;
  const postUrl = `${siteConfig.url}${path}`;

  const [ids, setIds] = React.useState<Array<{ id: string; title: string }>>(
    []
  );

  // Register copy link action in command menu
  const copyLinkAction = useMemo(
    () => ({
      id: 'copy-post-link',
      label: 'Copy link to clipboard',
      icon: Icon.Copy,
      keywords: ['share', 'url', 'copy'],
      onSelect: () => {
        navigator.clipboard.writeText(postUrl);
      },
    }),
    [postUrl]
  );
  useRegisterAction(copyLinkAction);
  useSkipArticlesScrambleWhenLeavingPost(router);

  useEffect(() => {
    /**
     * Working around some race condition quirks :) (don't judge)
     * TODO @MaximeHeckel: see if there's a better way through a remark plugin to do this
     */
    setTimeout(() => {
      const titles = document.querySelectorAll('h2');
      const idArrays = Array.prototype.slice
        .call(titles)
        .map((title) => ({ id: title.id, title: title.innerText })) as Array<{
        id: string;
        title: string;
      }>;
      setIds(idArrays);
    }, 500);
  }, [slug]);

  useEffect(() => {
    const handleAnchorClick = (e: MouseEvent) => {
      const target = e.currentTarget as HTMLAnchorElement;
      const href = target.getAttribute('href');
      if (href) {
        const fullUrl = `${postUrl}${href}`;
        navigator.clipboard.writeText(fullUrl);
      }
    };

    const anchorLinks = document.querySelectorAll('.anchor-link');
    anchorLinks.forEach((link) => {
      link.addEventListener('click', handleAnchorClick as EventListener);
    });

    return () => {
      anchorLinks.forEach((link) => {
        link.removeEventListener('click', handleAnchorClick as EventListener);
      });
    };
  }, [postUrl, ids]);

  return (
    <Main>
      <Head>
        <link
          rel="alternate"
          type="text/markdown"
          href={`${siteConfig.url}/posts/${slug}.md`}
        />
      </Head>
      <Seo
        title={title}
        seoTitle={seoTitle}
        desc={subtitle}
        image={ogImage}
        path={path}
        date={date}
        updated={updated}
      />
      <Header title={title} ids={ids} />
      <Grid
        as="article"
        css={{
          overflowX: 'hidden',
          position: 'relative',
          backgroundColor: 'var(--background)',
          borderBottomRightRadius: '4px',
          borderBottomLeftRadius: '4px',
        }}
        gapX={4}
        templateColumns="1fr minmax(auto, 663px) 1fr"
      >
        <Grid.Item
          col={2}
          justifySelf="center"
          css={{
            minHeight: '300px',
            maxWidth: '500px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'end',
            alignItems: 'center',
            gap: 'var(--space-2)',
            width: '100%',
            position: 'relative',

            '@media (min-width: 640px)': {
              minHeight: 'clamp(250px, 50dvh, 375px)',
            },
          }}
        >
          <Headline data-testid="post-title" textAlign="center">
            {title}
          </Headline>
          <time itemProp="datepublished" dateTime={date}>
            <ScrambledText
              css={{
                whiteSpace: 'nowrap',
                transition: 'color 0.3s ease-in-out',
                letterSpacing: '-1px',
                textTransform: 'uppercase',
              }}
              delay={0.5}
              speed={0.8}
              family="mono"
              size="1"
              variant="tertiary"
              windowSize={3}
            >
              {format(new Date(Date.parse(date)), 'MMM d, yyyy')}
            </ScrambledText>
          </time>
        </Grid.Item>
        <Grid.Item col={2}>
          <Flex
            alignItems="start"
            direction="column"
            className={`blog-post-content ${contentClass}`}
            ref={articleRef}
            data-ask-article-path={path}
            data-ask-article-title={title}
            data-ask-article-subtitle={subtitle}
            gap="5"
          >
            {children}
          </Flex>
        </Grid.Item>
      </Grid>
      <SelectionToAsk articleRef={articleRef} title={title} />
      <Footnote title={title} url={postUrl} />
      <Footer lastUpdated={updated} />
    </Main>
  );
};

export { BlogPost };
