import React, { useEffect, useState, useContext } from 'react';
import { useAuth } from 'react-oidc-context';
import { v4 } from 'uuid';
import { ApplicationContext, requestInterceptor } from '@utils/hooks';
import { apiProvider } from '@utils/api-provider';
import { NotificationContext } from '@utils/hooks/notification';
import { emailToNameConverter } from '@utils/converters/email-to-name-converter';
import { EMPLOYEE_ROLES } from '@utils/constants';

const ROLES_WITH_ASSIGNMENT_PRIVILEGES = [EMPLOYEE_ROLES.IT_Ops, EMPLOYEE_ROLES.HR, EMPLOYEE_ROLES.Admin, EMPLOYEE_ROLES.Finance];
const restrictToReporteesOnly = process.env.NEXT_PUBLIC_SHOW_REPORTEES_IN_ASSIGNMENT; // Added the flag in .env file.
export const Container = (props: any) => {
  const auth = useAuth();
  const { appState, setAppState } = useContext(ApplicationContext);
  const { notificationDispatch, loaderDispatch } = useContext(NotificationContext);

  useEffect(() => {
    if (auth.isAuthenticated) {
      const setContextAndInterceptor = async () => {
        loaderDispatch({
          type: 'SHOW_LOADER',
          id: v4(),
        });
        try {
          const { EmployeeNumber, DisplayName, WorkEmail, Department, JobTitle, ReportingTo, DepartmentId } =
            await apiProvider.getUserDetailsByToken(auth.user?.access_token);

          const recursiveReportees = await apiProvider.getAllReportees(EmployeeNumber, auth.user?.access_token);
          const canFetchAllDepartmentEmployees =
            ROLES_WITH_ASSIGNMENT_PRIVILEGES.includes(JobTitle) && restrictToReporteesOnly !== 'true';
          const departmentEmployees = canFetchAllDepartmentEmployees
            ? await apiProvider.getAllEmployeesOfDepartment(DepartmentId, auth.user?.access_token).catch(() => [])
            : [];

          const hasReportees = Array.isArray(recursiveReportees) && recursiveReportees.length > 0;
          const nameFromEmail = emailToNameConverter(auth.user?.profile.email as string);
          requestInterceptor(WorkEmail || (auth.user?.profile.email as string), hasReportees as boolean, auth.user?.access_token as string);
          setAppState({
            ...appState,
            loggedin: true,
            username: DisplayName || nameFromEmail,
            userDisplayName: DisplayName || nameFromEmail,
            employeeId: EmployeeNumber,
            email: WorkEmail || auth.user?.profile.email,
            department: Department,
            allDepartmentEmployees: departmentEmployees,
            roles: [JobTitle],
            allReportees: recursiveReportees, // immediate reportees and their reportees and their reportees and so on
            reportingTo: ReportingTo,
          });
          loaderDispatch({
            type: 'HIDE_LOADER',
            id: v4(),
          });
        } catch (error) {
          console.log('Error while setting App context and interceptor', error);
          const nameFromEmail = emailToNameConverter(auth.user?.profile.email as string);
          requestInterceptor(
            (auth.user?.profile.email as string) || '',
            false,
            (auth.user?.access_token as string) || '',
          );
          setAppState({
            ...appState,
            loggedin: true,
            username: nameFromEmail,
            userDisplayName: nameFromEmail,
            employeeId: '',
            email: (auth.user?.profile.email as string) || '',
            department: '',
            allDepartmentEmployees: [],
            roles: [],
            allReportees: [],
            reportingTo: '',
          });
          loaderDispatch({
            type: 'HIDE_LOADER',
            id: v4(),
          });
          notificationDispatch({
            type: 'ADD_NOTIFICATION',
            payload: {
              id: v4(),
              type: 'error',
              msg: 'failed to fetch user details',
            },
          });
        }
      };
      setContextAndInterceptor();
    }
  }, [auth.isAuthenticated]);

  return <>{<div className="min-h-screen flex flex-col justify-between items-center">{props.children}</div>}</>;
};
