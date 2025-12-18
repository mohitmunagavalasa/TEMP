import { AuthProvider } from 'react-oidc-context';
import { User, WebStorageStateStore } from 'oidc-client-ts';

const oidcConfig = {
  authority: process.env.NEXT_PUBLIC_SSO_ISSUER,
  client_id: process.env.NEXT_PUBLIC_SSO_CLIENT_ID,
  client_secret: process.env.NEXT_PUBLIC_SSO_CLIENT_SECRET,
  redirect_uri: process.env.NEXT_PUBLIC_REDIRECT_URI,
  scope: 'openid email profile',
  useRefreshToken: true,
  responseType: 'code',
  renewTimeBeforeTokenExpiresInSeconds: 10,
  silentRenewTimeoutInSeconds: 20,
  silentRenew: true,
  loadUserInfo: true,
  onSigninCallback: (user: User) => {
    window.location.replace(`${process.env.NEXT_PUBLIC_BASEPATH}/dashboard`);
  },
};

let newoidc: any;
if (typeof window !== 'undefined') {
  newoidc = {
    ...oidcConfig,
    userStore: new WebStorageStateStore({
      store: localStorage,
    }),
  };
}

export default function AuthenticationProvider({ children }: any) {
  return <AuthProvider {...newoidc}>{children}</AuthProvider>;
}
