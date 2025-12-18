import React from 'react';
import { usePagination } from '@utils/hooks/usePagination';

type propsType = {
  presentPage: number;
  rowsPerPage: number;
  totalCount: number;
  onPageChange: (a: number) => void;
};

export default function Pagination(props: propsType) {
  const { onPageChange, totalCount, presentPage, rowsPerPage } = props;
  const siblingCount = 1;
  const paginationList = usePagination({ presentPage, totalCount, siblingCount, rowsPerPage });
  const lastPage = paginationList[paginationList.length - 1];
  return (
    <div className="w-max flex gap-4 md:gap-8 items-center">
      <button
        onClick={() => {
          if (presentPage != 1) onPageChange(presentPage - 1);
        }}
        className="flex items-center"
      >
        <svg className="h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 18 16">
          <path
            fillRule="evenodd"
            d="M11.354 1.646a.5.5 0 0 1 0 .708L5.707 8l5.647 5.646a.5.5 0 0 1-.708.708l-6-6a.5.5 0 0 1 0-.708l6-6a.5.5 0 0 1 .708 0z"
          />
        </svg>
      </button>
      {paginationList.map((pageNumber, index) => {
        if (pageNumber === '...') {
          return (
            <div key={index} className="">
              {'. . .'}
            </div>
          );
        }
        return (
          <button
            key={index}
            style={{
              // background: pageNumber === presentPage ? 'white ' : '#e2e2e2',
              // border: pageNumber === presentPage ? '1px solid black' : '',
              fontWeight: pageNumber === presentPage ? '900' : 'normal',
            }}
            className=" font-semibold cursor-pointer text-orgBlue"
            onClick={() => {
              if (typeof pageNumber == 'number') onPageChange(pageNumber);
            }}
          >
            {pageNumber}
          </button>
        );
      })}
      <button
        onClick={() => {
          if (presentPage != lastPage) onPageChange(presentPage + 1);
        }}
        className="flex items-center"
      >
        <svg className="h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 16 16">
          <path
            fillRule="evenodd"
            d="M4.646 1.646a.5.5 0 0 1 .708 0l6 6a.5.5 0 0 1 0 .708l-6 6a.5.5 0 0 1-.708-.708L10.293 8 4.646 2.354a.5.5 0 0 1 0-.708z"
          />
        </svg>
      </button>
    </div>
  );
}
