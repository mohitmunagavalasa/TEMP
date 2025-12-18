describe('New Ticket Form Page', () => {
  before(() => {
    cy.intercept('GET', '/api/dashboard-tickets-count', [
      {
        Active: 1,
        Approval: 2,
        History: 3,
        Assigned: null,
        Unassigned: null,
        Allocated: null,
        Completed: null,
        TeamApprovals: null,
        TeamActive: null,
        TeamHistory: null,
      },
    ]).as('Dashboard_Counts_API');
    cy.stubLogin();
    cy.wait('@Dashboard_Counts_API');
  });
  it('form testing', () => {
    cy.intercept('GET', '/api/departments', [
      { id: 'C01', name: 'IT Ops' },
      { id: 'C43', name: 'HR' },
      { id: 'C51', name: 'Finance' },
      { id: 'C56', name: 'Admin' },
    ]).as('Departments_API');
    cy.intercept('POST', '/api/categories', [
      { id: 'C01', name: 'Hardware' },
      { id: 'C19', name: 'Software' },
    ]).as('Categories_API');
    cy.intercept('POST', '/api/sub-categories', [
      { id: 'C19', name: 'Installation', Priority: '1', HelpText: 'Installation of new software', AutoApprove: false },
      {
        id: 'C20',
        name: 'License Activation',
        Priority: '2',
        HelpText: 'Request for activating software license like O365, Visual Studio etc.',
        AutoApprove: false,
      },
      { id: 'C21', name: 'License Renewal', Priority: '2', HelpText: 'Software renewal request', AutoApprove: false },
    ]).as('SubCategories_API');
    cy.intercept('GET', '/api/leads', [
      { employeeid: '177', employeename: 'Nikhil Goud' },
      { employeeid: '193', employeename: 'Raghav Kandanelly' },
    ]).as('Leads_API');
    cy.intercept('GET', '/api/locations', [
      { worklocation: 'Aurobindo' },
      { worklocation: 'N-Heights' },
      { worklocation: 'Training center' },
    ]).as('Locations_API');
    cy.intercept('GET', '/api/projects', [
      { projectId: 1, projectname: 'Elevate K12 - Elevate K12' },
      { projectId: 2, projectname: 'Supplier Portal - Halo' },
      { projectId: 3, projectname: 'Accounting Automation - Bookkeep' },
      { projectId: 4, projectname: 'Avenue Production - Pronto' },
    ]).as('Projects_API');
    cy.intercept('POST', '/api/tickets/post-ticket', { message: 'success' }).as('Submit_Ticket_Details_API');
    cy.visit('/tickets/new');
    cy.get('[name="department"]').select('IT Ops');
    cy.get('[name="category"]').select('Software');
    cy.get('[name="subcategory"]').select('Installation');
    cy.get('[name="typeahead"]')
      .type('Elevate K12 - Elevate K12')
      .then(() => {
        cy.get('[test-id="typeahead-dropdown-list"] > button').should('have.length.gte', 1);
        cy.get('[test-id="typeahead-dropdown-list"] > button:first-child').click();
      });
    cy.get('[name = "Description"]').type('some text for testing');
    cy.get('[name="location"]').select('Aurobindo');
    cy.get('[type="submit"]')
      .click()
      .then(() => {
        cy.wait('@Submit_Ticket_Details_API');
        cy.get('@Submit_Ticket_Details_API');
      });
  });
});
