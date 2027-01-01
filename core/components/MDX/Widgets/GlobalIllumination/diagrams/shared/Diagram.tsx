import { animate, useInView, useReducedMotion } from 'motion/react';
import {
  HTMLAttributes,
  KeyboardEvent,
  ReactNode,
  RefObject,
  TouchEvent as ReactTouchEvent,
  useEffect,
  useId,
  useRef,
  useState,
} from 'react';
import { styled } from 'styled-system/jsx';

import { IconButton } from '@core/components/Button';
import { CardWrapper } from '@core/components/Card/Card.styles';
import Icon from '@core/components/Icon';

import { Viewport } from './geometry';

export interface DiagramStep<State> {
  title: string;
  description: string;
  state: State;
}

interface DiagramProps<State extends Record<string, number>> {
  label: string;
  className?: string;
  steps: readonly [DiagramStep<State>, ...DiagramStep<State>[]];
  children: (state: State, viewport: Viewport) => ReactNode;
}

export const DiagramCard = styled(CardWrapper, {
  base: {
    width: '100%',
    minWidth: 0,
    borderRadius: '24px',
    '--card-bg': 'oklch(from var(--card-background) 0.17 c h / 100%)',
    '--border': '1px solid oklch(from var(--border-color) l c h / 40%)',
    '--gi-edge':
      'color-mix(in oklch, var(--text-primary) 60%, var(--background))',
  },
});

const Stage = styled('div', {
  base: {
    width: '100%',
    height: '490px',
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
    '@media (max-width: 540px)': { height: '410px' },
  },
});

interface DiagramStageProps extends Pick<
  HTMLAttributes<HTMLDivElement>,
  'onTouchStart' | 'onTouchEnd' | 'onTouchCancel'
> {
  stageRef?: RefObject<HTMLDivElement | null>;
  label: string;
  description: string;
  children: (viewport: Viewport) => ReactNode;
}

/** Responsive SVG surface shared by slider-driven and stepped diagrams. */
export function DiagramStage({
  stageRef: externalRef,
  label,
  description,
  children,
  ...gestures
}: DiagramStageProps) {
  const id = useId();
  const localRef = useRef<HTMLDivElement>(null);
  const stageRef = externalRef ?? localRef;
  const [viewport, setViewport] = useState<Viewport>({
    width: 736,
    height: 490,
  });

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const resize = () => {
      if (stage.clientWidth > 0 && stage.clientHeight > 0) {
        setViewport({ width: stage.clientWidth, height: stage.clientHeight });
      }
    };

    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(stage);
    return () => observer.disconnect();
  }, [stageRef]);

  return (
    <Stage
      ref={stageRef}
      {...gestures}
      css={
        gestures.onTouchStart ? { touchAction: 'pan-y pinch-zoom' } : undefined
      }
    >
      <svg
        role="img"
        aria-label={label}
        aria-describedby={id}
        viewBox={`0 0 ${viewport.width} ${viewport.height}`}
      >
        <desc id={id}>{description}</desc>
        {children(viewport)}
      </svg>
    </Stage>
  );
}

const Controls = styled('div', {
  base: {
    position: 'relative',
    display: 'flex',
    justifyContent: 'flex-end',
    alignItems: 'center',
    gap: 'var(--space-3)',
    padding: 'var(--space-3) var(--space-4)',
    '& span': {
      fontFamily: 'var(--font-mono)',
      fontSize: 'var(--font-size-1)',
      fontVariantNumeric: 'tabular-nums',
      letterSpacing: '-1px',
      color: 'var(--text-tertiary)',
    },
  },
});

const Status = styled('span', {
  base: {
    position: 'absolute',
    width: '1px',
    height: '1px',
    overflow: 'hidden',
    clipPath: 'inset(50%)',
    whiteSpace: 'nowrap',
  },
});

/** Shared step controls and animation; scene geometry remains in the caller. */
export function Diagram<State extends Record<string, number>>({
  label,
  className,
  steps,
  children,
}: DiagramProps<State>) {
  const stageRef = useRef<HTMLDivElement>(null);
  const swipeRef = useRef<{ id: number; x: number; y: number } | null>(null);
  const previousRef = useRef<HTMLButtonElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);
  const focusAfterNavigation = useRef<'previous' | 'next' | null>(null);
  const inView = useInView(stageRef);
  const reducedMotion = useReducedMotion();
  const [step, setStep] = useState(0);
  const [state, setState] = useState(steps[0].state);
  const currentState = useRef(state);
  const selectedStep = steps[step];

  useEffect(() => {
    // Wait for the destination button to become enabled, including Home/End jumps.
    const destination = focusAfterNavigation.current;
    const button = destination === 'previous' ? previousRef : nextRef;
    if (destination) button.current?.focus({ preventScroll: true });
    focusAfterNavigation.current = null;
  }, [step]);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const onTouchMove = (event: TouchEvent) => {
      const start = swipeRef.current;
      if (!start) return;
      const touch = event.touches[0];
      if (event.touches.length !== 1 || touch.identifier !== start.id) {
        swipeRef.current = null;
        return;
      }
      const dx = Math.abs(touch.clientX - start.x);
      const dy = Math.abs(touch.clientY - start.y);
      if (dy > 10 && dy > dx) {
        swipeRef.current = null;
      } else if (dx > dy && event.cancelable) {
        // React's touch listeners are passive. A native non-passive listener
        // lets horizontal swipes cancel browser history navigation.
        event.preventDefault();
      }
    };

    stage.addEventListener('touchmove', onTouchMove, { passive: false });
    return () => stage.removeEventListener('touchmove', onTouchMove);
  }, []);

  useEffect(() => {
    const target = selectedStep.state;
    const update = (value: State) => {
      currentState.current = value;
      setState(value);
    };

    // No animation on mount, offscreen, or when reduced motion is requested.
    if (reducedMotion || !inView || currentState.current === target) {
      update(target);
      return;
    }

    const from = currentState.current;
    const animation = animate(0, 1, {
      duration: 0.95,
      ease: (progress) =>
        progress < 0.5 ? 4 * progress ** 3 : 1 - (-2 * progress + 2) ** 3 / 2,
      onUpdate: (progress) => {
        const next = { ...target };
        for (const key in target) {
          next[key] = (from[key] +
            (target[key] - from[key]) * progress) as State[typeof key];
        }
        update(next);
      },
      onComplete: () => update(target),
    });

    // Stop before starting a new transition; reversals continue from the current pose.
    return () => animation.stop();
  }, [selectedStep, inView, reducedMotion]);

  const navigate = (index: number) => {
    const next = Math.max(0, Math.min(steps.length - 1, index));
    if (next === step) return;

    // Preserve keyboard navigation when the focused button becomes disabled.
    if (
      next === steps.length - 1 &&
      document.activeElement === nextRef.current
    ) {
      focusAfterNavigation.current = 'previous';
    } else if (next === 0 && document.activeElement === previousRef.current) {
      focusAfterNavigation.current = 'next';
    }
    setStep(next);
  };

  const onTouchStart = (event: ReactTouchEvent<HTMLDivElement>) => {
    const touch = event.touches[0];
    swipeRef.current =
      event.touches.length === 1
        ? { id: touch.identifier, x: touch.clientX, y: touch.clientY }
        : null;
  };

  const onTouchEnd = (event: ReactTouchEvent<HTMLDivElement>) => {
    const start = swipeRef.current;
    swipeRef.current = null;
    if (!start || event.touches.length > 0) return;
    const touch = Array.from(event.changedTouches).find(
      (touch) => touch.identifier === start.id
    );
    if (!touch) return;
    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;
    if (Math.abs(dx) >= 40 && Math.abs(dx) > Math.abs(dy) * 1.5) {
      navigate(step + (dx < 0 ? 1 : -1));
    }
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const destinations: Record<string, number> = {
      ArrowLeft: step - 1,
      ArrowRight: step + 1,
      Home: 0,
      End: steps.length - 1,
    };
    const destination = destinations[event.key];
    if (destination === undefined) return;

    event.preventDefault();
    navigate(destination);
  };

  return (
    <DiagramCard className={className} depth={1} onKeyDown={onKeyDown}>
      <DiagramStage
        stageRef={stageRef}
        label={label}
        description={`${selectedStep.title}. ${selectedStep.description}`}
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
        onTouchCancel={() => {
          swipeRef.current = null;
        }}
      >
        {(viewport) => children(state, viewport)}
      </DiagramStage>
      <Status role="status" aria-live="polite" aria-atomic="true">
        Step {step + 1} of {steps.length}: {selectedStep.title}.{' '}
        {selectedStep.description}
      </Status>
      <Controls role="group" aria-label={`${label} steps`}>
        <IconButton
          rounded
          size="small"
          type="button"
          variant="tertiary"
          aria-label="Reset diagram"
          css={{ marginRight: 'auto' }}
          onClick={() => navigate(0)}
        >
          <Icon.Repeat aria-hidden="true" />
        </IconButton>
        <IconButton
          ref={previousRef}
          rounded
          size="small"
          type="button"
          variant="tertiary"
          aria-label="Previous step"
          disabled={step === 0}
          onClick={() => navigate(step - 1)}
        >
          <Icon.Arrow
            aria-hidden="true"
            style={{ transform: 'rotate(180deg)' }}
          />
        </IconButton>
        <span aria-hidden="true">
          {String(step + 1).padStart(2, '0')} /{' '}
          {String(steps.length).padStart(2, '0')}
        </span>
        <IconButton
          ref={nextRef}
          rounded
          size="small"
          type="button"
          variant="tertiary"
          aria-label="Next step"
          disabled={step === steps.length - 1}
          onClick={() => navigate(step + 1)}
        >
          <Icon.Arrow aria-hidden="true" />
        </IconButton>
      </Controls>
    </DiagramCard>
  );
}
