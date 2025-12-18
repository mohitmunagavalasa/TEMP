import { Dispatch, SetStateAction } from 'react';

// Stepper.js
function Stepper({
  activeStepIndex,
  setActiveStepIndex,
  steps,
  isCreateMode,
}: {
  activeStepIndex: number;
  setActiveStepIndex: Dispatch<SetStateAction<number>>;
  steps: string[];
  isCreateMode: boolean;
}) {
  return (
    <div className={`flex flex-wrap mb-6 justify-center`}>
      {steps.map((value: string, index: number) => {
        return (
          <div key={value + index} className={`flex ${index < steps.length - 1 ? 'flex-1' : ''} justify-center items-center`}>
            <div
              className={`relative w-3 h-3 md:w-7 md:h-7 flex items-center justify-center border md:border-orgBlue ${
                index < activeStepIndex ? 'bg-orgBlue' : 'bg-gray-400 md:bg-white dark:md:bg-slate-600'
              } rounded-full text-center  ${index < activeStepIndex || !isCreateMode ? 'cursor-pointer' : ''} `}
              onClick={() => (index < activeStepIndex || !isCreateMode ? setActiveStepIndex(index) : '')}
            >
              {index < activeStepIndex ? (
                <span className="hidden md:inline text-white font-bold">&#10003;</span>
              ) : (
                <span className={`hidden md:inline text-orgBlue dark:text-white`}>{index + 1}</span>
              )}
              <span
                className={`absolute top-full ${
                  index == 0 ? 'left-0 md:left-auto' : ''
                } w-max uppercase text-[10px] md:text-xs font-normal light md:inline ${activeStepIndex == index ? 'inline' : 'hidden'}`}
              >
                {value}
              </span>
            </div>
            <div
              className={`${
                index < steps.length - 1
                  ? `border-t-2 dark:border-slate-400 flex flex-1 justify-center left-1/2 top-1 md:top-3 -z-10 transition duration-150 ease-in-out
                  ${index < activeStepIndex ? 'border-orgBlue' : ''}`
                  : ''
              }`}
            ></div>
          </div>
        );
      })}
    </div>
  );
}

export default Stepper;
