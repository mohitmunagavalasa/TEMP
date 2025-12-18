import { Dropdown } from '@components/dropdown';
import { ErrorMessage, useField } from 'formik';
import React, { useEffect, useRef, ReactElement } from 'react';
type Props = {
  name: string;
  options: { [key: string]: string }[];
  disabled: boolean | undefined;
  onChange: (e: string) => void;
  label: string;
  value: string;
  displayKey: string;
  displayValue: string;
  storeOptionLabel: string;
  dependent_fields: { [key: string]: string }[];
  setFieldValue: (field: string, value: any, shouldValidate?: boolean | undefined) => void;
};

const Select = ({
  label,
  onChange,
  setFieldValue,
  options,
  storeOptionLabel,
  displayKey,
  displayValue,
  dependent_fields,
  ...props
}: Props): ReactElement => {
  const [field] = useField(props);
  const mounted = useRef(true);

  function onSelect(item: { [key: string]: any }) {
    onChange(item[displayValue]);
    setFieldValue(props.name, item[displayValue]);
    // field.onChange(e);
    field.value = item[displayKey];

    if (storeOptionLabel) {
      setFieldValue(`${props.name}_label`, item[displayKey]);
    }
  }
  useEffect(() => {
    if (!mounted.current) {
      if (dependent_fields) {
        dependent_fields.map((field) => {
          setFieldValue(field.name, '');
        });
      }
    } else mounted.current = false;
  }, [field.value]);

  return (
    <>
      <div className="relative dark:text-white">
        <label htmlFor={props.name}>{label}</label>
        <Dropdown
          extraProperties={field}
          key={props.name}
          // tabIndex={0}
          disabled={false}
          value={field.value}
          placeholder="Select"
          onSelectOptionChange={onSelect}
          data={options}
          optionLabelKey={displayKey}
          optionValueKey={displayValue}
          className={`mt-3 h-11 w-full text-black dark:bg-slate-800 border border-gray-400 focus:border-gray-600 hover:border-gray-500 rounded shadow disabled:bg-stone-100 dark:text-white dark:disabled:bg-slate-600 dark:border-gray-300`}
        />

        <ErrorMessage name={props.name} component="span" className="absolute left-0 top-full px-2 text-[red] text-xs" />
      </div>
    </>
  );
};
export default Select;
