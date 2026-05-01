import React from 'react';

const sizeMap = {
  sm: 'w-5 h-5 border-2',
  md: 'w-8 h-8 border-[3px]',
  lg: 'w-12 h-12 border-4',
};

const LoadingSpinner = ({ size = 'md', className = '', label = '' }) => (
  <div className={`flex flex-col items-center justify-center gap-3 ${className}`}>
    <div className={`${sizeMap[size]} border-brand-mint border-t-transparent rounded-full animate-spin`} />
    {label && <p className="text-sm font-medium text-slate-500">{label}</p>}
  </div>
);

export default LoadingSpinner;
