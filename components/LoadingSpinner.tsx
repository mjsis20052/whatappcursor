
// components/LoadingSpinner.tsx
import React from 'react';

const LoadingSpinner: React.FC = () => {
  return (
    <div className="flex items-center justify-center">
      <div className="w-6 h-6 border-2 border-t-2 border-whatsapp-green border-t-transparent rounded-full animate-spin"></div>
    </div>
  );
};

export default LoadingSpinner;
