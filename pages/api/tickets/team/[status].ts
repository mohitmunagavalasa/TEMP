// Next.js API route support: https://nextjs.org/docs/api-routes/introduction
import { NextApiRequest, NextApiResponse } from 'next';
import axios from 'axios';
import { GET_TEAM_TICKETS } from '@utils/middleware/data-queries';
import { GET_USER_DETAILS_BY_EMAILID } from '@utils/middleware/data-queries';
import DataService from '@utils/middleware/data-service';
import { Queue } from '@utils/queue';
type GetTicketsReqParams = {
  employeeDepartment: string;
  sortColumn: string;
  sortOrder: string;
  rowStart: number;
  noOfRows: number;
  searchString: string;
};
const teamTickets = async (req: NextApiRequest, res: NextApiResponse) => {
  const safeParse = <T,>(raw: unknown): T | null => {
    if (typeof raw !== 'string') return null;
    try {
      return JSON.parse(raw) as T;
    } catch {
      return null;
    }
  };

  const basicDetails = safeParse<{ employeeid?: string }>(req.query.basicDetails);
  const authorizationDetails = safeParse<{ hasreportees?: string | number | boolean }>(req.query.authorizationDetails);
  console.log("pages, api, tickets, team, status 28, basicDetails" , basicDetails);
  console.log("pages, api, tickets, team, status 29, autho" , authorizationDetails);

  console.log("hi31", basicDetails)

  let employeeid = basicDetails?.employeeid;
  const hasreporteesHeader = req.headers.hasreportees as string | undefined;
  const hasreportees =
    authorizationDetails?.hasreportees ??
    (typeof hasreporteesHeader === 'string' ? hasreporteesHeader === '1' || hasreporteesHeader.toLowerCase() === 'true' : undefined);

  if (!employeeid) {
    const email = (req.headers.email as string | undefined) ?? undefined;
    if (email) {
      const userRows = await DataService.executeQuery(GET_USER_DETAILS_BY_EMAILID, { email });
      const user = Array.isArray(userRows) ? userRows[0] : null;
      employeeid = user?.EmployeeId ?? user?.EmployeeNumber ?? user?.employeeid ?? user?.employeeid;
    }
  }

  if (!employeeid) {
    return res.status(400).json({ message: 'Missing employee details' });
  }

  if (!hasreportees) {
    return res.status(403).json({ message: `access denied` });
  }

  const status = req.query.status as string;
  const { employeeDepartment, sortColumn, sortOrder, rowStart, noOfRows, searchString } = req.body as GetTicketsReqParams;

  const filtered = await DataService.executeQuery(GET_TEAM_TICKETS, {
    status: `team/${status}`,
    employeeId: employeeid,
    employeeDepartment,
    sortColumn,
    sortOrder,
    rowStart,
    noOfRows,
    searchString,
  });

  if (filtered?.length >= 0) {
    res.status(200).json(filtered);
  } else {
    res.status(404).json({ message: `${status} tickets not found.` });
  }
};
export default teamTickets;
