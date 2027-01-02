import { Shadows } from 'lib/tokens/shadows';
import React from 'react';
import { styled } from 'styled-system/jsx';

import Card from '@core/components/Card';
import Flex from '@core/components/Flex';
import InlineCode from '@core/components/InlineCode';
import { Slider } from '@core/components/Slider';

import { AnimationCardContent, Form } from '../Components';
import useScrollSpy from './useScrollSpy';

const BrowserWindow = styled('div', {
  base: {
    smoothRadius: 'var(--border-radius-1)',
    width: '100%',
    boxShadow: Shadows[2],
  },

  variants: {
    dark: {
      true: {
        background: '#38393A',
      },
      false: {
        background: '#ffffff',
      },
    },
  },
});

const BrowserHeader = styled('div', {
  base: {
    height: '53px',
    padding: '0px 20px',
    display: 'flex',
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    boxShadow: `0px var(--hairline-width) 0px rgba(0, 0, 0, 0.15),
    inset 0px calc(-1 * var(--hairline-width)) 0px rgba(0, 0, 0, 0.05)`,
    borderTopLeftRadius: 'inherit',
    borderTopRightRadius: 'inherit',
    cornerShape: 'inherit',
  },

  variants: {
    dark: {
      true: {
        background: '#191C1F',
      },
      false: {
        background: '#ffffff',
      },
    },
  },
});

const SearchBar = styled('div', {
  base: {
    smoothRadius: '6px',
    height: '28px',
    minWidth: '150px',
    width: '50%',
  },

  variants: {
    dark: {
      true: {
        background: '#0C0F12',
      },
      false: {
        background: 'rgba(0, 0, 0, 0.05)',
      },
    },
  },
});

const TrafficLightWrapper = styled(Flex, {
  base: {
    width: '60px',
    height: '15px',
  },
});

const TrafficLight = styled('div', {
  base: {
    height: '12px',
    width: '12px',
    borderRadius: '50px',
    boxSizing: 'border-box',
  },

  variants: {
    variant: {
      red: {
        background: '#ee6a5f',
        boxShadow: 'inset 0px 0px 6px #ec6d62',
      },
      yellow: {
        background: '#f5bd4f',
        boxShadow: 'inset 0px 0px 6px #f5c451',
      },
      green: {
        background: '#61c454',
        boxShadow: 'inset 0px 0px 6px #68cc58',
      },
    },
  },
});

const Section = styled('section', {
  base: {
    marginBottom: '20px',
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
    justifyContent: 'center',
    alignItems: 'center',
    color: 'var(--text-primary)',
    smoothRadius: 'var(--border-radius-2)',
    border: 'var(--hairline-width) solid var(--emphasis)',
  },

  variants: {
    intersecting: {
      true: {
        background:
          'linear-gradient(to right bottom, rgb(147, 197, 253), rgb(196, 181, 253))',
      },
      false: {
        background: 'var(--foreground)',
      },
    },
  },
});

const Offset = styled('div', {
  base: {
    position: 'absolute',

    width: '98%',
    zIndex: '2',
    background: `repeating-linear-gradient(
    -45deg,
    var(--foreground),
    var(--foreground) 5px,
    var(--emphasis) 5px,
    var(--emphasis) 10px
  )`,
  },
});

const WidgetRoot = styled('div', {
  base: {
    position: 'relative',
    boxSizing: 'border-box',
    overflowY: 'scroll',
    height: '400px',
    padding: '0px 20px',

    '&::-webkit-scrollbar': {
      WebkitAppearance: 'none',
      width: '8px',
    },

    '&::-webkit-scrollbar-track': {
      backgroundColor: 'var(--foreground)',
      borderRadius: '8px',
    },

    '&::-webkit-scrollbar-thumb': {
      borderRadius: '8px',
      backgroundColor: 'var(--text-tertiary)',
    },
  },
});

const ScrollSpyWidget = () => {
  const ids = React.useMemo(() => ['section1', 'section2', 'section3'], []);
  const [elements, setElements] = React.useState<Element[]>([]);
  const [offset, setOffset] = React.useState(100);
  const [height, setHeight] = React.useState(300);

  const [index] = useScrollSpy(elements, {
    root: document.querySelector('#widgetRoot')!,
    offset,
  });

  React.useEffect(() => {
    const widgetElements = ids.map(
      (item) => document.querySelector(`section[id="${item}"]`)!
    );

    setElements(widgetElements);
  }, [ids]);

  return (
    <>
      <BrowserWindow dark>
        <BrowserHeader dark>
          <TrafficLightWrapper
            alignItems="center"
            direction="row"
            justifyContent="space-around"
          >
            <TrafficLight variant="red" />
            <TrafficLight variant="yellow" />
            <TrafficLight variant="green" />
          </TrafficLightWrapper>
          <SearchBar dark />
          <div
            style={{
              width: '50px',
            }}
          />
        </BrowserHeader>
        <div
          style={{
            position: 'relative',
            width: '100%',
          }}
        >
          <Offset style={{ height: `${offset}px` }} />
          <WidgetRoot id="widgetRoot">
            {ids.map((id, idIndex) => (
              <div key={id}>
                <p
                  style={{
                    fontWeight: 700,
                    marginBottom: '8px',
                  }}
                >
                  Section {idIndex + 1}
                </p>
                <Section
                  style={{ height: `${height}px` }}
                  key={id}
                  id={id}
                  intersecting={index === idIndex}
                >
                  <div>
                    This section {index === idIndex ? 'is' : 'is not'}{' '}
                    intersecting
                  </div>
                </Section>
              </div>
            ))}

            <Flex
              alignItems="center"
              justifyContent="center"
              css={{
                height: '200px',
                marginBottom: '40px',
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                color: 'var(--text-primary)',
              }}
            />
          </WidgetRoot>
        </div>
      </BrowserWindow>
      <Card
        depth={1}
        css={{
          margin: '32px 0px',
        }}
      >
        <AnimationCardContent
          style={{
            height: '250px',
          }}
        >
          <Form>
            <Slider
              id="offset"
              label="Offset"
              aria-label="Offset"
              min={0}
              max={400}
              value={offset}
              onChange={(value) => setOffset(value)}
            />
            <br />
            <InlineCode>rootMargin: -{offset}px 0px 0px 0px</InlineCode>
            <br />
            <Slider
              id="height"
              label="Section Height"
              aria-label="Section Height"
              min={100}
              max={500}
              value={height}
              onChange={(value) => setHeight(value)}
            />
          </Form>
        </AnimationCardContent>
      </Card>
    </>
  );
};

export default ScrollSpyWidget;
