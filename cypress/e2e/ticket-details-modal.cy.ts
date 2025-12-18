describe('Dashboard Page', () => {
  beforeEach(() => {
    cy.stubLogin();
  });
  it('ticket details modal test', () => {
    const ticketObj = {
      TktNo: 12,
      EmployeeId: '208',
      Department: 'IT Ops',
      Category: 'Hardware',
      SubCategory: 'Headset',
      Description: 'ear phones not working',
      Priority: '3',
      Status: 'ToDo',
      ApprovalStatus: 'Approved',
      ApprovedBy: '208',
      AssignedTo: '',
      Comments: 'Approver: Approved',
      CreatedOn: '2022-08-16T15:41:45.083Z',
      LastUpdatedOn: '2022-08-16T15:41:45.083Z',
    };
    cy.intercept('/api/dashboard-tickets-count', [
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
    cy.intercept('/api/tickets/active', [ticketObj]).as('Active_Tickets_API');
    cy.intercept('/api/get-screen-permissions/Active', [{ Active: 1 }]).as('Active_Screen_Permission_API');
    cy.intercept('/api/ticket-details', [ticketObj]).as('Ticket_Details_API');

    cy.visit('/dashboard');
    cy.wait('@Dashboard_Counts_API');
    cy.get('[href="/tickets/active"]')
      .click()
      .then(() => {
        cy.url().should('contain', '/tickets/active');
      });
    cy.wait('@Active_Tickets_API');
    cy.wait('@Active_Screen_Permission_API');
    cy.get('[test-id="eye-button"]').click();
    cy.wait('@Ticket_Details_API');
    cy.get('[test-id="modal-heading"]').should(($span) => {
      const val = $span.text().toString().toLowerCase().trim();
      expect(val).to.eq('ticket information');
    });
  });
});
