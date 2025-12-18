import Stepper from './Stepper';
import { useState, useContext } from 'react';
import { getInitialValues } from './get-inputs';
import DynamicForms from '.';
import Image from 'next/image';
import { NotificationContext } from '@utils/hooks/notification';
import { EyeModal, fetchRowData } from 'pages/assets-dashboard/[slug]';
import { v4 } from 'uuid';
import { Icon } from '@components/shared/Icon';

type Props = {
  form: { [key: string]: any };
  formName: string;
  formValues: { [key: string]: any };
  isEditMode: boolean;
  isCreateMode: boolean;
  formResponse: { [key: string]: any } | undefined;
  setFormModal: (e: { [key: string]: any }) => void;
  onSave: (values: { [key: string]: any }) => void;
  onCancel: () => void;
};
const MultiStepForm = ({ form, formName, formValues, isEditMode, isCreateMode, formResponse, setFormModal, onSave, onCancel }: Props) => {
  const [activeStepIndex, setActiveStepIndex] = useState(0);
  const [showModal, setShowModal] = useState(false);
  const { loaderDispatch, notificationDispatch } = useContext(NotificationContext);
  const [tableRowData, setTableRowData] = useState([]);
  let initialValues = {};

  for (const obj in form) {
    const temp = getInitialValues(form[obj], formValues);
    initialValues = { ...initialValues, ...temp };
  }
  const formKeys: string[] = Object.keys(form);

  function onCloseEyeModal() {
    setFormModal({ title: '', display: false, formName: '', formData: {}, httpMethodType: '' });
  }

  return (
    <div className="">
      {showModal && tableRowData.length > 0 && <EyeModal title={'Asset Details'} tableRowData={tableRowData} onClose={onCloseEyeModal} />}
      {formResponse ? (
        <>
          <div className="flex flex-col text-center items-center justify-center py-7 text-gray-500">
            <div className="">
              <Icon name="successSvgEdited" />
            </div>
            <div className="text-xl">
              <span>
                <span className="">{formResponse['Message']}</span> with Id{' '}
                <span
                  className="font-bold text-blue-700 cursor-pointer underline"
                  onClick={() => {
                    const requestBody = {
                      method: 'POST',
                      body: JSON.stringify({ assetId: formResponse['Asset Id'], type: 'View' }),
                    };
                    fetchRowData('/api/assets/asset-details', requestBody, setTableRowData, loaderDispatch, notificationDispatch);
                    setShowModal(true);
                  }}
                >
                  {formResponse['Asset Id']}
                </span>{' '}
                and Hostname
                <span className="font-bold text-blue-700"> {formResponse['HostName']}</span>
              </span>
            </div>
          </div>
        </>
      ) : (
        <>
          <Stepper
            activeStepIndex={activeStepIndex}
            setActiveStepIndex={setActiveStepIndex}
            steps={Object.keys(form)}
            isCreateMode={isCreateMode}
          />

          <DynamicForms
            formElements={form[formKeys[activeStepIndex]]}
            formName={formName}
            initialValues={initialValues}
            isEditMode={isEditMode}
            isCreateMode={isCreateMode}
            onSave={onSave}
            onCancel={onCancel}
            isMultiStepForm={true}
            isLastStep={activeStepIndex == formKeys.length - 1 ? true : false}
            multiStepForm={form}
            activeStepIndex={activeStepIndex}
            setActiveStepIndex={setActiveStepIndex}
          />
        </>
      )}
    </div>
  );
};

export default MultiStepForm;
