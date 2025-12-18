import Document, { DocumentContext, DocumentInitialProps, Html, Head, Main, NextScript } from 'next/document';

export class CustomDocument extends Document {
  static async getInitialProps(ctx: DocumentContext): Promise<DocumentInitialProps> {
    const initialProps = await Document.getInitialProps(ctx);

    return initialProps;
  }

  render() {
    return (
      <Html>
        <Head>
          <link rel="manifest" href={(process.env.NEXT_PUBLIC_SUBPATH ?? '') + '/manifest.json'} />
          <link rel="apple-touch-icon" href={process.env.NEXT_PUBLIC_FAVICON}></link>
          <meta name="apple-mobile-web-app-title" content="Quixr" />
          <meta name="application-name" content="Quixr" />
          <meta name="theme-color" content="#ffffff" />
          <link rel="shortcut icon" href={process.env.NEXT_PUBLIC_FAVICON} />
          <script
            dangerouslySetInnerHTML={{
              __html: `
                try {
                  if (localStorage.theme === 'dark' 
                    || (!('theme' in localStorage) && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
                    document.documentElement.classList.add('dark')
                  } else {
                    document.documentElement.classList.remove('dark')
                  }
                } catch (_) {}
              `,
            }}
          />
        </Head>
        <body className={`antialiased  prose-light ${!this.props.dangerousAsPath.startsWith('/examples/') ? 'dark:prose-dark' : ''}`}>
          <Main />
          <NextScript />
        </body>
      </Html>
    );
  }
}
export default CustomDocument;
