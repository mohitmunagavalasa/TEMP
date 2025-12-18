import TypeaheadCustomOption from '@components/typeahead-custom-option';
import { ErrorMessage, useField } from 'formik';
import { Dispatch, SetStateAction, useState, useEffect, useRef, ReactElement } from 'react';
type Props = {
  name: string;
  options: { [key: string]: string }[];
  label: string;
  value: string;
  placeholder: string;
  disabled: boolean;
  addNewOption: boolean;
  displayKey: string;
  searchKey: string;
  storeBoundedValues: boolean;
  boundedValueKeys: [];
  setFieldValue: (field: string, value: any, shouldValidate?: boolean | undefined) => void;
  setNewOption?: Dispatch<SetStateAction<boolean>>;
  dependent_fields?: { [key: string]: string }[];
  onChange: (e: { [key: string]: string }) => void;
};
const InputTypeahead = ({ label, options, onChange, ...props }: Props): ReactElement => {
  const [field] = useField(props);
  const mounted = useRef(true);

  const onSelect = (item: { [key: string]: any }) => {
    props.setFieldValue(props.name, item[props.displayKey]);
    if (props.storeBoundedValues) {
      props.boundedValueKeys &&
        props.boundedValueKeys.map((key) => {
          props.setFieldValue(`${props.name}_${key}`, item[key]);
        });
    }
    onChange(item[props.displayKey]);
  };

  const onBlur = (value: string) => {
    props.setFieldValue(props.name, value);
  };
  const onTextChange = (value: string, filtered?: { [key: string]: any }[]) => {
    field.value = value;
    // if (filtered && filtered.length > 0) {
    //   if (props.setNewOption) props.setNewOption(false);
    // }
  };

  const handleCustomOption = (value: string) => {
    props.setFieldValue(props.name, value);
    if (props.setNewOption) {
      props.setNewOption(true);
    }
  };
  useEffect(() => {
    if (!mounted.current) {
      if (props?.dependent_fields) {
        props.dependent_fields.map((field) => {
          props.setFieldValue(field.name, '');
        });
      }
    } else {
      // onChange(field.value);
      mounted.current = false;
    }
  }, [field.value]);
  return (
    <>
      <div className="relative mb-4 w-full">
        <label htmlFor={props.name} className="bg-white text-black dark:text-white dark:bg-slate-800">
          {label}
        </label>
        <TypeaheadCustomOption
          name={props.name}
          className={`mt-3 appearance-none flex items-center align-middle w-full text-black dark:text-white dark:bg-slate-800 border border-gray-400 hover:border-gray-500 px-2 py-2 rounded shadow disabled:bg-stone-100 dark:disabled:bg-slate-700 focus:outline-none focus:shadow-outline`}
          data={options ? options : [{}]}
          formikProps={field}
          searchWithKey={props.searchKey}
          displayValueWithKey={props.displayKey}
          placeholder={props.placeholder}
          onSelectOption={onSelect}
          onTextChange={onTextChange}
          onBlur={onBlur}
          customOption={props.addNewOption}
          handleCustomOption={handleCustomOption}
          disabled={props.disabled}
        />
        <ErrorMessage name={props.name} component="span" className="absolute left-0 top-full px-2 text-[red] text-xs" />
      </div>
    </>
  );
};
export default InputTypeahead;
