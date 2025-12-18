import * as Yup from 'yup';
export const getInputs = (form: { [key: string]: any }[]) => {
  const validationsFields: { [key: string]: any } = {};
  for (const field of form) {
    if (!field.validations) continue;
    let schema = Yup.string();
    for (const rule of field.validations) {
      if (!field.disable) {
        switch (rule.type) {
          case 'endsWith':
            schema = schema.matches(/GB$/, rule.message);
            break;
          case 'required':
            schema = schema.required(rule.message);
            break;
        }
      }
    }
    validationsFields[field.name] = schema;
  }

  return {
    inputs: form,
    validationSchema: Yup.object({ ...validationsFields }),
  };
};
export function getInitialValues(form: { [key: string]: any }[], values: { [key: string]: any } = {}) {
  const initialValues: { [key: string]: any } = {};
  for (const field of form) {
    if (field.name) {
      // if (field.type == 'date' && field.defaultValue) {
      //   console.log('initilaValues method', values, field.name, new Date().toISOString().split('T')[0]);
      //   initialValues[field.name] = new Date().toISOString().split('T')[0];
      // } else
      initialValues[field.name] = values[field.name] ? values[field.name] : field.value ? field.value : '';
    }
  }

  return initialValues;
}
