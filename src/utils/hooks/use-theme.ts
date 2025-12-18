import { useRef, useContext, useEffect } from 'react';
import { useIsomorphicLayoutEffect } from './use-isomorphic-layout';

import { ApplicationContext } from '@utils/hooks';

export const useTheme = (): [string | undefined, (theme: string) => void] => {
  const { appState, setAppState } = useContext(ApplicationContext);
  useIsomorphicLayoutEffect(() => {
    setTheme(localStorage.theme);
  }, []);

  useIsomorphicLayoutEffect(() => {
    if (appState.theme) localStorage.theme = appState.theme;
    update();
  }, [appState.theme]);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');

    if (mediaQuery?.addEventListener) {
      mediaQuery.addEventListener('change', update);
    } else {
      mediaQuery.addListener(update);
    }

    function onStorage() {
      update();
      const theme = localStorage.theme;
      if (theme === 'light' || theme === 'dark') {
        setTheme(theme);
      } else {
        setTheme('system');
      }
    }
    window.addEventListener('storage', onStorage);

    return () => {
      if (mediaQuery?.removeEventListener) {
        mediaQuery.removeEventListener('change', update);
      } else {
        mediaQuery.removeListener(update);
      }

      window.removeEventListener('storage', onStorage);
    };
  }, []);
  function setTheme(newTheme: string) {
    setAppState({ ...appState, theme: newTheme });
  }

  return [appState.theme || 'light', setTheme];
};

function update() {
  if (localStorage.theme === 'dark' || (localStorage.theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
    document.documentElement.classList.add('dark', 'changing-theme');
  } else {
    document.documentElement.classList.remove('dark', 'changing-theme');
  }
  window.setTimeout(() => {
    document.documentElement.classList.remove('changing-theme');
  });
}
