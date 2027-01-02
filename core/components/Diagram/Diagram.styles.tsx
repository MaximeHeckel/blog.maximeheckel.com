import { superellipse } from 'lib/superellipse';
import { styled } from 'styled-system/jsx';

import { CardWrapper } from '@core/components/Card/Card.styles';

export const DiagramCard = styled(CardWrapper, {
  base: {
    width: '100%',
    minWidth: 0,
    ...superellipse,
    '--corner-radius': '24px',
    '--card-bg': 'oklch(from var(--card-background) 0.17 c h / 100%)',
    '--border':
      'var(--hairline-width) solid oklch(from var(--border-color) l c h / 40%)',
    '--diagram-edge':
      'color-mix(in oklch, var(--text-primary) 60%, var(--background))',
  },
});

export const Stage = styled('div', {
  base: {
    width: '100%',
    height: 'var(--diagram-height, 490px)',
    overflow: 'visible',
    '& > svg': {
      display: 'block',
      width: '100%',
      height: '100%',
      overflow: 'visible',
    },
    '& text': {
      fontFamily: 'var(--font-mono)',
      fontSize: '12px',
      fontWeight: 400,
      textTransform: 'uppercase',
    },
    '@media (max-width: 540px)': { height: 'var(--diagram-height, 410px)' },
  },
});

export const Controls = styled('div', {
  base: {
    position: 'relative',
    display: 'flex',
    justifyContent: 'flex-end',
    alignItems: 'center',
    gap: 'var(--space-3)',
    padding: 'var(--space-3) var(--space-4)',
    '& > span[aria-hidden]': {
      whiteSpace: 'nowrap',
      fontFamily: 'var(--font-mono)',
      fontSize: 'var(--font-size-1)',
      fontVariantNumeric: 'tabular-nums',
      letterSpacing: '-1px',
      color: 'var(--text-tertiary)',
    },
  },
});

export const Status = styled('span', {
  base: {
    position: 'absolute',
    width: '1px',
    height: '1px',
    overflow: 'hidden',
    clipPath: 'inset(50%)',
    whiteSpace: 'nowrap',
  },
});

export const DiagramLayout = styled('div', {
  base: {
    display: 'flex',
    flexDirection: 'column',
    gap: 'var(--space-5)',
  },
  variants: {
    outlineLabels: {
      true: {
        '& svg[role="img"] text': {
          paintOrder: 'stroke',
          stroke: 'var(--card-bg)',
          strokeWidth: '4px',
          strokeLinejoin: 'round',
        },
      },
    },
  },
});
