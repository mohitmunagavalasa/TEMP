import React, { useEffect, useState, useContext } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useAuth } from 'react-oidc-context';
import { v4 } from 'uuid';
import { NotificationContext } from '@utils/hooks/notification';
// import '../../src/styles/global.scss';

const Login = (props: any) => {
  const { loaderDispatch, notificationDispatch } = useContext(NotificationContext);
  const router = useRouter();
  const auth = useAuth();

  function onSignInClick() {
    if (!auth.isAuthenticated) {
      auth.signinRedirect();
    } else {
      router.push('/dashboard');
    }
  }

  const handleKeypress = (e: any) => {
    //it triggers by pressing the enter key
    if (e.keyCode === 13) {
      onSignInClick();
    }
  };

  useEffect(() => {
    if (auth.isLoading) {
      loaderDispatch({
        type: 'SHOW_LOADER',
        id: v4(),
      });
    } else {
      loaderDispatch({
        type: 'HIDE_LOADER',
      });
    }
    if (!auth.isLoading && auth.isAuthenticated) {
      router.push('/dashboard');
    } else if (!auth.isLoading && !auth.isAuthenticated) {
      auth.signinRedirect();
      loaderDispatch({
        type: 'HIDE_LOADER',
      });
    }
  }, [auth]);

  return null;
};

export default Login;
