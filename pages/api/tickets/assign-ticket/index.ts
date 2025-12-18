// Next.js API route support: https://nextjs.org/docs/api-routes/introduction
import DataService from '@utils/middleware/data-service';
import { NextApiRequest, NextApiResponse } from 'next';
import { TICKET_UPDATE_TYPE, UPDATE_TICKET } from '@utils/middleware/data-queries';
import { NOTIFICATION_ACTIONS } from '@utils/email-actions';
import { sendNotification } from '@utils/middleware/notification-service';
import { APP_LEVEL_ROLES } from '@utils/constants';
import { apiProvider } from '@utils/api-provider';

const assignTicket = async (req: NextApiRequest, res: NextApiResponse) => {
  const { department, jobtitle, hasreportees } = JSON.parse(req.query.authorizationDetails as string);
  const { employeeid, employeename, email, reportingto } = JSON.parse(req.query.basicDetails as string);
  if (!APP_LEVEL_ROLES.DEPARTMENT_LEVEL.departments.includes((department as string).toUpperCase())) {
    return res.status(403).json({ message: `access denied` });
  }

  if (req.method === 'PUT') {
    const { TicketNo, assigneeEmployeeId, assigneeEmployeeName, comment } = req.body;
    let empDetails: any = {};
    const loggedUser = {
      EmployeeNumber: employeeid,
      DisplayName: employeename,
      WorkEmail: email,
      Department: department,
      JobTitle: jobtitle,
      ReportingTo: reportingto,
    };
    empDetails = { ...loggedUser };
    if (assigneeEmployeeId != empDetails.EmployeeNumber)
      empDetails = await apiProvider.getEmployeeDetails(assigneeEmployeeId, req.headers.accesstoken as string);
    DataService.executeQuery(UPDATE_TICKET, {
      status: TICKET_UPDATE_TYPE[TICKET_UPDATE_TYPE.ASSIGN],
      selectedstatus: '',
      approvalstatus: '',
      delayreason: null,
      employeeid: assigneeEmployeeId,
      employeename: assigneeEmployeeName,
      ticketno: TicketNo,
      comment: comment,
      employeemail: empDetails.WorkEmail,
      selectedpriority: null,
    })
      .then(async (data: { [key: string]: any }) => {
        let snaLeadEmail, snaLeadName;
        if (empDetails.EmployeeNumber == loggedUser.EmployeeNumber && hasreportees) {
          snaLeadEmail = empDetails.email;
          snaLeadName = empDetails.DisplayName;
        } else {
          const empData = await apiProvider.getEmployeeDetails(empDetails.ReportingTo, req.headers.accesstoken as string);
          snaLeadEmail = empData.WorkEmail;
          snaLeadName = empData.DisplayName;
        }

        const payload = {
          id: TicketNo,
          action: NOTIFICATION_ACTIONS.ticketAssigned,
          domainUrl: req.headers.origin as string,
          snaLeadEmail: snaLeadEmail,
          snaLeadName: snaLeadName,
        };
        sendNotification(payload);
        res.status(200).json(data);
      })
      .catch((err: any) => {
        res.status(500).json({ message: 'Ticket not assigned' });
      });
  }
};

export default assignTicket;
