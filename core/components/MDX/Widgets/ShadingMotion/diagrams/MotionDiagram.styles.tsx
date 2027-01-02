import { styled } from 'styled-system/jsx';

import { DiagramLayout } from '@core/components/Diagram';

// Size the scene against the article column, including when a sidebar is open.

export const MotionLayout = styled(DiagramLayout, {
  base: {
    containerType: 'inline-size',
    '--motion-blue': '#76b1ff',
    '--motion-mint': '#67d7ad',
    '--motion-gold': '#ffd28d',
    '.maximeheckel-light &': {
      '--motion-blue': 'var(--blue-900)',
      '--motion-mint': 'var(--green-1100)',
      '--motion-gold': 'var(--orange-1100)',
      '& > div': {
        '--card-bg': 'var(--card-background)',
        '--border': 'var(--hairline-width) solid var(--border-color)',
      },
    },
    '& > div': {
      '--diagram-height': '342px',
      '@container (max-width: 508px)': { '--diagram-height': '284px' },
    },
    '& svg text': { letterSpacing: 0, fontVariantNumeric: 'tabular-nums' },
  },
  variants: {
    scene: {
      masks: {
        '& [role="group"]': {
          paddingBlock: '6px 14px',
          paddingLeft: 'var(--space-5)',
          '@container (max-width: 472px)': {
            gap: '3px',
            paddingInline: 'var(--space-4) 10px',
          },
        },
      },
      slots: {
        '& > div': {
          '--diagram-height': '228px',
          '@container (max-width: 508px)': { '--diagram-height': '210px' },
        },
      },
      wheel: {
        '& > div': {
          '--diagram-height': '372px',
          '@container (max-width: 508px)': { '--diagram-height': '548px' },
        },
      },
      smear: {
        '& > div': {
          '--diagram-height': '360px',
          '@container (max-width: 508px)': { '--diagram-height': '270px' },
        },
      },
    },
  },
});

export const Caption = styled('div', {
  base: {
    marginRight: 'auto',
    minWidth: 0,
    color: 'var(--text-secondary)',
    display: 'flex',
    alignItems: 'center',
    flexWrap: 'wrap',
    fontFamily: 'var(--font-mono)',
    fontWeight: 400,
    fontSize: '12px',
    lineHeight: '15px',
    letterSpacing: 0,
    textTransform: 'uppercase',
    fontVariantNumeric: 'tabular-nums',
    '& > span': { whiteSpace: 'nowrap' },
    '@container (max-width: 472px)': { fontSize: '11px' },
    '@container (max-width: 351px)': {
      letterSpacing: '-0.55px',
      wordSpacing: '-6.4px',
    },
  },
});

export const FrameKey = styled('span', {
  base: {
    display: 'flex',
    alignItems: 'center',
    gap: 'var(--space-2)',
    marginRight: 'var(--space-4)',
    wordSpacing: 'normal',
    '&::before': {
      content: '""',
      width: '12px',
      height: '12px',
      borderRadius: '50%',
      background: 'var(--accent)',
    },
    color: 'var(--motion-blue)',
    '@container (max-width: 378px)': { width: '100%', marginRight: 0 },
  },
  variants: {
    previous: {
      true: {
        color: 'var(--text-secondary)',
        '&::before': {
          background: 'transparent',
          border: 'var(--hairline-width) dashed currentColor',
        },
      },
    },
  },
});

export const DrawingSurface = styled('div', {
  base: {
    cursor: 'crosshair',
    touchAction: 'none',
    userSelect: 'none',
    '& svg': { pointerEvents: 'none' },
  },
});

export const FlowTools = styled('div', {
  base: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    padding: 'var(--space-1) var(--space-4) var(--space-3)',
    '& [role="group"]': {
      display: 'flex',
      alignItems: 'center',
      gap: 'var(--space-2)',
    },
    '& button[aria-pressed="true"]': { color: 'var(--motion-blue)' },
    '& button:focus-visible': {
      outline: '2px solid var(--accent)',
      outlineOffset: '2px',
    },
    '@container (max-width: 432px)': {
      paddingInline: 'var(--space-2)',
      '& [role="group"]': { gap: '1px' },
    },
    '@container (max-width: 280px)': {
      flexDirection: 'column',
      gap: 'var(--space-2)',
      '& [role="group"]': { gap: 'var(--space-3)' },
    },
  },
});

export const FlowMode = styled('button', {
  base: {
    fontFamily: 'var(--font-mono)',
    fontSize: '12px',
    letterSpacing: 0,
    textTransform: 'uppercase',
    paddingInline: '9px',
    height: '34px',
    borderRadius: 'var(--border-radius-1)',
    color: 'var(--text-tertiary)',
    cursor: 'pointer',
    background: 'transparent',
    border: 'none',
    '&:hover': { color: 'var(--text-primary)' },
    '&[aria-pressed="true"]': {
      background: 'oklch(from var(--accent) l c h / 12%)',
    },
    '@container (max-width: 432px)': { fontSize: '11px', paddingInline: '5px' },
  },
});
