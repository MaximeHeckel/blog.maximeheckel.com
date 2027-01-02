import { superellipse } from 'lib/superellipse';
import debounce from 'lodash.debounce';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useRouter } from 'next/router';
import React, { useCallback, useContext, useState } from 'react';

import Box from '@core/components/Box';
import Flex from '@core/components/Flex';
import { GlassMaterial } from '@core/components/GlassMaterial';
import Text from '@core/components/Typography';
import { useIsMobile } from '@core/hooks/useIsMobile';
import { usePressActivation } from '@core/hooks/usePressActivation';
import { useViewTransitionNavigation } from '@core/hooks/useViewTransitionNavigation';

import { useAsk } from './Ask/AskContext';
import { CommandMenuContext } from './CommandMenu/CommandMenuContext';
import { glassBorderShine } from './GlassBorder.styles';
import Logo from './Logo';

enum NAV {
  INDEX = 'Index',
  ARTICLES = 'Articles',
  CMD = 'Cmd',
  ASK = 'Ask',
}

const Dock = () => {
  const [focused, setFocused] = useState<NAV | null>(null);
  const [isKeyboardNav, setIsKeyboardNav] = useState(false);
  const router = useRouter();
  const isHomePage = router.pathname === '/';
  const openAsk = useAsk();
  const commandMenuContext = useContext(CommandMenuContext);

  const shouldReduceMotion = useReducedMotion();
  const isMobile = useIsMobile();
  const { navigateWithViewTransition } = useViewTransitionNavigation();
  const pressActivation = usePressActivation<HTMLButtonElement>();

  const navItems = Object.values(NAV);
  const navActions = {
    [NAV.INDEX]: (event: React.MouseEvent) => {
      event.preventDefault();
      event.stopPropagation();

      if (isHomePage) {
        document.getElementById('index')?.scrollIntoView({
          behavior: shouldReduceMotion || isMobile ? 'auto' : 'smooth',
          block: 'start',
        });
      } else {
        navigateWithViewTransition('/');
      }
    },
    [NAV.ARTICLES]: (event: React.MouseEvent) => {
      event.preventDefault();
      event.stopPropagation();

      if (isHomePage) {
        document.getElementById('articles')?.scrollIntoView({
          behavior: shouldReduceMotion || isMobile ? 'auto' : 'smooth',
          block: 'start',
        });
      } else {
        navigateWithViewTransition('/#articles');
      }
    },
    [NAV.CMD]: () => {
      commandMenuContext?.openCommandMenu?.();
    },
    [NAV.ASK]: () => {
      openAsk();
    },
  };

  const handleKeyDown = (event: React.KeyboardEvent) => {
    setIsKeyboardNav(true);
    const currentIndex = focused ? navItems.indexOf(focused) : 0;

    switch (event.code) {
      case 'ArrowRight':
        event.preventDefault();
        const nextIndex = (currentIndex + 1) % navItems.length;
        setFocused(navItems[nextIndex]);
        (
          document.querySelector(
            `[data-nav-item="${navItems[nextIndex]}"]`
          ) as HTMLElement
        )?.focus();
        break;
      case 'ArrowLeft':
        event.preventDefault();
        const prevIndex =
          currentIndex - 1 < 0 ? navItems.length - 1 : currentIndex - 1;
        setFocused(navItems[prevIndex]);
        (
          document.querySelector(
            `[data-nav-item="${navItems[prevIndex]}"]`
          ) as HTMLElement
        )?.focus();
        break;
    }
  };

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const debouncedSetFocused = useCallback(
    debounce((value: NAV | null) => {
      setFocused(value);
    }, 100),
    []
  );

  return (
    <>
      <Box
        as="nav"
        css={{
          ...glassBorderShine,
          position: 'relative',
          '--thickness': '1.5px',
          ...superellipse,
          '--corner-radius': 'var(--border-radius-2)',
          // Force own compositing layer to prevent backdrop-filter flickering
          // when GPU-heavy elements (WebGL canvases) are on the page
          transform: 'translateZ(0)',
          isolation: 'isolate',
        }}
      >
        <GlassMaterial
          css={{ borderColor: 'oklch(from var(--gray-1100) l c h / 8%)' }}
        />
        <Flex
          as="ul"
          css={{
            width: 'fit-content',
            margin: 0,
            padding: '8px',
            gap: 0,
          }}
          onMouseLeave={() => {
            debouncedSetFocused(null);
            setIsKeyboardNav(false);
          }}
          onMouseMove={() => {
            if (isKeyboardNav) {
              setIsKeyboardNav(false);
            }
          }}
        >
          <Flex
            as="li"
            css={{
              paddingLeft: '6px',
              // optical alignment
              marginBottom: '1px',
            }}
          >
            <Logo alt="Logo" size={24} />
            <Box
              css={{
                width: 'var(--hairline-width)',
                height: '24px',
                backgroundColor: 'oklch(from var(--blue-500) l c h / 25%)',
                marginLeft: '12px',
                marginRight: '4px',
              }}
            />
          </Flex>
          {navItems.map((item) => (
            <Box
              as="li"
              key={item}
              css={{
                listStyle: 'none',
              }}
            >
              <Box
                as="button"
                css={{
                  background: 'transparent',
                  display: 'block',
                  border: 'none',
                  cursor: 'pointer',
                  position: 'relative',
                  padding: '0 12px',
                  textDecoration: 'none',
                  outline: 'none',
                  WebkitTapHighlightColor: 'transparent',
                  '&:active': {
                    background: 'transparent',
                  },
                }}
                data-testid={`${item.toLowerCase()}-link`}
                tabIndex={0}
                data-nav-item={item}
                onKeyDown={handleKeyDown}
                {...pressActivation(navActions[item])}
                onMouseEnter={() => !isKeyboardNav && debouncedSetFocused(item)}
                onFocus={() => debouncedSetFocused(item)}
              >
                <Text size="2" variant="primary" weight="4">
                  {item}
                </Text>
                <AnimatePresence>
                  {focused === item ? (
                    <motion.div
                      layoutId={shouldReduceMotion ? undefined : 'highlight'}
                      transition={{
                        layout: {
                          type: 'spring',
                          stiffness: 250,
                          damping: 27,
                          mass: 1,
                        },
                      }}
                      exit={{ '--opacity': 0 }}
                      animate={{ '--opacity': 0.2 }}
                      initial={{
                        '--opacity': 0,
                      }}
                      style={{
                        position: 'absolute',
                        top: -1,
                        left: 0,
                        width: '100%',
                        height: '26px',
                        zIndex: 0,
                      }}
                    >
                      <Box
                        css={{
                          ...superellipse,
                          '--corner-radius': 'var(--border-radius-1)',
                          width: '100%',
                          height: '100%',

                          '@media (pointer: coarse)': {
                            display: 'none',
                          },
                        }}
                        style={{
                          background: 'var(--blue-400)',
                          opacity: 'var(--opacity)',
                        }}
                      />
                    </motion.div>
                  ) : null}
                </AnimatePresence>
              </Box>
            </Box>
          ))}
        </Flex>
      </Box>
    </>
  );
};

export { Dock };
