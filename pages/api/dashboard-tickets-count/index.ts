import { NextApiRequest, NextApiResponse } from 'next';
import DataService from '@utils/middleware/data-service';
import { GET_TICKETS_COUNT_DETAILS_BY_EMPLOYEEID } from '@utils/middleware/data-queries';
import { GET_USER_DETAILS_BY_EMAILID } from '@utils/middleware/data-queries';
import { departmentConverter } from '@utils/converters/department-converter';
import { DEPARTMENT_CONVERETER_LEVEL } from '@utils/constants';

const dashboardTicketsCount = async (req: NextApiRequest, res: NextApiResponse) => {
  console.log(req)
  const emptyCounts = {
    Active: 0,
    History: 0,
    Approval: 0,
    Assigned: 0,
    Unassigned: 0,
    Allocated: 0,
    Completed: 0,
    Cancelled: 0,
    AllTickets: 0,
    TeamActive: 0,
    TeamHistory: 0,
    TeamApprovals: 0,
  };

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

  const basicDetails = safeParse<{ employeeid?: string; employeename?: string }>(req.query.basicDetails);
  const authorizationDetails = safeParse<{ department?: string }>(req.query.authorizationDetails);
  console.log("pages, api, dashboard, index 40,basicDetails" , basicDetails);
  console.log("pages, api, dashboard, index 41,autho" , authorizationDetails);

  console.log("hi44", req.query, "hi44")

  let employeeid = basicDetails?.employeeid;
  let employeename = basicDetails?.employeename;
  let department = authorizationDetails?.department;

  if (!employeeid || !employeename || !department) {
    const email = (req.headers.email as string | undefined) ?? undefined;
    if (!email) {
      res.status(200).json([emptyCounts]);
      return;
    }

    let user: any = null;
    try {
      const userRows = await DataService.executeQuery(GET_USER_DETAILS_BY_EMAILID, { email });
      user = Array.isArray(userRows) ? userRows[0] : null;
    } catch (error) {
      console.log('GET_USER_DETAILS_BY_EMAILID failed', error);
    }

    employeeid = employeeid ?? user?.EmployeeId ?? user?.EmployeeNumber ?? user?.employeeid ?? user?.employeeid;
    employeename = employeename ?? user?.EmployeeName ?? user?.DisplayName ?? user?.employeename ?? user?.Employee;
    department = department ?? user?.Dept ?? user?.Department ?? user?.department;

    if (!employeeid || !employeename || !department) {
      res.status(200).json([emptyCounts]);
      return;
    }
  }

  const { recursiveReporteesString } = req.body;
  const finalDepartment = departmentConverter(department, DEPARTMENT_CONVERETER_LEVEL.API);

  {
    try {
      const filtered = await DataService.executeQuery(GET_TICKETS_COUNT_DETAILS_BY_EMPLOYEEID, {
        employeeId: employeeid,
        employeeName: employeename,
        department: finalDepartment,
        reportees: recursiveReporteesString,
      });
      if (filtered.length > 0) {
        res.status(200).json(filtered);
      } else {
        res.status(200).json([emptyCounts]);
      }
    } catch (error) {
      console.log('GET_TICKETS_COUNT_DETAILS_BY_EMPLOYEEID failed', error);
      res.status(200).json([emptyCounts]);
    }
  }
};

export default dashboardTicketsCount;
