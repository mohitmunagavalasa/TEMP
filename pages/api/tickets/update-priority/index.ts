// Next.js API route support: https://nextjs.org/docs/api-routes/introduction
import DataService from '@utils/middleware/data-service';
import { NextApiRequest, NextApiResponse } from 'next';
import { TICKET_UPDATE_TYPE, UPDATE_TICKET } from '@utils/middleware/data-queries';
import { APP_LEVEL_ROLES, TICKET_PRIORITY_IDS } from '@utils/constants';

const updateTicketPriority = (req: NextApiRequest, res: NextApiResponse) => {
  const { department } = JSON.parse(req.query.authorizationDetails as string);
  const { employeeid, employeename, email } = JSON.parse(req.query.basicDetails as string);
  if (!APP_LEVEL_ROLES.DEPARTMENT_LEVEL.departments.includes((department as string).toUpperCase())) {
    return res.status(403).json({ message: `access denied` });
  }

  if (req.method !== 'PUT') {
    return res.status(405).json({ message: `Method not allowed` });
  }

  const ticketDetails = req.body;
  const ticketPriority = parseInt(ticketDetails.priority);
  const isValidTicketPriority = ticketPriority >= TICKET_PRIORITY_IDS.LOW && ticketPriority <= TICKET_PRIORITY_IDS.HIGH;

  if (!isValidTicketPriority) {
    return res.status(400).json({ message: 'Enter valid Priority' });
  }

  DataService.executeQuery(UPDATE_TICKET, {
    status: TICKET_UPDATE_TYPE[TICKET_UPDATE_TYPE.PRIORITY],
    selectedstatus: '',
    selectedpriority: ticketDetails.priority,
    ticketno: ticketDetails.TicketNo,
    comment: ticketDetails.comment,
    delayreason: null,
    approvalstatus: '',
    employeeid: employeeid,
    employeename: employeename,
    employeemail: email,
  })
    .then((data: { [key: string]: any }) => {
      res.status(200).json(ticketDetails);
    })
    .catch((err: any) => {
      res.status(500).json({ message: 'Ticket priority not updated' });
    });
};

export default updateTicketPriority;
