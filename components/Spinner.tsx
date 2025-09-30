import React from 'react';

interface SpinnerProps {
    message: string;
    size?: 'large' | 'small';
}

const Spinner: React.FC<SpinnerProps> = ({ message, size = 'large' }) => {
  const sizeClasses = size === 'large' 
    ? { container: 'p-8', spinner: 'w-16 h-16 border-4', text: 'text-lg' }
    : { container: 'p-2', spinner: 'w-6 h-6 border-2', text: 'text-sm' };

  return (
    <div className={`flex flex-col items-center justify-center space-y-2 ${sizeClasses.container}`}>
      <div className={`${sizeClasses.spinner} border-dashed rounded-full animate-spin border-teal-400`}></div>
      <p className={`text-teal-300 font-medium ${sizeClasses.text}`}>{message}</p>
    </div>
  );
};

export default Spinner;