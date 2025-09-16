import React from 'react';
import { CheckCircle, Upload, Search, FileText } from 'lucide-react';

interface ProgressStepsProps {
  currentStep: number;
}

const ProgressSteps: React.FC<ProgressStepsProps> = ({ currentStep }) => {
  const steps = [
    { icon: Upload, label: 'Upload', number: 1 },
    { icon: Search, label: 'Analyze', number: 2 },
    { icon: FileText, label: 'Matched Trials', number: 3 }
  ];

  return (
    <div className="flex items-center justify-center space-x-8 mb-8">
      {steps.map((step, index) => {
        const Icon = step.icon;
        const isCompleted = currentStep > step.number;
        const isActive = currentStep === step.number;
        
        return (
          <div key={step.number} className="flex items-center">
            <div className="flex flex-col items-center">
              <div className={`
                w-12 h-12 rounded-full flex items-center justify-center border-2 transition-all duration-300
                ${isCompleted 
                  ? 'bg-blue-600 border-blue-600 text-white' 
                  : isActive 
                    ? 'border-blue-600 bg-blue-50 text-blue-600'
                    : 'border-gray-300 bg-gray-50 text-gray-400'
                }
              `}>
                {isCompleted ? (
                  <CheckCircle className="w-6 h-6" />
                ) : (
                  <Icon className="w-6 h-6" />
                )}
              </div>
              <span className={`
                mt-2 text-sm font-medium
                ${isCompleted || isActive ? 'text-blue-600' : 'text-gray-400'}
              `}>
                {step.label}
              </span>
            </div>
            {index < steps.length - 1 && (
              <div className={`
                w-16 h-0.5 mx-4 transition-all duration-300
                ${currentStep > step.number ? 'bg-blue-600' : 'bg-gray-300'}
              `} />
            )}
          </div>
        );
      })}
    </div>
  );
};

export default ProgressSteps;