describe('Homepage', () => {
  beforeEach(() => {
    cy.visit('/');
  });
  it('Brings Login Page', () => {
    cy.url().should('equal', 'http://localhost:4000/');
  });

  it('Should have Signin message', () => {
    // https://github.com/cypress-io/cypress-example-recipes/blob/master/examples/testing-dom__tab-handling-links/cypress/integration/tab_handling_anchor_links_spec.js
    cy.contains('span', 'Please sign-in to continue');
  });

  it('Should have App Name', () => {
    cy.contains('span', 'Quixr');
  });
});
