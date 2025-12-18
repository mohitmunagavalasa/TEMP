import React, { useState, useContext, useEffect } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { v4 } from 'uuid';
import { NotificationContext } from '@utils/hooks/notification';
import DynamicGrid from '@components/dynamic-grid';
import Popover from '@components/popover';
import DynamicForms from '@components/dynamic-forms';
// import { formElements } from '@components/dynamic-forms/formElements.json';
import { formElements } from '@components/dynamic-forms/formFields';
import MultiStepForm from '@components/dynamic-forms/multi-step-form';
import { getInitialValues } from '@components/dynamic-forms/get-inputs';
import { DynamicFormModal } from '@components/dynamicform-modal';
import { ConfirmationDialog } from '@components/confirmation-dialog';
import { Dialog } from '@headlessui/react';
import AssetCardView from '@components/asset-card-view';
import Image from 'next/image';
import { ApplicationContext } from '@utils/hooks';
import NoData from '@components/no-data';
import withUserPermissions from '@components/withUserPermissions';
import { ASSET_MANAGEMENT_SCREENS, INDIVIDUAL_ELEMENTS } from '@utils/constants';
import { departmentConverter } from '@utils/converters/department-converter';
import { Icon } from '@components/shared/Icon';

type objectType = { [key: string]: any };
type columnComponentPropsType = {
  columnName: string;
  rowData: objectType;
  refreshData?: () => void;
};
type cardPropsType = {
  rowData: { [key: string]: any };
  refreshData?: () => void;
};
type FormModalType = {
  title: string;
  display: boolean;
  formName: string;
  formData: objectType;
  httpMethodType: string;
  mode: string;
};
type rowEyetPropsType = {
  url: string;
  requestBody: { method: string; body: string };
  columnName: string;
  title: string;
  rowData: objectType;
  refreshData?: () => void;
};

export const EyeModal = ({ title, tableRowData, onClose }: any) => {
  return (
    <Dialog
      as="div"
      className={`fixed z-50 inset-0 visible`}
      open={true}
      onClose={() => {
        // console.log('pressed outside the dialog box');
      }}
    >
      <div className='fixed inset-0 bg-black/20 backdrop-blur-sm dark:bg-slate-900/80' aria-hidden="true">
        <div className="fixed inset-0 bg-black/20 dark:bg-slate-900/80">
        <div
        className={`p-4 fixed z-40 top-[50%] -translate-y-1/2 left-[50%] -translate-x-1/2 h-[85%] w-[95%] md:w-[600px] ${
          tableRowData[0] && Object.keys(tableRowData[0]).length > 10 ? 'lg:w-[80%] xl:w-[70%]' : 'lg:w-[600px]'
        } flex flex-col rounded-md bg-white dark:bg-gray-800 shadow-[0px_0px_10px_rgba(153,153,153,0.7)] dark:shadow-[0px_0px_5px_rgba(255,255,255)]`}
      >
        <div className="py-3 flex flex-row justify-between ">
          <span className="text-2xl font-bold" test-id="modal-heading">
            {title}
          </span>
          <button
            type="button"
            className="w-8 h-8 flex items-center justify-center text-slate-500 hover:text-slate-600 dark:text-slate-400 dark:hover:text-slate-300"
            onClick={onClose}
          >
            <span className="sr-only">Close navigation</span>
            <svg viewBox="0 0 10 10" className="w-3 h-3 overflow-visible" aria-hidden="true">
              <path d="M0 0L10 10M10 0L0 10" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </button>
        </div>
        <div
          className={`w-full h-max grid grid-cols-1 ${
            tableRowData[0] && Object.keys(tableRowData[0]).length > 10 ? 'lg:grid-cols-2' : ''
          } gap-x-12 place-items-center overflow-auto custom-scroll`}
        >
          {tableRowData[0] &&
            Object.keys(tableRowData[0]).map((fieldName, i) => (
              <div key={'row details' + i} className="w-full flex flex-row py-4 gap-5 border-b">
                <div className="w-[30%] border-r">
                  <span className="capitalize">{fieldName.replaceAll('_', ' ')}</span>
                </div>
                <div className="w-[60%] ">
                  {fieldName.toUpperCase() === 'NOTES' ? (
                    tableRowData[0] &&
                    Object.entries(JSON.parse(tableRowData[0][fieldName])).map(([key, value]) => (
                      <span className="block" key={key + String(value)}>
                        {key} : {String(value)}
                      </span>
                    ))
                  ) : fieldName.toUpperCase() === 'COMMENTS' ? (
                    <span>{tableRowData[0][fieldName].split(':').slice(-1)}</span>
                  ) : fieldName.toUpperCase() === 'DEPARTMENT' ? (
                    <span>{departmentConverter(tableRowData[0][fieldName])}</span>
                  ) : (
                    <span>{tableRowData[0][fieldName]}</span>
                  )}
                </div>
              </div>
            ))}
        </div>
        </div>
      </div>
      </div>
    </Dialog>
  );
};

export function PendingCategoryButtons({ columnName, rowData, refreshData }: columnComponentPropsType) {
  const { loaderDispatch, notificationDispatch } = useContext(NotificationContext);
  const { appState } = useContext(ApplicationContext);
  const [approvalStatus, setApprovalStatus] = useState<{ status: string; details: null | objectType }>({
    status: 'Yet to Approve',
    details: null,
  });
  const [isOpen, setIsOpen] = useState(false);
  const [comment, setComment] = useState('');

  function onTickClick(details: objectType) {
    setApprovalStatus({ status: 'Approve', details: details });
    setIsOpen(true);
  }

  function onCrossClick(details: objectType) {
    setApprovalStatus({ status: 'Reject', details: details });
    setIsOpen(true);
  }

  function onTextChange(text: string) {
    setComment(text);
  }

  function updateApprovalStatus() {
    loaderDispatch({
      type: 'SHOW_LOADER',
      id: v4(),
    });
    fetch((process.env.NEXT_PUBLIC_SUBPATH ?? '') + '/api/assets/category-approval-status', {
      method: 'POST',
      body: JSON.stringify({
        comment: comment,
        categoryId: rowData['category id'],
        pendingCategoryStatus: approvalStatus.status,
      }),
    })
      .then((response) => {
        if (!response.ok) {
          // create error object and reject if not a 2xx response code
          const err = new Error('HTTP status code: ' + response.status);
          throw err;
        }
        return response.json();
      })
      .then((data) => {
        notificationDispatch({
          type: 'ADD_NOTIFICATION',
          payload: {
            id: v4(),
            type: 'success',
            msg: 'Status updated successfully',
          },
        });
      })
      .catch((error) => {
        notificationDispatch({
          type: 'ADD_NOTIFICATION',
          payload: {
            id: v4(),
            type: 'error',
            msg: 'Status updation failed',
          },
        });
        console.log(error);
      })
      .finally(() => {
        setApprovalStatus({ status: 'Yet to Approve', details: null });
        setComment('');
        refreshData?.();
        loaderDispatch({
          type: 'HIDE_LOADER',
        });
      });
  }

  function onModalOkClick() {
    setIsOpen(false);
    updateApprovalStatus();
  }

  function onModalCancelClick() {
    setComment('');
    setApprovalStatus({ status: 'Yet to Approve', details: null });
    setIsOpen(false);
  }

  return (
    <div className="w-full flex justify-center items-center">
      {/*above div should be there which will occupy full width of the cell*/}
      <ConfirmationDialog
        open={isOpen}
        title={`Are you sure you want to ${approvalStatus.status === 'Approve' ? 'approve' : 'decline'} ?`}
        showTextArea={true}
        textAreaName="Comment"
        textAreaRows={2}
        textAreaAutoFocus={true}
        textAreaPlaceholder="Comment..."
        validateTextArea={approvalStatus.status === 'Reject' ? true : false}
        onTextChange={onTextChange}
        showOkButton={true}
        okButtonLabel="Ok"
        onOkClick={onModalOkClick}
        showCancelButton={true}
        cancelButtonLabel="Cancel"
        onCancelClick={onModalCancelClick}
      />
      <div className="w-full flex justify-between md:justify-center gap-3 md:gap-5">
        <button
          className="w-[50%] md:max-w-max h-10 md:max-h-max flex items-center justify-center gap-2 rounded-md border border-green-400 md:border-none cursor-pointer"
          onClick={(e) => {
            onTickClick(rowData);
          }}
        >
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#67e495" className="w-6 h-6">
            <path
              fillRule="evenodd"
              d="M2.25 12c0-5.385 4.365-9.75 9.75-9.75s9.75 4.365 9.75 9.75-4.365 9.75-9.75 9.75S2.25 17.385 2.25 12zm13.36-1.814a.75.75 0 10-1.22-.872l-3.236 4.53L9.53 12.22a.75.75 0 00-1.06 1.06l2.25 2.25a.75.75 0 001.14-.094l3.75-5.25z"
              clipRule="evenodd"
            />
          </svg>
          <span className="md:hidden">Approve</span>
        </button>
        <div className="h-5 self-center hidden md:flex border-r-2 border-gray dark:border-slate-700 "></div>
        <button
          className="w-[50%] md:max-w-max h-10 md:max-h-max flex items-center justify-center gap-2 rounded-md border border-red-400 md:border-none cursor-pointer"
          onClick={(e) => {
            onCrossClick(rowData);
          }}
        >
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#ff6666" className="w-6 h-6">
            <path
              fillRule="evenodd"
              d="M12 2.25c-5.385 0-9.75 4.365-9.75 9.75s4.365 9.75 9.75 9.75 9.75-4.365 9.75-9.75S17.385 2.25 12 2.25zm-1.72 6.97a.75.75 0 10-1.06 1.06L10.94 12l-1.72 1.72a.75.75 0 101.06 1.06L12 13.06l1.72 1.72a.75.75 0 101.06-1.06L13.06 12l1.72-1.72a.75.75 0 10-1.06-1.06L12 10.94l-1.72-1.72z"
              clipRule="evenodd"
            />
          </svg>
          <span className="md:hidden">Reject</span>
        </button>
      </div>
    </div>
  );
}

export const AssetListEye = ({ columnName, rowData, refreshData }: columnComponentPropsType) => {
  return (
    <RowDetailsEye
      url="/api/assets/asset-details"
      requestBody={{
        method: 'POST',
        body: JSON.stringify({ assetId: rowData['asset id'], type: 'View' }),
      }}
      columnName={columnName}
      title={'Asset Details'}
      rowData={rowData}
      refreshData={refreshData}
    />
  );
};

export const ServiceRequestEye = ({ columnName, rowData, refreshData }: columnComponentPropsType) => {
  return (
    <RowDetailsEye
      url="/api/assets/service-request-row-details"
      requestBody={{
        method: 'POST',
        body: JSON.stringify({ serviceId: rowData['Service Id'] }),
      }}
      columnName={columnName}
      title={'Service Requests'}
      rowData={rowData}
      refreshData={refreshData}
    />
  );
};

export const AssetCategoriesEye = ({ columnName, rowData, refreshData }: columnComponentPropsType) => {
  return (
    <RowDetailsEye
      url="/api/assets/asset-category-details"
      requestBody={{
        method: 'POST',
        body: JSON.stringify({ assetCategoryId: rowData['category id'] }),
      }}
      columnName={columnName}
      title={'Category Details'}
      rowData={rowData}
      refreshData={refreshData}
    />
  );
};
export function fetchRowData(
  url: string,
  requestBody: { [key: string]: any },
  setState: (e: []) => void,
  loaderDispatch: any,
  notificationDispatch: any,
): void {
  loaderDispatch({
    type: 'SHOW_LOADER',
    id: v4(),
  });
  fetch((process.env.NEXT_PUBLIC_SUBPATH ?? '') + url, requestBody)
    .then((response) => {
      if (!response.ok) {
        const err = new Error('HTTP status code: ' + response.status);
        throw err;
      }
      return response.json();
    })
    .then((data) => {
      setState(data);
    })
    .catch((error) => {
      notificationDispatch({
        type: 'ADD_NOTIFICATION',
        payload: {
          id: v4(),
          type: 'error',
          msg: 'Loading failed',
        },
      });
      console.error('Error:', error);
    })
    .finally(() => {
      loaderDispatch({
        type: 'HIDE_LOADER',
      });
    });
}
export const RowDetailsEye = ({ url, requestBody, columnName, title, rowData, refreshData }: rowEyetPropsType) => {
  const { loaderDispatch, notificationDispatch } = useContext(NotificationContext);
  const [tableRowData, setTableRowData] = useState([]);
  const [showRow, setShowRow] = useState(false);

  return (
    <>
      {showRow && tableRowData.length > 0 && <EyeModal title={title} tableRowData={tableRowData} onClose={() => setShowRow(false)} />}
      <div className="flex justify-center">
        {/* {div is necessary for aligning the component to center in td, since div takes the full width of td} */}
        <button
          test-id="eye-button"
          className="flex justify-center items-center cursor-pointer"
          title="click to show row details"
          onClick={() => {
            setShowRow(true);
            fetchRowData(url, requestBody, setTableRowData, loaderDispatch, notificationDispatch);
          }}
        >
          <svg
            className="h-6 w-6"
            clipRule="evenodd"
            fillRule="evenodd"
            strokeLinejoin="round"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              fill={`${
                title.toUpperCase() == 'ASSET DETAILS'
                  ? rowData['Action'] == null || rowData['Action'] == ''
                    ? '#22c55e'
                    : '#1d4ed8'
                  : 'currentcolor'
              } `}
              d="m11.998 5c-4.078 0-7.742 3.093-9.853 6.483-.096.159-.145.338-.145.517s.048.358.144.517c2.112 3.39 5.776 6.483 9.854 6.483 4.143 0 7.796-3.09 9.864-6.493.092-.156.138-.332.138-.507s-.046-.351-.138-.507c-2.068-3.403-5.721-6.493-9.864-6.493zm.002 3c2.208 0 4 1.792 4 4s-1.792 4-4 4-4-1.792-4-4 1.792-4 4-4zm0 1.5c1.38 0 2.5 1.12 2.5 2.5s-1.12 2.5-2.5 2.5-2.5-1.12-2.5-2.5 1.12-2.5 2.5-2.5z"
              fillRule="nonzero"
            />
          </svg>
        </button>
      </div>
    </>
  );
};

export const CategoryIdLink = ({ columnName, rowData, refreshData }: columnComponentPropsType) => {
  return (
    <Link
      href={`/assets-dashboard/assets-list/category/${rowData[columnName]}`}
      className="text-blue-700 dark:text-blue-500 underline tabitem "
    >
      {rowData[columnName]}
    </Link>
  );
};

export const ServiceIdButton = ({ columnName, rowData, refreshData }: columnComponentPropsType) => {
  const { appState } = useContext(ApplicationContext);
  const { loaderDispatch, notificationDispatch } = useContext(NotificationContext);
  const [FormModal, setFormModal] = useState({
    title: '',
    display: false,
    formName: '',
    formData: {},
    httpMethodType: '',
    mode: '',
  });
  return (
    <>
      {FormModal.display && <AssetFormModal FormModal={FormModal} setFormModal={setFormModal} refreshData={refreshData} />}

      <button
        className="text-blue-700 dark:text-blue-500 underline text-center tabitem cursor-pointer "
        title={rowData[columnName]}
        onClick={() => {
          loaderDispatch({
            type: 'SHOW_LOADER',
            id: v4(),
          });
          fetch((process.env.NEXT_PUBLIC_SUBPATH ?? '') + `/api/assets/service-request-row-details`, {
            method: 'POST',
            body: JSON.stringify({ serviceId: rowData['Service Id'] }),
          })
            .then((response) => {
              if (!response.ok) {
                const err = new Error('HTTP status code: ' + response.status);
                throw err;
              }

              return response.json();
            })
            .then((data) => {
              setFormModal({
                ...FormModal,
                title: 'Edit Service Request',
                display: true,
                formName: 'new-service-request',
                formData: {
                  ...data[0],
                },
                httpMethodType: 'PUT',
                mode: 'edit',
              });
            })
            .catch((error) => {
              notificationDispatch({
                type: 'ADD_NOTIFICATION',
                payload: {
                  id: v4(),
                  type: 'error',
                  msg: 'service request edition failed',
                },
              });
              console.log(error);
            })
            .finally(() => {
              loaderDispatch({
                type: 'HIDE_LOADER',
              });
            });
        }}
      >
        {rowData[columnName]}
      </button>
    </>
  );
};

export const AssetIdButton = ({ columnName, rowData, refreshData }: columnComponentPropsType) => {
  const { appState } = useContext(ApplicationContext);
  const { loaderDispatch, notificationDispatch } = useContext(NotificationContext);
  const [FormModal, setFormModal] = useState({
    title: '',
    display: false,
    formName: '',
    formData: {},
    httpMethodType: '',
    mode: '',
  });
  function handleClick() {
    loaderDispatch({
      type: 'SHOW_LOADER',
      id: v4(),
    });
    fetch((process.env.NEXT_PUBLIC_SUBPATH ?? '') + `/api/assets/asset-details`, {
      method: 'POST',
      body: JSON.stringify({ assetId: rowData['asset id'], type: 'Edit' }),
    })
      .then((response) => {
        if (!response.ok) {
          const err = new Error('HTTP status code: ' + response.status);
          throw err;
        }

        return response.json();
      })
      .then((data) => {
        const temp = data[0];
        const comments = temp['comments']?.split(':');
        temp['comments'] = comments?.[comments?.length - 1];
        setFormModal({
          ...FormModal,
          title: 'Edit Asset',
          display: true,
          formName: 'create-asset',
          formData: {
            ...temp,
            ...JSON.parse(temp['notes']),
            ['allocated']: temp['issued_to'] ? true : false,
            ['employee_name']: appState.username,
            ['createdBy']: appState.email,
            ['asset id']: rowData['asset id'],
          },
          httpMethodType: 'PUT',
          mode: 'edit',
        });
      })
      .catch((error) => {
        notificationDispatch({
          type: 'ADD_NOTIFICATION',
          payload: {
            id: v4(),
            type: 'error',
            msg: 'Asset edition failed',
          },
        });
        console.log(error);
      })
      .finally(() => {
        loaderDispatch({
          type: 'HIDE_LOADER',
        });
      });
  }
  return (
    <>
      {FormModal.display && <AssetFormModal FormModal={FormModal} setFormModal={setFormModal} refreshData={refreshData} />}

      <button
        className="text-blue-700 dark:text-blue-500 underline text-left tabitem md:w-44 md:overflow-hidden md:text-ellipsis cursor-pointer "
        title={rowData[columnName]}
        onClick={handleClick}
      >
        {rowData[columnName]}
      </button>
    </>
  );
};

export const ExportButton = ({ url, refreshData }: { url: string; refreshData?: () => void }) => {
  const { notificationDispatch, loaderDispatch } = useContext(NotificationContext);
  const [showModal, setShowModal] = useState(false);
  const [startAndEndDates, setStartAndEndDates] = useState({
    startDate: '',
    endDate: new Date().toISOString().slice(0, 10),
  });
  const handleDateChange = (e: any) => {
    const { name, value } = e.target;
    setStartAndEndDates({ ...startAndEndDates, [name]: value });
  };

  const onModalOkClick = (e: React.SyntheticEvent<HTMLButtonElement>) => {
    setShowModal(false);
    loaderDispatch({
      type: 'SHOW_LOADER',
      id: v4(),
    });
    fetch((process.env.NEXT_PUBLIC_SUBPATH ?? '') + url, {
      method: 'POST',
      body: JSON.stringify(startAndEndDates),
    })
      .then((response) => {
        // console.log(response.json());
        if (!response.ok) throw Error('Report Generation Failed.');
        response.blob().then((blob) => {
          const filename = response.headers.get('Content-Disposition')?.split('filename=')[1];
          const url = window.URL.createObjectURL(new Blob([blob]));
          const link = document.createElement('a');
          link.href = url;
          link.download = filename as string;
          link.click();
          setStartAndEndDates({ ...startAndEndDates, startDate: '', endDate: new Date().toISOString().slice(0, 10) });
        });
      })
      .catch(() => {
        notificationDispatch({
          type: 'ADD_NOTIFICATION',
          payload: {
            id: v4(),
            type: 'error',
            msg: 'Report Generation Failed',
          },
        });
      })
      .finally(() => {
        loaderDispatch({
          type: 'HIDE_LOADER',
        });
      });
  };
  const onExportClick = (e: React.SyntheticEvent<HTMLButtonElement>) => {
    setShowModal(true);
  };
  const onCancelClick = (e: React.SyntheticEvent<HTMLButtonElement>) => {
    setShowModal(false);
    setStartAndEndDates({ ...startAndEndDates, startDate: '', endDate: new Date().toISOString().slice(0, 10) });
  };
  return (
    <>
      <button
        onClick={onExportClick}
        className="px-2 flex gap-x-2 items-center h-9 w-9 overflow-hidden transition-[width] duration-[0.5s] bg-white hover:w-24 rounded-lg border hover:text-white border-gray-300 hover:bg-orgBlue  dark:bg-gray-800 dark:text-gray-400 dark:border-gray-600 dark:hover:text-white dark:hover:bg-orgBlue"
      >
        <div className="flex items-center">
          {/* <Image src={require('../../public/icons/export-excel.svg')} alt="Success" height="25" width="25" /> */}
          <svg className="w-5 h-5" viewBox="0 0 51 54" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path
              d="M0 25.5024V51.0049H17.3864C26.9811 51.0049 34.7727 50.8834 34.7727 50.762C34.7727 50.5798 33.3561 48.819 31.553 46.8152C29.5568 44.5685 28.3333 42.5648 28.3333 41.5933C28.3333 40.1967 28.5265 40.0753 31.553 40.0753H34.7727V35.8248V31.5744H37.9924H41.2121V21.9807V12.4476L34.5796 6.19341L28.0114 -4.27067e-05H13.9735H0V25.5024ZM33.4849 7.58998L39.6023 13.3584H33.2917H27.0455V7.58998C27.0455 4.43253 27.1099 1.82156 27.2386 1.82156C27.303 1.82156 30.1364 4.43253 33.4849 7.58998ZM18.8674 20.4019C19.8333 22.2235 20.8636 23.6201 21.1212 23.4379C21.3788 23.2558 22.3447 21.7985 23.1818 20.0983C24.5985 17.1838 24.7917 17.0016 27.1742 17.0016C30.0076 17.0016 30.072 16.9409 26.0152 22.9522C24.7917 24.7131 23.8258 26.4132 23.8258 26.7168C23.8258 27.0204 25.1136 29.2063 26.7235 31.5137C28.3333 33.8211 29.6212 35.8856 29.6212 36.0677C29.6212 36.2499 28.5265 36.432 27.2386 36.432C24.9205 36.432 24.6629 36.2499 22.9242 33.0924C21.8939 31.2708 20.928 29.7528 20.6705 29.7528C20.4773 29.7528 19.447 31.2708 18.3523 33.0924C16.5492 36.2499 16.2917 36.432 14.0379 36.432C12.6856 36.432 11.5909 36.3106 11.5909 36.1284C11.5909 35.9463 12.8788 33.9425 14.4886 31.5744C16.0985 29.2063 17.3864 27.0204 17.3864 26.6561C17.3864 26.2918 16.2273 24.1666 14.8106 21.8592C13.3939 19.5518 12.2349 17.5481 12.2349 17.3659C12.2349 17.1838 13.3295 17.0016 14.6818 17.0016C17 17.0016 17.1932 17.1838 18.8674 20.4019Z"
              fill="#18a44e"
            />
            <path
              d="M37.3485 38.193V42.4434L34.1288 42.6255L30.9091 42.8077L34 46.4509C37.9924 51.0656 41.2121 54.2838 41.4697 53.9802C41.5985 53.8588 43.8522 51.3085 46.3636 48.2725L51 42.8077L48.0378 42.6255L45.0757 42.4434V38.193V34.0033H41.2121H37.3485V38.193Z"
              fill="currentColor"
            />
          </svg>
        </div>
        <div className="whitespace-nowrap font-medium">Export</div>
      </button>

      {showModal && (
        <Dialog
          as="div"
          className={`fixed z-50 inset-0 visible`}
          open={showModal}
          onClose={() => {
            console.log('pressed outside the dialog box');
          }}
        >
          <div className='fixed inset-0 bg-black/20 backdrop-blur-sm dark:bg-slate-900/80' aria-hidden="true">
            <div className="fixed inset-0 bg-black/20 backdrop-blur-sm dark:bg-slate-900/80">
              <div className="p-3 md:p-6 fixed top-20 left-[50%] -translate-x-1/2  w-[80%] md:min-w-[40%] md:max-w-[50%] flex flex-col gap-3 md:gap-6 justify-between bg-white rounded-lg shadow-lg text-base font-semibold text-slate-900 dark:bg-slate-800 dark:text-slate-400 dark:highlight-white/5">
                <span className="">{`Are you sure you want to Export?`}</span>
                <div className="flex gap-6 flex-wrap">
                  <div className="flex flex-col gap-1">
                    <label htmlFor="start" className="text-slate-500 dark:text-slate-300 text-sm">
                      Start Date
                    </label>
                    <input
                      id="start"
                      name="startDate"
                      type="date"
                      className="md:w-full p-1.5 rounded-md border outline-none cursor-pointer dark:bg-slate-800"
                      placeholder="Select date end"
                      max={startAndEndDates.endDate}
                      onChange={handleDateChange}
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label htmlFor="end" className="text-slate-500 dark:text-slate-300 text-sm">
                      End Date
                    </label>
                    <input
                      id="end"
                      name="endDate"
                      type="date"
                      className="md:w-full p-1.5 rounded-md border outline-none cursor-pointer dark:bg-slate-800"
                      onChange={handleDateChange}
                      value={startAndEndDates.endDate}
                      min={startAndEndDates.startDate}
                      max={new Date().toISOString().slice(0, 10)}
                    />
                  </div>
                </div>
                <div className="flex flex-row justify-end gap-3">
                  <button
                    className=" h-[40px] min-w-[100px] rounded bg-orgBlue disabled:bg-gray-200 text-white disabled:text-gray-400"
                    disabled={!startAndEndDates.startDate}
                    onClick={onModalOkClick}
                  >
                    OK
                  </button>
                  <button className="h-[40px] min-w-[100px] rounded bg-orgBlue text-white" onClick={onCancelClick}>
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          </div>
        </Dialog>
      )}
    </>
  );
};

export const CreateAssetButton = ({ refreshData }: { refreshData?: () => void }) => {
  const [FormModal, setFormModal] = useState({
    title: '',
    display: false,
    formName: '',
    formData: {},
    httpMethodType: '',
    mode: '',
  });
  const { appState } = useContext(ApplicationContext);
  return (
    <>
      {FormModal.display && <AssetFormModal FormModal={FormModal} setFormModal={setFormModal} refreshData={refreshData} />}

      <div className="flex">
        <button
          className="px-[0.4rem] flex gap-x-2.5 items-center h-9 w-9 overflow-hidden transition-[width] ease-in-out duration-[0.5s] bg-white hover:w-40 hover:bg-orgBlue hover:text-white rounded-lg border border-gray-300  dark:bg-gray-800 dark:text-gray-400 dark:border-gray-600 dark:hover:border-orgBlue dark:hover:text-white dark:hover:bg-orgBlue"
          onClick={() =>
            setFormModal({
              ...FormModal,
              title: 'Create Asset ',
              display: true,
              formData: {},
              formName: 'create-asset',
              httpMethodType: 'POST',
              mode: 'create',
            })
          }
        >
          <div className="flex items-center">
            <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
              <path
                clipRule="evenodd"
                fillRule="evenodd"
                d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z"
              />
            </svg>
          </div>
          <div className="whitespace-nowrap font-medium">Add new Asset</div>
        </button>
      </div>
    </>
  );
};

export const PendingAssetCategoryButton = ({ refreshData }: { refreshData?: () => void }) => {
  return (
    <>
      <Link href={'/assets-dashboard/pending-asset-categories'}>
        <div className="px-[0.4rem] flex gap-x-2 items-center h-9 w-9 overflow-hidden transition-[width] duration-[0.5s] bg-white hover:w-48 hover:bg-orgBlue hover:text-white rounded-lg border border-gray-300 dark:bg-gray-800 dark:text-gray-400 dark:border-gray-600 dark:hover:border-orgBlue dark:hover:text-white dark:hover:bg-orgBlue">
          <div className="flex items-center">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fillRule="evenodd"
              clipRule="evenodd"
              viewBox="0 0 502 511.82"
              className="w-5 h-5"
              fill="currentColor"
            >
              <path
                fillRule="nonzero"
                d="M279.75 471.21c14.34-1.9 25.67 12.12 20.81 25.75-2.54 6.91-8.44 11.76-15.76 12.73a260.727 260.727 0 0 1-50.81 1.54c-62.52-4.21-118.77-31.3-160.44-72.97C28.11 392.82 0 330.04 0 260.71 0 191.37 28.11 128.6 73.55 83.16S181.76 9.61 251.1 9.61c24.04 0 47.47 3.46 69.8 9.91a249.124 249.124 0 0 1 52.61 21.97l-4.95-12.96c-4.13-10.86 1.32-23.01 12.17-27.15 10.86-4.13 23.01 1.32 27.15 12.18L428.8 68.3a21.39 21.39 0 0 1 1.36 6.5c1.64 10.2-4.47 20.31-14.63 23.39l-56.03 17.14c-11.09 3.36-22.8-2.9-26.16-13.98-3.36-11.08 2.9-22.8 13.98-26.16l4.61-1.41a210.71 210.71 0 0 0-41.8-17.12c-18.57-5.36-38.37-8.24-59.03-8.24-58.62 0-111.7 23.76-150.11 62.18-38.42 38.41-62.18 91.48-62.18 150.11 0 58.62 23.76 111.69 62.18 150.11 34.81 34.81 81.66 57.59 133.77 61.55 14.9 1.13 30.23.76 44.99-1.16zm-67.09-312.63c0-10.71 8.69-19.4 19.41-19.4 10.71 0 19.4 8.69 19.4 19.4V276.7l80.85 35.54c9.8 4.31 14.24 15.75 9.93 25.55-4.31 9.79-15.75 14.24-25.55 9.93l-91.46-40.2c-7.35-2.77-12.58-9.86-12.58-18.17V158.58zm134.7 291.89c-15.62 7.99-13.54 30.9 3.29 35.93 4.87 1.38 9.72.96 14.26-1.31 12.52-6.29 24.54-13.7 35.81-22.02 5.5-4.1 8.36-10.56 7.77-17.39-1.5-15.09-18.68-22.74-30.89-13.78a208.144 208.144 0 0 1-30.24 18.57zm79.16-69.55c-8.84 13.18 1.09 30.9 16.97 30.2 6.21-.33 11.77-3.37 15.25-8.57 7.86-11.66 14.65-23.87 20.47-36.67 5.61-12.64-3.13-26.8-16.96-27.39-7.93-.26-15.11 4.17-18.41 11.4-4.93 10.85-10.66 21.15-17.32 31.03zm35.66-99.52c-.7 7.62 3 14.76 9.59 18.63 12.36 7.02 27.6-.84 29.05-14.97 1.33-14.02 1.54-27.9.58-41.95-.48-6.75-4.38-12.7-10.38-15.85-13.46-6.98-29.41 3.46-28.34 18.57.82 11.92.63 23.67-.5 35.57zM446.1 177.02c4.35 10.03 16.02 14.54 25.95 9.96 9.57-4.4 13.86-15.61 9.71-25.29-5.5-12.89-12.12-25.28-19.69-37.08-9.51-14.62-31.89-10.36-35.35 6.75-.95 5.03-.05 9.94 2.72 14.27 6.42 10.02 12 20.44 16.66 31.39z"
              />
            </svg>
          </div>
          <div className="whitespace-nowrap font-medium">Pending Categories </div>
        </div>
      </Link>
    </>
  );
};

function renderPendingAssetCategoryButton() {
  const PendingAssetCategoriesLink = withUserPermissions(PendingAssetCategoryButton, false, INDIVIDUAL_ELEMENTS.PendingAssetCategoriesLink);
  return <PendingAssetCategoriesLink />;
}

export const CreateAssetCategoryButton = ({ refreshData }: { refreshData?: () => void }) => {
  const { appState } = useContext(ApplicationContext);
  const [FormModal, setFormModal] = useState({
    title: '',
    display: false,
    formName: '',
    formData: {},
    httpMethodType: '',
    mode: '',
  });

  return (
    <>
      {FormModal.display && <AssetFormModal FormModal={FormModal} setFormModal={setFormModal} refreshData={refreshData} />}
      <div className="flex">
        <button
          className="px-[0.4rem] flex gap-x-2 items-center h-9 w-9 overflow-hidden transition-[width] ease-in-out duration-[0.5s] bg-white hover:w-[11.5rem] hover:bg-orgBlue hover:text-white rounded-lg border border-gray-300  dark:bg-gray-800 dark:text-gray-400 dark:border-gray-600 dark:hover:border-orgBlue dark:hover:text-white dark:hover:bg-orgBlue"
          onClick={() =>
            setFormModal({
              ...FormModal,
              title: 'Create Asset Category',
              display: true,
              formName: 'create-asset-category',
              formData: {},
              httpMethodType: 'POST',
              mode: 'create',
            })
          }
        >
          <div className="flex items-center">
            <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
              <path
                clipRule="evenodd"
                fillRule="evenodd"
                d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z"
              />
            </svg>
          </div>
          <div className="font-semibold whitespace-nowrap">Add new Category</div>
        </button>
      </div>
    </>
  );
};

export const AddAction = ({ columnName, rowData, refreshData }: columnComponentPropsType) => {
  const { appState } = useContext(ApplicationContext);
  const { loaderDispatch, notificationDispatch } = useContext(NotificationContext);
  const [FormModal, setFormModal] = useState({
    title: '',
    display: false,
    formName: '',
    formData: {},
    httpMethodType: '',
    mode: '',
  });

  return (
    <>
      {FormModal.display && <AssetFormModal FormModal={FormModal} setFormModal={setFormModal} refreshData={refreshData} />}
      <div className="flex justify-center">
        <button
          className="flex items-center"
          onClick={() => {
            loaderDispatch({
              type: 'SHOW_LOADER',
              id: v4(),
            });
            fetch((process.env.NEXT_PUBLIC_SUBPATH ?? '') + `/api/assets/asset-category-details`, {
              method: 'POST',
              body: JSON.stringify({ assetCategoryId: rowData['category id'] }),
            })
              .then((response) => {
                if (!response.ok) {
                  const err = new Error('HTTP status code: ' + response.status);
                  throw err;
                }

                return response.json();
              })
              .then((data) => {
                setFormModal({
                  title: 'Create Asset ',
                  display: true,
                  formData: { ...data[0] },
                  formName: 'create-asset',
                  httpMethodType: 'POST',
                  mode: 'edit-create',
                });
              })
              .catch((error) => {
                notificationDispatch({
                  type: 'ADD_NOTIFICATION',
                  payload: {
                    id: v4(),
                    type: 'error',
                    msg: 'Create Asset failed',
                  },
                });
                console.log(error);
              })
              .finally(() => {
                loaderDispatch({
                  type: 'HIDE_LOADER',
                });
              });
          }}
        >
          <Icon name={'plusIcon'} />
        </button>
      </div>
    </>
  );
};

export const AssetAllocate = ({ columnName, rowData, refreshData }: columnComponentPropsType) => {
  const [FormModal, setFormModal] = useState({
    title: '',
    display: false,
    formName: '',
    formData: {},
    httpMethodType: '',
    mode: '',
  });

  return (
    <>
      {FormModal.display && <AssetFormModal FormModal={FormModal} setFormModal={setFormModal} refreshData={refreshData} />}
      {rowData[columnName] === null || rowData[columnName] === '' ? (
        <div className="flex md:justify-center md:items-center">
          <button
            title="Allocate Asset"
            className="flex items-center"
            onClick={() => {
              setFormModal({
                title: 'Asset Allocation',
                display: true,
                formData: rowData,
                formName: 'asset-allocation',
                httpMethodType: 'POST',
                mode: 'edit-create',
              });
            }}
          >
            <Icon name={'allocateAsset'} />
          </button>
        </div>
      ) : (
        <div className="flex md:justify-center ">
          <Link href={`/employee-assets/${rowData[columnName]}`}>
            <div title="Employee Assets" className="flex justify-center">
              <Icon name={'employeeAssetsCard'} />
            </div>
          </Link>
        </div>
      )}
    </>
  );
};

export const ActionMenuAssetCategories = ({ columnName, rowData, refreshData }: columnComponentPropsType) => {
  const { loaderDispatch, notificationDispatch } = useContext(NotificationContext);
  const { appState } = useContext(ApplicationContext);
  const [comment, setComment] = useState('');
  const [FormModal, setFormModal] = useState({
    title: '',
    display: false,
    formName: '',
    formData: {},
    httpMethodType: '',
    mode: '',
  });
  const [modalStatus, setmodalStatus] = useState({
    title: '',
    display: false,
    showTextArea: false,
    showCancelButton: false,
    delete: false,
  });

  function onCancelClick() {
    setmodalStatus({ ...modalStatus, display: false });
  }

  function onOkClick() {
    if (modalStatus?.delete) {
      loaderDispatch({
        type: 'SHOW_LOADER',
        id: v4(),
      });
      fetch((process.env.NEXT_PUBLIC_SUBPATH ?? '') + `/api/assets/delete-asset-category`, {
        method: 'POST',
        body: JSON.stringify({ categoryId: rowData['category id'], comment: comment }),
      })
        .then((response) => {
          if (!response.ok) {
            const err = new Error('HTTP status code: ' + response.status);
            throw err;
          }

          return response.json();
        })
        .then((data) => {
          notificationDispatch({
            type: 'ADD_NOTIFICATION',
            payload: {
              id: v4(),
              type: 'success',
              msg: 'Category deleted successfully',
            },
          });
        })
        .catch((error) => {
          notificationDispatch({
            type: 'ADD_NOTIFICATION',
            payload: {
              id: v4(),
              type: 'error',
              msg: 'Category deletion failed',
            },
          });
          console.error('Error:', error);
        })
        .finally(() => {
          refreshData?.();
          loaderDispatch({
            type: 'HIDE_LOADER',
          });
        });
    }
    setmodalStatus({ ...modalStatus, display: false });
  }

  return (
    <div className="flex justify-center">
      {
        <ConfirmationDialog
          open={modalStatus?.display}
          title={modalStatus?.title}
          showTextArea={modalStatus.showTextArea}
          textAreaName={'Comment'}
          textAreaRows={2}
          textAreaAutoFocus={true}
          textAreaPlaceholder={'Comment...'}
          onTextChange={(text) => {
            setComment(text);
          }}
          showOkButton={true}
          showCancelButton={modalStatus?.showCancelButton}
          onCancelClick={onCancelClick}
          onOkClick={onOkClick}
        />
      }
      {FormModal.display && <AssetFormModal FormModal={FormModal} setFormModal={setFormModal} refreshData={refreshData} />}
      <Popover
        content={
          <div className="flex flex-col gap-y-1 p-1 bg-white dark:bg-slate-700 min-w-20">
            <button
              className="px-2 py-1 text-left hover:border-transparent hover:rounded hover:bg-orgBlue-light dark:hover:bg-slate-500 hover:shadow"
              onClick={() => {
                loaderDispatch({
                  type: 'SHOW_LOADER',
                  id: v4(),
                });
                fetch((process.env.NEXT_PUBLIC_SUBPATH ?? '') + `/api/assets/category-edit-status`, {
                  method: 'POST',
                  body: JSON.stringify({ categoryId: rowData['category id'] }),
                })
                  .then((response) => {
                    if (!response.ok) {
                      const err = new Error('HTTP status code: ' + response.status);
                      throw err;
                    }

                    return response.json();
                  })
                  .then((data) => {
                    const temp = data[0];
                    if (temp?.['status'] == 0) {
                      setmodalStatus({
                        ...modalStatus,
                        display: true,
                        title: 'Sorry, you cannot EDIT this category as it is linked with Assets',
                        showTextArea: false,
                        showCancelButton: false,
                        delete: false,
                      });
                    } else {
                      setFormModal({
                        ...FormModal,
                        title: 'Edit Asset Category',
                        display: true,
                        formName: 'create-asset-category',
                        formData: { ...data[0], ['category id']: rowData['category id'] },
                        httpMethodType: 'PUT',
                        mode: 'edit',
                      });
                    }
                  })
                  .catch((error) => {
                    notificationDispatch({
                      type: 'ADD_NOTIFICATION',
                      payload: {
                        id: v4(),
                        type: 'error',
                        msg: 'Catgory edited failed',
                      },
                    });
                    console.error('Error:', error);
                  })
                  .finally(() => {
                    loaderDispatch({
                      type: 'HIDE_LOADER',
                    });
                  });
                // setIsDisplay(!isDisplay);
              }}
            >
              Edit
            </button>
            <button
              className="px-2 py-1 text-left hover:border-transparent hover:rounded hover:bg-orgBlue-light dark:hover:bg-slate-500 hover:shadow"
              onClick={() => {
                setFormModal({
                  ...FormModal,
                  title: 'Copy Asset Category',
                  display: true,
                  formName: 'create-asset-category',
                  formData: { ...rowData },
                  httpMethodType: 'POST',
                  mode: 'edit-create',
                });
              }}
            >
              Copy
            </button>
            <button
              className="px-2 py-1 text-left hover:border-transparent hover:rounded hover:bg-orgBlue-light dark:hover:bg-slate-500 hover:shadow"
              onClick={() => {
                loaderDispatch({
                  type: 'SHOW_LOADER',
                  id: v4(),
                });
                fetch((process.env.NEXT_PUBLIC_SUBPATH ?? '') + `/api/assets/category-edit-status`, {
                  method: 'POST',
                  body: JSON.stringify({ categoryId: rowData['category id'] }),
                })
                  .then((response) => {
                    if (!response.ok) {
                      const err = new Error('HTTP status code: ' + response.status);
                      throw err;
                    }

                    return response.json();
                  })
                  .then((data) => {
                    const temp = data[0];
                    if (temp?.['status'] == 0) {
                      setmodalStatus({
                        ...modalStatus,
                        display: true,
                        title: 'Sorry, you cannot DELETE this category as it is linked with Assets',
                        showTextArea: false,
                        showCancelButton: false,
                        delete: false,
                      });
                    } else {
                      setmodalStatus({
                        ...modalStatus,
                        display: true,
                        title: 'Are you sure you want to DELETE the Asset Category ?',
                        showTextArea: true,
                        showCancelButton: true,
                        delete: true,
                      });
                    }
                  })
                  .catch((error) => {
                    notificationDispatch({
                      type: 'ADD_NOTIFICATION',
                      payload: {
                        id: v4(),
                        type: 'error',
                        msg: 'Category edit failed',
                      },
                    });
                    console.log(error);
                  })
                  .finally(() => {
                    loaderDispatch({
                      type: 'HIDE_LOADER',
                    });
                  });
              }}
            >
              Delete
            </button>
          </div>
        }
      >
        <svg xmlns="http://www.w3.org/2000/svg" fill="currentColor" className="w-4 h-4" viewBox="0 0 16 16">
          <path d="M9.5 13a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0zm0-5a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0zm0-5a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0z" />
        </svg>
      </Popover>
    </div>
  );
};

export const ActionMenuAssetsList = ({ columnName, rowData, refreshData }: columnComponentPropsType) => {
  const { appState } = useContext(ApplicationContext);
  const { loaderDispatch, notificationDispatch } = useContext(NotificationContext);
  const [comment, setComment] = useState('');
  const [FormModal, setFormModal] = useState({
    title: '',
    display: false,
    formName: '',
    formData: {},
    httpMethodType: '',
    mode: '',
  });
  const [modalStatus, setmodalStatus] = useState({ title: '', display: false, showTextArea: false, showCancelButton: false });

  function onCancelClick() {
    setmodalStatus({ ...modalStatus, display: false });
  }

  function onOkClick() {
    if (rowData['Action'] == null || rowData['Action'] == '') {
      loaderDispatch({
        type: 'SHOW_LOADER',
        id: v4(),
      });
      fetch((process.env.NEXT_PUBLIC_SUBPATH ?? '') + `/api/assets/delete-asset`, {
        method: 'POST',
        body: JSON.stringify({ assetId: rowData['asset id'], comment: comment }),
      })
        .then((response) => {
          if (!response.ok) {
            const err = new Error('HTTP status code: ' + response.status);
            throw err;
          } else
            notificationDispatch({
              type: 'ADD_NOTIFICATION',
              payload: {
                id: v4(),
                type: 'success',
                msg: 'Asset deleted successfully',
              },
            });
        })
        .catch((error) => {
          notificationDispatch({
            type: 'ADD_NOTIFICATION',
            payload: {
              id: v4(),
              type: 'error',
              msg: 'Asset delection failed',
            },
          });
          console.log(error);
        })
        .finally(() => {
          refreshData?.();
          loaderDispatch({
            type: 'HIDE_LOADER',
          });
        });
    }
    setmodalStatus({ ...modalStatus, display: false });
  }
  return (
    <div className="flex justify-center">
      {
        <ConfirmationDialog
          open={modalStatus.display}
          title={modalStatus.title}
          showTextArea={modalStatus.showTextArea}
          textAreaName={'Comment'}
          textAreaRows={2}
          textAreaAutoFocus={true}
          textAreaPlaceholder={'Comment...'}
          onTextChange={(text) => {
            setComment(text);
          }}
          showOkButton={true}
          showCancelButton={modalStatus.showCancelButton}
          onCancelClick={onCancelClick}
          onOkClick={onOkClick}
        />
      }
      {FormModal.display && <AssetFormModal FormModal={FormModal} setFormModal={setFormModal} refreshData={refreshData} />}
      <Popover
        content={
          <div className="flex flex-col gap-y-1 p-1 bg-white dark:bg-slate-700">
            <button
              className="px-2 py-1 text-left hover:border-transparent hover:rounded hover:bg-orgBlue-light dark:hover:bg-slate-500  hover:shadow"
              onClick={() => {
                loaderDispatch({
                  type: 'SHOW_LOADER',
                  id: v4(),
                });
                fetch((process.env.NEXT_PUBLIC_SUBPATH ?? '') + `/api/assets/asset-details`, {
                  method: 'POST',
                  body: JSON.stringify({ assetId: rowData['asset id'], type: 'Edit' }),
                })
                  .then((response) => {
                    if (!response.ok) {
                      const err = new Error('HTTP status code: ' + response.status);
                      throw err;
                    }

                    return response.json();
                  })
                  .then((data) => {
                    const temp = data[0];
                    const comments = temp['comments'].split(':');
                    temp['comments'] = comments[comments.length - 1];
                    setFormModal({
                      ...FormModal,
                      title: 'Edit Asset',
                      display: true,
                      formName: 'create-asset',
                      formData: {
                        ...temp,
                        ...JSON.parse(temp['notes']),
                        ['allocated']: temp['issued_to'] ? true : false,
                        ['asset id']: rowData['asset id'],
                      },
                      httpMethodType: 'PUT',
                      mode: 'edit',
                    });
                  })
                  .catch((error) => {
                    notificationDispatch({
                      type: 'ADD_NOTIFICATION',
                      payload: {
                        id: v4(),
                        type: 'error',
                        msg: 'Asset edit failed',
                      },
                    });
                    console.log(error);
                  })
                  .finally(() => {
                    loaderDispatch({
                      type: 'HIDE_LOADER',
                    });
                  });
              }}
            >
              Edit Asset
            </button>

            <button
              className="px-2 py-1 text-left hover:border-transparent hover:rounded hover:bg-orgBlue-light dark:hover:bg-slate-500 hover:shadow"
              onClick={() => {
                loaderDispatch({
                  type: 'SHOW_LOADER',
                  id: v4(),
                });
                fetch((process.env.NEXT_PUBLIC_SUBPATH ?? '') + `/api/assets/asset-service-request-details`, {
                  method: 'POST',
                  body: JSON.stringify({ assetId: rowData['asset id'] }),
                })
                  .then((response) => {
                    if (!response.ok) {
                      const err = new Error('HTTP status code: ' + response.status);
                      throw err;
                    }

                    return response.json();
                  })
                  .then((data) => {
                    setFormModal({
                      ...FormModal,
                      title: 'Service Request',
                      display: true,
                      formName: 'new-service-request',
                      formData: {
                        ...data[0],
                        ['employee_name']: appState.username,
                        ['asset id']: rowData['asset id'],
                      },
                      httpMethodType: 'POST',
                      mode: 'edit-create',
                    });
                  })
                  .catch((error) => {
                    notificationDispatch({
                      type: 'ADD_NOTIFICATION',
                      payload: {
                        id: v4(),
                        type: 'error',
                        msg: 'Service request details load failed',
                      },
                    });
                    console.log(error);
                  })
                  .finally(() => {
                    loaderDispatch({
                      type: 'HIDE_LOADER',
                    });
                  });
              }}
            >
              Add Service Request
            </button>
            <Link
              href={{
                pathname: '/assets-dashboard/service-requests',
                query: { assetId: rowData['asset id'] },
              }}
              className="px-2 py-1 text-left font-normal hover:border-transparent hover:rounded hover:bg-orgBlue-light dark:hover:bg-slate-500 hover:shadow"
            >
              Asset Service Requests
            </Link>

            <Link
              href={`/asset-history/${rowData['asset id']}`}
              className="px-2 py-1 text-left font-normal hover:border-transparent hover:rounded hover:bg-orgBlue-light dark:hover:bg-slate-500 hover:shadow"
            >
              Asset History
            </Link>
            <button
              className="px-2 py-1 text-left hover:border-transparent hover:rounded hover:bg-orgBlue-light dark:hover:bg-slate-500 hover:shadow"
              onClick={
                () => {
                  if (rowData['Action'] == null || rowData['Action'] == '') {
                    setmodalStatus({
                      display: true,
                      title: 'Are you sure you want to DELETE the Asset?',
                      showTextArea: true,
                      showCancelButton: true,
                    });
                  } else {
                    setmodalStatus({
                      display: true,
                      title: 'Sorry, you cannot DELETE this Asset as it is Allocated',
                      showTextArea: false,
                      showCancelButton: false,
                    });
                  }
                }
                //handleDelete
              }
            >
              Delete Asset
            </button>
          </div>
        }
      >
        <svg xmlns="http://www.w3.org/2000/svg" fill="currentColor" className="w-4 h-4" viewBox="0 0 16 16">
          <path d="M9.5 13a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0zm0-5a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0zm0-5a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0z" />
        </svg>
      </Popover>
    </div>
  );
};

export const AssetFormModal = ({
  FormModal,
  setFormModal,
  refreshData,
}: {
  FormModal: FormModalType;
  setFormModal: any;
  refreshData?: () => void;
}) => {
  const [formResponse, setFormResponse] = useState<objectType | undefined>();
  const { loaderDispatch, notificationDispatch } = useContext(NotificationContext);
  const [showModal, setShowModal] = useState(false);
  const [details, setDetails] = useState([]);
  function onSave(values: objectType) {
    let url;
    if (FormModal.httpMethodType == 'PUT') {
      url = formElements[FormModal?.formName].onUpdate_URL;
    } else if (FormModal.httpMethodType == 'POST') {
      url = formElements[FormModal?.formName].onSubmit_URL;
    }
    const str = url.split('-').join(' ').split('/');
    const lastItem = str[str.length - 1];

    const notificationMessage = lastItem.charAt(0).toUpperCase() + lastItem.slice(1);

    values = { ...FormModal.formData, ...values };
    loaderDispatch({
      type: 'SHOW_LOADER',
      id: v4(),
    });
    fetch((process.env.NEXT_PUBLIC_SUBPATH ?? '') + `${url}`, {
      method: `${FormModal.httpMethodType}`,
      body: JSON.stringify({ formData: values }),
    })
      .then((response) => {
        if (!response.ok) {
          const err = new Error('HTTP status code: ' + response.status);
          throw err;
        }

        return response.json();
      })
      .then((res) => {
        setFormResponse(res[0]);
        if (res.length == 0) setFormModal({ title: '', display: false, formName: '', formData: {}, httpMethodType: '' });
        if (res[0]?.Status == 0) {
          notificationDispatch({
            type: 'ADD_NOTIFICATION',
            payload: {
              id: v4(),
              type: 'warning',
              msg: `${res[0]?.Message}`,
            },
          });
        } else {
          notificationDispatch({
            type: 'ADD_NOTIFICATION',
            payload: {
              id: v4(),
              type: 'success',
              msg: `${notificationMessage} successful`,
            },
          });
        }
      })
      .catch((error) => {
        notificationDispatch({
          type: 'ADD_NOTIFICATION',
          payload: {
            id: v4(),
            type: 'error',
            msg: `${notificationMessage} failed`,
          },
        });
        console.log(error);
      })
      .finally(() => {
        refreshData?.();
        loaderDispatch({
          type: 'HIDE_LOADER',
        });
      });
    FormModal.mode == 'edit' ? setFormModal({ title: '', display: false, formName: '', formData: {}, httpMethodType: '' }) : null;
  }
  function onCancel() {
    setFormModal({ title: '', display: false, formName: '', formData: {}, httpMethodType: '' });
    setFormResponse(undefined);
  }

  return (
    <>
      {FormModal?.display && (
        <DynamicFormModal
          title={formResponse?.['Status'] == 1 ? '' : FormModal.title}
          isOpen={FormModal.display}
          onCancel={onCancel}
          children={
            formElements[FormModal?.formName]?.isMultistep ? (
              <MultiStepForm
                form={formElements[FormModal?.formName]?.form}
                formName={FormModal?.formName}
                formValues={FormModal.formData}
                isEditMode={FormModal.mode == 'edit' || FormModal.mode == 'edit-create' ? true : false}
                isCreateMode={FormModal.mode == 'create' || FormModal.mode == 'edit-create' ? true : false}
                formResponse={formResponse}
                setFormModal={setFormModal}
                onSave={(values) => onSave(values)}
                onCancel={onCancel}
              />
            ) : formResponse?.['Status'] == 1 ? (
              <>
                {showModal && details.length > 0 && (
                  <EyeModal
                    title={'Category Details'}
                    tableRowData={details}
                    onClose={() => setFormModal({ title: '', display: false, formName: '', formData: {}, httpMethodType: '' })}
                  />
                )}
                <div className="flex flex-col text-center items-center justify-center py-7 text-gray-500">
                  <div className="">
                    <Icon name={'successSvgEdited'} />
                  </div>
                  <div className="text-xl">
                    <span className="">
                      {formResponse['Message']}
                      <span
                        className="font-bold text-blue-700 cursor-pointer underline"
                        onClick={() => {
                          const requestBody = {
                            method: 'POST',
                            body: JSON.stringify({ assetCategoryId: formResponse['Id'] }),
                          };
                          fetchRowData('/api/assets/asset-category-details', requestBody, setDetails, loaderDispatch, notificationDispatch);
                          setShowModal(true);
                        }}
                      >
                        {' '}
                        {formResponse['Id']}
                      </span>
                    </span>
                  </div>
                </div>
              </>
            ) : (
              <DynamicForms
                formElements={formElements[FormModal?.formName]?.form}
                formName={FormModal?.formName}
                initialValues={getInitialValues(formElements[FormModal?.formName]?.form, FormModal.formData)}
                isEditMode={FormModal.mode == 'edit' || FormModal.mode == 'edit-create' ? true : false}
                isCreateMode={FormModal.mode == 'create' || FormModal.mode == 'edit-create' ? true : false}
                isMultiStepForm={false}
                onSave={(values) => onSave(values)}
                onCancel={onCancel}
              />
            )
          }
        />
      )}
    </>
  );
};

export function AssetCategoryPendingCard({ rowData, refreshData }: cardPropsType) {
  return (
    <AssetCardView
      data={rowData}
      headerStartComponents={[<AssetCategoriesEye columnName="Eye" rowData={rowData} refreshData={refreshData} />]}
      footerStartComponents={[<PendingCategoryButtons columnName="Approval Status" rowData={rowData} refreshData={refreshData} />]}
      // modifyKeyValueWithComponents={{
      //   ['category id']: <CategoryIdLink columnName="category id" rowData={rowData} refreshData={refreshData} />,
      // }}
    />
  );
}

export function AssetCategoryCard({ rowData, refreshData }: cardPropsType) {
  return (
    <AssetCardView
      data={rowData}
      headerStartComponents={[<AssetCategoriesEye columnName="Eye" rowData={rowData} refreshData={refreshData} />]}
      headerEndComponents={[
        <AddAction columnName="Create Asset" rowData={rowData} refreshData={refreshData} />,
        <ActionMenuAssetCategories columnName="Action Menu" rowData={rowData} refreshData={refreshData} />,
      ]}
      modifyKeyValueWithComponents={{
        ['category id']: <CategoryIdLink columnName="category id" rowData={rowData} refreshData={refreshData} />,
      }}
    />
  );
}

export function AssetCard({ rowData, refreshData }: cardPropsType) {
  return (
    <AssetCardView
      data={rowData}
      headerStartComponents={[<AssetListEye columnName="Eye" rowData={rowData} refreshData={refreshData} />]}
      headerEndComponents={[<ActionMenuAssetsList columnName="Action Menu" rowData={rowData} refreshData={refreshData} />]}
      modifyKeyValueWithComponents={{
        ['Action']: <AssetAllocate columnName="Action" rowData={rowData} refreshData={refreshData} />,
        ['asset id']: <AssetIdButton columnName="asset id" rowData={rowData} refreshData={refreshData} />,
      }}
    />
  );
}
export function ServiceRequestsCard({ rowData, refreshData }: cardPropsType) {
  return <AssetCardView data={rowData} />;
}

const AssetsDashboard = () => {
  const [data, setData] = useState<{ tableData: [] | { [key: string]: any }[] | undefined; totalRowsCount: number }>();
  const router = useRouter();
  const param = router.query.slug as string;
  const assetId = router.query.assetId;
  const [isError, setIsError] = useState(false);
  const { loaderDispatch, notificationDispatch } = useContext(NotificationContext);

  function getPageTitle(params: string) {
    const pageTitle = `${params} `;
    switch (params) {
      case 'assets-list':
        return 'Assets';
      case 'asset-categories-list':
        return 'Asset Categories';
      case 'service-requests':
        return 'Asset Service Requests';
      case 'pending-asset-categories':
        return 'Pending Asset Categories';
      default:
        return pageTitle;
    }
  }

  function noDataText(params: string) {
    switch (params) {
      case 'assets-list':
        return 'No Assets';
      case 'asset-categories-list':
        return 'No Asset Categories';
      case 'service-requests':
        return 'No Service Requests';
      case 'pending-asset-categories':
        return 'No Asset Categories Pending';
      default:
        return 'No Data';
    }
  }

  function renderTable(params: string) {
    switch (params) {
      case 'assets-list':
        return (
          <DynamicGrid
            data={data?.tableData}
            titleBarComponents={[
              { component: CreateAssetButton, position: 'end' },
              {
                component: ({ refreshData }: { refreshData?: () => void }) => (
                  <ExportButton url={'/api/assets/assets-download-report'} refreshData={refreshData} />
                ),
                position: 'end',
              },
            ]}
            customColumns={{
              RowDetailsEye: {
                cellRenderer: AssetListEye,
                width: '50px',
                showColumnName: false,
                sortable: false,
                position: 'start',
              },
              ['Action']: {
                cellRenderer: AssetAllocate,
                width: '120px',
                position: 'end',
              },
              ActionMenu: {
                cellRenderer: ActionMenuAssetsList,
                width: '50px',
                position: 'end',
                sortable: false,
                showColumnName: false,
              },
              ['asset id']: { cellRenderer: AssetIdButton, position: 'start', alignColumn: 'left' },
            }}
            cardView={AssetCard}
            totalRowsCount={data?.totalRowsCount || 0}
            onGridFiltersApply={getGridDataAndDataCount}
            noDataComponent={NoData}
          />
        );
      case 'asset-categories-list':
        return (
          <DynamicGrid
            data={data?.tableData}
            titleBarComponents={[
              { component: CreateAssetCategoryButton, position: 'end' },
              { component: renderPendingAssetCategoryButton, position: 'end' },
            ]}
            customColumns={{
              RowDetailsEye: {
                cellRenderer: AssetCategoriesEye,
                width: '50px',
                showColumnName: false,
                sortable: false,
                position: 'start',
              },
              Action: { cellRenderer: AddAction, sortable: false, position: 'end', width: '100px' },
              ActionMenu: {
                cellRenderer: ActionMenuAssetCategories,
                position: 'end',
                showColumnName: false,
                sortable: false,
                width: '50px',
              },
              ['category id']: { cellRenderer: CategoryIdLink, position: 'start' },
            }}
            cardView={AssetCategoryCard}
            totalRowsCount={data?.totalRowsCount || 0}
            onGridFiltersApply={getGridDataAndDataCount}
            noDataComponent={NoData}
          />
        );
      case 'pending-asset-categories':
        return (
          <DynamicGrid
            gridName={getPageTitle(params)}
            data={data?.tableData}
            customColumns={{
              RowDetailsEye: {
                cellRenderer: AssetCategoriesEye,
                width: '50px',
                showColumnName: false,
                sortable: false,
                position: 'start',
              },
              ['Approval Status']: { cellRenderer: PendingCategoryButtons, sortable: false, position: 'end', width: '200px' },
            }}
            cardView={AssetCategoryPendingCard}
            totalRowsCount={data?.totalRowsCount || 0}
            onGridFiltersApply={getGridDataAndDataCount}
            noDataComponent={NoData}
          />
        );
      case 'service-requests':
        return (
          <DynamicGrid
            // gridName={getPageTitle(params)}
            titleBarComponents={[
              { component: () => <div></div>, position: 'start' },
              {
                component: ({ refreshData }: { refreshData?: () => void }) => (
                  <ExportButton url={'/api/assets/service-requests-download-report'} refreshData={refreshData} />
                ),
                position: 'end',
              },
            ]}
            customColumns={{
              ['Service Id']: { cellRenderer: ServiceIdButton, position: 'start', alignColumn: 'center' },
            }}
            data={data?.tableData}
            cardView={ServiceRequestsCard}
            totalRowsCount={data?.totalRowsCount || 0}
            onGridFiltersApply={getGridDataAndDataCount}
            noDataComponent={NoData}
          />
        );
      default:
        return (
          <DynamicGrid
            gridName={getPageTitle(params)}
            data={data?.tableData}
            totalRowsCount={data?.totalRowsCount || 0}
            onGridFiltersApply={getGridDataAndDataCount}
          />
        );
    }
  }
  function getGridDataAndDataCount(currentPage: number, rowsperPage: number, field: string, order: string, searchString: string) {
    loaderDispatch({
      type: 'SHOW_LOADER',
      id: v4(),
    });
    fetch((process.env.NEXT_PUBLIC_SUBPATH ?? '') + `/api/assets/${assetId ? `${param}/${assetId}` : param}`, {
      method: 'POST',
      body: JSON.stringify({
        sortColumn: field,
        sortOrder: order,
        rowStart: rowsperPage * (currentPage - 1),
        noOfRows: rowsperPage,
        searchString: searchString,
      }),
    })
      .then((response) => {
        if (!response.ok) {
          // create error object and reject if not a 2xx response code
          const err = new Error('HTTP status code: ' + response.status);
          // err.response = response;
          // err.status = response.status;
          throw err;
        }
        return response.json();
      })
      .then((data) => {
        const lastItem = data[data.length - 1];
        const rowsData = data.slice(0, -1);
        setData({ tableData: rowsData, totalRowsCount: lastItem['Total Rows'] });
      })
      .catch((error) => {
        notificationDispatch({
          type: 'ADD_NOTIFICATION',
          payload: {
            id: v4(),
            type: 'error',
            msg: `Loading ${param} failed`,
          },
        });
        setIsError(true);
      })
      .finally(() => {
        loaderDispatch({
          type: 'HIDE_LOADER',
        });
      });
  }

  return (
    <>
      <div className="relative flex-1 flex flex-col gap-2 self-stretch">
        <div className={`fixed z-10 w-full h-10 flex overflow-x-auto bg-orgBlue-light dark:bg-slate-700`}>
          <Link
            href={'/assets-dashboard/asset-categories-list'}
            replace
            className={`h-full flex items-center px-3 whitespace-nowrap font-semibold  ${
              param === 'asset-categories-list' && 'bg-orgBlue text-white'
            }`}
          >
            Asset Categories
          </Link>
          <Link
            href={'/assets-dashboard/assets-list'}
            replace
            className={`h-full flex items-center whitespace-nowrap font-semibold px-3 ${
              param === 'assets-list' && 'bg-orgBlue text-white'
            }`}
          >
            Assets
          </Link>
          <Link
            href={'/assets-dashboard/service-requests'}
            replace
            className={`h-full flex items-center whitespace-nowrap font-semibold px-3 ${
              param === 'service-requests' && 'bg-orgBlue text-white'
            }`}
          >
            Service Requests
          </Link>
        </div>
        {isError ? (
          <div className="grow flex flex-col justify-center text-2xl self-center font-bold m-3 capitalize">
            <pre>Oops ! something went wrong</pre>
          </div>
        ) : (
          <div className="mt-11">{renderTable(param)}</div>
        )}
      </div>
    </>
  );
};

export default withUserPermissions(AssetsDashboard, true, undefined, ASSET_MANAGEMENT_SCREENS);
