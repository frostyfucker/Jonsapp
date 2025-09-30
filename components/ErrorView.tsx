
import React from 'react';

interface ErrorViewProps {
  message: string;
  onReset: () => void;
}

const ErrorView: React.FC<ErrorViewProps> = ({ message, onReset }) => {
  return (
    <div className="w-full max-w-md mx-auto flex flex-col items-center space-y-6 text-center p-8 bg-red-900/20 border border-red-500 rounded-lg">
      <h2 className="text-3xl font-bold text-red-400">An Error Occurred</h2>
      <p className="text-red-300">{message}</p>
      <button
        onClick={onReset}
        className="px-6 py-3 bg-red-500 text-white font-bold rounded-full hover:bg-red-600 transition-all duration-300"
      >
        Try Again
      </button>
    </div>
  );
};

export default ErrorView;
