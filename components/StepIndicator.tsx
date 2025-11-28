import React from 'react';

interface StepIndicatorProps {
  currentStep: number;
  totalSteps: number;
  stepNames: string[];
  onStepClick: (step: number) => void;
}

export const StepIndicator: React.FC<StepIndicatorProps> = ({ currentStep, totalSteps, stepNames, onStepClick }) => {
  return (
    <div className="w-full py-6">
      <div className="flex items-center justify-between relative">
        <div className="absolute left-0 top-1/2 transform -translate-y-1/2 w-full h-1 bg-slate-200 -z-10 rounded"></div>
        <div 
            className="absolute left-0 top-1/2 transform -translate-y-1/2 h-1 bg-indigo-600 -z-10 rounded transition-all duration-300"
            style={{ width: `${(currentStep / (totalSteps - 1)) * 100}%` }}
        ></div>

        {Array.from({ length: totalSteps }).map((_, idx) => {
          const isActive = idx === currentStep;
          const isCompleted = idx < currentStep;

          return (
            <div
              key={idx}
              role="button"
              tabIndex={idx < currentStep ? 0 : -1}
              onClick={() => idx < currentStep && onStepClick(idx)}
              className={`flex flex-col items-center group focus:outline-none ${idx <= currentStep ? 'cursor-pointer' : 'cursor-not-allowed'}`}
            >
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold border-2 transition-all duration-300
                  ${isActive ? 'bg-indigo-600 border-indigo-600 text-white scale-110 shadow-lg' : 
                    isCompleted ? 'bg-indigo-600 border-indigo-600 text-white hover:bg-indigo-700' : 
                    'bg-white border-slate-300 text-slate-400'}`}
              >
                {isCompleted ? '✓' : idx + 1}
              </div>
              <span className={`absolute mt-10 text-xs font-medium whitespace-nowrap transition-colors duration-300 hidden sm:block
                ${isActive ? 'text-indigo-700' : isCompleted ? 'text-indigo-600' : 'text-slate-400'}`}>
                {stepNames[idx]}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};