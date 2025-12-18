import React, { useState, useContext, useEffect } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { v4 } from 'uuid';
import { NotificationContext } from '@utils/hooks/notification';
import DynamicGrid from '@components/dynamic-grid';
import AssetCardView from '@components/asset-card-view';
import { RowDetailsEye } from 'pages/assets-dashboard/[slug]';
import { ASSET_MANAGEMENT_SCREENS } from '@utils/constants';
import withUserPermissions from '@components/withUserPermissions';
import NoData from '@components/no-data';

type objectType = { [key: string]: any };
type cardPropsType = {
  rowData: { [key: string]: any };
  refreshData?: () => void;
};
type columnComponentPropsType = {
  columnName: string;
  rowData: objectType;
  refreshData?: () => void;
};
const screen = ASSET_MANAGEMENT_SCREENS.filter((obj) => obj.id == 'AssetHistory')[0];
export function AssetHistoryCard({ rowData, refreshData }: cardPropsType) {
  return <AssetCardView data={rowData} />;
}

export const AssetHistoryEye = ({ columnName, rowData, refreshData }: columnComponentPropsType) => {
  return (
    <RowDetailsEye
      url="/api/assets/asset-history-details"
      requestBody={{
        method: 'POST',
        body: JSON.stringify({ historyId: rowData['History Id'] }),
      }}
      columnName={columnName}
      title={'Asset History Details'}
      rowData={rowData}
      refreshData={refreshData}
    />
  );
};

const AssetHistory = () => {
  const router = useRouter();
  const assetId = router.query.slug as string;
  const [data, setData] = useState<{
    tableData: [] | { [key: string]: any }[] | undefined;
    totalRowsCount: number;
    titleFields: { [key: string]: any };
  }>();
  const [isError, setIsError] = useState(false);
  const { loaderDispatch, notificationDispatch } = useContext(NotificationContext);

  const HistoryDetails = ({ refreshData }: { refreshData?: () => void }) => {
    return (
      <>
        {data?.titleFields && (
          <div className="flex-1 flex flex-wrap gap-1 md:gap-0 justify-around items-center border border-slate-300 rounded-lg p-2 ">
            {Object.keys(data.titleFields).map((key, i) => {
              return (
                <React.Fragment key={key + i}>
                  <div className={`flex  gap-x-1  items-baseline justify-items-center whitespace-nowrap`}>
                    <span className="text-[10px] capitalize text-slate-400 ">{key}</span>
                    <span className={`text-xs text-slate-800 dark:text-slate-200`} title={data.titleFields[key]}>
                      {data.titleFields[key] ? data.titleFields[key] : '-'}
                    </span>
                  </div>
                  {i < Object.keys(data.titleFields).length - 1 && <div className="h-[20px] border-l-2"></div>}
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
    fetch((process.env.NEXT_PUBLIC_SUBPATH ?? '') + `/api/assets/asset-history/${assetId}`, {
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
        // setTicketsData(data)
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
            msg: 'Asset history api failed',
          },
        });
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
          gridName={'Asset History'}
          data={data?.tableData}
          titleBarComponents={[{ component: HistoryDetails, position: 'start' }]}
          totalRowsCount={data?.totalRowsCount || 0}
          onGridFiltersApply={getGridDataAndDataCount}
          cardView={AssetHistoryCard}
          noDataComponent={NoData}
        />
      )}
    </div>
  );
};

export default withUserPermissions(AssetHistory, true, screen);
