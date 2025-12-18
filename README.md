# Quixr

## Ticketing tool

This project was generated with [superplate](https://github.com/pankod/superplate).

## Getting Started

superplate is a Next.js all-in-one project generator. Create your project with the tools you need without spending hours on setting them up.

### Setting up the Environment Variables

##### Basic Details

- `NEXT_PUBLIC_URL` - is the url of the Application along with sub path if the Application is hosted in sub path.
- `NEXT_PUBLIC_BASEPATH` - is the url of the Application along with sub path if the Application is hosted in sub path.
- `NEXT_PUBLIC_SUBPATH` - is the sub path of the Application. If the Application is not hosted in a sub path then this variable is not needed
- `NEXT_PUBLIC_API_PROVIDER_NAME` - is the API Provider class name through which Organisation specific details are accessed using that class methods
- `NEXT_PUBLIC_API_BASE_URL` - is the base url of the Organisation API endpoints
- `NEXT_PUBLIC_ASSET_PREFIX` - is the name that is used as a prefix in Asset-Management Module for Assets

##### OIDC SSO Config

- `NEXT_PUBLIC_SSO_ISSUER` - is the Authority url for openid authentication
- `NEXT_PUBLIC_SSO_CLIENT_ID` - is the credential issued by SSO_ISSUER after registering client with openID
- `NEXT_PUBLIC_SSO_CLIENT_SECRET` - is the credential issued by SSO_ISSUER after registering client with openID
- `SSO_WELLKNOWN` - it gives complete information of all endpoints that SSO supports
- `NEXT_PUBLIC_REDIRECT_URI` - is the URL that the user is redirected to after completing the authentication process with the identity provider. This URI must be registered with the identity provider beforehand

##### DB Config

- `DATABASE_DIALECT` - is your sql database dialect (_one of 'mysql' | 'postgres' | 'sqlite' | 'mariadb' | 'mssql' | 'db2' | 'snowflake'_)
- `DATABASE_SERVER` - is the host of the relational database
- `DATABASE_NAME` - is the name of the database
- `DATABASE_SERVER_USERNAME` - is the username which is used to authenticate against the database.
- `DATABASE_SERVER_PASSWORD` - is the password which is used to authenticate against the database

##### Email Config

- `EMAIL_ID` - is the mail id of your domain
- `EMAIL_PASSWORD` - is the password of your domain email
- `EMAIL_PORT` - is the port to connect to
- `EMAIL_HOST` - is the hostname or IP address to connect to

##### References

- `NEXT_PUBLIC_ORG_LOGO` - is the hosted url of your organisation logo
- `NEXT_PUBLIC_ORG_LOGO_DARK` - is the hosted url of your organisation logo - dark mode
- `NEXT_PUBLIC_ORG_NAME` - is the name of your organisation
- `NEXT_PUBLIC_FAVICON` - is the hosted url of your Favicon
- `NEXT_PUBLIC_ORG_LOADER` - is the hosted url of your Loader
- Add your application icon as `app-icon.svg` to public/assets.

## Available Scripts

### Running the development server.

```bash
    npm run dev
```

### Building for production.

```bash
    npm run build
```

### Running the production server.

```bash
    npm run build:prod
    npm run start
```

#### Deploying to IIS (using reverse proxy)

- Run the app using nodejs from above step (for maintenance create a windows service which would start/stop automatically)
- Create a Website in IIS using default settings
- For SSL add portbindings under settings and attach `.pfx` certificate
- Update the website with the below web.config (change to specific urls wherever needed)

```xml
    <?xml version="1.0" encoding="UTF-8"?>
    <configuration>
        <system.webServer>
            <rewrite>
                <rules>
                    <rule name="Lower Case Rule" stopProcessing="true">
                        <match url="[A-Z]" ignoreCase="false" />
                        <action type="Redirect" url="{ToLower:{URL}}" />
                    </rule>
                    <rule name="Canonical Host Name Rule">
                        <match url="(.*)" />
                        <conditions>
                            <add input="{HTTP_HOST}" pattern="^quixr\.io$" negate="true" />
                        </conditions>
                        <action type="Redirect" url="site-url" />
                    </rule>
                    <rule name="Remove Trailing Slash Rule" stopProcessing="true">
                        <match url="(.*)/$" />
                        <conditions>
                            <add input="{REQUEST_FILENAME}" matchType="IsDirectory" negate="true" />
                            <add input="{REQUEST_FILENAME}" matchType="IsFile" negate="true" />
                        </conditions>
                        <action type="Redirect" url="{R:1}" />
                    </rule>
                    <rule name="SSL Rule" enabled="true" patternSyntax="Wildcard" stopProcessing="true">
                        <match url="*" negate="false" />
                        <conditions logicalGrouping="MatchAny">
                            <add input="{HTTPS}" pattern="off" />
                        </conditions>
                        <action type="Redirect" url="site-url" redirectType="Found" />
                    </rule>
                    <rule name="Reverse Proxy Rule" enabled="true" stopProcessing="true">
                        <match url="(.*)" />
                        <action type="Rewrite" url="http://localhost:3000/{R:1}" />
                    </rule>
                </rules>
            </rewrite>
        </system.webServer>
    </configuration>

```

## Learn More

To learn more about **superplate**, please check out the [Documentation](https://github.com/pankod/superplate).

### **TailwindCSS**

A utility-first CSS framework packed with classes like flex, pt-4, text-center and rotate-90 that can be composed to build any design, directly in your markup.

[Go To Documentation](https://tailwindcss.com/docs)

### **SASS/SCSS**

Sass is a stylesheet language that’s compiled to CSS. It allows you to use variables, nested rules, mixins, functions, and more, all with a fully CSS-compatible syntax.

[Go To Documentation](https://sass-lang.com/documentation)

### **Fetch**

Next.js has a built-in polyfill for the fetch API. You don&#39;t need to worry about using it on either server or client side.

[Go To Documentation](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API)

### **Axios**

Promise based HTTP client for the browser and node.js.

[Go To Documentation](https://github.com/axios/axios)

### **Environment Variables**

Use environment variables in your next.js project for server side, client or both.

[Go To Documentation](https://github.com/vercel/next.js/tree/canary/examples/environment-variables)

### **Reverse Proxy**

Proxying some URLs can be useful when you have a separate API backend development server and you want to send API requests on the same domain.

[Go To Documentation](https://webpack.js.org/configuration/dev-server/#devserverproxy)

### **Bundle Analyzer**

Use webpack-bundle-analyzer in your Next.js project. Visualize size of webpack output files with an interactive zoomable treemap.

[Go To Documentation](https://github.com/vercel/next.js/tree/canary/packages/next-bundle-analyzer)

### **React Redux**

Redux helps you write applications that behave consistently, run in different environments (client, server, and native), and are easy to test.

[Go To Documentation](https://redux.js.org/introduction/getting-started)

### **next-translate**

Tiny and powerful i18n tools (Next plugin + API) to translate your Next.js pages.

[Go To Documentation](https://github.com/vinissimus/next-translate)

### **ESLint**

A pluggable and configurable linter tool for identifying and reporting on patterns in JavaScript. Maintain your code quality with ease.

[Go To Documentation](https://eslint.org/docs/user-guide/getting-started)

### **Prettier**

An opinionated code formatter; Supports many languages; Integrates with most editors.

[Go To Documentation](https://prettier.io/docs/en/index.html)

### **lint-staged**

The concept of lint-staged is to run configured linter (or other) tasks on files that are staged in git.

[Go To Documentation](https://github.com/okonet/lint-staged)

### **Testing Library**

The React Testing Library is a very light-weight solution for testing React components. It provides light utility functions on top of react-dom and react-dom/test-utils.

[Go To Documentation](https://testing-library.com/docs/)

### **Cypress**

Fast, easy and reliable testing for anything that runs in a browser.

[Go To Documentation](https://docs.cypress.io/guides/overview/why-cypress.html)

### **Docker**

Docker simplifies and accelerates your workflow, while giving developers the freedom to innovate with their choice of tools, application stacks, and deployment environments for each project.

[Go To Documentation](https://www.docker.com/get-started)

### **Github Actions**

GitHub Actions makes it easy to automate all your software workflows, now with world-class CI/CD. Build, test, and deploy your code right from GitHub.

[Go To Documentation](https://docs.github.com/en/actions)

## License

MIT
