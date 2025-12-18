function SortArrow(props: { handleSort: (arg0: string, arg1: string) => void; field: string; sortField: string; sortOrder: string }) {
  return (
    <div className="flex flex-row ml-1">
      <div
        onClick={() =>
          (props.sortField != props.field ? props.handleSort(`${props.field}`, 'ASC') : props.sortOrder == 'ASC')
            ? props.handleSort(`${props.field}`, 'DESC')
            : props.handleSort(`${props.field}`, 'ASC')
        }
        className={` ${props.sortField == props.field ? (props.sortOrder == 'DESC' ? 'hidden' : '') : ''}`}
      >
        <svg className="w-2 h-4" viewBox="0 0 6 12" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path
            d="M0.769226 2.76923L3.07692 0.46154M3.07692 0.46154L5.38461 2.76923M3.07692 0.46154V11.5385"
            stroke={` ${props.sortField == props.field ? (props.sortOrder == 'ASC' ? 'black' : '#b0bec5') : '#607d8b'}  `}
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
      <div
        onClick={() =>
          (props.sortField != props.field ? props.handleSort(`${props.field}`, 'DESC') : props.sortOrder == 'DESC')
            ? props.handleSort(`${props.field}`, 'ASC')
            : props.handleSort(`${props.field}`, 'DESC')
        }
        className={` ${props.sortField == props.field ? (props.sortOrder == 'ASC' || props.sortOrder == '' ? 'hidden' : '') : 'hidden'}`}
      >
        <svg viewBox="0 0 6 12" fill="none" className={`w-2 h-4 rotate-180`} xmlns="http://www.w3.org/2000/svg">
          <path
            d="M0.769226 2.76923L3.07692 0.46154M3.07692 0.46154L5.38461 2.76923M3.07692 0.46154V11.5385"
            stroke={` ${props.sortField == props.field ? (props.sortOrder == 'DESC' ? 'black' : '#b0bec5') : '#607d8b'}  `}
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    </div>
  );
}
export default SortArrow;
