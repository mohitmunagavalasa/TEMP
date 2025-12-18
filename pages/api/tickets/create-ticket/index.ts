// Next.js API route support: https://nextjs.org/docs/api-routes/introduction
import DataService from '@utils/middleware/data-service';
import { NextApiRequest, NextApiResponse } from 'next';
import { INSERT_TICKET } from '@utils/middleware/data-queries';
import { GET_USER_DETAILS_BY_EMAILID } from '@utils/middleware/data-queries';
import { NOTIFICATION_ACTIONS } from '@utils/email-actions';
import { sendNotification } from '@utils/middleware/notification-service';
import { Ticket } from '@utils/models/Ticket';
import { TicketAttachment } from '@utils/models/TicketAttachment';

type RaisedByDetailsType = {
  EmployeeId?: string;
  EmployeeName?: string;
  EmployeeEmail?: string;
  RaisedBy: string;
  RaisedByEmpName: string;
  RaisedByEmpMail: string;
};

type onBehalfOfEmployeeType = {
  employeeid: string;
  employeename: string;
  email: string;
};

function buildRaisedByDetails(onBehalfOfEmployee: onBehalfOfEmployeeType, employeeid: string, employeename: string, email: string) {
  let raisedByDetails: RaisedByDetailsType = {
    RaisedBy: employeeid,
    RaisedByEmpName: employeename,
    RaisedByEmpMail: email,
  };

  if (Object.keys(onBehalfOfEmployee).length > 0) {
    raisedByDetails = {
      ...raisedByDetails,
      EmployeeId: onBehalfOfEmployee.employeeid,
      EmployeeName: onBehalfOfEmployee.employeename,
      EmployeeEmail: onBehalfOfEmployee.email,
    };
  }
  return raisedByDetails;
}

const createTicket = async (req: NextApiRequest, res: NextApiResponse) => {
  if (req.method !== 'POST') {
    res.status(405).json({ message: 'Method not allowed' });
    return;
  }

  const safeParse = <T,>(raw: unknown): T | null => {
    if (typeof raw !== 'string') return null;
    try {
      return JSON.parse(raw) as T;
    } catch {
      return null;
    }
  };

  const basicDetails = safeParse<{ employeeid?: string; employeename?: string; email?: string }>(req.query.basicDetails);

  console.log("hi61", basicDetails);

  let employeeid = basicDetails?.employeeid;
  let employeename = basicDetails?.employeename;
  let email = basicDetails?.email;

  if (!employeeid || !employeename || !email) {
    const headerEmail = (req.headers.email as string | undefined) ?? undefined;
    if (!headerEmail) {
      res.status(400).json({ message: 'Missing employee details' });
      return;
    }

    try {
      const userRows = await DataService.executeQuery(GET_USER_DETAILS_BY_EMAILID, { email: headerEmail });
      const user = Array.isArray(userRows) ? userRows[0] : null;

      employeeid = employeeid ?? user?.EmployeeId ?? user?.EmployeeNumber ?? user?.employeeid;
      employeename = employeename ?? user?.EmployeeName ?? user?.DisplayName ?? user?.employeename;
      email = email ?? user?.EmailId ?? user?.EmployeeEmail ?? headerEmail;
    } catch (error) {
      console.log('GET_USER_DETAILS_BY_EMAILID failed', error);
      email = email ?? headerEmail;
    }

    if (!employeeid || !employeename || !email) {
      res.status(400).json({ message: 'Missing employee details' });
      return;
    }
  }

  {
    const ticketDetails = req.body;
    const {
      department,
      category,
      subCategory,
      project,
      description,
      ticketType,
      priority,
      approverId,
      approverName,
      approverEmail,
      location,
      employeeAsset,
      autoApprove,
      files = [],
      onBehalfOfEmployee = {},
    } = ticketDetails;

    const raisedByDetails = buildRaisedByDetails(onBehalfOfEmployee, employeeid, employeename, email);

    DataService.executeQuery(INSERT_TICKET, {
      EmployeeId: employeeid,
      EmployeeName: employeename,
      EmployeeEmail: email,
      Department: department,
      Category: category,
      SubCategory: subCategory,
      Project: project,
      Description: description,
      TicketType: ticketType,
      Priority: priority,
      ApproverId: approverId,
      ApproverName: approverName,
      ApproverEmail: approverEmail,
      Location: location,
      AssetId: employeeAsset,
      AutoApprove: autoApprove,
      ...raisedByDetails,
    })
      .then((data: Ticket[]) => {
        // insert files into db
        if (data[0] && files.length > 0) {
          const filesQuery = files.map((file: { [key: string]: any }) => {
            return `(${data[0].tktno}, '${file.name}', '${file.url}')`;
          });
          const insertFilesQuery = `INSERT INTO ticketAttachments (TktNo, FileName, FileUrl) VALUES ${filesQuery.join(',')}`;
          DataService.executeQuery(insertFilesQuery, {})
            .then((fileData: TicketAttachment[]) => {
              // No action needed at the moment
            })
            .catch((err: any) => {
              console.error(err);
            });
        }
        const payload = {
          id: data[0].tktno,
          action: NOTIFICATION_ACTIONS.ticketCreated,
          domainUrl: req.headers.origin as string,
        };
        sendNotification(payload);
        res.status(200).json(ticketDetails);
      })
      .catch((err: any) => {
        res.status(500).json({ message: 'Ticket not created' });
      });
  }
};

export const config = {
  api: {
    bodyParser: {
      sizeLimit: '2mb',
    },
  },
};

export default createTicket;
