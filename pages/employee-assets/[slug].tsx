import React, { useState, useContext } from 'react';
import { useRouter } from 'next/router';
import { v4 } from 'uuid';
import { NotificationContext } from '@utils/hooks/notification';
import DynamicGrid from '@components/dynamic-grid';
import { ConfirmationDialog } from '@components/confirmation-dialog';
import AssetCardView from '@components/asset-card-view';
import { ApplicationContext } from '@utils/hooks';
import withUserPermissions from '@components/withUserPermissions';
import { ASSET_MANAGEMENT_SCREENS } from '@utils/constants';
import NoData from '@components/no-data';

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
const screen = ASSET_MANAGEMENT_SCREENS.filter((obj) => obj.id == 'EmployeeAssets')[0];
export const DeAllocateButton = ({ columnName, rowData, refreshData }: columnComponentPropsType) => {
  const { loaderDispatch, notificationDispatch } = useContext(NotificationContext);
  const { appState } = useContext(ApplicationContext);
  const [isDeallocateModal, setIsDeallocateModal] = useState(false);
  const [comment, setComment] = useState('');
  const handleDeAllocate = () => {
    setIsDeallocateModal(true);
  };

  function onOkClick() {
    loaderDispatch({
      type: 'SHOW_LOADER',
      id: v4(),
    });
    fetch((process.env.NEXT_PUBLIC_SUBPATH ?? '') + `/api/assets/asset-deallocate`, {
      method: 'PUT',
      body: JSON.stringify({
        asset_id: rowData['ID'],
        comment: comment,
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
        notificationDispatch({
          type: 'ADD_NOTIFICATION',
          payload: {
            id: v4(),
            type: 'success',
            msg: 'De-allocated successfully',
          },
        });
      })
      .catch((error) => {
        notificationDispatch({
          type: 'ADD_NOTIFICATION',
          payload: {
            id: v4(),
            type: 'error',
            msg: 'De-allocation failed',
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
    setIsDeallocateModal(false);
  }

  return (
    <>
      {
        <ConfirmationDialog
          open={isDeallocateModal}
          title="Are you sure, you want to de-allocate the Asset ?"
          showTextArea={true}
          textAreaName={'Comment'}
          textAreaRows={2}
          textAreaAutoFocus={true}
          textAreaPlaceholder={'Comment...'}
          onTextChange={(text) => {
            setComment(text);
          }}
          showOkButton={true}
          showCancelButton={true}
          onCancelClick={() => {
            setIsDeallocateModal(false);
          }}
          onOkClick={onOkClick}
        />
      }
      <button
        className="text-white bg-orgBlue hover:bg-orgBlue-dark font-medium rounded-lg text-sm px-4 py-2 dark:bg-orgBlue dark:hover:bg-orgBlue-dark"
        onClick={handleDeAllocate}
      >
        De-allocate
      </button>
    </>
  );
};

function EmployeeAssetCard({ rowData, refreshData }: cardPropsType) {
  return (
    <AssetCardView
      data={rowData}
      footerEndComponents={[<DeAllocateButton columnName="De-allocate" rowData={rowData} refreshData={refreshData} />]}
    />
  );
}

const EmployeeAssets = () => {
  const [data, setData] = useState<{
    tableData: [] | { [key: string]: any }[] | undefined;
    totalRowsCount: number;
    titleFields: { [key: string]: any };
  }>();
  const router = useRouter();
  const [isError, setIsError] = useState(false);
  const { loaderDispatch, notificationDispatch } = useContext(NotificationContext);
  const emailId = router.query.slug;

  // const emailId = query.emailId;

  const EmployeeDetails = ({ refreshData }: { refreshData?: () => void }) => {
    return (
      <>
        {data?.titleFields && (
          <div className="flex-1 flex flex-wrap gap-1 md:gap-0 justify-around items-center border border-slate-300 rounded-lg p-2 ">
            {Object.keys(data?.titleFields).map((key, i) => {
              return (
                <React.Fragment key={key + i}>
                  <div className={`flex  gap-x-1  items-baseline justify-items-center whitespace-nowrap`}>
                    <span className="text-[10px] capitalize text-slate-400 ">{key}</span>
                    <span className={`text-xs text-slate-800 dark:text-slate-200`} title={data?.titleFields[key]}>
                      {data?.titleFields[key] ? data?.titleFields[key] : '-'}
                    </span>
                  </div>
                  {i < Object.keys(data?.titleFields).length - 1 && <div className="h-[20px] border-l-2"></div>}
                </React.Fragment>
              );
            })}
          </div>
        )}
      </>
    );
  };

  function getGridDataAndDataCount(currentPage: number, rowsperPage: number, field: string, order: string, searchString: string) {
    loaderDispatch({
      type: 'SHOW_LOADER',
      id: v4(),
    });
    fetch((process.env.NEXT_PUBLIC_SUBPATH ?? '') + `/api/assets/employee-assets`, {
      method: 'POST',
      body: JSON.stringify({
        emailId: emailId,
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
        const rowsData = data.slice(0, -2);
        const titleFields = data[data.length - 2];

        setData({ tableData: rowsData, totalRowsCount: lastItem['Total Tickets'], titleFields: titleFields });
      })
      .catch((error) => {
        setIsError(true);
        notificationDispatch({
          type: 'ADD_NOTIFICATION',
          payload: {
            id: v4(),
            type: 'error',
            msg: 'Employee assets api failed',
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

  return (
    <div className="flex-1 flex flex-col gap-2 p-2 self-stretch">
      {isError ? (
        <span className="grow flex flex-col justify-center text-2xl self-center font-bold m-3 capitalize">
          <pre>Oops ! something went wrong</pre>
        </span>
      ) : (
        <DynamicGrid
          gridName={'Employee Assets'}
          data={data?.tableData}
          titleBarComponents={[{ component: EmployeeDetails, position: 'start' }]}
          onGridFiltersApply={getGridDataAndDataCount}
          customColumns={{
            Action: { cellRenderer: DeAllocateButton, sortable: false, position: 'end', width: '300px' },
          }}
          cardView={EmployeeAssetCard}
          totalRowsCount={data?.totalRowsCount || 0}
          noDataComponent={NoData}
        />
      )}
    </div>
  );
};

export default withUserPermissions(EmployeeAssets, true, screen);
