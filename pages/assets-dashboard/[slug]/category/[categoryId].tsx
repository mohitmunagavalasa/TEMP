import DynamicGrid from '@components/dynamic-grid';
import { NotificationContext } from '@utils/hooks/notification';
import router, { useRouter } from 'next/router';
import { useContext, useState } from 'react';
import { v4 } from 'uuid';
import { ActionMenuAssetsList, AssetAllocate, AssetCard, AssetIdButton, AssetListEye, CreateAssetButton, ExportButton } from '..';
import NoData from '@components/no-data';
import withUserPermissions from '@components/withUserPermissions';
import { ASSET_MANAGEMENT_SCREENS } from '@utils/constants';
const screen = ASSET_MANAGEMENT_SCREENS.filter((obj) => obj.id == 'AssetsByCatgeory')[0];

export function AssetsByCategoryId() {
  const [data, setData] = useState<{ tableData: [] | { [key: string]: any }[] | undefined; totalRowsCount: number }>();
  const router = useRouter();

  const [isError, setIsError] = useState(false);
  const { loaderDispatch, notificationDispatch } = useContext(NotificationContext);
  const { categoryId } = router.query;
  function getGridDataAndDataCount(currentPage: number, rowsperPage: number, field: string, order: string, searchString: string) {
    loaderDispatch({
      type: 'SHOW_LOADER',
      id: v4(),
    });
    fetch((process.env.NEXT_PUBLIC_SUBPATH ?? '') + `/api/assets/assets-list/${categoryId}`, {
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
          const err = new Error('HTTP status code: ' + response.status);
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
            msg: `Loading Assets failed`,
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
}
export default withUserPermissions(AssetsByCategoryId, true, screen);
