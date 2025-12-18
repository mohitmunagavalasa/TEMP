import React, { useState } from 'react';
import Image from 'next/image';

const Unauthorized = (props: any) => {
  const [logoDisplay, setLogoDisplay] = useState(true);
  return (
    <>
      <div className="h-screen w-screen flex justify-center bg-no-repeat bg-cover">
        <div className="grow flex flex-row flex-wrap justify-center border bg-white">
          <div className="min-w-min md:grow flex flex-col  justify-center items-center md:border-r ">
            <div className="px-6 pb-24 flex flex-col gap-3 ">
              {process.env.NEXT_PUBLIC_ORG_LOGO && (
                <img className="h-36 w-[25rem]" src={process.env.NEXT_PUBLIC_ORG_LOGO} alt={process.env.NEXT_PUBLIC_ORG_NAME} />
              )}
              <span className="text-5xl font-bold text-[#09093a] self-center">Quixr</span>
            </div>
          </div>
          <div className=" w-full md:w-[500px] flex flex-col items-center justify-center">
            <div className="p-6 w-[400px] flex flex-col gap-3 items-center">
              <span className="text-5xl font-semibold text-black">401</span>
              <div className="w-20 border-b-2"></div>
              <span>Not authenticated</span>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Unauthorized;
