// Next.js API route support: https://nextjs.org/docs/api-routes/introduction
import DataService from '@utils/middleware/data-service';
import { NextApiRequest, NextApiResponse } from 'next';
import { TICKET_UPDATE_TYPE, UPDATE_TICKET } from '@utils/middleware/data-queries';
import { NOTIFICATION_ACTIONS } from '@utils/email-actions';
import { sendNotification } from '@utils/middleware/notification-service';
import { APP_LEVEL_ROLES, TICKET_STATUS } from '@utils/constants';

const status = (req: NextApiRequest, res: NextApiResponse) => {
  const { department } = JSON.parse(req.query.authorizationDetails as string);
  const { employeeid, employeename, email } = JSON.parse(req.query.basicDetails as string);
  if (!APP_LEVEL_ROLES.DEPARTMENT_LEVEL.departments.includes((department as string).toUpperCase())) {
    return res.status(403).json({ message: `access denied` });
  }

  if (req.method === 'PUT') {
    const ticketDetails = req.body;
    DataService.executeQuery(UPDATE_TICKET, {
      status: TICKET_UPDATE_TYPE[TICKET_UPDATE_TYPE.STATUS],
      selectedstatus: ticketDetails.selectedStatus,
      ticketno: ticketDetails.TicketNo,
      comment: ticketDetails.comment,
      delayreason: ticketDetails.delayReason,
      approvalstatus: '',
      employeeid: employeeid,
      employeename: employeename,
      employeemail: email,
      selectedpriority: null,
    })
      .then((data: { [key: string]: any }) => {
        if (ticketDetails.selectedStatus === TICKET_STATUS.COMPLETED) {
          const payload = {
            id: ticketDetails.TicketNo,
            action: NOTIFICATION_ACTIONS.ticketCompleted,
            domainUrl: req.headers.origin as string,
          };
          sendNotification(payload);
        } else if (ticketDetails.selectedStatus === TICKET_STATUS.IN_PROGRESS) {
          const payload = {
            id: ticketDetails.TicketNo,
            action: NOTIFICATION_ACTIONS.ticketInProgress,
            domainUrl: req.headers.origin as string,
          };
          sendNotification(payload);
        } else if (ticketDetails.selectedStatus === TICKET_STATUS.CANCELLED) {
          const payload = {
            id: ticketDetails.TicketNo,
            action: NOTIFICATION_ACTIONS.ticketCancelled,
            domainUrl: req.headers.origin as string,
          };
          sendNotification(payload);
        }
        res.status(200).json(ticketDetails);
      })
      .catch((err: any) => {
        res.status(500).json({ message: 'Ticket status not updated' });
      });
  }
};

export default status;
