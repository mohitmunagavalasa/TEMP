import React, { useContext, useEffect, useState } from 'react';
import { AppProps } from 'next/app';
import Router, { useRouter } from 'next/router';
import { useAuth } from 'react-oidc-context';
import { ApplicationContext, requestInterceptor } from '@utils/hooks';

const ProtectedComponent = (props: any) => {
  const auth = useAuth();
  const { appState, setAppState } = useContext(ApplicationContext);

  useEffect(() => {
    if (!auth.isAuthenticated && !auth.isLoading) {
      auth.signinRedirect();
    }
  }, [auth]);

  return (
    <>
      {/* {!auth.isAuthenticated ? (
        <div className="flex flex-row justify-center items-center translate-y-[50%]"> 401: Not Authenticated !</div>
      ) : (
        <>{!auth.isLoading && appState.loggedin && props.children}</>
      )} */}
      {auth.isAuthenticated && !auth.isLoading && appState.loggedin && props.children}
    </>
  );
};

export default ProtectedComponent;
