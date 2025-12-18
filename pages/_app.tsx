import React, { useState, useEffect, useContext, ReactElement } from 'react';
import { AppProps } from 'next/app';
import Head from 'next/head';
import { Provider } from 'react-redux';
import store from '@redux/store';
import { Container, Header, Footer } from '@components';
import Login from './login';
import { useRouter } from 'next/router';
import { AppStateProvider } from '@utils/hooks/application-context';
import ProtectedComponent from '@components/protected-component';
import { NotificationProvider } from '@utils/hooks/notification';
import Unauthorized from './unauthorized';
import 'tailwindcss/tailwind.css';
import '@styles/global.scss';
import AuthenticationProvider from '@utils/authentication-provider';

function MyApp({ Component, pageProps }: AppProps): ReactElement {
  const router = useRouter();

  return (
    <AuthenticationProvider>
      <Provider store={store}>
        <AppStateProvider>
          <NotificationProvider>
            <Head>
              <title>Quixr - Service Request Portal</title>
              <meta name="description" content="Create and manage service requests with in an organisation" />
            </Head>
            {router.pathname === '/unauthorized' ? (
              <Unauthorized />
            ) : router.pathname === '/' || router.pathname === '/login' ? (
              <Login />
            ) : (
              <Container>
                <ProtectedComponent>
                  <Header />
                  <Component {...pageProps} key={router.asPath} />
                  <Footer />
                </ProtectedComponent>
              </Container>
            )}
          </NotificationProvider>
        </AppStateProvider>
      </Provider>
    </AuthenticationProvider>
  );
}

export default MyApp;
