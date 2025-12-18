import React, { useState, useEffect, ReactElement } from 'react';
import { Dialog } from '@headlessui/react';

type iprops = {
  title?: string;
  open: boolean;
  error?: boolean;
  onDialogOutsideClick?: () => void;
  children?: ReactElement | null | undefined;
  showTextArea?: boolean;
  textAreaName?: string;
  textAreaRows?: number;
  textAreaAutoFocus?: boolean;
  textAreaPlaceholder?: string;
  validateTextArea?: boolean;
  onTextChange?: (text: string) => void;
  showOkButton?: boolean;
  okButtonLabel?: string;
  onOkClick?: (text?: string) => void;
  showCancelButton?: boolean;
  cancelButtonLabel?: string;
  onCancelClick?: (text?: string) => void;
};

export function ConfirmationDialog(props: iprops): ReactElement {
  const {
    title,
    open,
    error,
    onDialogOutsideClick,
    children,
    showTextArea,
    textAreaName,
    textAreaRows,
    textAreaAutoFocus,
    textAreaPlaceholder,
    validateTextArea,
    onTextChange,
    showOkButton,
    okButtonLabel,
    onOkClick,
    showCancelButton,
    cancelButtonLabel,
    onCancelClick,
  } = props;

  // const [isOpen, setIsOpen] = useState(open);
  const [text, setText] = useState<string>('');

  useEffect(() => {
    setText('');
  }, [open]);

  return (
    // eslint-disable-next-line prettier/prettier
    <Dialog
      as="div"
      className={`fixed z-50 inset-0 visible`}
      open={open}
      onClose={() => {
        onDialogOutsideClick?.();
      }}
    >
      {/* Backdrop overlay */}
      <div 
        className="fixed inset-0 bg-black/20 backdrop-blur-sm dark:bg-slate-900/80" 
        aria-hidden="true"
      />
      
      {/* Dialog content */}
      <div className="p-3 md:p-6 fixed top-20 left-[50%] -translate-x-1/2  w-[80%] md:min-w-[40%] md:max-w-[50%] flex flex-col gap-3 md:gap-6 justify-between bg-white rounded-lg shadow-lg text-base font-semibold text-slate-900 dark:bg-slate-800 dark:text-slate-400 dark:highlight-white/5">
        {title && <span className="">{title}</span>}
        {showTextArea && (
          <div className="w-full h-min">
            <textarea
              className={`p-2 resize-none outline-0 w-full bg-transparent border rounded-md 
                ${error ? 'border-red-500' : 'border-gray-300'}`}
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
            {error && (
              <div className="flex justify-start items-center">
                <span className="text-red-500">Please fill this required field</span>
              </div>
            )}
          </div>
        )}
        <div className="w-full h-min">{children}</div>
        <div className="flex flex-row justify-end gap-3">
          {showOkButton && (
            <button
              className=" h-[40px] min-w-[100px] rounded bg-orgBlue disabled:bg-gray-200 text-white disabled:text-gray-400"
              disabled={validateTextArea && !text}
              onClick={() => {
                onOkClick?.(text);
                // setIsOpen(false);
              }}
            >
              {okButtonLabel || 'Ok'}
            </button>
          )}
          {showCancelButton && (
            <button
              className="h-[40px] min-w-[100px] rounded bg-orgBlue text-white "
              onClick={() => {
                onCancelClick?.(text);
                // setIsOpen(false);
              }}
            >
              {cancelButtonLabel || 'Cancel'}
            </button>
          )}
        </div>
      </div>
    </Dialog>
  );
}