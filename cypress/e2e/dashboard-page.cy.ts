describe('Dashboard Page', () => {
  beforeEach(() => {
    cy.stubLogin();
  });
  it('dashboard for normal employee', () => {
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
    const screensArray = [
      {
        title: 'Active Tickets',
        url: '/tickets/active',
      },
      {
        title: 'Approval Pending',
        url: '/tickets/pending',
      },
      {
        title: 'Tickets History',
        url: '/tickets/history',
      },
    ];
    const permissionAPIsArray = ['Active_Screen_Permission_API', 'Approval_Screen_Permission_API', 'History_Screen_Permission_API'];
    const ticketsAPIsArray = ['Active_Tickets_API', 'Approval_Pending_Tickets_API', 'Tickets_History_API'];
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
    cy.intercept('/api/tickets/active', [ticketObj]).as(ticketsAPIsArray[0]);
    cy.intercept('/api/tickets/pending', [ticketObj]).as(ticketsAPIsArray[1]);
    cy.intercept('/api/tickets/history', [ticketObj]).as(ticketsAPIsArray[2]);
    cy.intercept('/api/get-screen-permissions/Active', [{ Active: 1 }]).as(permissionAPIsArray[0]);
    cy.intercept('/api/get-screen-permissions/Approval', [{ Approval: 2 }]).as(permissionAPIsArray[1]);
    cy.intercept('/api/get-screen-permissions/History', [{ History: 3 }]).as(permissionAPIsArray[2]);

    cy.visit('/dashboard');
    cy.wait('@Dashboard_Counts_API');
    for (let i = 0; i < screensArray.length; i = i + 1) {
      cy.get(`[href="${screensArray[i].url}"]`)
        .click()
        .then(() => {
          cy.url().should('contain', screensArray[i].url);
        });
      cy.wait(`@${ticketsAPIsArray[i]}`);
      cy.wait(`@${permissionAPIsArray[i]}`);
      cy.get('[test-id="page-title"]').should(($span) => {
        const val = $span.text().toString().toLowerCase().trim();
        expect(val).to.eq(screensArray[i].title.toLowerCase());
      });
      cy.get('[test-id="user-display-name"]').should('have.text', 'test user');
      cy.get('[href = "/dashboard"]')
        .click()
        .then(() => {
          cy.url().should('contain', '/dashboard');
        });
    }
  });
  it('dashboard for lead', () => {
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
    const screensArray = [
      {
        title: 'Active Tickets',
        url: '/tickets/team/active',
      },
      {
        title: 'Approve Tickets',
        url: '/tickets/team/approve',
      },
      {
        title: 'Tickets History',
        url: '/tickets/team/history',
      },
    ];
    const permissionAPIsArray = [
      'Team_Active_Screen_Permission_API',
      'Team_Approval_Screen_Permission_API',
      'Team_History_Screen_Permission_API',
    ];
    const ticketsAPIsArray = ['Team_Active_Tickets_API', 'Team_Approve_Tickets_API', 'Team_Tickets_History_API'];
    cy.intercept('/api/dashboard-tickets-count', [
      {
        Active: 1,
        Approval: 2,
        History: 3,
        Assigned: null,
        Unassigned: null,
        Allocated: null,
        Completed: null,
        TeamApprovals: 10,
        TeamActive: 20,
        TeamHistory: 30,
      },
    ]).as('Dashboard_Counts_API');
    cy.intercept('/api/tickets/team/active', [ticketObj]).as(ticketsAPIsArray[0]);
    cy.intercept('/api/tickets/team/approve', [ticketObj]).as(ticketsAPIsArray[1]);
    cy.intercept('/api/tickets/team/history', [ticketObj]).as(ticketsAPIsArray[2]);
    cy.intercept('/api/get-screen-permissions/TeamActive', [{ TeamActive: 30 }]).as(permissionAPIsArray[0]);
    cy.intercept('/api/get-screen-permissions/TeamApprovals', [{ TeamApprovals: 18 }]).as(permissionAPIsArray[1]);
    cy.intercept('/api/get-screen-permissions/TeamHistory', [{ TeamHistory: 89 }]).as(permissionAPIsArray[2]);
    cy.visit('/dashboard');
    cy.wait('@Dashboard_Counts_API');
    cy.get('[test-id="user-display-name"]').should('have.text', 'test user');
    for (let i = 0; i < screensArray.length; i = i + 1) {
      cy.get(`[href="${screensArray[i].url}"]`)
        .click()
        .then(() => {
          cy.url().should('contain', screensArray[i].url);
        });
      cy.wait(`@${ticketsAPIsArray[i]}`);
      cy.wait(`@${permissionAPIsArray[i]}`);
      cy.get('[test-id="page-title"]').should(($span) => {
        const val = $span.text().toString().toLowerCase().trim();
        expect(val).to.eq(screensArray[i].title.toLowerCase());
      });
      cy.get('[href = "/dashboard"]')
        .click()
        .then(() => {
          cy.url().should('contain', '/dashboard');
        });
    }
  });
  it('dashboard for admin', () => {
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
    const screensArray = [
      {
        title: 'Assigned Tickets',
        url: '/tickets/assigned',
      },
      {
        title: 'Unassigned Tickets',
        url: '/tickets/unassigned',
      },
      {
        title: 'Allocated Tickets',
        url: '/tickets/allocated',
      },
      {
        title: 'Completed Tickets',
        url: '/tickets/completed',
      },
    ];
    const permissionAPIsArray = [
      'Assigned_Screen_Permission_API',
      'Unassigned_Screen_Permission_API',
      'Allocated_Screen_Permission_API',
      'Completed_Screen_Permission_API',
    ];
    const ticketsAPIsArray = ['Assigned_Tickets_API', 'Unassigned_Tickets_API', 'Allocated_Tickets_API', 'Completed_Tickets_API'];
    cy.intercept('/api/dashboard-tickets-count', [
      {
        Active: 1,
        Approval: 2,
        History: 3,
        Assigned: 4,
        Unassigned: 5,
        Allocated: 6,
        Completed: 7,
        TeamApprovals: 10,
        TeamActive: 20,
        TeamHistory: 30,
      },
    ]).as('Dashboard_Counts_API');
    cy.intercept('/api/tickets/assigned', [ticketObj]).as(ticketsAPIsArray[0]);
    cy.intercept('/api/tickets/unassigned', [ticketObj]).as(ticketsAPIsArray[1]);
    cy.intercept('/api/tickets/allocated', [ticketObj]).as(ticketsAPIsArray[2]);
    cy.intercept('/api/tickets/completed', [ticketObj]).as(ticketsAPIsArray[3]);
    cy.intercept('/api/get-screen-permissions/Assigned', [{ Assigned: 18 }]).as(permissionAPIsArray[0]);
    cy.intercept('/api/get-screen-permissions/Unassigned', [{ Unassigned: 18 }]).as(permissionAPIsArray[1]);
    cy.intercept('/api/get-screen-permissions/Allocated', [{ Allocated: 18 }]).as(permissionAPIsArray[2]);
    cy.intercept('/api/get-screen-permissions/Completed', [{ Completed: 18 }]).as(permissionAPIsArray[3]);

    cy.visit('/dashboard');
    cy.wait('@Dashboard_Counts_API');
    cy.get('[test-id="user-display-name"]').should('have.text', 'test user');
    for (let i = 0; i < screensArray.length; i = i + 1) {
      cy.get(`[href="${screensArray[i].url}"]`)
        .click()
        .then(() => {
          cy.url().should('contain', screensArray[i].url);
        });
      cy.wait(`@${ticketsAPIsArray[i]}`);
      cy.wait(`@${permissionAPIsArray[i]}`);
      cy.get('[test-id="page-title"]').should(($span) => {
        const val = $span.text().toString().toLowerCase().trim();
        expect(val).to.eq(screensArray[i].title.toLowerCase());
      });
      cy.get('[href = "/dashboard"]')
        .click()
        .then(() => {
          cy.url().should('contain', '/dashboard');
        });
    }
  });
});
