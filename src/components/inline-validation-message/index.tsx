import { twMerge } from 'tailwind-merge';

interface InlineValidationMessageProps {
  message: string;
  styles: string;
}
export const InlineValidationMessage: React.FC<InlineValidationMessageProps> = ({ message, styles }) => {
  return (
    <div className={twMerge('flex flex-row py-1 gap-1', styles)}>
      <span>{message}</span>
    </div>
  );
};
