import React, { ReactNode } from 'react';
import { Dialog } from '@headlessui/react';
import Image from 'next/image';
import { twMerge } from 'tailwind-merge';
import { Icon } from '@components/shared/Icon';

type HeaderActionsProps = {
  icon: ReactNode;
  onClick?: () => void;
  href?: string;
  download?: string;
  title?: string;
};

type CustomDialogProps = {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  body: ReactNode;
  footer?: ReactNode;
  dialogStyles: string;
  headerActions?: HeaderActionsProps[];
};

export const CustomDialog: React.FC<CustomDialogProps> = ({ isOpen, onClose, title, body, footer, dialogStyles, headerActions = [] }) => {
  return (
    <Dialog open={isOpen} onClose={onClose} className="fixed inset-0 z-50 overflow-y-auto">
      <div className="fixed inset-0 bg-black/30" aria-hidden="true" />

      <div className="flex min-h-screen items-center justify-center p-4">
        <Dialog.Panel className={twMerge('flex flex-col', dialogStyles)}>
          <div className="flex justify-between items-center p-3 sm:p-4 border-b border-gray-200">
            <h2 className="text-lg sm:text-xl font-semibold truncate flex-grow mr-4 text-center">{title}</h2>
            <div className="flex space-x-2 sm:space-x-3 flex-shrink-0">
              {headerActions.map((action, index) =>
                action.href ? (
                  <a
                    key={index}
                    href={action.href}
                    download={action.download}
                    title={action.title}
                    className="text-gray-600 hover:text-gray-900 dark:text-slate-400 dark:hover:text-slate-300"
                  >
                    {action.icon}
                  </a>
                ) : (
                  <button
                    key={index}
                    onClick={action.onClick}
                    title={action.title}
                    className="text-gray-600 hover:text-gray-900 dark:text-slate-400 dark:hover:text-slate-300"
                  >
                    {action.icon}
                  </button>
                ),
              )}

              <button onClick={onClose} className="text-gray-600 hover:text-gray-900 dark:text-slate-400 dark:hover:text-slate-300">
                <Icon name="close" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" width="24" height="24" />
              </button>
            </div>
          </div>

          <div className="p-4 flex-grow overflow-hidden flex items-center justify-center">{body}</div>

          {footer && <div className="p-4 border-t border-gray-200">{footer}</div>}
        </Dialog.Panel>
      </div>
    </Dialog>
  );
};
