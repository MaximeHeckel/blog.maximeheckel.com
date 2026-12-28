describe('SEO: Verify meta tag integrity', () => {
  it('has all the meta tags and the expected canonical url set in the landing page head', () => {
    cy.visit('/');
    cy.get('title').should('contain', 'The Blog of Maxime Heckel');
    cy.get('meta[name="description"]').should(
      'have.attr',
      'content',
      "Hi I'm Maxime, and this is my blog. In here, you'll find all the articles I wished I had when I was learning about web development, shaders, real-time 3D on the web, and more.  Each piece I write aims to dive deep into the topics I'm passionate about, while also making complex topics more accessible through interactive playgrounds, visualization, and well detailed walkthroughs. My goal is to give you the tools and intuition to explore further on your own."
    );
    cy.get('meta[name="twitter:site"]')
      .should('have.attr', 'content')
      .and('contain', '@MaximeHeckel');
    cy.get('meta[name="twitter:creator"]')
      .should('have.attr', 'content')
      .and('contain', '@MaximeHeckel');
    cy.get('meta[name="twitter:card"]').should(
      'have.attr',
      'content',
      'summary_large_image'
    );
    cy.get('meta[name="robots"]')
      .should('have.attr', 'content')
      .and('contain', 'index,follow');
    cy.get('meta[name="googlebot"]')
      .should('have.attr', 'content')
      .and('contain', 'index,follow');
    cy.get('meta[property="og:type"]').should(
      'have.attr',
      'content',
      'website'
    );
    cy.get('meta[property="og:title"]').should(
      'have.attr',
      'content',
      'The Blog of Maxime Heckel'
    );
    cy.get('meta[property="og:description"]').should(
      'have.attr',
      'content',
      "Hi I'm Maxime, and this is my blog. In here, you'll find all the articles I wished I had when I was learning about web development, shaders, real-time 3D on the web, and more.  Each piece I write aims to dive deep into the topics I'm passionate about, while also making complex topics more accessible through interactive playgrounds, visualization, and well detailed walkthroughs. My goal is to give you the tools and intuition to explore further on your own."
    );
    cy.get('meta[property="og:image"]')
      .should('have.attr', 'content')
      .and('contain', 'static/og/main-og-image.png');
    cy.get('meta[property="og:image:width"]')
      .should('have.attr', 'content')
      .and('contain', '1280');
    cy.get('meta[property="og:image:height"]')
      .should('have.attr', 'content')
      .and('contain', '720');
    cy.get('meta[property="og:image:alt"]')
      .should('have.attr', 'content')
      .and('contain', 'The Blog of Maxime Heckel');

    cy.get('meta[property="og:url"]').should('have.attr', 'content');
    cy.get('link[rel="canonical"]').should('have.attr', 'href');
    cy.get('head link[rel="describedby"][href="/llms.txt"]').should(
      'have.length',
      1
    );
    cy.get('link[type="text/markdown"]').should('not.exist');
  });

  it('has all the meta tags and the expected canonical url set in the blog post head', () => {
    cy.visit('/posts/migrating-to-nextjs/');
    cy.get('title').should(
      'contain',
      'Migrating to Next.js - The Blog of Maxime Heckel'
    );
    cy.get('meta[name="description"]').should(
      'have.attr',
      'content',
      'Some thoughts on my experience using Gatsby for my blog and migrating it to Next.js, and why this was the right call for me going forward.'
    );
    cy.get('meta[name="twitter:site"]')
      .should('have.attr', 'content')
      .and('contain', '@MaximeHeckel');
    cy.get('meta[name="twitter:creator"]')
      .should('have.attr', 'content')
      .and('contain', '@MaximeHeckel');
    cy.get('meta[name="twitter:card"]').should(
      'have.attr',
      'content',
      'summary_large_image'
    );
    cy.get('meta[name="robots"]')
      .should('have.attr', 'content')
      .and('contain', 'index,follow');
    cy.get('meta[name="googlebot"]')
      .should('have.attr', 'content')
      .and('contain', 'index,follow');
    cy.get('meta[property="og:type"]').should(
      'have.attr',
      'content',
      'article'
    );
    cy.get('meta[property="og:title"]').should(
      'have.attr',
      'content',
      'Migrating to Next.js - The Blog of Maxime Heckel'
    );
    cy.get('meta[property="og:description"]').should(
      'have.attr',
      'content',
      'Some thoughts on my experience using Gatsby for my blog and migrating it to Next.js, and why this was the right call for me going forward.'
    );
    cy.get('meta[property="og:image"]')
      .should('have.attr', 'content')
      .and('contain', 'static/og/5ccb1c48613db88dd6c9c40a884d8998.png');
    cy.get('meta[property="og:image:width"]')
      .should('have.attr', 'content')
      .and('contain', '1280');
    cy.get('meta[property="og:image:height"]')
      .should('have.attr', 'content')
      .and('contain', '720');
    cy.get('meta[property="og:image:alt"]')
      .should('have.attr', 'content')
      .and('contain', 'Migrating to Next.js - The Blog of Maxime Heckel');
    cy.get('meta[property="og:url"]')
      .should('have.attr', 'content')
      .and('contain', '/posts/migrating-to-nextjs/');
    cy.get('link[rel="canonical"]')
      .should('have.attr', 'href')
      .and('contain', '/posts/migrating-to-nextjs/');
    cy.get('head link[rel="describedby"][href="/llms.txt"]').should(
      'have.length',
      1
    );
    cy.get('link[rel="alternate"][type="text/markdown"]').should(
      'have.attr',
      'href',
      'https://blog.maximeheckel.com/posts/migrating-to-nextjs.md'
    );
  });
});

describe('Article formats', () => {
  const post = '/posts/migrating-to-nextjs';

  for (const accept of ['text/markdown', 'text/markdown, text/html;q=0.5']) {
    it(`serves the static Markdown for ${accept}`, () => {
      cy.request(`${post}.md`).then(({ body }) => {
        expect(body).to.include('# Migrating to Next.js');
        cy.request({
          url: `${post}/?from=feed`,
          headers: { accept },
          followRedirect: false,
        }).then((response) => {
          expect(response.status).to.equal(200);
          expect(response.headers['content-type']).to.include('text/markdown');
          expect(response.headers.vary).to.match(/\bAccept\b(?!-)/i);
          expect(response.body).to.equal(body);
        });
      });
    });
  }

  for (const accept of [
    '*/*',
    'text/html, text/markdown;q=0.5',
    'text/markdown;q=0, */*',
  ]) {
    it(`keeps HTML for ${accept}`, () => {
      cy.request({ url: `${post}/`, headers: { accept } })
        .its('headers.content-type')
        .should('include', 'text/html');
    });
  }

  it('returns 404 for missing Markdown articles', () => {
    cy.request({
      url: '/posts/nonexistent-article.md',
      failOnStatusCode: false,
    })
      .its('status')
      .should('equal', 404);
  });
});
