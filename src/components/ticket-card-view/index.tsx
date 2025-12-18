import { departmentConverter } from '@utils/converters/department-converter';
import React, { ReactNode, ReactElement } from 'react';

type iProps = {
  data: { [key: string]: any };
  ticketDetailsEyeComponent?: ReactElement;
  deleteComponent?: ReactElement;
  statusDropdownComponent?: ReactElement;
  assigneeDropdownComponent?: ReactElement;
  approveRejectButtonsComponent?: ReactElement;
};

function TicketCardView({
  data,
  ticketDetailsEyeComponent,
  deleteComponent,
  statusDropdownComponent,
  assigneeDropdownComponent,
  approveRejectButtonsComponent,
}: iProps) {
  function getStyledStatus(status: string) {
    const upperCaseStatus = status.toUpperCase();
    if (upperCaseStatus.includes('COMPLETED')) {
      return (
        <div className={`py-1 px-2 rounded-full bg-green-300`}>
          <span className="dark:text-slate-600 tabitem">Completed</span>
        </div>
      );
    } else if (upperCaseStatus.includes('DECLINED')) {
      return (
        <div className={`py-1 px-2 rounded-full bg-red-300`}>
          <span className="dark:text-slate-600 tabitem">Declined</span>
        </div>
      );
    } else if (upperCaseStatus.includes('INACTIVE')) {
      return (
        <div className={`py-1 px-2 rounded-full bg-slate-300`}>
          <span className="dark:text-slate-600 tabitem">Inactive</span>
        </div>
      );
    } else {
      return status ? (
        <div className={`py-1 px-2 rounded-full bg-cyan-300`}>
          <span className="dark:text-slate-600 tabitem">{status}</span>
        </div>
      ) : null;
    }
  }

  function getModifiedData(header: string, value: string | number, i: number) {
    switch (header.toUpperCase()) {
      case 'DESCRIPTION':
        return (
          <div key={header + value + i} className="col-span-2 flex flex-col">
            <span className=" text-sm text-slate-400">{header}</span>
            <span className="tabitem">{value}</span>
          </div>
        );
      case 'DEPARTMENT':
        return (
          <div key={header + value + i} className=" flex flex-col">
            <span className=" text-sm text-slate-400">{header}</span>
            <span className="tabitem">{departmentConverter(value as string)}</span>
          </div>
        );
      case 'COMMENTS': {
        const textArray = value.toString().split('^');
        return (
          <div key={header + value + i} className="col-span-2 flex flex-col">
            <span className=" text-sm text-slate-400">{header}</span>
            <div className="flex flex-col">
              {textArray.map((item: string, i: number) => (
                <span key={i} className="tabitem">
                  {item}
                </span>
              ))}
            </div>
          </div>
        );
      }
      case 'PRIORITY': {
        let valueString = '';
        if (value == 1) valueString = 'High';
        else if (value == 2) valueString = 'Medium';
        else if (value == 3) valueString = 'Low';
        return (
          <div key={header + value + i} className=" flex flex-col">
            <span className=" text-sm text-slate-400">{header}</span>
            <span className="tabitem">{valueString}</span>
          </div>
        );
      }
      case 'STATUS':
        return (
          <div key={header + value + i} className=" flex flex-col">
            <span className=" text-sm text-slate-400">{header}</span>
            {statusDropdownComponent || <span className="tabitem">{value}</span>}
          </div>
        );
      case 'ASSIGNEE':
        return (
          <div key={header + value + i} className=" flex flex-col">
            <span className=" text-sm text-slate-400">{header}</span>
            {assigneeDropdownComponent || <span className="tabitem">{value}</span>}
          </div>
        );
      case 'APPROVAL STATUS':
        return <div key={header + value + i}> {approveRejectButtonsComponent || <span className="tabitem">{value}</span>}</div>;
      default:
        return (
          <div key={header + value + i} className=" flex flex-col">
            <span className=" text-sm text-slate-400">{header}</span>
            <span className="tabitem">{value}</span>
          </div>
        );
    }
  }
  return (
    <div className="w-[90%] min-h-[150px] p-3 m-5 flex flex-col rounded-md shadow-[0px_0px_5px_rgba(153,153,153,0.7)] dark:shadow-[0px_0px_5px_rgba(255,255,255)]">
      <div className="w-full min-h-[50px] flex items-center justify-between border-b-[1px]">
        {ticketDetailsEyeComponent}
        <div className="flex items-center gap-3">
          {deleteComponent}
          {data['Status'] && getStyledStatus(data['Status'])}
        </div>
      </div>
      <div className="my-3 w-full grid grid-cols-2 gap-2">
        {Object.keys(data).map((header: string, i: number) => {
          return header !== 'Comments' && header !== 'Description' ? getModifiedData(header, data[header] ? data[header] : '-', i) : null;
        })}
        {assigneeDropdownComponent && getModifiedData('Assignee', 'Not Assigned', 999)}
        {data['Description'] && getModifiedData('Description', data['Description'], 999)}
        {data['Comments'] && getModifiedData('Comments', data['Comments'], 999)}
      </div>
      {approveRejectButtonsComponent && getModifiedData('Approval Status', '', 999)}
    </div>
  );
}

export default TicketCardView;
