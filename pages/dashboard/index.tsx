import React, { useEffect, useState, useContext, useMemo } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ApplicationContext } from '@utils/hooks';
import { NotificationContext } from '@utils/hooks/notification';
import { v4 } from 'uuid';
import { APP_SCREENS, ENABLE_ASSET_MANAGEMENT, FEATURES, INDIVIDUAL_ELEMENTS, SCREEN_CATEGORIES } from '@utils/constants';
import { Dialog } from '@headlessui/react';
import withUserPermissions from '@components/withUserPermissions';
import { FeatureGateway } from '@components/featureGateway';

type Screen = {
  id: string;
  label: string;
  url: string;
  style: string;
  categoryId: string;
  requiredPermissions: {
    departments: string[];
    roles: string[];
  };
};

const RenderCategoryTiles = ({
  categoryName,
  screens,
  ticketsCountData,
}: {
  categoryName: string;
  screens: Screen[];
  ticketsCountData: { [key: string]: number };
}) => (
  <div key={categoryName} className="py-5 flex flex-col gap-5">
    <span className="font-bold text-xl">{categoryName}</span>
    <hr className="dark:border-gray-600"></hr>
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {screens.map((screen, i) => (
        <Link
          key={screen.id + i}
          href={screen.url}
          className="rounded-md"
        >
          <div
            className={`p-5 col-span-1 cursor-pointer rounded-md border-l-8 bg-orgBlue-light dark:bg-orgBlue shadow-md hover:shadow-[0px_0px_20px_rgba(0,0,0,0.25)] hover:scale-[1.01] transition duration-200 dark:hover:shadow-[0px_0px_10px_rgba(255,255,255)] ${screen.style}`}
            data-testid="container"
          >
            <h3 className="text-xl font-semibold mb-2">{ticketsCountData[screen.id]}</h3>
            <p className="m-0">{screen.label}</p>
          </div>
        </Link>
      ))}
    </div>
  </div>
);

const ExportTicketsButton = ({ onExportClick }: { onExportClick: () => void }) => {
  return (
    <button onClick={onExportClick} className="w-max h-full px-2 flex flex-row items-center gap-2 border rounded-md shadow-md bg-orgBlue">
      <div className="h-6 w-6">
        <Image src={require('../../public/icons/app/export_excel_icon.png')} alt="Success" />
      </div>
      <span className="hidden md:flex text-white">Export</span>
    </button>
  );
};

const AssetManagementLink = () => {
  return (
    <Link href={'/assets-dashboard/asset-categories-list'} className="w-max h-full rounded-md">
      <div className="w-fit h-full px-2 flex flex-row items-center gap-2 cursor-pointer border rounded-md shadow-md bg-orgBlue">
        <svg
          className="h-5 w-5"
          fill="white"
          viewBox="0 0 24 24"
          xmlns="http://www.w3.org/2000/svg"
          fillRule="evenodd"
          clipRule="evenodd"
        >
          <path d="M22 10h-1v-2h-11v13h5v1.617c0 .524.121 1.058.502 1.383h-5.002c-.398 0-.779-.158-1.061-.439-.281-.282-.439-.663-.439-1.061v-15c0-.398.158-.779.439-1.061.282-.281.663-.439 1.061-.439h10c.398 0 .779.158 1.061.439.281.282.439.663.439 1.061v2.5zm2 2.25c0-.69-.56-1.25-1.25-1.25h-5.5c-.69 0-1.25.56-1.25 1.25v10.5c0 .69.56 1.25 1.25 1.25h5.5c.69 0 1.25-.56 1.25-1.25v-10.5zm-15.407 11.75h-6.593l2.599-3h3.401v1.804c0 .579.337 1.09.593 1.196zm11.407-1c-.553 0-1-.448-1-1s.447-1 1-1c.552 0 .999.448.999 1s-.447 1-.999 1zm3-3v-6.024h-6v6.024h6zm-2-15h-2v-3h-17v15h6v2h-8v-19h21v5zm-.5 7h-1c-.276 0-.5.224-.5.5s.224.5.5.5h1c.275 0 .5-.224.5-.5s-.225-.5-.5-.5z" />
        </svg>
        <span className="hidden md:flex text-white">Manage Assets</span>
      </div>
    </Link>
  );
};

const Dashboard = () => {
  const { appState } = useContext(ApplicationContext);
  const { notificationDispatch, loaderDispatch } = useContext(NotificationContext);
  const emptyCounts = useMemo(
    () => ({
      Active: 0,
      History: 0,
      Approval: 0,
      Assigned: 0,
      Unassigned: 0,
      Allocated: 0,
      Completed: 0,
      Cancelled: 0,
      AllTickets: 0,
      TeamActive: 0,
      TeamHistory: 0,
      TeamApprovals: 0,
    }),
    [],
  );
  const [ticketsCountData, setTicketsCountData] = useState<any>(emptyCounts);
  const Screens = useMemo(() => APP_SCREENS, []);
  const [showModal, setShowModal] = useState(false);
  const [startAndEndDates, setStartAndEndDates] = useState({
    startDate: '',
    endDate: new Date().toISOString().slice(0, 10),
  });

  const recursiveReporteesString = useMemo(() => {
    const trimmed = appState.allReportees.map((employee: any) => employee.EmployeeNumber);
    return trimmed.toString();
  }, [appState.allReportees]);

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
    fetch((process.env.NEXT_PUBLIC_SUBPATH ?? '') + '/api/download-report', {
      method: 'POST',
      body: JSON.stringify(startAndEndDates),
    })
      .then((response) => {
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
  const onExportClick = () => {
    setShowModal(true);
  };
  const onCancelClick = (e: React.SyntheticEvent<HTMLButtonElement>) => {
    setShowModal(false);
    setStartAndEndDates({ ...startAndEndDates, startDate: '', endDate: new Date().toISOString().slice(0, 10) });
  };

  function getCategoryWiseScreens(screenCategory: { [key: string]: any }, i: number) {
    const filtered = Screens.filter((screen: { [key: string]: any }) => screen.categoryId === screenCategory.id);
    const CategoryTiles = withUserPermissions(RenderCategoryTiles, false, screenCategory);

    return <CategoryTiles categoryName={screenCategory.label} screens={filtered} ticketsCountData={ticketsCountData} />;
  }

  function renderExportTicketsButton() {
    const ExportTickets = withUserPermissions(ExportTicketsButton, false, INDIVIDUAL_ELEMENTS.ExportTicketsButton);
    return <ExportTickets onExportClick={onExportClick} />;
  }

  function renderAssetManagementLink() {
    const AssetManagement = withUserPermissions(AssetManagementLink, false, INDIVIDUAL_ELEMENTS.AssetManagementLink);
    return (
      <FeatureGateway featureKey={FEATURES.ASSET_MANAGEMENT}>
        <AssetManagement />
      </FeatureGateway>
    );
  }

  useEffect(() => {
    const employeeIdStr = String(appState.employeeId ?? '').trim();
    const departmentStr = String(appState.department ?? '').trim();

    if (!appState.loggedin || !employeeIdStr || employeeIdStr === '0' || !departmentStr) {
      return;
    }

    loaderDispatch({
      type: 'SHOW_LOADER',
      id: v4(),
    });

    const basicDetails = encodeURIComponent(
      JSON.stringify({
        employeeid: String(appState.employeeId ?? ''),
        employeename: String(appState.userDisplayName || appState.username || ''),
      }),
    );
    const authorizationDetails = encodeURIComponent(
      JSON.stringify({
        department: String(appState.department || ''),
      }),
    );

    fetch(
      (process.env.NEXT_PUBLIC_SUBPATH ?? '') +
        `/api/dashboard-tickets-count?basicDetails=${basicDetails}&authorizationDetails=${authorizationDetails}`,
      {
        method: 'POST',
        body: JSON.stringify({
          recursiveReporteesString,
        }),
      },
    )
      .then(async (response) => {
        if (!response.ok) {
          // create error object and reject if not a 2xx response code
          console.log(response);
          notificationDispatch({
            type: 'ADD_NOTIFICATION',
            payload: {
              id: v4(),
              type: 'error',
              msg: 'failed to fetch dashboard counts',
            },
          });
          setTicketsCountData(emptyCounts);
          return null;
        }
        return response.json();
      })
      .then((data) => {
        if (!data) return;
        setTicketsCountData(data[0] ?? emptyCounts);
      })
      .catch((error) => {
        setTicketsCountData(emptyCounts);
        console.error('Error:', error);
      })
      .finally(() => {
        loaderDispatch({
          type: 'HIDE_LOADER',
        });
      });
  }, [appState.loggedin, appState.employeeId, appState.department, appState.userDisplayName, appState.username, recursiveReporteesString]);

  return (
    <>
      {showModal && (
        <Dialog
          as="div"
          className={`fixed z-50 inset-0 visible`}
          open={showModal}
          onClose={() => {
            console.log('pressed outside the dialog box');
          }}
        >
          {/* Backdrop overlay */}
          <div 
            className="fixed inset-0 bg-black/20 backdrop-blur-sm dark:bg-slate-900/80" 
            aria-hidden="true"
          />
          
          {/* Dialog content - use a regular div instead of Dialog.Panel */}
          <div className="fixed inset-0 flex items-start justify-center pt-20">
            <div className="p-3 md:p-6 w-[80%] md:min-w-[40%] md:max-w-[50%] flex flex-col gap-3 md:gap-6 justify-between bg-white rounded-lg shadow-lg text-base font-semibold text-slate-900 dark:bg-slate-800 dark:text-slate-400 dark:highlight-white/5">
              <span className="">{`Are you sure, you want to Export..?`}</span>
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
        </Dialog>
      )}

      {ticketsCountData && (
        <div className={`flex-1 flex  flex-col container my-8 max-w-screen-lg mx-auto p-3 `}>
          <div className="flex h-10 justify-between items-center">
            <Link href={'/tickets/new'} className="w-max h-full rounded-md">
              <div className="w-fit h-full px-2 flex flex-row items-center gap-2 cursor-pointer border rounded-md shadow-md bg-orgBlue">
                <svg className="w-5" fill="white" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path d="m11 11h-7.25c-.414 0-.75.336-.75.75s.336.75.75.75h7.25v7.25c0 .414.336.75.75.75s.75-.336.75-.75v-7.25h7.25c.414 0 .75-.336.75-.75s-.336-.75-.75-.75h-7.25v-7.25c0-.414-.336-.75-.75-.75s-.75.336-.75.75z" />
                </svg>
                <span className="text-white">New Ticket</span>
              </div>
            </Link>
            {
              <div className="h-full flex gap-2">
                {renderAssetManagementLink()}
                {renderExportTicketsButton()}
              </div>
            }
          </div>
          {SCREEN_CATEGORIES.map((screenCategory, i: number) => (
            <React.Fragment key={screenCategory.id + i}>{getCategoryWiseScreens(screenCategory, i)}</React.Fragment>
          ))}
        </div>
      )}
    </>
  );
};

export default Dashboard;
