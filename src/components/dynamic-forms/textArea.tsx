import { useField, ErrorMessage } from 'formik';
type Props = {
  label: string;
  name: string;
  placeholder: string;
  value: string;
  rows: number;
  cols: number;
};

const TextArea = ({ label, value, ...props }: Props) => {
  const [field] = useField(props);
  return (
    <>
      <div className="relative md:col-span-2">
        <label htmlFor={props.name} className="bg-white text-black dark:text-white dark:bg-slate-800">
          {label}
        </label>
        <textarea
          {...field}
          {...props}
          tabIndex={0}
          className="mt-3  shadow appearance-none border border-gray-400 rounded w-full py-2 px-3 text-gray-700 dark:bg-slate-800 dark:text-white focus:outline-none focus:shadow-outline"
        />
        <ErrorMessage name={props.name} component="span" className="absolute left-0 top-full px-2 text-[red] text-xs" />
      </div>
    </>
  );
};
export default TextArea;
