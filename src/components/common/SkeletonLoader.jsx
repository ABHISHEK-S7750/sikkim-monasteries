import React from 'react';

const SkeletonLoader = () => {
  return (
    <div className="rounded-2xl overflow-hidden glass animate-pulse">
      <div className="h-48 bg-gray-200 dark:bg-gray-700 w-full"></div>
      <div className="p-5">
        <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded-md w-3/4 mb-3"></div>
        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded-md w-1/2 mb-4"></div>
        <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded-md w-full mb-2"></div>
        <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded-md w-full mb-6"></div>
        <div className="h-10 bg-gray-200 dark:bg-gray-700 rounded-lg w-full"></div>
      </div>
    </div>
  );
};

export default SkeletonLoader;
