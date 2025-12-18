// Next.js API route support: https://nextjs.org/docs/api-routes/introduction
import { NextApiRequest, NextApiResponse } from 'next';
import DataService from '@utils/middleware/data-service';
import { GET_TICKETS } from '@utils/middleware/data-queries';
import { GET_USER_DETAILS_BY_EMAILID } from '@utils/middleware/data-queries';
import { APP_LEVEL_ROLES } from '@utils/constants';
type GetTicketsReqParams = {
  employeeDepartment: string;
  sortColumn: string;
  sortOrder: string;
  rowStart: number;
  noOfRows: number;
  searchString: string;
};
const tickets = async (req: NextApiRequest, res: NextApiResponse) => {
  const emptyTicketsResponse = [{ 'Total Tickets': 0 }];

  interface AuthorizationDetails {
    department?: string;
    jobtitle?: string;
    hasreportees?: string | number | boolean;
  }

  interface BasicDetails {
    employeeid?: string;
    employeename?: string;
    email?: string;
    reportingto?: string;
  }

  // const authorizationDetails = safeParse<{ department?: string; jobtitle?: string; hasreportees?: string | number | boolean }>(
  //   req.query.authorizationDetails,
  // );
  // const basicDetails = safeParse<{ employeeid?: string }>(req.query.basicDetails);
  // console.log("hi105",req[Symbol.for('NextInternalRequestMeta')]?.invokeQuery?.basicDetails);
  // console.log("hi105",req[Symbol.for('NextInternalRequestMeta')]?.invokeQuery?.authorizationDetails);

  const basicDetails = JSON.parse((req as any)[Symbol.for('NextInternalRequestMeta')]?.invokeQuery?.basicDetails);
  const authorizationDetails = JSON.parse((req as any)[Symbol.for('NextInternalRequestMeta')]?.invokeQuery?.authorizationDetails);

  let department = authorizationDetails?.department;
  let employeeid = basicDetails?.employeeid;

  const slug = req.query.slug as string[];
  if (slug[0] == 'assigned' || slug[0] == 'unassigned' || slug[0] == 'allocated' || slug[0] == 'completed') {
    if (!APP_LEVEL_ROLES.DEPARTMENT_LEVEL.departments.includes(department.toUpperCase()))
      return res.status(403).json({ message: `access denied` });
  }

  const { employeeDepartment, sortColumn, sortOrder, rowStart, noOfRows, searchString } = req.body as GetTicketsReqParams;
  const ans = {
    status: slug[0],
    employeeId: employeeid,
    employeeDepartment,
    sortColumn,
    sortOrder,
    rowStart,
    noOfRows,
    searchString,
  }
  console.log("hi66", ans);
  const filtered = await DataService.executeQuery(GET_TICKETS, {
    status: slug[0],
    employeeId: employeeid,
    employeeDepartment,
    sortColumn,
    sortOrder,
    rowStart,
    noOfRows,
    searchString,
  });
  if (filtered.length >= 0) {
    res.status(200).json(filtered);
  } else {
    res.status(404).json({ message: `${slug} tickets not found.` });
  }
};
export default tickets;
