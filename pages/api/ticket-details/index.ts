import { NextApiRequest, NextApiResponse } from 'next';
import DataService from '@utils/middleware/data-service';
import { GET_ATTACHMENTS_BY_TICKETNO, GET_TICKET_DETAILS_BY_TICKETNO } from '@utils/middleware/data-queries';

const TicketDetails = async (req: NextApiRequest, res: NextApiResponse) => {
  if (req.method === 'POST') {
    const ticketNo = req.body.ticketNo;
    try {
      const filtered = await DataService.executeQuery(GET_TICKET_DETAILS_BY_TICKETNO, { ticketNo });
      const attachments = await DataService.executeQuery(GET_ATTACHMENTS_BY_TICKETNO, { ticketNo });
      if (filtered[0] && attachments.length > 0) {
        filtered[0] = { ...filtered[0], Attachments: attachments };
      }
      if (filtered.length > 0) {
        res.status(200).json(filtered);
      } else {
        res.status(404).json({ message: `No Ticket details for Ticket No: ${ticketNo}` });
      }
    } catch (error) {
      res.status(500).json({ message: `Error fetching Ticket details for Ticket No: ${ticketNo}` });
    }
  }
};

export default TicketDetails;
