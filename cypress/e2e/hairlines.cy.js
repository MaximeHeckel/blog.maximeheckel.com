describe('Hairline widths', () => {
  it('matches the card border, header and separator to screen density', () => {
    cy.visit('/design/');

    cy.window().then((win) => {
      const width = win.devicePixelRatio >= 2 ? '0.5px' : '1px';

      cy.get('h1 + div').should('have.css', 'height', width);

      // Native borders can snap to device pixels at fractional zoom or 3×.
      const reference = win.document.createElement('div');
      reference.style.borderTop = `${width} solid`;
      win.document.body.append(reference);
      const border = win.getComputedStyle(reference).borderTopWidth;
      reference.remove();

      cy.contains('#cards div', /^Primary Card$/).should(($header) => {
        expect($header).to.have.css('border-bottom-width', border);
        expect($header.parent()).to.have.css('border-top-width', border);
      });
    });
  });
});
