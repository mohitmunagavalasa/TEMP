import { useField, ErrorMessage } from 'formik';
type Props = {
  label: string;
  name: string;
  disable: boolean;
  hidden: boolean;
  placeholder: string;
  value: string;
};

const InputText = ({ label, value, disable, ...props }: Props) => {
  const [field] = useField(props);
  return (
    <>
      <div className={`relative ${props.hidden ? 'hidden' : ''} `}>
        <label htmlFor={props.name} className="bg-white text-black dark:text-white dark:bg-slate-800">
          {label}
        </label>
        <input
          tabIndex={0}
          type="text"
          {...field}
          {...props}
          disabled={disable}
          className="mt-3  shadow appearance-none border border-gray-400 rounded w-full py-2 px-3 text-gray-700 dark:bg-slate-800 dark:text-white disabled:dark:bg-slate-700 disabled:bg-gray-100 disabled:border-gray-200 focus:outline-none focus:shadow-outline"
        />
        <ErrorMessage name={props.name} component="span" className="absolute left-0 top-full px-2 text-[red] text-xs" />
      </div>
    </>
  );
};
export default InputText;
