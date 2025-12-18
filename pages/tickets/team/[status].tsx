import React, { useState, useEffect, useContext, useMemo } from 'react';
import { useRouter } from 'next/router';
import { v4 } from 'uuid';
import { useAuth } from 'react-oidc-context';
import { Dialog } from '@headlessui/react';
import { NotificationContext } from '@utils/hooks/notification';
import withUserPermissions from '@components/withUserPermissions';
import DynamicGrid from '@components/dynamic-grid';
import TicketCardView from '@components/ticket-card-view';
import { ConfirmationDialog } from '@components/confirmation-dialog';
import { TicketDetailsEye, DescriptionToggleTextButton, PriorityText, DefaultTicketCard } from '../[slug]';
import { APP_SCREENS } from '@utils/constants';
import NoData from '@components/no-data';
import { ApplicationContext } from '@utils/hooks';
import { departmentConverter } from '@utils/converters/department-converter';
import { FilePreviewDialog } from '@components/file-preview-dialog';

// import { commentsPopover } from '../[slug]';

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

type TicketDataAttachmentsType = {
  FileName: string;
  FileUrl: string;
};

type ImagePreviewType = { shouldShow: boolean; url: string; name: string };

export function TicketDetailsWithActions({ columnName, rowData, refreshData }: columnComponentPropsType) {
  const { loaderDispatch } = useContext(NotificationContext);
  const [ticketData, setTicketData] = useState([]);
  const [showTicket, setShowTicket] = useState(false);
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

  function getModifiedValue(fieldName: string, value: string | null | TicketDataAttachmentsType[]) {
    switch (fieldName.toLocaleUpperCase()) {
      case 'DEPARTMENT':
        return <span>{departmentConverter(value as string)}</span>;
      case 'COMMENTS':
        return (value as string).split('^').map((item: string, i: number) => (
          <span className=" inline-block" key={i + 'comment-split'}>
            {item}
          </span>
        ));
      case 'APPROVAL STATUS':
        return (
          <div className="w-full md:w-24">
            <ApproveRejectButtons columnName="Approval Status" rowData={rowData} refreshData={refreshData} />
          </div>
        );
      case 'ATTACHMENTS':
        return Array.isArray(value) && <DisplayAttachments attachments={value} />;
      default:
        return <span>{"hi"}</span>;
    }
  }
  function DisplayAttachments({ attachments }: { attachments: TicketDataAttachmentsType[] }) {
    function updateShowImagePreview(attachment: TicketDataAttachmentsType) {
      setShowImagePreview((prev) => ({
        ...prev,
        shouldShow: true,
        url: attachment.FileUrl,
        name: attachment.FileName,
      }));
    }
    return (
      <div>
        {attachments.length > 0 &&
          attachments.map((attachment: TicketDataAttachmentsType, index) => {
            return (
              <span key={attachment.FileName + index} className="pr-4">
                <p className="text-blue-500 underline cursor-pointer w-fit" onClick={() => updateShowImagePreview(attachment)}>
                  {attachment.FileName}
                </p>
                <br />
              </span>
            );
          })}
      </div>
    );
  }
  function closeFilePreview() {
    setShowImagePreview((prev) => ({ ...prev, shouldShow: false }));
  }
  return (
    <>
      {showTicket && ticketData.length > 0 && (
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
                <div key={'ticket details modal' + i} className="w-full flex flex-row py-4 gap-3 md:gap-5 border-b">
                  <div className="w-[35%] border-r">
                    <span>{fieldName}</span>
                  </div>
                  <div className="w-[60%] ">{getModifiedValue(fieldName, ticketData[0][fieldName])}</div>
                </div>
              ))}
            </div>
          </div>
          {showImagePreview.shouldShow && (
            <FilePreviewDialog fileName={showImagePreview.name} fileUrl={showImagePreview.url} closeFilePreview={closeFilePreview} />
          )}
        </Dialog>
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

export function ApproveRejectButtons({ columnName, rowData, refreshData }: columnComponentPropsType) {
  const { loaderDispatch, notificationDispatch } = useContext(NotificationContext);
  const [approvalStatus, setApprovalStatus] = useState<{ status: string; details: null | objectType }>({
    status: 'Yet to Approve',
    details: null,
  });
  const [isOpen, setIsOpen] = useState(false);
  const [comment, setComment] = useState('');

  function onTickClick(details: objectType) {
    setApprovalStatus({ status: 'Approved', details: details });
    setIsOpen(true);
  }

  function onCrossClick(details: objectType) {
    setApprovalStatus({ status: 'Rejected', details: details });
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
    fetch((process.env.NEXT_PUBLIC_SUBPATH ?? '') + '/api/tickets/update-approval-status', {
      method: 'PUT',
      body: JSON.stringify({
        ...approvalStatus.details,
        APPROVALSTATUS: approvalStatus.status,
        comment: comment,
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
        // setShowTicket(false);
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
        title={`Are you sure, you want to ${approvalStatus.status === 'Approved' ? 'approve' : 'reject'} ?`}
        showTextArea={true}
        textAreaName="Comment"
        textAreaRows={2}
        textAreaAutoFocus={true}
        textAreaPlaceholder="Comment..."
        validateTextArea={approvalStatus.status === 'Rejected' ? true : false}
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

export function ApprovalTicketCard({ rowData, refreshData }: cardPropsType) {
  return (
    <TicketCardView
      key={rowData.TicketNo + 'card'}
      data={rowData}
      ticketDetailsEyeComponent={<TicketDetailsWithActions columnName="Eye" rowData={rowData} refreshData={refreshData} />}
      approveRejectButtonsComponent={<ApproveRejectButtons columnName="Approval Status" rowData={rowData} refreshData={refreshData} />}
    />
  );
}

const TeamTickets = () => {
  const [data, setData] = useState<{ ticketsData: [] | { [key: string]: any }[] | undefined; totalTicketsCount: number }>();
  const router = useRouter();
  const status = router.query.status as string;
  const auth = useAuth();
  const { appState } = useContext(ApplicationContext);
  const { loaderDispatch } = useContext(NotificationContext);
  const [isError, setIsError] = useState(false);

  function renderTable(status: string) {
    return (
      <>
        {status === 'approve' && (
          <DynamicGrid
            gridName={getPageTitle(status)}
            data={data?.ticketsData}
            customColumns={{
              TicketNo: { width: '130px' },
              ['Approval Status']: { cellRenderer: ApproveRejectButtons, sortable: false, width: '200px', position: 'end' },
              Eye: {
                cellRenderer: TicketDetailsWithActions,
                width: '50px',
                showColumnName: false,
                sortable: false,
                position: 'start',
              },
              Description: { cellRenderer: DescriptionToggleTextButton, width: '350px' },
              Department: { valueConverter: departmentConverter },
              Priority: { cellRenderer: PriorityText, width: '130px' },
            }}
            cardView={ApprovalTicketCard}
            totalRowsCount={data?.totalTicketsCount || 0}
            onGridFiltersApply={getTicketsDataAndTotalCount}
            noDataComponent={NoData}
          />
        )}
        {status !== 'approve' && (
          <DynamicGrid
            gridName={getPageTitle(status)}
            data={data?.ticketsData}
            customColumns={{
              TicketDetailsEye: {
                cellRenderer: TicketDetailsEye,
                width: '50px',
                showColumnName: false,
                sortable: false,
                position: 'start',
              },
              TicketNo: { width: '130px' },
              Description: { cellRenderer: DescriptionToggleTextButton, width: '350px' },
              Department: { valueConverter: departmentConverter },
              Priority: { cellRenderer: PriorityText, width: '130px' },
            }}
            cardView={DefaultTicketCard}
            totalRowsCount={data?.totalTicketsCount || 0}
            onGridFiltersApply={getTicketsDataAndTotalCount}
            noDataComponent={NoData}
          />
        )}
      </>
    );
  }

  function getPageTitle(status: string) {
    const pageTitle = `${status} Tickets`;

    switch (status) {
      case 'history':
        return 'Tickets History';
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
      case 'approve':
        return 'No Tickets to Approve';
      case 'assigned':
        return 'No Tickets Assigned to you';
      case 'unassigned':
        return 'No Unassigned Tickets';
      case 'allocated':
        return 'No Tickets Allocated';
      case 'completed':
        return 'NO Completed Tickets';
      default:
        return 'No Tickets';
    }
  }

  function getTicketsDataAndTotalCount(currentPage: number, rowsperPage: number, field: string, order: string, searchString: string) {
    loaderDispatch({
      type: 'SHOW_LOADER',
      id: v4(),
    });

    fetch((process.env.NEXT_PUBLIC_SUBPATH ?? '') + `/api/tickets/team/${status}`, {
      method: 'POST',
      body: JSON.stringify({
        employeeDepartment: appState.department,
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
      {/* {data?.ticketsData && data?.ticketsData.length === 0 && (
        <span className="text-2xl self-center font-bold m-3">{noTicketsText(status)}</span>
      )}
      {renderTable(status)}

      {isError && (
        <span className="text-2xl self-center font-bold m-3 capitalize">
          <pre>Oops ! something went wrong</pre>
        </span>
      )} */}
      {isError ? (
        <span className="text-2xl self-center font-bold m-3 capitalize">
          <pre>Oops ! something went wrong</pre>
        </span>
      ) : (
        <>{renderTable(status)}</>
      )}
    </>
  );
};

export default withUserPermissions(TeamTickets, true, undefined, APP_SCREENS);
