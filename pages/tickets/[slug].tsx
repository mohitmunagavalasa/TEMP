import React, { useState, useEffect, useContext, useMemo, useCallback } from 'react';
import { Dialog } from '@headlessui/react';
import { useRouter } from 'next/router';
import { v4 } from 'uuid';
import { useAuth } from 'react-oidc-context';
import { NotificationContext } from '@utils/hooks/notification';
import { ApplicationContext } from '@utils/hooks';
import withUserPermissions from '@components/withUserPermissions';
import DynamicGrid from '@components/dynamic-grid';
import Popover from '@components/popover';
import TicketCardView from '@components/ticket-card-view';
import {ConfirmationDialog} from '@components/confirmation-dialog';
import NoData from '@components/no-data';
import { APP_SCREENS, NOTIFICATION_MESSAGES, NOTIFICATION_TYPES, TICKET_STATUS } from '@utils/constants';
import { Dropdown } from '@components/dropdown';
import { departmentConverter } from '@utils/converters/department-converter';
import { FilePreviewDialog } from '@components/file-preview-dialog';

type objectType = { [key: string]: any };
type ColumnComponentPropsType = {
  columnName: string;
  rowData: objectType;
  tableCategory?: string;
  refreshData?: () => void;
};
type CardPropsType = {
  rowData: { [key: string]: any };
  refreshData?: () => void;
};
const TableCategoryStatus = {
  ASSIGNED: 'assigned',
  UNASSIGNED: 'unassigned',
  ALLOCATED: 'allocated',
  COMPLETED: 'completed',
  INACTIVE: 'inactive',
  HISTORY: 'history',
  PENDING: 'pending',
  ALL: 'all',
};

const TicketStatus = {
  TODO: 'ToDo',
  INPROGRESS: 'In-Progress',
  HOLD: 'Hold',
  COMPLETED: 'Completed',
  CANCELLED: 'Cancelled',
};

const PriorityOptions = ['High', 'Medium', 'Low'];
const priorityOptionData = [
  { priorityId: '1', displayName: 'Low' },
  { priorityId: '2', displayName: 'Medium' },
  { priorityId: '3', displayName: 'High' },
];
const editablePriorityStatus = [TicketStatus.TODO, TicketStatus.INPROGRESS, TicketStatus.HOLD];
export function PriorityText({ columnName, rowData, refreshData }: ColumnComponentPropsType) {
  if (rowData[columnName] == 1) return <div className="tabitem">High</div>;
  else if (rowData[columnName] == 2) return <div className="tabitem">Medium</div>;
  return <div className="tabitem">Low</div>;
}

export function DescriptionToggleTextButton({ columnName, rowData, refreshData }: ColumnComponentPropsType) {
  return (
    <button
      className="px-3 w-[350px] truncate tabitem"
      onClick={(e: React.SyntheticEvent<HTMLButtonElement>) => {
        (e.target as HTMLButtonElement).classList.toggle('truncate');
      }}
    >
      {rowData[columnName] != undefined ? rowData[columnName].toString() : ''}
    </button>
  );
}

// export const sendNotification = (type: 'success' | 'error', msg: string) => {
//   const { notificationDispatch, loaderDispatch } = useContext(NotificationContext);
//   notificationDispatch({
//     type: 'ADD_NOTIFICATION',
//     payload: {
//       id: v4(),
//       type: type,
//       msg: msg,
//     },
//   });
// };

export function CommentsPopover({ columnName, rowData, refreshData }: ColumnComponentPropsType) {
  function getContent(text: string) {
    if (!text) {
      return (
        <div className="p-2 dark:text-white text-black dark:bg-slate-800 bg-slate-100">
          <span>{'No Comments'}</span>
        </div>
      );
    }
    const textArray = text.split('^');
    return (
      <div className="p-2 flex flex-col gap-2 dark:text-white text-black dark:bg-slate-800 bg-slate-100">
        {textArray.map((item: string, i: number) => (
          <div key={i + item + 'comment'} className="flex flex-col gap-2">
            <span className=" text-left tabitem">{item}</span>
            {i !== textArray.length - 1 && (
              <div className="w-[90%] self-center border border-b-[1px] dark:border-slate-600 border-slate-200"></div>
            )}
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="flex justify-center items-center">
      <Popover key={columnName + rowData[columnName]} content={getContent(rowData[columnName].toString())}>
        <svg version="1.1" id="Layer_1" x="0px" y="0px" className="w-5" viewBox="0 0 512 512" enableBackground="new 0 0 512 512">
          <path
            fill="currentColor"
            opacity="1.000000"
            stroke="none"
            d="
M436.669861,35.000954 
	C443.637756,36.747925 450.342560,37.958626 456.594727,40.351761 
	C469.567352,45.317265 479.574524,54.130409 486.993317,65.879883 
	C493.529358,76.231300 497.009827,87.463280 497.007294,99.756950 
	C496.992462,172.256927 497.030762,244.756927 496.973053,317.256836 
	C496.962006,331.129547 492.106201,343.409973 483.976440,354.532013 
	C474.034393,368.133331 460.238403,375.695251 444.316681,379.793427 
	C440.720154,380.719177 436.861328,380.948303 433.122711,380.951996 
	C366.122833,381.018066 299.121918,381.162598 232.124084,380.784515 
	C224.172134,380.739624 218.036469,383.195221 211.966980,387.493225 
	C197.072296,398.040649 182.129730,408.520752 167.171921,418.978607 
	C139.915726,438.034973 112.638626,457.061432 85.344589,476.063568 
	C84.511421,476.643616 83.393333,476.814453 81.929306,477.351776 
	C81.929306,444.939667 81.929306,413.153748 81.929306,381.285187 
	C68.961098,380.218109 56.780769,377.489166 46.195736,369.998474 
	C29.332029,358.064484 18.356783,342.512726 17.021732,321.276093 
	C16.545580,313.701935 16.052723,306.111542 16.043941,298.527985 
	C15.967718,232.694778 15.661692,166.858902 16.154804,101.029297 
	C16.373589,71.821861 33.629791,48.457569 61.622566,38.360321 
	C68.197769,35.988586 75.651031,35.146748 82.702820,35.135395 
	C200.535568,34.945679 318.368713,35.000080 436.669861,35.000954 
M46.319046,93.154335 
	C45.879364,102.049614 45.035656,110.946198 45.064430,119.839966 
	C45.279217,186.236343 45.476582,252.634171 46.173332,319.026337 
	C46.300377,331.131805 53.724041,339.940704 63.804028,346.320282 
	C70.600342,350.621643 78.242302,351.820404 86.073715,351.965668 
	C94.328484,352.118805 102.588303,352.000000 111.001617,352.000000 
	C111.001617,375.568817 111.001617,398.514099 111.001617,422.127808 
	C114.711075,419.633179 118.035515,417.467407 121.288376,415.199005 
	C150.017426,395.164642 178.761200,375.151031 207.414261,355.008453 
	C210.506592,352.834595 213.522614,351.917419 217.313919,351.923340 
	C284.960144,352.028961 352.606598,352.022095 420.252930,351.956940 
	C425.496399,351.951843 430.755280,351.494965 435.979492,350.972931 
	C453.699585,349.202240 467.876984,333.284271 467.923920,315.186035 
	C468.109344,243.707947 468.023132,172.229050 467.927094,100.750618 
	C467.922607,97.416222 467.237396,93.960815 466.217529,90.770058 
	C460.746643,73.653511 446.784149,64.098190 429.201599,64.075333 
	C315.902405,63.928043 202.602966,63.989620 89.303619,64.042046 
	C85.229553,64.043930 81.144501,64.563828 77.083923,65.016068 
	C62.904930,66.595245 49.680939,78.448807 46.319046,93.154335 
z"
          />
          <path
            fill="none"
            opacity="1.000000"
            stroke="none"
            d="
M46.623543,92.848244 
	C49.680939,78.448807 62.904930,66.595245 77.083923,65.016068 
	C81.144501,64.563828 85.229553,64.043930 89.303619,64.042046 
	C202.602966,63.989620 315.902405,63.928043 429.201599,64.075333 
	C446.784149,64.098190 460.746643,73.653511 466.217529,90.770058 
	C467.237396,93.960815 467.922607,97.416222 467.927094,100.750618 
	C468.023132,172.229050 468.109344,243.707947 467.923920,315.186035 
	C467.876984,333.284271 453.699585,349.202240 435.979492,350.972931 
	C430.755280,351.494965 425.496399,351.951843 420.252930,351.956940 
	C352.606598,352.022095 284.960144,352.028961 217.313919,351.923340 
	C213.522614,351.917419 210.506592,352.834595 207.414261,355.008453 
	C178.761200,375.151031 150.017426,395.164642 121.288376,415.199005 
	C118.035515,417.467407 114.711075,419.633179 111.001617,422.127808 
	C111.001617,398.514099 111.001617,375.568817 111.001617,352.000000 
	C102.588303,352.000000 94.328484,352.118805 86.073715,351.965668 
	C78.242302,351.820404 70.600342,350.621643 63.804028,346.320282 
	C53.724041,339.940704 46.300377,331.131805 46.173332,319.026337 
	C45.476582,252.634171 45.279217,186.236343 45.064430,119.839966 
	C45.035656,110.946198 45.879364,102.049614 46.623543,92.848244 
M334.500000,134.000000 
	C271.409088,134.000000 208.318161,134.000000 145.285706,134.000000 
	C145.285706,143.973099 145.285706,153.378769 145.285706,162.717697 
	C219.971817,162.717697 294.371887,162.717697 368.714294,162.717697 
	C368.714294,153.026886 368.714294,143.621201 368.714294,134.000000 
	C357.453217,134.000000 346.476624,134.000000 334.500000,134.000000 
M318.500000,223.000000 
	C335.262482,223.000000 352.024963,223.000000 368.709412,223.000000 
	C368.709412,213.016861 368.709412,203.610962 368.709412,194.287186 
	C294.018372,194.287186 219.618286,194.287186 145.290588,194.287186 
	C145.290588,203.983109 145.290588,213.389008 145.290588,223.000000 
	C202.887283,223.000000 260.193634,223.000000 318.500000,223.000000 
M217.500000,254.000000 
	C193.405350,254.000000 169.310715,254.000000 145.289871,254.000000 
	C145.289871,263.981537 145.289871,273.387512 145.289871,282.713562 
	C219.980133,282.713562 294.380188,282.713562 368.710144,282.713562 
	C368.710144,273.018555 368.710144,263.612579 368.710144,254.000000 
	C318.447083,254.000000 268.473541,254.000000 217.500000,254.000000 
z"
          />
          <path
            fill="currentColor"
            opacity="1.000000"
            stroke="none"
            d="
M335.000000,134.000000 
	C346.476624,134.000000 357.453217,134.000000 368.714294,134.000000 
	C368.714294,143.621201 368.714294,153.026886 368.714294,162.717697 
	C294.371887,162.717697 219.971817,162.717697 145.285706,162.717697 
	C145.285706,153.378769 145.285706,143.973099 145.285706,134.000000 
	C208.318161,134.000000 271.409088,134.000000 335.000000,134.000000 
z"
          />
          <path
            fill="currentColor"
            opacity="1.000000"
            stroke="none"
            d="
M318.000000,223.000000 
	C260.193634,223.000000 202.887283,223.000000 145.290588,223.000000 
	C145.290588,213.389008 145.290588,203.983109 145.290588,194.287186 
	C219.618286,194.287186 294.018372,194.287186 368.709412,194.287186 
	C368.709412,203.610962 368.709412,213.016861 368.709412,223.000000 
	C352.024963,223.000000 335.262482,223.000000 318.000000,223.000000 
z"
          />
          <path
            fill="currentColor"
            opacity="1.000000"
            stroke="none"
            d="
M218.000000,254.000000 
	C268.473541,254.000000 318.447083,254.000000 368.710144,254.000000 
	C368.710144,263.612579 368.710144,273.018555 368.710144,282.713562 
	C294.380188,282.713562 219.980133,282.713562 145.289871,282.713562 
	C145.289871,273.387512 145.289871,263.981537 145.289871,254.000000 
	C169.310715,254.000000 193.405350,254.000000 218.000000,254.000000 
z"
          />
        </svg>
      </Popover>
    </div>
  );
}

export function TicketDetailsEye({ columnName, rowData, refreshData }: ColumnComponentPropsType) {
  const { loaderDispatch } = useContext(NotificationContext);
  const [ticketData, setTicketData] = useState([]);
  const [showTicket, setShowTicket] = useState(false);
  type ImagePreviewType = { shouldShow: boolean; url: string; name: string };
  const [showImagePreview, setShowImagePreview] = useState<ImagePreviewType>({ shouldShow: false, url: '', name: '' });

  function fetchTicketData() {
    loaderDispatch({
      type: 'SHOW_LOADER',
      id: v4(),
    });
    fetch((process.env.NEXT_PUBLIC_SUBPATH ?? '') + `/api/ticket-details`, {
      method: 'POST',
      body: JSON.stringify({ ticketNo: rowData.TicketNo }),
    })
      .then((response) => {
        if (!response.ok) {
          const err = new Error('HTTP status code: ' + response.status);
          throw err;
        }
        return response.json();
      })
      .then((data) => {
        setTicketData(data);
      })
      .catch((error) => {
        console.error('Error:', error);
      })
      .finally(() => {
        loaderDispatch({
          type: 'HIDE_LOADER',
        });
      });
  }
  function closePreview() {
    setShowImagePreview((prev) => ({ ...prev, shouldShow: false }));
  }

  function DisplayAttachments({ attachments }: { attachments: { FileName: string; FileUrl: string }[] }) {
    return (
      <div>
        {attachments.length > 0 &&
          attachments.map((attachment: { FileName: string; FileUrl: string }, index) => {
            return (
              <span key={attachment.FileName + index} className="pr-4">
                <p
                  className="text-blue-500 underline cursor-pointer w-fit"
                  onClick={() =>
                    setShowImagePreview((prev) => ({
                      ...prev,
                      shouldShow: true,
                      url: attachment.FileUrl,
                      name: attachment.FileName,
                    }))
                  }
                >
                  {attachment.FileName}
                </p>
                <br />
              </span>
            );
          })}
      </div>
    );
  }
  return (
    <>
      {showTicket && ticketData.length > 0 && (
        <>
          {showImagePreview.shouldShow && (
            <FilePreviewDialog fileUrl={showImagePreview.url} fileName={showImagePreview.name} closeFilePreview={closePreview} />
          )}
          <Dialog
            as="div"
            className={`fixed z-40 inset-0 visible`}
            open={true}
            onClose={() => {
              // console.log('pressed outside the dialog box');
            }}
          >
            {/* Backdrop overlay */}
            <div 
              className="fixed inset-0 bg-black/20 dark:bg-slate-900/80" 
              aria-hidden="true"
            />
            
            {/* Dialog content */}
            <div className="p-4 fixed z-40 top-[50%] -translate-y-1/2 left-[50%] -translate-x-1/2 h-[85%] w-[95%] md:w-[500px] flex flex-col  rounded-md bg-white dark:bg-gray-800 shadow-[0px_0px_10px_rgba(153,153,153,0.7)] dark:shadow-[0px_0px_5px_rgba(255,255,255)]">
              <div className="py-3 flex flex-row justify-between ">
                <span className="text-2xl font-bold" test-id="modal-heading">
                  Ticket Information
                </span>
                <button
                  type="button"
                  className="w-8 h-8 flex items-center justify-center text-slate-500 hover:text-slate-600 dark:text-slate-400 dark:hover:text-slate-300"
                  onClick={() => {
                    setShowTicket(false);
                  }}
                >
                  <span className="sr-only">Close navigation</span>
                  <svg viewBox="0 0 10 10" className="w-3 h-3 overflow-visible" aria-hidden="true">
                    <path d="M0 0L10 10M10 0L0 10" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                  </svg>
                </button>
              </div>
              <div className="w-full h-full flex flex-col overflow-auto custom-scroll">
                {Object.keys(ticketData[0]).map((fieldName, i) => (
                  <div key={i} className="w-full flex flex-row py-4 gap-5 border-b">
                    <div className="w-[35%] border-r">
                      <span>{fieldName}</span>
                    </div>
                    <div className="w-[60%] ">
                      {fieldName.toUpperCase() === 'COMMENTS' ? (
                        (ticketData[0][fieldName] as string).split('^').map((item: string, i: number) => (
                          <span className=" inline-block" key={i + 'comment-split'}>
                            {item}
                          </span>
                        ))
                      ) : fieldName.toUpperCase() === 'DEPARTMENT' ? (
                        <span>{departmentConverter(ticketData[0][fieldName])}</span>
                      ) : fieldName.toUpperCase() === 'ATTACHMENTS' ? (
                        ticketData[0][fieldName] && <DisplayAttachments attachments={ticketData[0][fieldName]} />
                      ) : (
                        <span>{ticketData[0][fieldName]}</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </Dialog>
        </>
      )}
      
      <div className="flex justify-center">
        {/* {div is necessary for aligning the component to center in td, since div takes the full width of td} */}
        <button
          test-id="eye-button"
          className="flex justify-center items-center cursor-pointer"
          title="click to show ticket details"
          onClick={() => {
            setShowTicket(true);
            fetchTicketData();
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
              fill="currentcolor"
              d="m11.998 5c-4.078 0-7.742 3.093-9.853 6.483-.096.159-.145.338-.145.517s.048.358.144.517c2.112 3.39 5.776 6.483 9.854 6.483 4.143 0 7.796-3.09 9.864-6.493.092-.156.138-.332.138-.507s-.046-.351-.138-.507c-2.068-3.403-5.721-6.493-9.864-6.493zm.002 3c2.208 0 4 1.792 4 4s-1.792 4-4 4-4-1.792-4-4 1.792-4 4-4zm0 1.5c1.38 0 2.5 1.12 2.5 2.5s-1.12 2.5-2.5 2.5-2.5-1.12-2.5-2.5 1.12-2.5 2.5-2.5z"
              fillRule="nonzero"
            />
          </svg>
        </button>
      </div>
    </>
  );
}

export function DeleteButton({ columnName, rowData, refreshData }: ColumnComponentPropsType) {
  const { notificationDispatch, loaderDispatch } = useContext(NotificationContext);
  const [isOpen, setIsOpen] = useState(false);

  function onDeleteClicked(TicketNo: number) {
    loaderDispatch({
      type: 'SHOW_LOADER',
      id: v4(),
    });
    fetch((process.env.NEXT_PUBLIC_SUBPATH ?? '') + '/api/tickets/update-to-inactive', {
      method: 'PUT',
      body: JSON.stringify({ TicketNo }),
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
            msg: 'Deleted Successfully',
          },
        });
      })
      .catch((error) => {
        notificationDispatch({
          type: 'ADD_NOTIFICATION',
          payload: {
            id: v4(),
            type: 'error',
            msg: 'Deletion Failed',
          },
        });
      })
      .finally(() => {
        loaderDispatch({
          type: 'HIDE_LOADER',
        });
        refreshData?.();
      });
  }

  return (
    <div className="flex justify-center">
      {/* {div is necessary for aligning the component to center in td, since div takes the full width of td} */}
      <ConfirmationDialog
        open={isOpen}
        title={'Are you sure, you want to delete the ticket ?'}
        showOkButton={true}
        okButtonLabel="Ok"
        onOkClick={() => {
          onDeleteClicked(rowData.TicketNo);
          setIsOpen(false);
        }}
        showCancelButton={true}
        cancelButtonLabel="Cancel"
        onCancelClick={() => {
          setIsOpen(false);
        }}
      />
      <button
        className="flex flex-row justify-center items-center cursor-pointer"
        onClick={() => {
          setIsOpen(true);
        }}
      >
        <svg className="h-5 w-5" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" fillRule="evenodd" clipRule="evenodd">
          <path
            fill="currentcolor"
            d="M19 24h-14c-1.104 0-2-.896-2-2v-16h18v16c0 1.104-.896 2-2 2m-9-14c0-.552-.448-1-1-1s-1 .448-1 1v9c0 .552.448 1 1 1s1-.448 1-1v-9zm6 0c0-.552-.448-1-1-1s-1 .448-1 1v9c0 .552.448 1 1 1s1-.448 1-1v-9zm6-5h-20v-2h6v-1.5c0-.827.673-1.5 1.5-1.5h5c.825 0 1.5.671 1.5 1.5v1.5h6v2zm-12-2h4v-1h-4v1z"
          />
        </svg>
      </button>
    </div>
  );
}

export function TicketStatusDropdown({ columnName, rowData, refreshData }: ColumnComponentPropsType) {
  const { notificationDispatch, loaderDispatch } = useContext(NotificationContext);
  const [selectedStatus, setSelectedStatus] = useState(rowData.Status);
  const [isOpen, setIsOpen] = useState(false);
  const [comment, setComment] = useState<null | string>(null);
  const [delayReason, setDelayReason] = useState<null | string>(null);
  const [error, setError] = useState<boolean>(false);
  const optionsData = useMemo(
    () => [
      { label: TICKET_STATUS.TODO },
      { label: TICKET_STATUS.IN_PROGRESS },
      { label: TICKET_STATUS.HOLD },
      { label: TICKET_STATUS.CANCELLED },
      { label: TICKET_STATUS.COMPLETED },
    ],
    [],
  );

  function onSelectInputChange(selectedOption: { [key: string]: any }) {
    setSelectedStatus(selectedOption.label);
    setIsOpen(true);
  }

  function onCommentChange(text: string | undefined) {
    setComment(text ? text : null);
  }

  function onDelayReasonChange(e: React.SyntheticEvent<HTMLTextAreaElement>) {
    const txt = (e.target as HTMLTextAreaElement).value.trimStart();
    setDelayReason(txt ? txt : null);
  }

  function onModalOkClick() {
    // make api call here ticket number in props.data and return the updated object using props.updataData
    if (selectedStatus === 'Cancelled' && (comment === null || !comment.replace(/\s/g, ''))) {
      setError(true);
      return;
    }
    setIsOpen(false);
    loaderDispatch({
      type: 'SHOW_LOADER',
      id: v4(),
    });
    fetch((process.env.NEXT_PUBLIC_SUBPATH ?? '') + '/api/tickets/update-status', {
      method: 'PUT',
      body: JSON.stringify({ ...rowData, selectedStatus: selectedStatus, comment, delayReason }),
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
        // setSelectedStatus(selectedStatus);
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
        // setSelectedStatus(props.data.Status);
        console.log(error);
      })
      .finally(() => {
        setComment(null);
        setDelayReason(null);
        loaderDispatch({
          type: 'HIDE_LOADER',
        });
        refreshData?.();
      });
  }

  function onModalCancelClick() {
    setComment(null);
    setDelayReason(null);
    setSelectedStatus(rowData.Status);
    setIsOpen(false);
    setError(false);
  }

  return (
    <div className="">
      <ConfirmationDialog
        open={isOpen}
        title={`Are you sure, you want to set ${selectedStatus} ?`}
        showTextArea={true}
        textAreaName="Comment"
        textAreaRows={2}
        textAreaAutoFocus={true}
        textAreaPlaceholder="Comment..."
        onTextChange={onCommentChange}
        showOkButton={true}
        okButtonLabel="Ok"
        onOkClick={onModalOkClick}
        showCancelButton={true}
        cancelButtonLabel="Cancel"
        onCancelClick={onModalCancelClick}
        error={error}
      >
        {selectedStatus === 'Completed' ? (
          <textarea
            className="p-2 resize-none outline-0 w-full bg-transparent border rounded-md"
            name="Delay Reason"
            rows={2}
            placeholder="Delay Reason..."
            onChange={onDelayReasonChange}
          />
        ) : null}
      </ConfirmationDialog>
      <Dropdown
        name="Ticket Status"
        className={`w-fit md:border-none bg-transparent dark:bg-slate-800`}
        data={optionsData}
        optionLabelKey={'label'}
        optionValueKey={'label'} // disabled={selectedStatus === 'Cancelled'}
        placeholder="Select Status"
        value={rowData.Status}
        onSelectOptionChange={onSelectInputChange}
      />
    </div>
  );
}

export function AssigneesDropdown({ columnName, rowData, tableCategory, refreshData }: ColumnComponentPropsType) {
  const { AssignedToID = '', 'Assigned To': AssignedTo = '' } = rowData;
  const isTicketAssigned = tableCategory === TableCategoryStatus.ASSIGNED;
  const { notificationDispatch, loaderDispatch, sendNotification } = useContext(NotificationContext);
  const { appState, setAppState } = useContext(ApplicationContext);
  const finalAssignedToID = isTicketAssigned ? appState.employeeId : AssignedToID;
  const finalAssignedTo = isTicketAssigned ? appState.userDisplayName : AssignedTo;
  const [assignee, setAssignee] = useState({ name: finalAssignedTo, id: finalAssignedToID });
  const [isOpen, setIsOpen] = useState(false);
  const [comment, setComment] = useState<null | string>(null);
  const showAllDepartmentEmployees = Array.isArray(appState.allDepartmentEmployees) && appState.allDepartmentEmployees?.length > 0;

  const optionsData = useMemo(() => {
    if (showAllDepartmentEmployees) {
      return appState.allDepartmentEmployees;
    }
    return isTicketAssigned
      ? [...appState.allReportees]
      : [{ EmployeeNumber: appState.employeeId, DisplayName: appState.userDisplayName }, ...appState.allReportees];
  }, [appState.allDepartmentEmployees, appState.allReportees, appState.employeeId, appState.userDisplayName, tableCategory]);

  function onSelectInputChange(selectedOption: { [key: string]: any }) {
    setAssignee({ name: selectedOption.DisplayName, id: selectedOption.EmployeeNumber });
    setIsOpen(true);
  }

  function onTextChange(text: string | undefined) {
    setComment(text ? text : null);
  }

  function resetAssigneeState() {
    setAssignee({ name: finalAssignedTo, id: finalAssignedToID });
  }

  function assignTicketAndNotify() {
    fetch((process.env.NEXT_PUBLIC_SUBPATH ?? '') + '/api/tickets/assign-ticket', {
      method: 'PUT',
      body: JSON.stringify({
        TicketNo: rowData.TicketNo,
        assigneeEmployeeId: assignee.id,
        assigneeEmployeeName: assignee.name,
        comment,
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
        sendNotification(NOTIFICATION_TYPES.SUCCESS, NOTIFICATION_MESSAGES.TICKET_ASSIGNMENT_SUCCESS);
      })
      .catch((error) => {
        sendNotification(NOTIFICATION_TYPES.ERROR, NOTIFICATION_MESSAGES.TICKET_ASSIGNMENT_ERROR);
        resetAssigneeState();
        console.log(error);
      })
      .finally(() => {
        loaderDispatch({
          type: 'HIDE_LOADER',
        });
        refreshData?.();
      });
  }

  function onModalOkClick() {
    // make api call here ticket number in props.data and return the updated object using props.updataData
    setIsOpen(false);
    loaderDispatch({
      type: 'SHOW_LOADER',
      id: v4(),
    });
    assignTicketAndNotify();
  }

  function onModalCancelClick() {
    resetAssigneeState();
    setComment(null);
    setIsOpen(false);
  }

  return (
    <div className="">
      <ConfirmationDialog
        open={isOpen}
        title={`Are you sure, you want to assign ?`}
        showTextArea={true}
        textAreaName="Comment"
        textAreaRows={2}
        textAreaAutoFocus={true}
        textAreaPlaceholder="Comment..."
        onTextChange={onTextChange}
        showOkButton={true}
        okButtonLabel="Ok"
        onOkClick={onModalOkClick}
        showCancelButton={true}
        cancelButtonLabel="Cancel"
        onCancelClick={onModalCancelClick}
      />
      <Dropdown
        disabled={isTicketAssigned && !optionsData.length}
        name="assignee"
        className={`w-fit border-none bg-transparent dark:bg-slate-800`}
        data={optionsData}
        optionLabelKey={'DisplayName'}
        optionValueKey={'EmployeeNumber'}
        placeholder="Select Assignee"
        value={assignee.id}
        onSelectOptionChange={onSelectInputChange}
      />
    </div>
  );
}

export function PriorityDropdown({ columnName, rowData, tableCategory, refreshData }: ColumnComponentPropsType) {
  const disableEditablePriority = !editablePriorityStatus.includes(rowData['Status']);

  if (disableEditablePriority) {
    return PriorityText({ columnName, rowData, refreshData });
  }

  const { notificationDispatch, loaderDispatch, sendNotification } = useContext(NotificationContext);
  const [priority, setPriority] = useState({ priorityId: rowData[columnName], displayName: PriorityOptions[rowData[columnName] - 1] });
  const [isOpen, setIsOpen] = useState(false);
  const [comment, setComment] = useState<null | string>(null);

  function resetPriorityState() {
    setPriority({ priorityId: rowData[columnName], displayName: PriorityOptions[rowData[columnName] - 1] });
  }

  function onSelectInputChange(selectedOption: { [key: string]: any }) {
    setPriority({ priorityId: selectedOption.priorityId, displayName: selectedOption.displayName });
    setIsOpen(true);
  }

  function onTextChange(text: string | undefined) {
    setComment(text ? text : null);
  }

  function updatePriorityAndNotify() {
    fetch((process.env.NEXT_PUBLIC_SUBPATH ?? '') + '/api/tickets/update-priority', {
      method: 'PUT',
      body: JSON.stringify({
        TicketNo: rowData.TicketNo,
        priority: priority.priorityId,
        comment,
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
        sendNotification(NOTIFICATION_TYPES.SUCCESS, NOTIFICATION_MESSAGES.TICKET_PRIORITY_UPDATE_SUCCESS);
      })
      .catch((error) => {
        sendNotification(NOTIFICATION_TYPES.ERROR, NOTIFICATION_MESSAGES.TICKET_PRIORITY_UPDATE_ERROR);
        resetPriorityState();
        console.log(error);
      })
      .finally(() => {
        loaderDispatch({
          type: 'HIDE_LOADER',
        });
        refreshData?.();
      });
  }

  function onModalOkClick() {
    // make api call here ticket number in props.data and return the updated object using props.updataData
    setIsOpen(false);
    loaderDispatch({
      type: 'SHOW_LOADER',
      id: v4(),
    });
    updatePriorityAndNotify();
  }

  function onModalCancelClick() {
    resetPriorityState();
    setComment(null);
    setIsOpen(false);
  }

  return (
    <div>
      <ConfirmationDialog
        open={isOpen}
        title={`Are you sure, you want to change the priority ?`}
        showTextArea={true}
        textAreaName="Comment"
        textAreaRows={2}
        textAreaAutoFocus={true}
        textAreaPlaceholder="Comment..."
        onTextChange={onTextChange}
        showOkButton={true}
        okButtonLabel="Ok"
        onOkClick={onModalOkClick}
        showCancelButton={true}
        cancelButtonLabel="Cancel"
        onCancelClick={onModalCancelClick}
      />
      <Dropdown
        disabled={tableCategory === TableCategoryStatus.ASSIGNED && !priorityOptionData.length}
        name="priority"
        className={`w-fit border-none bg-transparent dark:bg-slate-800`}
        data={priorityOptionData}
        optionLabelKey={'displayName'}
        optionValueKey={'priorityId'}
        placeholder="Select Priority"
        value={priority.priorityId.trim()}
        onSelectOptionChange={onSelectInputChange}
      />
    </div>
  );
}
export function PendingTicketCard({ rowData, refreshData }: CardPropsType) {
  return (
    <TicketCardView
      key={rowData.TicketNo + 'card'}
      data={rowData}
      ticketDetailsEyeComponent={<TicketDetailsEye columnName="Eye" rowData={rowData} refreshData={refreshData} />}
      deleteComponent={<DeleteButton columnName="Delete" rowData={rowData} refreshData={refreshData} />}
    />
  );
}

export function AssignedTicketCard({ rowData, refreshData }: CardPropsType) {
  return (
    <TicketCardView
      key={rowData.TicketNo + 'card'}
      data={rowData}
      ticketDetailsEyeComponent={<TicketDetailsEye columnName="Eye" rowData={rowData} refreshData={refreshData} />}
      statusDropdownComponent={<TicketStatusDropdown columnName="Status" rowData={rowData} refreshData={refreshData} />}
      assigneeDropdownComponent={
        <AssigneesDropdown columnName={'Assignees'} rowData={rowData} refreshData={refreshData} tableCategory="assigned" />
      }
    />
  );
}

export function UnassignedTicketCard({ rowData, refreshData }: CardPropsType) {
  return (
    <TicketCardView
      key={rowData.TicketNo + 'card'}
      data={rowData}
      ticketDetailsEyeComponent={<TicketDetailsEye columnName="Eye" rowData={rowData} refreshData={refreshData} />}
      assigneeDropdownComponent={<AssigneesDropdown columnName={'Assignees'} rowData={rowData} refreshData={refreshData} />}
    />
  );
}

export function DefaultTicketCard({ rowData, refreshData }: CardPropsType) {
  return (
    <TicketCardView
      key={rowData.TicketNo + 'card'}
      data={rowData}
      ticketDetailsEyeComponent={<TicketDetailsEye columnName="Eye" rowData={rowData} refreshData={refreshData} />}
    />
  );
}

const Tickets = () => {
  const [data, setData] = useState<{ ticketsData: [] | { [key: string]: any }[] | undefined; totalTicketsCount: number }>();
  const router = useRouter();
  const auth = useAuth();
  const { appState } = useContext(ApplicationContext);
  // const params = router.query.slug as string[];
  const params = router.query.slug as string;
  const { notificationDispatch, loaderDispatch } = useContext(NotificationContext);
  const [isError, setIsError] = useState(false);
  // const [assigneesData, setAssigneesData] = useState([]);
  const recursiveReporteesString = useMemo(() => {
    const trimmed = appState.allReportees.map((employee: any) => employee.EmployeeNumber);
    return trimmed.toString();
  }, [appState.allReportees]);
  const showEditablePriority = params === TableCategoryStatus.ALLOCATED || params === TableCategoryStatus.ALL;
  const showEditableAssignTo = params === TableCategoryStatus.ALLOCATED;
  function renderTable(params: string) {
    switch (params) {
      case TableCategoryStatus.ASSIGNED:
        return (
          <DynamicGrid
            gridName={getPageTitle(params)}
            data={data?.ticketsData}
            customColumns={{
              TicketNo: { width: '130px' },
              Status: { cellRenderer: TicketStatusDropdown, width: '150px', sortable: false },
              Description: { cellRenderer: DescriptionToggleTextButton },
              Department: { valueConverter: departmentConverter },
              ['Priority']: { cellRenderer: PriorityDropdown, width: '120px', sortable: false },
              TicketDetailsEye: {
                cellRenderer: TicketDetailsEye,
                width: '50px',
                showColumnName: false,
                sortable: false,
                position: 'start',
              },
              ['Assign To']: {
                cellRenderer: AssigneesDropdown,
                width: '160px',
                sortable: false,
                position: 'end',
                props: { tableCategory: TableCategoryStatus.ASSIGNED },
              },
            }}
            cardView={AssignedTicketCard}
            onGridFiltersApply={getTicketsDataAndTotalCount}
            totalRowsCount={data?.totalTicketsCount || 0}
            noDataComponent={NoData}
          />
        );
      case TableCategoryStatus.UNASSIGNED:
        return (
          <DynamicGrid
            gridName={getPageTitle(params)}
            data={data?.ticketsData}
            customColumns={{
              TicketNo: { width: '130px' },
              ['Raised BY']: { width: '160px' },
              ['Approved By']: { width: '160px' },
              ['Assign To']: { cellRenderer: AssigneesDropdown, width: '160px', sortable: false, position: 'end' }, // position is mandatory if you are adding new column.
              ['Priority']: { cellRenderer: PriorityDropdown, width: '120px', sortable: false },
              Description: { cellRenderer: DescriptionToggleTextButton },
              Department: { valueConverter: departmentConverter },
              TicketDetailsEye: {
                cellRenderer: TicketDetailsEye,
                width: '50px',
                showColumnName: false,
                sortable: false,
                position: 'start',
              },
            }}
            cardView={UnassignedTicketCard}
            onGridFiltersApply={getTicketsDataAndTotalCount}
            totalRowsCount={data?.totalTicketsCount || 0}
            noDataComponent={NoData}
          />
        );
      case TableCategoryStatus.PENDING:
        return (
          <DynamicGrid
            gridName={getPageTitle(params)}
            data={data?.ticketsData}
            customColumns={{
              TicketNo: { width: '130px' },
              Delete: { cellRenderer: DeleteButton, width: '50px', showColumnName: false, sortable: false, position: 'end' },
              Description: { cellRenderer: DescriptionToggleTextButton },
              Department: { valueConverter: departmentConverter },
              Priority: { cellRenderer: PriorityText, width: '130px' },
              TicketDetailsEye: {
                cellRenderer: TicketDetailsEye,
                width: '50px',
                showColumnName: false,
                sortable: false,
                position: 'start',
              },
            }}
            cardView={PendingTicketCard}
            onGridFiltersApply={getTicketsDataAndTotalCount}
            totalRowsCount={data?.totalTicketsCount || 0}
            noDataComponent={NoData}
          />
        );
      case TableCategoryStatus.HISTORY:
        return (
          <DynamicGrid
            gridName={getPageTitle(params)}
            data={data?.ticketsData}
            customColumns={{
              TicketNo: { width: '130px' },
              Description: { cellRenderer: DescriptionToggleTextButton },
              Department: { valueConverter: departmentConverter },
              Priority: { cellRenderer: PriorityText, width: '130px' },
              TicketDetailsEye: {
                cellRenderer: TicketDetailsEye,
                width: '50px',
                showColumnName: false,
                sortable: false,
                position: 'start',
              },
              Comments: { cellRenderer: CommentsPopover, sortable: false, width: '150px' },
            }}
            cardView={DefaultTicketCard}
            onGridFiltersApply={getTicketsDataAndTotalCount}
            totalRowsCount={data?.totalTicketsCount || 0}
            noDataComponent={NoData}
          />
        );
      default:
        return (
          <DynamicGrid
            gridName={getPageTitle(params)}
            data={data?.ticketsData}
            hideColumns={['AssignedToID']} // ignore these columns in the grid, since we are using custom component for assignee
            customColumns={{
              TicketNo: { width: '130px' },
              TicketDetailsEye: {
                cellRenderer: TicketDetailsEye,
                width: '50px',
                showColumnName: false,
                sortable: false,
                position: 'start',
              },
              Description: { cellRenderer: DescriptionToggleTextButton },
              Department: { valueConverter: departmentConverter },
              Priority: showEditablePriority
                ? { cellRenderer: PriorityDropdown, width: '120px', sortable: false }
                : { cellRenderer: PriorityText, width: '130px' },
              ...(showEditableAssignTo && {
                ['Assign To']: {
                  cellRenderer: AssigneesDropdown,
                  width: '160px',
                  sortable: false,
                  position: 'end',
                },
              }),
            }}
            cardView={DefaultTicketCard}
            onGridFiltersApply={getTicketsDataAndTotalCount}
            totalRowsCount={data?.totalTicketsCount || 0}
            noDataComponent={NoData}
          />
        );
    }
  }

  function getPageTitle(params: string) {
    const pageTitle = `${params} Tickets`;

    switch (params) {
      case 'history':
        return 'Tickets History';
      case 'pending':
        return 'Approval Pending';
      default:
        return pageTitle;
    }
  }
  function noTicketsText(params: string) {
    switch (params) {
      case 'active':
        return 'No Active Tickets';
      case 'history':
        return 'No Tickets History';
      case 'pending':
        return 'No Pending Tickets';
      case 'assigned':
        return 'No Tickets Assigned to you';
      case 'unassigned':
        return 'No Unassigned Tickets';
      case 'allocated':
        return 'No Tickets Allocated';
      case 'completed':
        return 'No Completed Tickets';
      case 'cancelled':
        return 'No Cancelled Tickets';
      default:
        return 'No Tickets';
    }
  }

  function getTicketsDataAndTotalCount(currentPage: number, rowsperPage: number, field: string, order: string, searchString: string) {
    // console.log('grid', currentPage, rowsperPage, field, order, searchString);
//     console.log("=== DEBUG: Request Parameters ===");
// console.log("appState.department:", appState.department);
// console.log("recursiveReporteesString:", recursiveReporteesString);

// console.log("appState:", appState);

    loaderDispatch({
      type: 'SHOW_LOADER',
      id: v4(),
    });
    fetch((process.env.NEXT_PUBLIC_SUBPATH ?? '') + `/api/tickets/${params}`, {
      method: 'POST',
      body: JSON.stringify({
        employeeDepartment: appState.department,
        recursiveReporteesString,
        sortColumn: field,
        sortOrder: order,
        rowStart: rowsperPage * (currentPage - 1),
        noOfRows: rowsperPage,
        searchString: searchString,
      }),
    })
      .then(async (response) => {
        if (!response.ok) {
          notificationDispatch({
            type: 'ADD_NOTIFICATION',
            payload: {
              id: v4(),
              type: 'error',
              msg: 'failed to fetch tickets',
            },
          });
          setIsError(false);
          setData({ ticketsData: [], totalTicketsCount: 0 });
          return null;
        }
        return response.json();
      })
      .then((data) => {
        if (!data) return;
        console.log(data)
        const lastItem = data[data.length - 1];
        const tickets = data.slice(0, -1);
        setData({ ticketsData: tickets, totalTicketsCount: lastItem['Total Tickets'] });
      })
      .catch((error) => {
        setIsError(true);
        console.error('Error:', error);
      })
      .finally(() => {
        loaderDispatch({
          type: 'HIDE_LOADER',
        });
      });
  }

  return (
    <>
      {/* {isError ? (
        <span className="text-2xl self-center font-bold m-3 capitalize">
          <pre>Oops ! something went wrong</pre>
        </span>
      ) : (
        <>{renderTable(params)}</>
      )} */}
      {renderTable(params)}
    </>
  );
};
export default withUserPermissions(Tickets, true, undefined, APP_SCREENS);
