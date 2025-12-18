import { FilePreviewDialog } from '@components/file-preview-dialog';
import { Dialog } from '@headlessui/react';
import React, { useRef, useState } from 'react';
import { v4 } from 'uuid';

type FileData = { uuid: string; name: string; url: string };

type FileInputProps = {
  name: string;
  accept: string[];
  message: string[];
  isMultiple: boolean;
  value: FileData[];
  className: string;
  onFileInput: (val: FileList) => void;
  onFileDelete: (val: string) => void;
};

type FilePreviewProps = {
  fileName: string;
  fileUrl: string;
  fileType: string;
  filePreview: boolean;
  closeFilePreview: () => void;
};

export const FilePreview: React.FC<FilePreviewProps> = ({ fileName, fileUrl, fileType, filePreview, closeFilePreview }) => {
  const renderPreview = (fileType: string) => {
    switch (fileType) {
      case 'jpg':
      case 'png':
      case 'jpeg':
        return <img src={typeof fileUrl === 'string' ? fileUrl : undefined} className="w-[90vw] h-[90vh]" />;
      //pdf files are in hold
      // case 'pdf':
      //   return <iframe src={typeof fileUrl === 'string' ? fileUrl : undefined} className="w-[90vw] h-[90vh]"></iframe>;
      default:
        return null;
    }
  };
  return <FilePreviewDialog fileName={fileName} fileUrl={fileUrl} closeFilePreview={closeFilePreview} />;
};

export const FileInput = ({ accept, value, isMultiple, message, className, onFileInput, onFileDelete, name }: FileInputProps) => {
  const fileRef = useRef<HTMLInputElement>(null);
  const [perview, setPreview] = useState(false);
  type ImagePreviewType = { show: boolean; url: string; name: string };
  const [showImagePreview, setShowImagePreview] = useState<ImagePreviewType>({ show: false, url: '', name: '' });
  function FileInputClick(e: React.MouseEvent<HTMLButtonElement, MouseEvent>) {
    e.preventDefault();
    if (fileRef.current) fileRef.current.click();
  }
  function closeFilePreview() {
    setShowImagePreview((prev) => ({ ...prev, show: false }));
  }
  return (
    <div className={className}>
      <input
        key={name + 'file'}
        type="file"
        ref={fileRef}
        name="files"
        className="h-full w-full hover:bg-inherit dark:bg-slate-600 dark:text-white bg-gray-100 rounded text-blue-500"
        hidden
        multiple={isMultiple}
        value={''}
        onChange={(e) => {
          e.target.files && onFileInput(e.target.files);
        }}
        accept={accept.join(',')}
      />
      <button
        onClick={FileInputClick}
        className="w-full h-full hover:bg-inherit dark:bg-slate-600 dark:text-white bg-gray-100 rounded text-blue-500"
      >
        {name}
      </button>
      {/* Files Uploaded */}
      <div className="absolute top-20 flex-col flex-wrap gap-2 items-start">
        {value &&
          value.map((val, index) => (
            <div key={v4()} className="flex gap-3 items-end">
              <p
                className="underline text-blue-400 max-w-72 overflow-hidden truncate cursor-pointer"
                onClick={() => {
                  setShowImagePreview((prev) => ({ ...prev, show: true, url: val.url, name: val.name }));
                }}
              >
                {val.name}
              </p>
              {onFileDelete && (
                <div className="cursor-pointer" title="remove" onClick={() => onFileDelete(val.uuid)}>
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#ff6666" className="w-5 h-5 left-auto top-auto">
                    <path
                      fillRule="evenodd"
                      d="M12 2.25c-5.385 0-9.75 4.365-9.75 9.75s4.365 9.75 9.75 9.75 9.75-4.365 9.75-9.75S17.385 
              2.25 12 2.25zm-1.72 6.97a.75.75 0 10-1.06 1.06L10.94 12l-1.72 1.72a.75.75 0 101.06 
              1.06L12 13.06l1.72 1.72a.75.75 0 101.06-1.06L13.06 12l1.72-1.72a.75.75 0 10-1.06-1.06L12 10.94l-1.72-1.72z"
                      clipRule="evenodd"
                    />
                  </svg>
                </div>
              )}
            </div>
          ))}
        {showImagePreview.show && (
          <FilePreview
            fileName={showImagePreview.name}
            fileUrl={showImagePreview.url}
            fileType={`${showImagePreview.name.split('.')[1]}`}
            filePreview={showImagePreview.show}
            closeFilePreview={closeFilePreview}
          />
        )}
      </div>
    </div>
  );
};
