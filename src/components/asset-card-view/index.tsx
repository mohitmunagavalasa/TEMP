import React, { ReactNode, ReactElement } from 'react';

type propsType = {
  data: { [key: string]: any };
  // Changed ReactElement to ReactNode for better flexibility with modern React types
  headerStartComponents?: ReactNode[];
  headerEndComponents?: ReactNode[];
  modifyKeyValueWithComponents?: { [key: string]: ReactNode };
  footerStartComponents?: ReactNode[];
  footerEndComponents?: ReactNode[];
};

function AssetCardView({
  data,
  headerStartComponents,
  headerEndComponents,
  modifyKeyValueWithComponents,
  footerStartComponents,
  footerEndComponents,
}: propsType) {
  return (
    <div className="w-[90%] min-h-[150px] p-3 m-5 flex flex-col rounded-md shadow-[0px_0px_5px_rgba(153,153,153,0.7)] dark:shadow-[0px_0px_5px_rgba(255,255,255)]">
      {(headerStartComponents || headerEndComponents) && (
        <div className="w-full min-h-[50px] flex items-center justify-between border-b-[1px]">
          {headerStartComponents && (
            <div className="w-full flex items-center gap-3">
              {headerStartComponents.map((Component, i) => (
                <React.Fragment key={'header start component' + i}>{Component}</React.Fragment>
              ))}
            </div>
          )}
          {headerEndComponents && (
            <div className="w-full flex justify-end items-center gap-3">
              {headerEndComponents.map((Component, i) => (
                <React.Fragment key={'header end component' + i}>{Component}</React.Fragment>
              ))}
            </div>
          )}
        </div>
      )}
      <div className="my-3 w-full grid grid-cols-2 gap-2">
        {Object.keys(data).map((header: string, i: number) => {
          return (
            <div key={'asset card view' + header + i} className=" flex flex-col">
              <span className=" text-sm text-slate-400">{header}</span>
              {modifyKeyValueWithComponents?.[header] ? (
                modifyKeyValueWithComponents[header]
              ) : (
                <span className="tabitem">{data[header] ? data[header] : '-'}</span>
              )}
            </div>
          );
        })}
      </div>
      {(footerStartComponents || footerEndComponents) && (
        <div className="w-full min-h-[46px] flex items-end justify-between border-t-[1px]">
          {footerStartComponents && (
            <div className="w-full flex items-center gap-3">
              {footerStartComponents.map((Component: any, i: number) => (
                <React.Fragment key={'footer start component' + i}>{Component}</React.Fragment>
              ))}
            </div>
          )}
          {footerEndComponents && (
            <div className="w-full flex justify-end items-center gap-3">
              {footerEndComponents.map((Component: any, i: number) => (
                <React.Fragment key={'footer end component' + i}>{Component}</React.Fragment>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default AssetCardView;
