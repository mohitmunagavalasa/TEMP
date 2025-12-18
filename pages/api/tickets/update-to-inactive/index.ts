import { QueryTypes } from '@sequelize/core';
// Next.js API route support: https://nextjs.org/docs/api-routes/introduction
import DataService from '@utils/middleware/data-service';
import { NextApiRequest, NextApiResponse } from 'next';
import { TICKET_UPDATE_TYPE, UPDATE_TICKET } from '@utils/middleware/data-queries';
import { getBasicDetails, getAuthorizationDetails } from '@utils/api-helpers';

const inactiveStatus = async (req: NextApiRequest, res: NextApiResponse) => {
  // console.log("hi9", req.query);
  // const { employeeid, employeename, email } = JSON.parse(req.query.basicDetails as string);
  const basicDetails = getBasicDetails(req);
  const authorizationDetails = getAuthorizationDetails(req);
  console.log("hii10", basicDetails, "\n\n\nhii10")
  
  const {employeeid, employeename, email} = JSON.parse((req as any)[Symbol.for('NextInternalRequestMeta')]?.invokeQuery?.basicDetails);

  if (req.method === 'PUT') {
    const updated = await DataService.executeQuery(
      UPDATE_TICKET,
      {
        status: TICKET_UPDATE_TYPE[TICKET_UPDATE_TYPE.INACTIVE],
        ticketno: req.body.TicketNo,
        selectedstatus: '',
        approvalstatus: '',
        comment: '',
        delayreason: null,
        employeeid: employeeid,
        employeename: employeename,
        employeemail: email,
        selectedpriority: null,
      },
      QueryTypes.UPDATE,
    );
    if (updated && updated.length > 1 && updated[1]) {
      res.status(200).json(updated);
    } else {
      res.status(500).json({ message: 'Ticket status not updated' });
    }
  }
};

export default inactiveStatus;
