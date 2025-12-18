import { useEffect, useRef, useState, ReactElement } from 'react';

type iProps = {
  //   display: boolean;
  isDisplay: boolean;
  togglePopover: (value: boolean) => void;
  content: ReactElement;
  children: ReactElement;
};

function KebabPopover(props: iProps) {
  const popoverRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [showPopover, setShowPopover] = useState<boolean>(false);
  const [position, setPosition] = useState<{ [key: string]: any }>({ x: 0, y: 0 });

  function onPopoverButtonClick(e: React.MouseEvent<HTMLButtonElement>) {
    const leftGap = e.clientX;
    const topGap = e.clientY;
    const rightGap = window.outerWidth - e.clientX;
    const bottomGap = window.outerHeight - e.clientY;
    const popoverWidth = popoverRef.current?.clientWidth || 50; // min-width 50px.
    const popoverHeight = popoverRef.current?.clientHeight || 50; // min-height 50px for a span element.

    let popoverX = 0;
    let popoverY = 0;

    if (leftGap > popoverWidth) {
      popoverX = leftGap - popoverWidth - 20;
    } else {
      popoverX = leftGap + 20;
    }
    if (topGap > popoverHeight) {
      popoverY = topGap - popoverHeight - 20;
    } else {
      popoverY = topGap + 20;
    }

    setPosition({ x: popoverX, y: popoverY });

    if (popoverRef.current && overlayRef.current) {
      popoverRef.current.style.visibility = 'visible';
      overlayRef.current.style.visibility = 'visible';
    }
    // setShowPopover(true);
    // overlayRef.current?.classList.toggle('hidden');
    props.togglePopover(props.isDisplay);
  }

  return (
    <>
      {props.isDisplay && (
        <div
          className="fixed left-0 top-0 w-screen h-screen z-50"
          ref={overlayRef}
          //   style={{ visibility: 'hidden' }}
          onClick={(e: React.SyntheticEvent<HTMLDivElement>) => {
            const target = e.target as HTMLDivElement;
            overlayRef.current?.classList.toggle('hidden');
            popoverRef.current?.classList.toggle('hidden');
            //   setShowPopover(false);
            if (popoverRef.current) {
              popoverRef.current.style.visibility = 'hidden';
            }
            target.style.visibility = 'hidden';
            props.togglePopover(props.isDisplay);
          }}
        >
          <div
            className={`absolute min-w-[50px] max-w-[300px] max-h-[200px] overflow-y-auto custom-scroll rounded-md border dark:border-black bg-slate-100 dark:bg-slate-800 `}
            ref={popoverRef}
            style={{ left: `${position.x}px`, top: `${position.y}px` }}
            onClick={(e: React.SyntheticEvent<HTMLDivElement>) => {
              e.stopPropagation();
            }}
          >
            {props.content}
          </div>
        </div>
      )}
      <button className="" tabIndex={-1} ref={buttonRef} onClick={onPopoverButtonClick}>
        <span>{props.children}</span>
      </button>
    </>
  );
}
export default KebabPopover;
