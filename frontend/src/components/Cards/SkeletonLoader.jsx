import React from 'react';

export const LoanAccountSkeleton = () => (
    <div className="bg-white p-4 rounded-xl shadow-md min-w-[280px] h-[160px] animate-pulse border border-gray-100">
        <div className="flex justify-between items-start mb-4">
            <div className="h-6 bg-gray-200 rounded w-1/3"></div>
            <div className="h-5 bg-gray-200 rounded w-1/4"></div>
        </div>
        <div className="space-y-3">
             <div className="h-4 bg-gray-200 rounded w-3/4"></div>
             <div className="h-4 bg-gray-200 rounded w-1/2"></div>
        </div>
        <div className="mt-6 h-8 bg-gray-200 rounded w-full"></div>
    </div>
);

export const LoanDetailsSkeleton = () => (
    <div className="bg-white p-5 rounded-xl shadow-lg w-full max-w-sm animate-pulse border border-gray-100">
        <div className="h-6 bg-gray-200 rounded w-1/2 mb-4 mx-auto"></div>
        <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
                <div className="h-16 bg-gray-200 rounded"></div>
                <div className="h-16 bg-gray-200 rounded"></div>
                <div className="h-16 bg-gray-200 rounded"></div>
                <div className="h-16 bg-gray-200 rounded"></div>
            </div>
            <div className="h-20 bg-gray-200 rounded w-full"></div>
        </div>
    </div>
);
