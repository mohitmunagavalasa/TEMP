// Next.js API route support: https://nextjs.org/docs/api-routes/introduction
import DataService from '@utils/middleware/data-service';
import { NextApiRequest, NextApiResponse } from 'next';
import { UPDATE_TICKET, TICKET_UPDATE_TYPE } from '@utils/middleware/data-queries';
import { NOTIFICATION_ACTIONS } from '@utils/email-actions';
import { sendNotification } from '@utils/middleware/notification-service';

const approvalStatus = (req: NextApiRequest, res: NextApiResponse) => {
  const { hasreportees } = JSON.parse(req.query.authorizationDetails as string);
  const { employeeid, employeename, email } = JSON.parse(req.query.basicDetails as string);
  if (!hasreportees) {
    return res.status(403).json({ message: `access denied` });
  }

  if (req.method === 'PUT') {
    DataService.executeQuery(UPDATE_TICKET, {
      status: TICKET_UPDATE_TYPE[TICKET_UPDATE_TYPE.APPROVALSTATUS],
      selectedstatus: '',
      approvalstatus: req.body.APPROVALSTATUS,
      ticketno: req.body.TicketNo,
      comment: req.body.comment,
      delayreason: null,
      employeeid: employeeid,
      employeename: employeename,
      employeemail: email,
      selectedpriority: null,
    })
      .then((data: { [key: string]: any }) => {
        const payload = {
          id: req.body.TicketNo,
          action: req.body.APPROVALSTATUS === 'Approved' ? NOTIFICATION_ACTIONS.ticketApproved : NOTIFICATION_ACTIONS.ticketRejected,
          domainUrl: req.headers.origin as string,
        };
        sendNotification(payload);
        res.status(200).json(data);
      })
      .catch((err: any) => {
        res.status(500).json({ message: 'Ticket approval status not updated' });
      });
  }
};

export default approvalStatus;
