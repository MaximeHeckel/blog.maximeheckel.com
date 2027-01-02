describe('Header Tests', () => {
  it('collapses the article contents before returning to the dock', () => {
    cy.visit('/posts/how-to-build-first-eslint-rule/');
    cy.wait(1000);
    cy.scrollTo(0, 2000);

    const toc = 'header [aria-expanded]';
    cy.get('[data-testid="toc-title"]').should('be.visible');
    cy.get('header nav').should('not.exist');

    cy.get(toc).then(($toc) => {
      const compact = $toc[0].getBoundingClientRect();
      cy.get(toc).click();
      cy.get(toc).should(($expanded) => {
        expect($expanded).to.have.attr('aria-expanded', 'true');
        expect($expanded).to.have.css('transform', 'none');
        expect($expanded[0].getBoundingClientRect().height).to.be.greaterThan(
          compact.height * 2
        );
      });

      cy.scrollTo('top');
      cy.get('header [aria-expanded="false"]').then(($closing) => {
        // The mask edge must stay thick enough to paint during collapse.
        const shine = getComputedStyle($closing[0], '::before');
        expect(parseFloat(shine.paddingTop)).to.be.at.least(1);
      });

      cy.get(toc).should(($closing) => {
        const bounds = $closing[0].getBoundingClientRect();
        expect($closing).to.have.attr('aria-expanded', 'false');
        expect(bounds.top).to.be.closeTo(compact.top, 1);
        expect(bounds.height).to.be.closeTo(compact.height, 2);
        expect(
          $closing
            .parentsUntil('header')
            .toArray()
            .every((node) => getComputedStyle(node).opacity === '1')
        ).to.equal(true);
      });
    });

    cy.get('header nav').should('be.visible');
    cy.get(toc).should('not.exist');
  });

  it('keeps a single list inside the mobile contents panel as it collapses', () => {
    cy.viewport(393, 852);
    cy.visit('/posts/lighting-that-feels-just-right/');
    cy.wait(1000);
    cy.scrollTo(0, 1200);

    const toc = 'header [aria-expanded]';
    const firstLink = 'header a[href="#lighting-intuition"]';
    cy.get('[data-testid="toc-title"]').should('be.visible');
    cy.get(toc).click();
    cy.get(firstLink).should('have.length', 1).and('be.visible');

    cy.get(toc).click(80, 18);
    cy.get('header [aria-expanded="false"]').then(($panel) => {
      const links = $panel.closest('header').find(firstLink);
      for (const link of links) {
        expect($panel[0].contains(link)).to.equal(true);
        expect(link.closest('[inert]')).not.to.equal(null);
      }
    });

    cy.get(firstLink).should('not.exist');
    cy.get(toc).click();
    cy.get(firstLink).should('have.length', 1).and('be.visible');
  });

  it('Clicking on Index redirects to the landing page', () => {
    cy.visit('/posts/how-to-build-first-eslint-rule/');
    cy.get('[data-testid="index-link"]').click();
    cy.url().should('include', '/');
  });
});
