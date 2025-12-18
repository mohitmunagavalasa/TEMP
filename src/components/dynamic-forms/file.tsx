import { useField, ErrorMessage } from 'formik';
import { ChangeEvent, useRef } from 'react';
type Props = {
  label: string;
  name: string;
  accept: string;
  message: string;
  multiple: any;
  value: any;
  action: (e: any) => void;
};
const InputFile = ({ label, message, accept, value, multiple, action, ...props }: Props) => {
  const fileRef = useRef<HTMLInputElement>(null);
  const [field] = useField(props);
  console.log('field Props', field);
  return (
    <>
      <div className="relative col-span-2 ">
        <input
          key={label + 'file'}
          type="file"
          ref={fileRef}
          hidden
          {...props}
          {...field}
          multiple={multiple}
          onChange={(e) => {
            // console.log('files', e.target.files);
            action(e);
          }}
          value={undefined}
          accept={accept}
        />

        <label htmlFor={props.name}>{label}</label>
        <button
          onClick={(e) => {
            e.preventDefault();
            if (fileRef.current) fileRef.current.click();
          }}
          className="self-end flex flex-col justify-center mt-3 bg-transparent rounded border border-dashed border-2 text-blue-500 font-semibold items-center w-full h-[100px] border-gray-400 rounded"
        >
          <span>{message}</span>
          <div className="flex gap-2 flex-wrap text-slate-500 font-normal items-center">
            {value &&
              Object.keys(value).map((val, index) => (
                <span>
                  {index + 1}. {value[val].name}
                </span>
              ))}
          </div>
        </button>
        <ErrorMessage name={props.name} component="span" className="absolute left-0 top-full px-2 text-[red] text-xs" />
      </div>
    </>
  );
};
export default InputFile;
