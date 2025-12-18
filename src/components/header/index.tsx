/* eslint-disable max-len */
import Link from 'next/link';
import Router, { useRouter } from 'next/router';
import { useEffect, useState, useContext, useMemo, ReactElement } from 'react';
import { useAuth } from 'react-oidc-context';
import { ThemeSelect } from '@components/theme-select';
import { ApplicationContext } from '@utils/hooks';
import { initialState } from '@utils/hooks/application-context';
import ThemeToggle from '@components/theme-toggle';
import withUserPermissions from '@components/withUserPermissions';
import { SIDEBAR_MENU_OPTIONS } from '@utils/constants';
import React from 'react';

export const NavPopover: React.FC<{ open: boolean; onClose: () => void }> = ({ open, onClose }) => {
  const [isOpen, setIsOpen] = useState(open);
  const { appState, setAppState } = useContext(ApplicationContext);
  const router = useRouter();
  const { user, signoutRedirect, removeUser } = useAuth();

  async function logoutHandler() {
    setAppState(initialState.appState);
    // signOut({ callbackUrl: '/login' });
    localStorage.clear();
    const searchParams = new URLSearchParams();
    searchParams.append('id_token_hint', user?.id_token as string);
    searchParams.append('referer', process.env.NEXT_PUBLIC_BASEPATH as string);
    // searchParams.append('post_logout_redirect_uri', process.env.NEXT_PUBLIC_URL as string);
    const logoutUrl = `${process.env.NEXT_PUBLIC_SSO_ISSUER}/session/end?${searchParams}`;
    // signoutRedirect();
    router.push(logoutUrl);
  }

  useEffect(() => {
    setIsOpen(open);
  }, [open]);

  return (
    <>
      {isOpen && <div className="fixed z-[55] inset-0 bg-black/20  dark:bg-slate-900/80" onClick={onClose} />}
      <div
        className={`fixed z-[60] top-0 left-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        } ease-in-out duration-300 h-screen min-w-[250px] max-w-xs flex flex-col justify-between overflow-y-auto bg-white shadow-lg px-3 py-6 text-base font-semibold text-slate-900 dark:bg-slate-800 dark:text-slate-400 dark:highlight-white/5 `}
      >
        {isOpen && (
          <>
            <button
              type="button"
              autoFocus={true}
              className="absolute top-[1px] right-[1px] w-7 h-7 focus:border flex items-center justify-center text-slate-500 hover:text-slate-600 dark:text-slate-400 dark:hover:text-slate-300"
              onClick={() => {
                onClose();
              }}
            >
              <span className="sr-only">Close navigation</span>
              <svg viewBox="0 0 10 10" className="w-2.5 h-2.5 overflow-visible" aria-hidden="true">
                <path d="M0 0L10 10M10 0L0 10" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </button>
            <ul className="space-y-3">
              <NavItems />
            </ul>
            <div className="relative pt-6 flex flex-col gap-3 border-t border-slate-200 dark:border-slate-200/10">
              <ThemeToggle />
              <button
                type="button"
                className="p-1 flex flex-row justify-between items-center gap-1 rounded hover:text-white dark:text-white hover:bg-orgBlue dark:hover:bg-orgBlue hover:shadow hover:shadow-slate-500 dark:hover:shadow-orgBlue"
                onClick={logoutHandler}
              >
                <span className="font-semibold">{appState.userDisplayName}</span>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-6 w-6"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
                  />
                </svg>
              </button>
            </div>
          </>
        )}
      </div>
    </>
  );
};

const MenuOption = ({ name, type, url, svg }: { name: string; type: string; url: string; svg?: ReactElement }) => {
  const router = useRouter();
  if (type === 'mainOption') {
    return (
      <li>
        <Link key={name} href={url}>
            <div
              className={`p-1 mt-3 flex flex-row items-center gap-3 cursor-pointer text-slate-600 hover:text-black dark:text-slate-300 hover:rounded hover:border-transparent hover:bg-slate-50 dark:hover:text-white dark:hover:bg-slate-700 hover:shadow border-b dark:border-slate-400 `}
            >
              <span className="  font-semibold text-lg">{name}</span>
            </div>
        </Link>
      </li>
    );
  } else {
    return (
      <li>
        <Link key={name} href={url}>
            <div
              className={`p-1 flex flex-row items-center gap-3 cursor-pointer rounded hover:text-white dark:text-white hover:bg-orgBlue dark:hover:bg-orgBlue hover:shadow hover:shadow-slate-500 dark:hover:shadow-orgBlue ${
                router.asPath === url && 'text-white bg-orgBlue dark:bg-orgBlue shadow shadow-slate-500 dark:shadow-orgBlue'
              }`}
            >
              {svg}
              <span>{name}</span>
            </div>
        </Link>
      </li>
    );
  }
};

export const NavItems: React.FC = () => {
  function renderOption(eachItem: { [key: string]: any }) {
    const Option = withUserPermissions(MenuOption, false, eachItem);
    return <Option name={eachItem.label} type={eachItem.optionType} url={eachItem.url} svg={svgs[eachItem.id]} />;
  }
  const svgs: { [key: string]: ReactElement } = useMemo(() => {
    return {
      NewTicket: (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
          <path d="M2 6a2 2 0 012-2h12a2 2 0 012 2v2a2 2 0 100 4v2a2 2 0 01-2 2H4a2 2 0 01-2-2v-2a2 2 0 100-4V6z" />
        </svg>
      ),
      ActiveTickets: (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
          <path d="M10 12a2 2 0 100-4 2 2 0 000 4z" />
          <path
            fillRule="evenodd"
            d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z"
            clipRule="evenodd"
          />
        </svg>
      ),
      ApproveTickets: (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
          <path
            fillRule="evenodd"
            d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
            clipRule="evenodd"
          />
        </svg>
      ),
      AssignedTickets: (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
          <path d="M9 2a1 1 0 000 2h2a1 1 0 100-2H9z" />
          <path
            fillRule="evenodd"
            d="M4 5a2 2 0 012-2 3 3 0 003 3h2a3 3 0 003-3 2 2 0 012 2v11a2 2 0 01-2 2H6a2 2 0 01-2-2V5zm3 4a1 1 0 000 2h.01a1 1 0 100-2H7zm3 0a1 1 0 000 2h3a1 1 0 100-2h-3zm-3 4a1 1 0 100 2h.01a1 1 0 100-2H7zm3 0a1 1 0 100 2h3a1 1 0 100-2h-3z"
            clipRule="evenodd"
          />
        </svg>
      ),
      TicketsHistory: (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
          <path
            fillRule="evenodd"
            d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z"
            clipRule="evenodd"
          />
        </svg>
      ),
      AssetCatgories: (
        <svg className="h-5 w-5" viewBox="0 0 569 569" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
          <path
            d="M64.334 2.46698C39.8007 9.00031 18.734 26.467 8.20065 49.0003C0.600651 65.1336 0.333984 67.9336 0.333984 127.667C0.333984 189.534 0.733984 192.2 10.0673 210.2C20.4673 230.334 38.8673 245.534 61.6673 252.6C71.4007 255.667 72.734 255.667 127.001 255.667C188.734 255.667 189.667 255.534 208.334 246.734C224.334 239.134 239.134 224.334 246.734 208.334C255.534 189.667 255.667 188.734 255.667 127C255.667 72.7336 255.667 71.4003 252.601 61.667C243.267 31.667 219.801 9.26698 190.734 2.33365C178.601 -0.466355 75.134 -0.466355 64.334 2.46698ZM185.667 45.5336C196.067 49.5336 203.534 56.3336 208.601 66.7336L213.001 75.667V127.667V179.667L209.267 187.8C203.134 201.134 192.601 209.4 178.201 212.334C173.667 213.267 154.467 213.667 123.401 213.4L75.6673 213L66.734 208.6C56.334 203.534 49.534 196.067 45.534 185.667C43.134 179.534 43.0007 175.134 43.0007 127.934C43.0007 67.8003 42.8673 68.467 55.6673 55.667C68.334 43.0003 67.134 43.267 127.267 43.1336C175.267 43.0003 179.401 43.1336 185.667 45.5336Z"
            fill="currentColor"
          />
          <path
            d="M434.467 335C429 336.733 421.934 344.067 420.334 349.667C419.667 352.2 419 368.867 419 386.6V419H386.734C368.867 419 352.2 419.667 349.4 420.333C342.867 422.2 335.534 430.467 334.334 437.533C333.134 444.6 337.667 454.333 344.2 458.6C348.6 461.533 349.667 461.667 383.8 461.667H419V495.4C419 527.667 419.134 529.4 422.067 535C423.667 538.333 427 542.333 429.534 543.933C438.2 549.667 451.934 547 458.067 538.467C460.867 534.467 461 532.867 461.667 498.333L462.334 462.333L498.334 461.667C532.867 461 534.467 460.867 538.467 458.067C550.733 449.267 549.667 430.2 536.334 422.467C532.067 419.8 529.134 419.667 496.734 419.267L461.667 418.867V383.8C461.667 349.667 461.534 348.6 458.6 344.333C453.4 336.467 442.867 332.467 434.467 335Z"
            fill="currentColor"
          />
          <path
            d="M377 3.217C352.467 9.75033 331.4 27.217 320.867 49.7503C313.267 65.8837 313 68.6837 313 128.417C313 190.284 313.4 192.95 322.733 210.95C333.133 231.084 351.533 246.284 374.333 253.35C384.067 256.417 385.4 256.417 439.667 256.417C501.4 256.417 502.333 256.284 521 247.484C537 239.884 551.8 225.084 559.4 209.084C568.2 190.417 568.333 189.484 568.333 127.75C568.333 73.4837 568.333 72.1503 565.267 62.417C555.933 32.417 532.467 10.017 503.4 3.08366C491.267 0.283664 387.8 0.283662 377 3.217ZM498.333 46.2837C508.733 50.2837 516.2 57.0837 521.267 67.4837L525.667 76.417V128.417V180.417L521.933 188.55C515.8 201.884 505.267 210.15 490.867 213.084C486.333 214.017 467.133 214.417 436.067 214.15L388.333 213.75L379.4 209.35C369 204.284 362.2 196.817 358.2 186.417C355.8 180.284 355.667 175.884 355.667 128.684C355.667 68.5503 355.533 69.217 368.333 56.417C381 43.7503 379.8 44.017 439.933 43.8837C487.933 43.7503 492.067 43.8837 498.333 46.2837Z"
            fill="currentColor"
          />
          <path
            d="M64 315.217C39.4667 321.75 18.4 339.217 7.86667 361.75C0.266667 377.884 0 380.684 0 440.417C0 502.284 0.4 504.95 9.73333 522.95C20.1333 543.084 38.5333 558.284 61.3333 565.35C71.0667 568.417 72.4 568.417 126.667 568.417C188.4 568.417 189.333 568.284 208 559.484C224 551.884 238.8 537.084 246.4 521.084C255.2 502.417 255.333 501.484 255.333 439.75C255.333 385.484 255.333 384.15 252.267 374.417C242.933 344.417 219.467 322.017 190.4 315.084C178.267 312.284 74.8 312.284 64 315.217ZM185.333 358.284C195.733 362.284 203.2 369.084 208.267 379.484L212.667 388.417V440.417V492.417L208.933 500.55C202.8 513.884 192.267 522.15 177.867 525.084C173.333 526.017 154.133 526.417 123.067 526.15L75.3333 525.75L66.4 521.35C56 516.284 49.2 508.817 45.2 498.417C42.8 492.284 42.6667 487.884 42.6667 440.684C42.6667 380.55 42.5333 381.217 55.3333 368.417C68 355.75 66.8 356.017 126.933 355.884C174.933 355.75 179.067 355.884 185.333 358.284Z"
            fill="currentColor"
          />
        </svg>
      ),
      Assets: (
        <svg
          className="h-5 w-5"
          fill="currentcolor"
          viewBox="0 0 24 24"
          xmlns="http://www.w3.org/2000/svg"
          fillRule="evenodd"
          clipRule="evenodd"
        >
          <path d="M22 10h-1v-2h-11v13h5v1.617c0 .524.121 1.058.502 1.383h-5.002c-.398 0-.779-.158-1.061-.439-.281-.282-.439-.663-.439-1.061v-15c0-.398.158-.779.439-1.061.282-.281.663-.439 1.061-.439h10c.398 0 .779.158 1.061.439.281.282.439.663.439 1.061v2.5zm2 2.25c0-.69-.56-1.25-1.25-1.25h-5.5c-.69 0-1.25.56-1.25 1.25v10.5c0 .69.56 1.25 1.25 1.25h5.5c.69 0 1.25-.56 1.25-1.25v-10.5zm-15.407 11.75h-6.593l2.599-3h3.401v1.804c0 .579.337 1.09.593 1.196zm11.407-1c-.553 0-1-.448-1-1s.447-1 1-1c.552 0 .999.448.999 1s-.447 1-.999 1zm3-3v-6.024h-6v6.024h6zm-2-15h-2v-3h-17v15h6v2h-8v-19h21v5zm-.5 7h-1c-.276 0-.5.224-.5.5s.224.5.5.5h1c.275 0 .5-.224.5-.5s-.225-.5-.5-.5z" />
        </svg>
      ),
      ServiceRequests: (
        <svg className="w-5 h-5" viewBox="0 0 48 48" fill="currentcolor" xmlns="http://www.w3.org/2000/svg">
          <g id="Layer_2" data-name="Layer 2">
            <g id="invisible_box" data-name="invisible box">
              <rect width="48" height="48" fill="none" />
              <rect width="48" height="48" fill="none" />
              <rect width="48" height="48" fill="none" />
            </g>
            <g id="icons_Q2" data-name="icons Q2">
              <g>
                <path d="M28.7,18.8l-1.8,2.9,1.4,1.4,2.9-1.8,1,.4L33,25h2l.8-3.3,1-.4,2.9,1.8,1.4-1.4-1.8-2.9a4.2,4.2,0,0,0,.4-1L43,17V15l-3.3-.8a4.2,4.2,0,0,0-.4-1l1.8-2.9L39.7,8.9l-2.9,1.8-1-.4L35,7H33l-.8,3.3-1,.4L28.3,8.9l-1.4,1.4,1.8,2.9a4.2,4.2,0,0,0-.4,1L25,15v2l3.3.8A4.2,4.2,0,0,0,28.7,18.8ZM34,14a2,2,0,1,1-2,2A2,2,0,0,1,34,14Z" />
                <path d="M42.2,28.7a5.2,5.2,0,0,0-4-1.1l-9.9,1.8a4.5,4.5,0,0,0-1.4-3.3L19.8,19H5a2,2,0,0,0,0,4H18.2l5.9,5.9a.8.8,0,0,1-1.2,1.2l-3.5-3.5a2,2,0,0,0-2.8,2.8l3.5,3.5a4.5,4.5,0,0,0,3.4,1.4,5.7,5.7,0,0,0,1.8-.3h0l13.6-2.4a1,1,0,0,1,.8.2.9.9,0,0,1,.3.7,1,1,0,0,1-.8,1L20.6,36.9,9.7,28H5a2,2,0,0,0,0,4H8.3l11.1,9.1,20.5-3.7a5,5,0,0,0,2.3-8.7Z" />
              </g>
            </g>
          </g>
        </svg>
      ),
    };
  }, []);

  return (
    <>
      <div className="flex flex-col gap-y-5">
        <ul className="space-y-2">
          {SIDEBAR_MENU_OPTIONS.map((eachItem, i) => (
            <React.Fragment key={'option' + i}>{renderOption(eachItem)}</React.Fragment>
          ))}
        </ul>
      </div>
    </>
  );
};

type HeaderProps = {
  hasNav?: boolean;
  navIsOpen?: boolean;
  title?: string;
  section?: any;
  onNavToggle?: any;
};
export const Header: React.FC<HeaderProps> = ({ hasNav = false, navIsOpen, onNavToggle, title, section }) => {
  const { appState, setAppState } = useContext(ApplicationContext);
  const [isOpen, setIsOpen] = useState(false);
  const [isOpaque, setIsOpaque] = useState(false);
  const router = useRouter();
  const { user, signoutRedirect, removeUser } = useAuth();

  function openSidebar() {
    setIsOpen(true);
  }

  function closeSidebar() {
    setIsOpen(false);
  }

  async function logoutHandler() {
    setAppState(initialState.appState);
    localStorage.clear();
    const searchParams = new URLSearchParams();
    searchParams.append('id_token_hint', user?.id_token as string);
    searchParams.append('referer', process.env.NEXT_PUBLIC_BASEPATH as string);
    // searchParams.append('post_logout_redirect_uri', process.env.NEXT_PUBLIC_URL as string);
    const logoutUrl = `${process.env.NEXT_PUBLIC_SSO_ISSUER}/session/end?${searchParams}`;
    // signoutRedirect();
    router.push(logoutUrl);
  }

  useEffect(() => {
    const offset = 50;
    function onScroll() {
      if (!isOpaque && window.scrollY > offset) {
        setIsOpaque(true);
      } else if (isOpaque && window.scrollY <= offset) {
        setIsOpaque(false);
      }
    }
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll, { passive: true } as EventListenerOptions);
    };
  }, [isOpaque]);

  useEffect(() => {
    if (!isOpen) return;
    function handleRouteChange() {
      setIsOpen(false);
    }
    Router.events.on('routeChangeComplete', handleRouteChange);
    return () => {
      Router.events.off('routeChangeComplete', handleRouteChange);
    };
  }, [isOpen]);

  return (
    <>
      <NavPopover open={isOpen} onClose={closeSidebar} />
      <header
        className={`relative sticky top-0 z-40 lg:z-50 w-full backdrop-blur flex-none transition-colors duration-500 lg:border-b lg:border-slate-900/10 dark:border-gray-600 ${
          isOpaque
            ? 'bg-white supports-backdrop-blur:bg-white/95 dark:bg-slate-900/75'
            : 'bg-white/95 supports-backdrop-blur:bg-white/60 dark:bg-transparent'
        }`}
      >
        <div>
          <div className="max-w-9xl ">
            <div
              className={`
              py-2 px-4 border-b border-slate-900/10 lg:px-8 lg:border-0 dark:border-slate-300/10
              ${hasNav ? 'mx-4 lg:mx-0' : 'px-4'},
            `}
            >
              <div className="flex justify-between">
                <div className="relative flex justify-center items-center gap-3 sm:gap-1">
                  <button
                    type="button"
                    className={`text-slate-500 w-8 h-8 flex items-center justify-center hover:text-slate-600
         dark:text-slate-400 dark:hover:text-slate-300`}
                    onClick={openSidebar}
                  >
                    <span className="sr-only">Navigation</span>
                    <svg className="h-[1.35rem] w-[1.35rem]" fill="#000000" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 50 50">
                      <path
                        fill="none"
                        // stroke="#000000"
                        stroke="currentcolor"
                        strokeMiterlimit="10"
                        strokeWidth="5"
                        d="M50 25L0 25M50 10L0 10M0 40L50 40"
                      />
                    </svg>
                  </button>
                  <Link href={'/dashboard'} className="flex justify-center items-center gap-1 overflow-hidden md:w-auto md:mx-2">
                      <span className="sr-only">Home page</span>
                      {process.env.NEXT_PUBLIC_ORG_LOGO && (
                        <>
                          <img
                            className={`h-6 w-20 hidden md:flex ${process.env.NEXT_PUBLIC_ORG_LOGO_DARK ? 'dark:hidden' : ''}`}
                            src={process.env.NEXT_PUBLIC_ORG_LOGO}
                            alt={process.env.NEXT_PUBLIC_ORG_NAME}
                          />
                          {process.env.NEXT_PUBLIC_ORG_LOGO_DARK && (
                            <img
                              className="h-6 w-20 hidden dark:md:flex"
                              src={process.env.NEXT_PUBLIC_ORG_LOGO_DARK}
                              alt={process.env.NEXT_PUBLIC_ORG_NAME}
                            />
                          )}

                          <div className="my-1 md:mx-2 self-stretch border-r-2 border-current hidden md:flex"></div>
                        </>
                      )}
                      <div className="flex ">
                        <span className="text-lg font-semibold  text-[#09093a] dark:text-white">Quixr </span>
                        {process.env.NODE_ENV !== 'production' ? (
                          <div className="flex ">
                            <div className="my-1 md:mx-2 self-stretch border-r-2 border-current hidden md:flex"></div>
                            <span className="text-lg font-semibold  text-[#09093a] dark:text-white"> {process.env.NODE_ENV}</span>
                          </div>
                        ) : (
                          ''
                        )}
                      </div>
                  </Link>
                </div>
                <div className="relative lg:flex self-center flex gap-3 md:gap-9 justify-center items-center">
                  <div className="flex items-center">
                    <ThemeSelect panelClassName="mt-12" />
                  </div>
                  <span test-id="user-display-name" className="text-center md:text-lg font-semibold">
                    {appState.userDisplayName}
                  </span>
                  <button title="Logout" type="button" className="flex flex-row justify-between gap-1" onClick={logoutHandler}>
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-6 w-6"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
                      />
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>
    </>
  );
};
