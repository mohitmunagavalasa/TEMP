export function requestInterceptor(email: string, hasreportees: boolean, accesstoken: string) {
  const { fetch: originalFetch } = window;

  window.fetch = async (...args) => {
    const [resource, config] = args;
    // request interceptor starts
    const defaultHeaders = {
      headers: {
        email,
        hasreportees: hasreportees ? '1' : '0', // headers only accepts string key-value pair
        accesstoken: accesstoken,
        'Content-Type': 'application/json',
      },
    };

    const response = await originalFetch(resource, { ...defaultHeaders, ...config });
    if (response.status == 401) window.location.replace(process.env.NEXT_PUBLIC_SSO_ISSUER as string);
    return response;
  };
}
