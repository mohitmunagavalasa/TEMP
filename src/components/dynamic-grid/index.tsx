import React, { useState, useEffect, useMemo, ReactElement } from 'react';
import Pagination from '@components/pagination';
import SortArrow from '@components/sort-arrow';
import { v4 } from 'uuid';
import { Dropdown } from '@components/dropdown';

type objectType = {
  [key: string]: any;
};

type customColumnObject = {
  cellRenderer?: any;
  valueConverter?: (value: string) => string;
  minWidth?: string;
  maxWidth?: string;
  width?: string;
  alignColumn?: string;
  showColumnName?: boolean;
  sortable?: boolean;
  position?: 'start' | 'end'; // position is mandatory if you are adding new column.
  props?: objectType;
};

type titleBarComponentType = {
  component: any;
  position: 'start' | 'end';
};

type iprops = {
  className?: string;
  gridLayout?: 'auto' | 'fixed';
  gridName?: string;
  headers?: string[];
  data: objectType[] | undefined;
  hideColumns?: string[]; // columns to be ignored in the grid
  titleBarComponents?: titleBarComponentType[];
  customColumns?: { [columnName: string]: customColumnObject };
  cardView?: (props: { rowData: objectType; refreshData?: () => void }) => ReactElement;
  totalRowsCount: number;
  noDataComponent?: any;
  showGlobalSearch?: boolean;
  onGridFiltersApply: (presentPage: number, rowPerPage: number, sortField: string, sortOrder: string, searchString: string) => void;
};

const DynamicGrid = (props: iprops) => {
  const {
    className,
    gridLayout,
    gridName,
    data,
    customColumns,
    totalRowsCount,
    onGridFiltersApply,
    titleBarComponents,
    noDataComponent: NoDataComponent,
    showGlobalSearch,
    cardView: CardView,
    hideColumns = [],
  } = props;
  const headers = props.headers || (props?.data?.length && Object.keys(props.data[0])) || [];

  const [positionedColumns, setPositionedColumns] = useState<string[]>([]);

  const titleBarStartComponents: titleBarComponentType[] = useMemo(() => {
    let filtered: titleBarComponentType[] = [];
    titleBarComponents?.map((eachComponent: titleBarComponentType) => {
      if (eachComponent.position === 'start') filtered = [...filtered, eachComponent];
    });
    return filtered;
  }, [titleBarComponents]);

  const titleBarEndComponents: titleBarComponentType[] = useMemo(() => {
    let filtered: titleBarComponentType[] = [];
    titleBarComponents?.map((eachComponent: titleBarComponentType) => {
      if (eachComponent.position === 'end') filtered = [...filtered, eachComponent];
    });
    return filtered;
  }, [titleBarComponents]);

  const pagesDropdownData = useMemo(
    () => [
      { label: '10', value: '10' },
      { label: '20', value: '20' },
      { label: '40', value: '40' },
      { label: 'All', value: 'All' },
    ],
    [],
  );
  const [presentPage, setPresentPage] = useState<number>(1);
  const [rowPerPage, setRowPerPage] = useState<number>(Number(pagesDropdownData[0].value));
  const [sortField, setSortField] = useState<string>('');
  const [sortOrder, setSortOrder] = useState<string>('');
  const [findValue, setFindValue] = useState('');
  const [refreshId, setRefreshId] = useState(v4());

  function getCellData(header: string, rowData: objectType, i: number) {
    const Component = customColumns?.[header]?.cellRenderer;
    const value = rowData[header] ? rowData[header].toString() : '';
    const props = customColumns?.[header]?.props;
    if (Component) {
      return <Component {...props} key={header} columnName={header} rowData={rowData} refreshData={refreshGridData} />;
    }
    return (
      <span key={'some value' + i} className="tabitem">
        {customColumns?.[header]?.valueConverter ? customColumns?.[header]?.valueConverter?.(value) : value}
      </span>
    );
  }

  const handleSort = (field: string, order: string) => {
    onGridFiltersApply(presentPage, rowPerPage, field, order, findValue);
    setSortField(field);
    // setArrowFlag(!arrowflag);
    setSortOrder(order);
  };

  const highlightText = (findval: any) => {
    const checkTags = document.body.getElementsByClassName('tabitem');
    findval = findval.replace(/([<>*()\\^$.|+?])/g, '\\$1');
    for (let i = 0; i < checkTags.length; i++) {
      const re = new RegExp(`${findval}`, 'gmi');
      checkTags[i].innerHTML = checkTags[i].innerHTML.replaceAll(/(<mark style="background-color:yellow">|<\/mark>)/gim, '');
      checkTags[i].innerHTML = checkTags[i].innerHTML.replaceAll(re, `<mark style="background-color:yellow">$&</mark>`); //$& is the last matched search string in ReGex
    }
  };

  function handleFindInput(e: any) {
    if (e.target.value == '') {
      handleFindCancel();
    }
    // highlightText(e.target.value);
    setFindValue(e.target.value);
  }

  function handleFindSubmit() {
    if (findValue) {
      onGridFiltersApply(1, rowPerPage, sortField, sortOrder, findValue);
      highlightText(findValue);
    }
  }

  function handleFindCancel() {
    const findInput = document.body.querySelector('.findInput') as HTMLInputElement;
    findInput.value = '';
    setFindValue('');
    onGridFiltersApply(presentPage, rowPerPage, sortField, sortOrder, '');
    highlightText(findValue);
  }

  function refreshGridData() {
    setRefreshId(v4());
  }

  function getColumnAlignment(columnStyle: string) {
    if (columnStyle == 'left') return 'justify-start';
    else if (columnStyle == 'right') return 'justify-end';
    else return 'justify-center';
  }

  function getColumnTextAlignment(columnStyle: string) {
    if (columnStyle == 'left') return 'text-left';
    else if (columnStyle == 'right') return 'text-right';
    else return 'text-center';
  }

  function onRowsChange(selectedOption: { [key: string]: any }) {
    let page = presentPage;
    const val = selectedOption.value == 'All' ? totalRowsCount : selectedOption.value;
    setRowPerPage(Number(val));
    const pages = Math.ceil(totalRowsCount / Number(val));
    if (presentPage > pages) {
      setPresentPage(pages);
      page = pages;
    }
    onGridFiltersApply(page, Number(val), sortField, sortOrder, findValue);
  }

  useEffect(() => {
    highlightText(findValue);
  }, [data, findValue]);

  useEffect(() => {
    let page = presentPage;
    onGridFiltersApply(page, rowPerPage, sortField, sortOrder, findValue);
    if (totalRowsCount > 0) {
      const pages = Math.ceil(totalRowsCount / rowPerPage);
      if (presentPage > pages) {
        setPresentPage(pages);
        page = pages;
      }
    }
  }, [refreshId]);

  useEffect(() => {
    const customColumnsFromPros = Object.keys(customColumns || {});

    let startingColumns: string[] = [];
    let middleColumns: string[] = [];
    let endingColumns: string[] = [];

    for (const key in customColumns) {
      if (customColumns[key].position === 'start') startingColumns = [...startingColumns, key];
      else if (customColumns[key].position === 'end') endingColumns = [...endingColumns, key];
    }

    headers
      .filter((columnName) => !hideColumns.includes(columnName))
      .forEach((columnName: string) => {
        if (customColumns?.[columnName]?.position) return;

        middleColumns = [...middleColumns, columnName];
      });

    setPositionedColumns([...startingColumns, ...middleColumns, ...endingColumns]);
  }, [data]);

  return (
    <>
      <div className={`grow mt-2 w-full flex flex-col gap-1 ${className}`}>
        <div className="mx-2 min-h-fit flex flex-wrap justify-center md:justify-between items-center gap-3">
          {gridName && (
            <span className="text-xl font-semibold capitalize" test-id="page-title">
              {gridName}
            </span>
          )}
          {titleBarComponents && titleBarComponents?.length > 0 && (
            <div className="h-9 px-2 md:flex-1 flex items-center justify-between">
              {titleBarStartComponents.length > 0 && (
                <div className="w-full flex items-center gap-4">
                  {titleBarStartComponents.map((componentObj, i: number) => {
                    const Component = componentObj.component;
                    return <Component key={'titlebar start component' + i} refreshData={refreshGridData} />;
                  })}
                </div>
              )}
              {titleBarEndComponents.length > 0 && (
                <div className="w-full flex justify-end items-center gap-4">
                  {titleBarEndComponents.map((componentObj, i: number) => {
                    const Component = componentObj.component;
                    return <Component key={'titlebar end component' + i} refreshData={refreshGridData} />;
                  })}
                </div>
              )}
            </div>
          )}

          {!(showGlobalSearch === false) && (data?.length != 0 || findValue) && (
            <div className="w-full md:w-max findForm flex justify-center items-center gap-1">
              <div className="h-9 pl-2 pr-1 flex items-center gap-1 rounded-md border border-orgBlue dark:border-gray-400">
                <svg
                  className="w-5 h-5 text-gray-500 dark:text-gray-400"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    fillRule="evenodd"
                    d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z"
                    clipRule="evenodd"
                  />
                </svg>
                <input
                  className="focus:outline-0 findInput dark:bg-slate-900"
                  autoFocus
                  onChange={handleFindInput}
                  onKeyDown={(e) => {
                    if (e.key == 'Enter') {
                      e.preventDefault();
                      handleFindSubmit();
                    }
                  }}
                  defaultValue={findValue}
                  type="search"
                  placeholder="Search..."
                ></input>
              </div>

              <div className="flex gap-1">
                <button
                  onClick={handleFindSubmit}
                  className="w-full md:w-auto whitespace-nowrap  flex items-center justify-center py-2 px-4 text-sm font-medium text-orgBlue dark:text-white  bg-orgBlue-light rounded-lg border border-orgBlue dark:border-gray-400 dark:bg-orgBlue-dark"
                  type="button"
                >
                  Find All
                </button>
                <button
                  onClick={handleFindCancel}
                  className="w-full md:w-auto whitespace-nowrap  flex items-center justify-center py-2 px-4 text-sm font-medium text-orgBlue dark:text-white bg-orgBlue-light rounded-lg border border-orgBlue dark:border-gray-400 dark:bg-orgBlue-dark"
                >
                  Clear
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="md:p-2 flex flex-1 flex-col items-stretch overflow-x-auto">
          {/*do not use data?.length here */}
          {data && data.length != 0 ? (
            <table
              className={`min-w-full hidden md:table ${
                gridLayout ? gridLayout : 'table-fixed'
              } border-collapse border border-slate-400 shadow-md`}
            >
              <thead className="text-white bg-orgBlue">
                <tr className="border">
                  {positionedColumns.map((columnName: string, i: number) => {
                    const minWidth = customColumns?.[columnName]?.minWidth;
                    const width = customColumns?.[columnName]?.width;
                    const maxWidth = customColumns?.[columnName]?.maxWidth;
                    const styleObject = {
                      ...(minWidth && { minWidth }),
                      ...(width && { width }),
                      ...(maxWidth && { maxWidth }),
                    };
                    return (
                      <th key={'positioned column th' + i} className={`h-12`} style={styleObject}>
                        {customColumns?.[columnName]?.showColumnName === false ? (
                          ' '
                        ) : (
                          <>
                            {/* <span>
                            <Highlighted text={columnName.toUpperCase()} highlight={findValue} />
                          </span> */}

                            <button
                              className={`h-full w-full flex flex-row items-center gap-1 ${getColumnAlignment(
                                customColumns?.[columnName]?.alignColumn || 'center',
                              )} ${customColumns?.[columnName]?.sortable != false ? 'hover:bg-orgBlue-dark' : 'cursor-default'}`}
                              onClick={() => {
                                if (customColumns?.[columnName]?.sortable != false) {
                                  if (sortOrder == '' || sortField != columnName) {
                                    handleSort(`${columnName}`, 'ASC');
                                  } else {
                                    if (sortOrder == 'ASC') {
                                      handleSort(`${columnName}`, 'DESC');
                                    } else {
                                      handleSort('', '');
                                    }
                                  }
                                }
                              }}
                            >
                              <span className={``}>{columnName.toUpperCase()}</span>
                              <svg
                                viewBox="0 0 6 12"
                                fill="none"
                                xmlns="http://www.w3.org/2000/svg"
                                className={`w-2 h-4 ${sortField == columnName && sortOrder != '' ? 'flex' : 'hidden'} ${
                                  sortOrder == 'DESC' ? 'rotate-180' : ''
                                }`}
                              >
                                <path
                                  d="M0.769226 2.76923L3.07692 0.46154M3.07692 0.46154L5.38461 2.76923M3.07692 0.46154V11.5385"
                                  stroke={'currentcolor'}
                                  strokeWidth="1.5"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                />
                              </svg>
                            </button>

                            {/* <SortArrow handleSort={handleSort} sortOrder={sortOrder} sortField={sortField} field={columnName} /> */}
                          </>
                        )}
                      </th>
                    );
                  })}
                </tr>
              </thead>

              <tbody className="">
                {data?.map((obj, i: number) => (
                  <tr
                    key={obj.TicketNo + 'row' + i + '-'}
                    className={`h-12 odd:bg-white even:bg-slate-50 border even:dark:bg-slate-800 odd:dark:bg-slate-900 hover:bg-blue-50 hover:text-slate-900 hover:dark:bg-slate-700/30 hover:dark:text-current `}
                  >
                    {positionedColumns.map((columnName: string, j: number) => (
                      <td
                        key={'custom column' + j + '-' + i}
                        className={`${getColumnTextAlignment(customColumns?.[columnName]?.alignColumn || 'center')}  `}
                      >
                        {getCellData(columnName, obj, i)} {}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <>
              {data != undefined && (
                <div className="grow flex justify-center items-center">{NoDataComponent ? <NoDataComponent /> : <span>No Data</span>}</div>
              )}
            </>
          )}

          {CardView && (
            <div className="md:hidden w-full flex flex-col items-center">
              {data?.map((item: { [key: string]: any }, i: number) => (
                <CardView key={'cardView' + i} rowData={item} refreshData={refreshGridData} />
              ))}
            </div>
          )}
        </div>
        {totalRowsCount >= Number(pagesDropdownData[0].value) && data && (
          <div className="m-2 flex flex-row justify-between flex-wrap">
            <div className="w-max text-sm font-normal text-gray-500 dark:text-gray-400">
              <label htmlFor="rows" className="flex flex-wrap items-center gap-2">
                <span className="hidden md:flex">Rows Per Page:</span>
                <span className="md:hidden">Rows:</span>
                <Dropdown
                  name="rows"
                  className={`w-14 h-8 border-gray-300 outline-0 rounded dark:bg-slate-800 cursor-pointer`}
                  data={pagesDropdownData}
                  optionLabelKey={'label'}
                  optionValueKey={'value'}
                  // value={rowPerPage.toString()}
                  onSelectOptionChange={onRowsChange}
                />
              </label>
            </div>
            <Pagination
              presentPage={presentPage}
              rowsPerPage={rowPerPage}
              totalCount={totalRowsCount}
              onPageChange={(page: number) => {
                setPresentPage(page);
                onGridFiltersApply(page, rowPerPage, sortField, sortOrder, findValue);
              }}
            />
          </div>
        )}
      </div>
    </>
  );
};

export default DynamicGrid;
