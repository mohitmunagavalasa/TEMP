Cypress.Commands.add('getBySel', (selector, ...args) => {
  return cy.get(`[data-test=${selector}]`, ...args);
});

Cypress.Commands.add('getBySelLike', (selector, ...args) => {
  return cy.get(`[data-test*=${selector}]`, ...args);
});

Cypress.Commands.add('stubLogin', () => {
  cy.intercept('GET', '/api/auth/session', { data: { user: { email: 'test-user-email' } }, status: 'authenticated' }).as(
    'Authentication_Session_API',
  );
  cy.intercept('GET', '/api/user-details', [
    {
      EmployeeName: 'test user',
      EmployeeId: 111,
      EmailId: 'test-user-email',
    },
  ]).as('User_Details_API');
  cy.visit('http://localhost:4000/');
  cy.wait('@Authentication_Session_API');
  cy.get('@Authentication_Session_API').its('response.body.data.user').should('have.a.property', 'email');
  cy.get('@Authentication_Session_API').its('response.body').should('have.a.property', 'status', 'authenticated');
  cy.wait('@User_Details_API');
  cy.get('@User_Details_API').its('response.body[0]').should('have.any.keys', 'EmployeeId', 'EmployeeName', 'EmailId');
});
