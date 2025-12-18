import Image from 'next/image';

import { useState } from 'react';
export const Loader = () => {
  const theme = document.documentElement.classList.contains('dark') ? '#FFFFFF' : '#08083A';

  return (
    <div className="z-[200]  h-screen w-screen fixed top-0 left-0 flex justify-center items-center bg-black/20 dark:bg-slate-900/70">
      {process.env.NEXT_PUBLIC_LOADER ? (
        <img src={process.env.NEXT_PUBLIC_LOADER} alt="Loader" />
      ) : (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path className="left" d="M4.5 1V18C4.5 19.3807 5.61929 20.5 7 20.5H14.5" stroke="#EE9C38" strokeWidth="5" />
          <path className="right" d="M19.5 23L19.5 6C19.5 4.61929 18.3807 3.5 17 3.5H9.5" stroke="#004788" strokeWidth="5" />
        </svg>
      )}
    </div>
  );
};
