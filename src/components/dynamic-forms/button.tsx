type Props = {
  label: string;
  type: 'button' | 'submit' | 'reset' | undefined;
  hidden: boolean;
  className: string;
  action?: () => void;
};

const Button = ({ label, type, className, hidden, action }: Props) => {
  return (
    <>
      <div className={`${className} md:w-auto w-full`}>
        <button
          key={label + 'button'}
          className="w-full md:w-auto bg-orgBlue hover:bg-orgBlue-dark font-semibold text-white py-2 px-4 rounded "
          type={type}
          hidden={hidden}
          onClick={(e) => {
            e.preventDefault();
            action?.();
          }}
        >
          {label}
        </button>
      </div>
    </>
  );
};

export default Button;
