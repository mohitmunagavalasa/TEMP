import { DepartmentEmpDetails } from './DepartmentEmpDetails';

type AppState = {
  username: string;
  userDisplayName: string;
  employeeId: any; // we have both number and string formats
  email: string;
  department: string;
  allReportees: { [key: string]: any }[]; // immediate reportees and their reportees and their reportees and so on
  allDepartmentEmployees: DepartmentEmpDetails[]; // all employees in the employee's department
  reportingTo: string;
  theme?: string;
  loggedin: boolean;
  jwt?: string;
  roles: any[];
  isLoading?: boolean;
  permissions?: any;
};

export default AppState;
