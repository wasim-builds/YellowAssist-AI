import React from 'react';

export const LoanAccountCard = ({ account, onSelect }) => {
    return (
        <div className="bg-gradient-to-br from-white to-blue-50 rounded-2xl p-6 shadow-lg hover:shadow-2xl transition-all border border-blue-100 min-w-[280px]">
            <div className="flex items-start justify-between mb-4">
                <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center">
                    <span className="text-2xl">🏦</span>
                </div>
                <span className="px-3 py-1 bg-green-100 text-green-700 text-xs font-semibold rounded-full">
                    Active
                </span>
            </div>

            <h3 className="text-lg font-bold text-gray-800 mb-1">{account.loanType}</h3>
            <p className="text-sm text-gray-500 mb-4">Account: {account.loanAccountId}</p>

            <div className="space-y-2 mb-6">
                <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">Tenure</span>
                    <span className="font-semibold text-gray-800">{account.tenure}</span>
                </div>
            </div>

            <button
                onClick={() => onSelect(account.loanAccountId)}
                className="w-full py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl font-medium hover:from-blue-700 hover:to-indigo-700 transition-all shadow-md hover:shadow-lg transform hover:scale-105 active:scale-95"
            >
                Select This Account →
            </button>
        </div>
    );
};

export const LoanAccountsCarousel = ({ accounts, onSelect }) => {
    return (
        <div className="my-4">
            <div className="flex gap-4 overflow-x-auto pb-4 snap-x snap-mandatory scrollbar-hide">
                {accounts.map((account) => (
                    <div key={account.loanAccountId} className="snap-center">
                        <LoanAccountCard account={account} onSelect={onSelect} />
                    </div>
                ))}
            </div>
            <style jsx>{`
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
        .scrollbar-hide {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}</style>
        </div>
    );
};
