import AppState from '@utils/models/AppState';
import { useState, createContext } from 'react';
import { useContext, useEffect } from 'react';
import { useTheme } from './use-theme';

type AppContext = {
  appState: AppState;
  setAppState: (appState: AppState) => void;
};

export const initialState: AppContext = {
  appState: {
    loggedin: false,
    email: '',
    jwt: '',
    roles: [],
    userDisplayName: '',
    username: '',
    employeeId: 0,
    department: '',
    allReportees: [], // immediate reportees and their reportees and their reportees and so on
    allDepartmentEmployees: [], // All employees in the employee's department
    reportingTo: '',
    // theme: 'light',
    isLoading: false,
    permissions: {},
  },

  setAppState: (newState: AppState): void => {
    //do nothing
  },
};

export const ApplicationContext = createContext<AppContext>(initialState);

export const AppStateProvider = (props: any) => {
  const [appState, setAppState] = useState(initialState.appState);
  const [theme, setTheme] = useTheme();
  useEffect(() => {
    setAppState({ ...appState, theme: localStorage.theme || 'light' });
  }, []);
  return <ApplicationContext.Provider value={{ appState, setAppState }}>{props.children}</ApplicationContext.Provider>;
};
