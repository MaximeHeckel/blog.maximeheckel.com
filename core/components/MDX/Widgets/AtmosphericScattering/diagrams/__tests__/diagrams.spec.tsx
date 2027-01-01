import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import {
  RaySphereIntersect,
  RaySphereIntersectPlanet,
} from '../IntersectionDiagram';
import { Density, LightDensity } from '../SamplingDiagram';
import { intersect } from '../intersection';
import { densityPixel, lightPixel } from '../scattering';

vi.mock('motion/react', async (importOriginal) => ({
  ...(await importOriginal<typeof import('motion/react')>()),
  useReducedMotion: () => true,
  useInView: () => true,
}));

beforeEach(() => {
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      disconnect() {}
    }
  );
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

it('keeps the original pixel colors as sampling, altitude and sun angle change', () => {
  expect(densityPixel(0, 3.5)).toBe('rgb(0 0 0)');
  expect(densityPixel(20, 3.5)).toBe('rgb(71 163 255)');
  expect(densityPixel(20, 12)).toBe('rgb(24 57 139)');
  expect(lightPixel(35)).toBe('rgb(216 242 254)');
  expect(lightPixel(90)).toBe('rgb(188 229 248)');
});

it('distinguishes ground hits, grazing rays and misses in both directions', () => {
  const direct = intersect(0, true);
  expect(direct.atmosphere).toEqual({ near: 285, far: 515 });
  expect(direct.ground).toEqual({ near: 318, far: 482 });

  for (const sign of [-1, 1]) {
    const grazing = intersect(sign * 15, true);
    expect(grazing.atmosphere).not.toBeNull();
    expect(grazing.ground).toBeNull();
    expect(intersect(sign * 17, true).atmosphere).toBeNull();
  }
});

it('shows both sampling diagrams with sliders only and viewers at the lower right', () => {
  render(
    <>
      <Density />
      <LightDensity />
    </>
  );

  expect(screen.queryByRole('button')).not.toBeInTheDocument();
  expect(screen.queryByRole('status')).not.toBeInTheDocument();
  expect(screen.getAllByRole('slider')).toHaveLength(3);

  for (const scene of screen.getAllByRole('img')) {
    const viewer = within(scene).getByText('Viewer');
    const ray = within(scene).getByText('View ray');
    for (const axis of ['x', 'y']) {
      expect(Number(viewer.getAttribute(axis))).toBeGreaterThan(
        Number(ray.getAttribute(axis))
      );
    }
    expect(within(scene).queryByText('Ground')).not.toBeInTheDocument();
  }
});

it('lets the reader remove all samples with the step count slider', () => {
  render(<Density />);

  const slider = screen.getByRole('slider', { name: 'Raymarch Steps' });
  fireEvent.keyDown(slider, { key: 'Home' });
  expect(screen.queryByText('Sample point')).not.toBeInTheDocument();

  expect(slider).toHaveValue('0');
});

it('shows how the air thins with altitude without drawing a ground plane', () => {
  render(<Density />);
  expect(screen.queryByText('Ground')).not.toBeInTheDocument();
  expect(screen.getByText('Density 65%')).toBeInTheDocument();

  fireEvent.keyDown(screen.getByRole('slider', { name: 'Altitude' }), {
    key: 'End',
  });
  expect(screen.getByText('Density 22%')).toBeInTheDocument();
});

it('shows the light samples immediately and responds to the sun angle slider', () => {
  render(<LightDensity />);
  expect(screen.getByText('Light samples')).toBeInTheDocument();
  fireEvent.keyDown(screen.getByRole('slider', { name: 'Sun Angle' }), {
    key: 'End',
  });
  expect(screen.getByRole('img')).toHaveAccessibleDescription(
    /90.0°.*four times along each light ray/
  );
});

it('changes the ray angle independently for each sphere diagram', () => {
  render(
    <>
      <RaySphereIntersect />
      <RaySphereIntersectPlanet />
    </>
  );

  const [air, planet] = screen.getAllByRole('img');
  const [first, second] = screen.getAllByRole('slider', { name: 'Ray Angle' });
  expect(first.id).not.toEqual(second.id);
  expect(within(air).getByText('Entry')).toBeInTheDocument();
  expect(within(planet).getByText('Ground')).toBeInTheDocument();

  fireEvent.keyDown(second, { key: 'End' });
  expect(within(planet).queryByText('No intersection')).not.toBeInTheDocument();
  expect(within(planet).queryByText('Entry')).not.toBeInTheDocument();
  expect(within(planet).queryByText('Ground')).not.toBeInTheDocument();
  expect(within(air).getByText('Entry')).toBeInTheDocument();
});
