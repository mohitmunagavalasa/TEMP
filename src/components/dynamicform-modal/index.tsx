import React, { useState, ReactElement } from 'react';
import { Dialog } from '@headlessui/react';

type iprops = {
  title?: string;
  children?: ReactElement;
  showTextArea?: boolean;
  textAreaName?: string;
  textAreaRows?: number;
  textAreaAutoFocus?: boolean;
  textAreaPlaceholder?: string;
  validateTextArea?: boolean;
  onTextChange?: (text: string) => void;
  isOpen: boolean;
  onCancel: () => void;
};

export function DynamicFormModal(props: iprops): ReactElement {
  const {
    title,
    children,
    showTextArea,
    textAreaName,
    textAreaRows,
    textAreaAutoFocus,
    textAreaPlaceholder,
    validateTextArea,
    onTextChange,
    isOpen,
    onCancel,
  } = props;

  const [text, setText] = useState<string>('');
  return (
    // eslint-disable-next-line prettier/prettier
    <Dialog
      as="div"
      className={`fixed z-50 inset-0 visible`}
      open={isOpen}
      onClose={() => {
        console.log('pressed outside the dialog box');
      }}
    >
      {/* Backdrop overlay */}
      <div 
        className="fixed inset-0 bg-black/20 backdrop-blur-sm dark:bg-slate-900/80" 
        aria-hidden="true"
      />
      
      {/* Dialog content */}
      <div className="fixed top-[50%] -translate-y-1/2 left-[50%] -translate-x-1/2 max-h-[600px] overflow-auto custom-scroll  w-[80%] md:min-w-[60%] md:max-w-[50%] flex flex-col gap-3 justify-between bg-white rounded-lg shadow-lg text-base font-semibold text-slate-900 dark:bg-slate-800 dark:text-slate-400 dark:highlight-white/5">
        <div className="flex justify-between items-center p-2 bg-orgBlue text-white">
          <div>{title && <span className="text-xl">{title}</span>}</div>
          <button className="" onClick={() => onCancel()}>
            {/* <FontAwesomeIcon icon={faTimesCircle} className=" text-lg text-slate-500" />{' '} */}
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth="2"
              stroke="currentColor"
              className=" text-lg text-white w-6 h-6"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M9.75 9.75l4.5 4.5m0-4.5l-4.5 4.5M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </button>
        </div>
        <div className="p-3 md:p-6">
          {showTextArea && (
            <div className="w-full h-min">
              <textarea
                className="p-2 resize-none outline-0 w-full bg-transparent border rounded-md"
                name={textAreaName || 'Notes'}
                rows={textAreaRows || 2}
                autoFocus={textAreaAutoFocus}
                placeholder={textAreaPlaceholder}
                onChange={(e) => {
                  const txt = e.target.value.trimStart();
                  setText(txt);
                  onTextChange?.(txt);
                }}
              />
            </div>
          )}
          <div className="w-full h-min">{children}</div>
        </div>
      </div>
    </Dialog>
  );
}
