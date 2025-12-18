describe('Login Page', () => {
  it('login test', () => {
    cy.intercept('GET', '/api/auth/session', { data: { user: { email: 'vamshi.kalagunta@techigai.io' } }, status: 'authenticated' }).as(
      'Authentication_Session_API',
    );
    cy.intercept('GET', '/api/user-details', [
      {
        EmployeeName: 'test user',
        EmployeeId: 111,
        EmailId: 'test.user@techigai.io',
      },
    ]).as('User_Details_API');
    cy.visit('http://localhost:4000/');
    cy.wait('@Authentication_Session_API');
    cy.get('@Authentication_Session_API').its('response.body.data.user').should('have.a.property', 'email');
    cy.get('@Authentication_Session_API').its('response.body').should('have.a.property', 'status', 'authenticated');
    cy.wait('@User_Details_API');
    cy.get('@User_Details_API').its('response.body[0]').should('have.any.keys', 'EmployeeId', 'EmployeeName', 'EmailId');
    cy.url().should('equal', 'http://localhost:4000/dashboard');
  });
});
