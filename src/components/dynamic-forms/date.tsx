import { useField, ErrorMessage } from 'formik';

type Props = {
  label: string;
  name: string;
  placeholder: string;
  value: string;
  maxValue: string;
};

const InputDate = ({ label, maxValue, ...props }: Props) => {
  const [field] = useField(props);
  return (
    <>
      <div className="relative">
        <label htmlFor={props.name} className="bg-white text-black dark:text-white dark:bg-slate-800">
          {label}
        </label>
        <input
          type="date"
          max={maxValue}
          {...field}
          {...props}
          tabIndex={0}
          className="mt-3 shadow appearance-none border rounded w-full py-2 px-3 bg-white text-black dark:text-white dark:bg-slate-800 focus:outline-none focus:shadow-outline focus:border-gray-600"
        />
        <ErrorMessage name={props.name} component="span" className="absolute left-0 top-full px-2 text-[red] text-xs" />
      </div>
    </>
  );
};
export default InputDate;
