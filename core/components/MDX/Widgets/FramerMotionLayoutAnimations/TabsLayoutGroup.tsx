import { LayoutGroup, motion } from 'motion/react';
import React from 'react';

import Box from '@core/components/Box';
import Card from '@core/components/Card';
import { HighlightedCodeText } from '@core/components/Code/CodeBlock';
import Flex from '@core/components/Flex';
import Text from '@core/components/Typography';

const TabsSharedLayoutAnimation = () => {
  const [focused, setFocused] = React.useState<string | null>(null);
  const [selected, setSelected] = React.useState('Item 1');
  const tabs = ['Item 1', 'Item 2', 'Item 3'];

  return (
    <Flex
      as="ul"
      alignItems="center"
      css={{
        padding: 'var(--space-2) var(--space-4)',
        background: 'var(--card-background)',
        borderRadius: 'var(--border-radius-1)',
        width: 'fit-content',
        border: 'var(--hairline-width) solid var(--border-color)',
      }}
      gap={6}
      onMouseLeave={() => setFocused(null)}
    >
      {tabs.map((item) => (
        <Box
          as="li"
          css={{
            position: 'relative',
            listStyle: 'none',
            width: '50px',
            height: '30px',
          }}
          key={item}
          onMouseEnter={() => setFocused(item)}
        >
          <Box
            as="button"
            type="button"
            aria-pressed={selected === item}
            onClick={() => setSelected(item)}
            onFocus={() => setFocused(item)}
            css={{
              position: 'absolute',
              inset: 0,
              zIndex: 1,
              padding: 0,
              border: 0,
              background: 'none',
              color: 'inherit',
              font: 'inherit',
              textAlign: 'left',
              cursor: 'pointer',
              '&:focus-visible': {
                outline: '1px solid var(--accent)',
              },
            }}
          >
            <Text
              as="span"
              size="1"
              css={{
                position: 'absolute',
                left: '4px',
                right: 0,
                top: '2px',
                bottom: 0,
                userSelect: 'none',
              }}
            >
              {item}
            </Text>
          </Box>

          {focused === item ? (
            <Box
              as={motion.div}
              transition={{
                layout: {
                  duration: 0.2,
                  ease: 'easeOut',
                },
              }}
              css={{
                position: 'absolute',
                bottom: '-2px',
                left: '-10px',
                right: 0,
                width: '140%',
                height: '110%',
                background: 'var(--foreground)',
                borderRadius: 'var(--border-radius-1)',
                zIndex: 0,
              }}
              layoutId="highlight"
            />
          ) : null}
          {selected === item ? (
            <Box
              as={motion.div}
              css={{
                position: 'absolute',
                bottom: '-10px',
                left: '0px',
                right: 0,
                height: '4px',
                background: 'var(--accent)',
                borderRadius: 'var(--border-radius-1)',
                zIndex: 0,
              }}
              layoutId="underline"
            />
          ) : null}
        </Box>
      ))}
    </Flex>
  );
};

const TabsLayoutGroup = (props: { layoutGroup: boolean }) => {
  const { layoutGroup } = props;

  const codeString = `const Tabs = ({ id }) => {
  const [focused, setFocused]
    = React.useState(null);
  const [selected, setSelected]
    = React.useState('Item 1');
  const tabs = [
    'Item 1', 
    'Item 2', 
    'Item 3'
  ];

  return (
    <LayoutGroup id={id}>
      <Wrapper
        onMouseLeave={() => 
          setFocused(null)
        }
      >
        {tabs.map((item) => (
          <Tab {/*...*/}>
  {/* Tab implementation... */}
          </Tab>
        )}
      </Wrapper>
    </LayoutGroup>
  );`;

  return (
    <Card>
      <Card.Body dotMatrix>
        <Flex direction="column" gap="4">
          {layoutGroup ? (
            <>
              <LayoutGroup id="tab1">
                <TabsSharedLayoutAnimation />
              </LayoutGroup>
              <LayoutGroup id="tab2">
                <TabsSharedLayoutAnimation />
              </LayoutGroup>
            </>
          ) : (
            <>
              <TabsSharedLayoutAnimation />
              <TabsSharedLayoutAnimation />
            </>
          )}
        </Flex>
      </Card.Body>
      {layoutGroup ? (
        <HighlightedCodeText codeString={codeString} language="jsx" />
      ) : null}
    </Card>
  );
};

export default TabsLayoutGroup;
