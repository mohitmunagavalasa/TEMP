import { DEPARTMENT_CONVERETER_LEVEL } from '@utils/constants';

export const DEPARTMENTS_MAP: { [key: string]: string } = {
  Admin: 'Facility Management', // converting to new name
  HR: 'Human Resource', // converting to new name
  'Facility Management': 'Admin', // converting to app compatible name
  'Human Resource': 'HR', // converting to app compatible name
  'Human Resources': 'HR', // converting to app compatible name
  'IT Operations': 'IT Ops', // converting to app compatible name
};

export const API_DEPARTMENTS_MAP: { [key: string]: string } = {
  'IT Operations': 'IT Ops',
};

export function departmentConverter(department: string, level = DEPARTMENT_CONVERETER_LEVEL.UI) {
  if (level === DEPARTMENT_CONVERETER_LEVEL.API) {
    return API_DEPARTMENTS_MAP[department] || department;
  }

  return DEPARTMENTS_MAP[department] || department;
}
