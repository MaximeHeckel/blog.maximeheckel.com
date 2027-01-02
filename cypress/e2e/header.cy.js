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

  it('keeps the active dot and section text aligned as the contents fade', () => {
    cy.visit('/posts/lighting-that-feels-just-right/');
    cy.wait(1000);
    cy.get('#lighting-intuition').scrollIntoView();

    const toc = 'header [aria-expanded]';
    const firstLink = 'header a[href="#lighting-intuition"]';
    cy.get(toc).click();
    cy.get(firstLink).prev().should('be.visible');
    cy.get(firstLink).should('have.css', 'transform', 'none');

    const offsets = [];
    cy.get(firstLink).then(([link]) => {
      const panel = link.closest(toc);
      const dot = link.previousElementSibling;
      const measure = () => {
        const left = panel.getBoundingClientRect().left;
        return [
          dot.getBoundingClientRect().left - left,
          link.getBoundingClientRect().left - left,
        ];
      };
      offsets.push(measure());

      const sample = () => {
        if (!link.isConnected) return;
        if (panel.getAttribute('aria-expanded') === 'false') {
          offsets.push(measure());
        }
        link.ownerDocument.defaultView.requestAnimationFrame(sample);
      };
      sample();
    });

    cy.get(toc).click(80, 18);
    cy.get(firstLink)
      .should('not.exist')
      .then(() => {
        expect(offsets.length).to.be.greaterThan(1);
        const [initialDot, initialText] = offsets[0];
        for (const [dot, text] of offsets) {
          expect(dot).to.be.closeTo(initialDot, 4);
          expect(text).to.be.closeTo(initialText, 4);
        }
      });
  });

  it('Clicking on Index redirects to the landing page', () => {
    cy.visit('/posts/how-to-build-first-eslint-rule/');
    cy.get('[data-testid="index-link"]').click();
    cy.url().should('include', '/');
  });
});
