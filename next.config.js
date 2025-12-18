const withPWA = require('next-pwa')({
  dest: 'public',
  skipWaiting: true,
  disable: true,
});

module.exports = withPWA({
  basePath: process.env.NEXT_PUBLIC_SUBPATH ? process.env.NEXT_PUBLIC_SUBPATH : '',
  // devIndicators: {
  //   buildActivity: false,
  // },

  async rewrites() {
    return [
      {
        source: '/hrms-backend/:path*',
        destination: 'https://dev-apps.pal.tech/hrms-backend/:path*',
      },
      // {
      //   source: '/buzz-api/:path*',
      //   destination: 'https://dev-apps.pal.tech/buzz-api/api/:path*',
      // },
    ];
  },

  // CORS headers for your API routes
  async headers() {
    return [
      {
        source: '/api/:path*',
        headers: [
          { key: 'Access-Control-Allow-Origin', value: '*' },
          { key: 'Access-Control-Allow-Methods', value: 'GET,POST,PUT,DELETE,OPTIONS' },
          { key: 'Access-Control-Allow-Headers', value: 'Content-Type, Authorization' },
        ],
      },
    ];
  },

  webpack: (config) => {
    config.module.rules.push({
      test: /\.svg$/,
      use: ['@svgr/webpack'],
    });
    return config;
  },
});
