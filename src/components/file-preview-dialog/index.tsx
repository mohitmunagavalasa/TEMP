import { CustomDialog } from '@components/custom-dialog';
import { Icon } from '@components/shared/Icon';
import { Dialog } from '@headlessui/react';
import Image from 'next/image';

type FilePreviewDialogProps = {
  fileName: string;
  fileUrl: string;
  closeFilePreview: () => void;
};

export const FilePreviewDialog: React.FC<FilePreviewDialogProps> = ({ fileName, fileUrl, closeFilePreview }) => {
  return (
    <CustomDialog
      isOpen={true}
      onClose={closeFilePreview}
      title={fileName}
      dialogStyles="w-[95vw] md:w-[90vw] lg:w-[85vw] max-w-[1200px] h-[95vh] md:h-[90vh] lg:h-[85vh] max-h-[900px] transform rounded-xl bg-white shadow-xl overflow-hidden dark:bg-gray-800"
      headerActions={[
        {
          icon: <Icon fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" name="download" width="24" height="24" />,
          href: fileUrl,
          download: fileName,
          title: 'Download',
        },
      ]}
      body={
        <div className="w-full h-full flex items-center justify-center">
          <img
            src={fileUrl}
            alt={fileName}
            className="max-w-full max-h-full object-contain"
            style={{
              maxWidth: '100%',
              maxHeight: '100%',
            }}
          />
        </div>
      }
    />
  );
};
