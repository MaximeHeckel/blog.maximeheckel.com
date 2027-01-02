describe('Atmospheric scattering diagrams', () => {
  it('starts each view ray clear of the camera lens', () => {
    cy.visit('/posts/on-rendering-the-sky-sunsets-and-planets/');

    for (const label of [
      'Rayleigh scattering along a view ray',
      'Light marching toward the sun',
    ]) {
      cy.get(`svg[aria-label="${label}"]`).should(($svg) => {
        const svg = $svg[0];
        const lens = svg.querySelector(
          'path[stroke="var(--diagram-edge)"][fill="none"]'
        );
        const ray = svg.querySelector('path[stroke="var(--text-secondary)"]');

        // In this isometric view, the ray travels to the upper left.
        expect(ray.getPointAtLength(0).x).to.be.lessThan(lens.getBBox().x);
      });
    }
  });
});
