import React, { createContext, useContext, useEffect, useReducer, useRef, useState } from 'react';
import Image from 'next/image';
import { Loader } from '@components/loader';
import { v4 } from 'uuid';

export const Notification = (props: any) => {
  const { notificationDispatch, loaderDispatch } = useContext(NotificationContext);
  const notificationRef = useRef(null);
  function renderIcon(type: string) {
    switch (type) {
      case 'success':
        return (
          <div
            className="py-2 pl-2 pr-4 w-full flex flex-row gap-2 rounded-md items-center
              border-l-8 border-l-[#21bc5a] bg-green-100 dark:bg-gray-800 shadow-[0px_0px_10px_rgba(153,153,153,0.7)] dark:shadow-[0px_0px_5px_rgba(255,255,255)]"
          >
            <div className="w-12 h-12 flex items-center">
              <Image src={require('../../../public/icons/app/success-icon.png')} alt="Success" />
            </div>
            <div className="h-full w-full">
              {/* this div is necessary inorder to control auto-resize */}
              <span>{props.msg}</span>
            </div>
          </div>
        );

      case 'error':
        return (
          <div
            className="py-2 pl-2 pr-4 w-full flex flex-row gap-2 rounded-md items-center
            border-l-8 border-l-[#fe0100] bg-red-50 dark:bg-gray-800 shadow-[0px_0px_10px_rgba(153,153,153,0.7)] dark:shadow-[0px_0px_5px_rgba(255,255,255)]"
          >
            <div className="w-12 h-12 flex items-center">
              <Image src={require('../../../public/icons/app/error-icon.png')} alt="Error" />
            </div>
            <div className="h-full w-full">
              <span>{props.msg}</span>
            </div>
          </div>
        );

      case 'warning':
        return (
          <div
            className="py-2 pl-2 pr-4 w-full flex flex-row gap-2 rounded-md items-center
            border-l-8 border-l-[#edc724] bg-yellow-50 dark:bg-gray-800 shadow-[0px_0px_10px_rgba(153,153,153,0.7)] dark:shadow-[0px_0px_5px_rgba(255,255,255)]"
          >
            <div className="w-12 h-12 flex items-center">
              <Image src={require('../../../public/icons/app/warning-icon.png')} alt="Warning" />
            </div>
            <div className="h-full w-full">
              <span>{props.msg}</span>
            </div>
          </div>
        );

      case 'info':
        return (
          <div
            className="py-2 pl-2 pr-4 w-full flex flex-row gap-2 rounded-md items-center
            border-l-8 border-l-[#018ada] bg-blue-100 dark:bg-gray-800 shadow-[0px_0px_10px_rgba(153,153,153,0.7)] dark:shadow-[0px_0px_5px_rgba(255,255,255)]"
          >
            <div className="w-12 h-12 flex items-center">
              <Image src={require('../../../public/icons/app/info-icon.png')} alt="Info" />
            </div>
            <div className="h-full w-full">
              <span>{props.msg}</span>
            </div>
          </div>
        );

      default:
        return 'No Icon';
    }
  }

  useEffect(() => {
    // notificationRef?.current?.classList.toggle('translate-x-full');
    setTimeout(() => {
      // notificationRef.current.classList.remove('-translate-x-full');
      // notificationRef.current.classList.add('translate-x-full');
      notificationDispatch({
        id: props.id,
        type: 'REMOVE_NOTIFICATION',
      });
    }, 4000);
  });

  return <>{renderIcon(props.type)}</>;
};

type NotificationContextType = {
  notificationDispatch: (a: any) => void;
  loaderDispatch: (a: any) => void;
};

export const NotificationContext = createContext<any>({});

export const NotificationProvider = (props: any) => {
  const [notificationState, notificationDispatch] = useReducer((state: any, action: any) => {
    switch (action.type) {
      case 'ADD_NOTIFICATION':
        return [...state, { ...action.payload }];
      case 'REMOVE_NOTIFICATION':
        return state.filter((item: any) => item.id !== action.id);
      default:
        return state;
    }
  }, []);

  const [loaderState, loaderDispatch] = useReducer((state: any, action: any) => {
    switch (action.type) {
      case 'SHOW_LOADER':
        return [...state, action.id];
      case 'HIDE_LOADER':
        //state.filter(item => item.id !== action.id);
        state.pop();
        return [...state];
      default:
        return state;
    }
  }, []);
  const sendNotification = (type: 'success' | 'error' | 'warning' | 'info', msg: string) => {
    notificationDispatch({
      type: 'ADD_NOTIFICATION',
      payload: {
        id: v4(),
        type: type,
        msg: msg,
      },
    });
  };
  return (
    <NotificationContext.Provider value={{ notificationDispatch, loaderDispatch, sendNotification }}>
      <div className="fixed z-[100] top-20 right-0 mx-4 min-w-min max-w-[80%] sm:max-w-[35%] md:max-w-[25%] flex flex-col gap-5 duration-1000 ease-in-out transition-all">
        {notificationState.map((item: any) => {
          return <Notification key={item.id} {...item} />;
        })}
      </div>
      {loaderState.length > 0 && <Loader />}
      {props.children}
    </NotificationContext.Provider>
  );
};
