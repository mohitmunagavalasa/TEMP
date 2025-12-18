import { Formik } from 'formik';
import { Dispatch, SetStateAction, useContext, useEffect, useState } from 'react';
import InputText from './text';
import Select from './select';
import Button from './button';
import InputDate from './date';
import InputFile from './file';
import TextArea from './textArea';
import { getInputs } from './get-inputs';
import InputTypeahead from './input-typeahead';
import { NotificationContext } from '@utils/hooks/notification';
import { v4 } from 'uuid';

type Props = {
  formElements: { [key: string]: any }[];
  formName: string;
  initialValues: { [key: string]: string };
  onSave: (str: { [key: string]: any }) => void;
  onCancel: () => void;
  isEditMode: boolean;
  isCreateMode: boolean;
  isMultiStepForm: boolean;
  isLastStep?: boolean;
  multiStepForm?: { [key: string]: any };
  activeStepIndex?: number;
  setActiveStepIndex?: Dispatch<SetStateAction<number>>;
};

const DynamicForms = (props: Props) => {
  const { inputs, validationSchema } = getInputs(props.formElements);
  const [fieldOptions, setFieldOptions] = useState<{ [key: string]: any }>();
  const { loaderDispatch } = useContext(NotificationContext);
  const [newOption, setNewOption] = useState(false);

  const fetchDependentFieldOptions = (
    element: { [key: string]: any },
    values: { [key: string]: any },
    fieldValue: { [key: string]: any } | string,
    temp: { [key: string]: any },
    setFieldValue?: (field: string, value: any, shouldValidate?: boolean | undefined) => void,
  ) => {
    const result = element.dependents.dependent_fields.map(async (field: { [key: string]: any }) => {
      const payload: { [key: string]: any } = { [element.name]: fieldValue };
      if (!field?.static) {
        field?.extra_data_dependency.map((name: string) => {
          return (payload[name] = values[name]);
        });
        return fetch((process.env.NEXT_PUBLIC_SUBPATH ?? '') + `${field.options_url}`, {
          method: 'POST',
          body: JSON.stringify(payload),
        })
          .then((res) => {
            if (!res.ok) throw new Error('HTTP status code: ' + res.status);
            return res.json();
          })
          .then((data) => {
            if (data[0]?.[field.name]) setFieldValue?.(field.name, data[0][field.name]);
            temp[field.name] = data;
            return data;
          })
          .catch((error) => console.log('Error:', error));
      }
    });
    return result;
  };

  const onChange = async (
    element: { [key: string]: any },
    values: { [key: string]: any },
    fieldValue: { [key: string]: any } | string,
    setFieldValue: (field: string, value: any, shouldValidate?: boolean | undefined) => void,
  ) => {
    if (element?.dependents?.dependent_fields) {
      loaderDispatch({
        type: 'SHOW_LOADER',
        id: v4(),
      });
      const temp: { [key: string]: any } = {};
      const response = fetchDependentFieldOptions(element, values, fieldValue, temp, setFieldValue);
      Promise.all(response)
        .then((res) => {
          setFieldOptions({ ...fieldOptions, ...temp });
        })
        .finally(() => {
          loaderDispatch({
            type: 'HIDE_LOADER',
          });
        });
    }
  };

  //other independent assets
  useEffect(() => {
    const temp: { [key: string]: any } = {};
    loaderDispatch({
      type: 'SHOW_LOADER',
      id: v4(),
    });
    let response: any = [];
    if (props?.multiStepForm) {
      for (const obj in props.multiStepForm) {
        const res = props.multiStepForm[obj].map((field: { [key: string]: any }) => {
          if (props.isEditMode) {
            if (field?.dependents?.dependent_fields) {
              const result = fetchDependentFieldOptions(field, props.initialValues, props.initialValues[field.name], temp);
              response = [...response, ...result];
            }
          }
          if (field?.static_options) {
            return fetch((process.env.NEXT_PUBLIC_SUBPATH ?? '') + `${field.options_url}`)
              .then((res) => {
                if (!res.ok) throw new Error('HTTP status code: ' + response.status);
                return res.json();
              })
              .then((data) => {
                temp[field.name] = data;
                return data;
              })
              .catch((error) => console.log(error));
          }
        });
        response = [...response, ...res];
      }
    } else {
      response = inputs.map((field) => {
        if (props.isEditMode) {
          if (field?.dependents?.dependent_fields) {
            const result = fetchDependentFieldOptions(field, props.initialValues, props.initialValues[field.name], temp);
            response = [...response, ...result];
          }
        }
        if (field?.static_options) {
          return fetch((process.env.NEXT_PUBLIC_SUBPATH ?? '') + `${field.options_url}`)
            .then((res) => {
              if (!res.ok) throw new Error('HTTP status code: ' + response.status);
              return res.json();
            })
            .then((data) => {
              temp[field.name] = data;
              return data;
            })
            .catch((error) => console.log(error));
        }
      });
    }
    Promise.all(response)
      .then((res) => setFieldOptions({ ...fieldOptions, ...temp }))
      .finally(() => {
        loaderDispatch({
          type: 'HIDE_LOADER',
        });
      });
  }, []);

  return (
    <>
      <Formik
        initialValues={props.initialValues}
        validationSchema={validationSchema}
        enableReinitialize={true}
        onSubmit={(values, helpers) => {
          if (!props.isMultiStepForm) {
            props.onSave(values);
          }
          // else if(props?.isMultiStepForm && props.isLastStep)
          else {
            if (props.isLastStep) props.onSave(values);
            else {
              helpers.setSubmitting(false);
              helpers.setTouched({});
              if (props?.activeStepIndex != undefined) props.setActiveStepIndex?.(props.activeStepIndex + 1);
            }
          }
        }}
      >
        {({ values, setFieldValue, handleSubmit, errors, setValues }: any) => {
          return (
            <form className="flex justify-center w-full">
              <div className="flex flex-col gap-y-4 w-full">
                <div className="grid grid-cols-1 md:grid-cols-2  gap-4 w-full">
                  {inputs.map((element: { [key: string]: any }, i: number) => {
                    switch (element.type) {
                      case 'text': {
                        let disabled;
                        if ('isEditable' in element && props.isEditMode && !element.isEditable) {
                          disabled = true;
                          element['disable'] = disabled;
                        } else if (element?.dependents?.dependency_fields) {
                          element.dependents.dependency_fields.map((field: { [key: string]: any }) => {
                            if (values[field.name]) {
                              if (field.values) {
                                if (field.values?.some((value: string) => value.toLowerCase() === values[field.name].toLowerCase()))
                                  disabled = false;
                                else disabled = true;
                              } else disabled = false;
                            } else disabled = true;
                          });
                          element['disable'] = disabled;
                        }

                        return (
                          <InputText
                            key={element.name}
                            label={element.label}
                            name={element.name}
                            disable={element.disable}
                            hidden={element?.hidden}
                            placeholder={element.placeholder}
                            value={values[element.name] ? values[element.name] : props.initialValues[element.name]}
                          />
                        );
                      }
                      case 'select': {
                        let disabled;
                        if ('isEditable' in element && props.isEditMode && !element.isEditable) disabled = true;
                        else if (element?.dependents?.dependency_fields) {
                          element.dependents.dependency_fields.map((field: { [key: string]: any }) => {
                            if (values[field.name]) {
                              if (field.values) {
                                if (field.values?.some((value: string) => value.toLowerCase() === values[field.name].toLowerCase()))
                                  disabled = false;
                                else disabled = true;
                              } else disabled = false;
                            } else disabled = true;
                          });
                        }
                        element['disable'] = disabled;
                        return (
                          <Select
                            key={element.name}
                            label={element.label}
                            name={element.name}
                            // value={props.initialValues[element.name] ? props.initialValues[element.name] : values[element.name]}
                            value={values[element.name]}
                            disabled={disabled}
                            setFieldValue={setFieldValue}
                            displayKey={element?.displayKey}
                            displayValue={element?.displayValue}
                            storeOptionLabel={element?.storeOptionLabel}
                            dependent_fields={element.dependents?.dependent_fields}
                            onChange={(fieldValue) => onChange(element, values, fieldValue, setFieldValue)}
                            options={element?.options ? element.options : fieldOptions?.[element.name] ? fieldOptions[element.name] : []}
                          />
                        );
                      }
                      case 'typeahead': {
                        let disabled = false;
                        if ('isEditable' in element && props.isEditMode && !element?.isEditable) disabled = true;
                        else if (element?.dependents?.dependency_fields) {
                          element.dependents.dependency_fields.map((field: { [key: string]: any }) => {
                            if (values[field.name]) {
                              if (field.values) {
                                if (
                                  field.values.some((value: string) => value.toLowerCase() === values[field.name].toLowerCase()) ||
                                  newOption
                                )
                                  disabled = false;
                                else disabled = true;
                              } else disabled = false;
                            } else disabled = true;
                          });
                        }
                        element['disable'] = disabled;
                        return (
                          <InputTypeahead
                            key={element.name}
                            label={element.label}
                            name={element.name}
                            // value={props.initialValues[element.name]}
                            value={values[element.name]}
                            disabled={disabled}
                            placeholder={element.placeholder}
                            setFieldValue={setFieldValue}
                            addNewOption={element.add_new_option}
                            setNewOption={setNewOption}
                            displayKey={element?.displayKey}
                            searchKey={element?.searchKey}
                            storeBoundedValues={element?.storeBoundedValues}
                            boundedValueKeys={element?.boundedValueKeys}
                            dependent_fields={element.dependents?.dependent_fields}
                            onChange={(fieldValue) => onChange(element, values, fieldValue, setFieldValue)}
                            options={element?.options ? element.options : fieldOptions?.[element.name] ? fieldOptions[element.name] : []}
                          />
                        );
                      }
                      case 'date':
                        return (
                          <InputDate
                            key={element.name}
                            label={element.label}
                            name={element.name}
                            placeholder={element.placeholder}
                            value={values[element.name] ? values[element.name] : props.initialValues[element.name]}
                            maxValue={element.maxValue}
                          />
                        );
                      case 'file':
                        return (
                          <InputFile
                            key={element.name}
                            label={element.label}
                            name={element.name}
                            value={values[element.name]}
                            accept={element.accept}
                            message={element.message}
                            multiple={element.multiple}
                            action={(e) => setFieldValue(element.name, e.target.files)}
                          />
                        );
                      case 'textArea':
                        return (
                          <TextArea
                            key={element.name}
                            label={element.label}
                            name={element.name}
                            placeholder={element.placeholder}
                            value={values[element.name] ? values[element.name] : props.initialValues[element.name]}
                            rows={element.rows}
                            cols={element.cols}
                          />
                        );
                    }
                  })}
                </div>
                <div className="grid grid-cols-2  gap-4 w-full">
                  {inputs.map((element: { [key: string]: any }, i: number) => {
                    switch (element.type) {
                      case 'button':
                        switch (element.actionType) {
                          case 'prev':
                            return (
                              <Button
                                label={element.label}
                                type={element.as}
                                hidden={element?.hidden}
                                key={element.label + 'button ' + i}
                                className="place-self-start"
                                action={() => {
                                  if (props?.activeStepIndex != undefined) props.setActiveStepIndex?.(props.activeStepIndex - 1);
                                }}
                              />
                            );
                          case 'next':
                            return (
                              <Button
                                label={element.label}
                                type={element.as}
                                hidden={element?.hidden}
                                key={element.label + 'button ' + i}
                                className="place-self-end"
                                action={() => handleSubmit()}
                              />
                            );
                          case 'save':
                            return (
                              <Button
                                type={element.as}
                                label={element.label}
                                hidden={element?.hidden}
                                key={element.label + 'button ' + i}
                                className="place-self-end"
                                action={() => handleSubmit()}
                              />
                            );
                          case 'cancel':
                            return (
                              <Button
                                type={element.as}
                                label={element.label}
                                hidden={element?.hidden}
                                key={element.label + 'button ' + i}
                                className="place-self-start"
                                action={() => {
                                  props?.onCancel();
                                }}
                              />
                            );
                        }
                    }
                  })}
                </div>
              </div>
            </form>
          );
        }}
      </Formik>
    </>
  );
};

export default DynamicForms;
