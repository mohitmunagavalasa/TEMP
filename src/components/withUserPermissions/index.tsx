import React, { useContext, useEffect, useState } from 'react';
import { AppProps } from 'next/app';
import Router, { useRouter } from 'next/router';
import { ApplicationContext } from '@utils/hooks';
import { NotificationContext } from '@utils/hooks/notification';
import { v4 } from 'uuid';
import { APP_SCREENS } from '@utils/constants';
import Blocked from './Blocked';

type screenDetailsType = {
  [key: string]: any;
};

export default function withUserPermissions(
  Component: any,
  isPage = true,
  screen?: screenDetailsType,
  screens?: {
    url: string;
    [key: string]: any;
  }[],
  userRoles: string[] = [],
) {
  const Wrapper = (props: any) => {
    // Get auth state and re-render anytime it changes
    const { appState } = useContext(ApplicationContext);
    const router = useRouter();
    const pathName = router.asPath.split('?');
    const screenDetails = screen || screens?.find((s) => pathName[0] === s.url);

    const hasPermission = (screen: { [key: string]: any }) => {
      const requiredDepartments = screen.requiredPermissions.departments;
      const requiredRoles = screen.requiredPermissions.roles;

      let level1 = false; // department check
      let level2 = false; // role check

      if (requiredDepartments.length == 0) level1 = true; // allow all departments
      else {
        requiredDepartments.includes(appState.department.toUpperCase()) ? (level1 = true) : (level1 = false);
      }

      if (requiredRoles.length == 0) level2 = true; // allow all roles
      else if (requiredRoles.includes('LEAD')) level2 = appState.allReportees.length > 0 ? true : false;
      else {
        appState.roles.find((role: string) => requiredRoles.includes(role.toUpperCase())) ? (level2 = true) : (level2 = false);
      }

      return level1 && level2;
    };

    if (!isPage && screenDetails) {
      if (hasPermission(screenDetails)) return <Component {...props} />;
      else {
        return null;
      }
    }

    if (screenDetails && hasPermission(screenDetails)) return <Component {...props} />;

    return <Blocked redirect redirectUrl={'/dashboard'} message={'Insufficient permissions to access page'} />;
  };

  if (Component.getInitialProps) {
    Wrapper.getInitialProps = Component.getInitialProps;
  }

  return Wrapper;
}
