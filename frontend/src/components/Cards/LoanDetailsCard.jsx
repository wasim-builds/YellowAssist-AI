import React from 'react';

const LoanDetailsCard = ({ details, onRateChat }) => {
    return (
        <div className="bg-gradient-to-br from-white to-indigo-50 rounded-2xl p-6 shadow-xl border border-indigo-100 max-w-md">
            <div className="flex items-center gap-3 mb-6">
                <div className="w-14 h-14 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center">
                    <span className="text-3xl">📊</span>
                </div>
                <div>
                    <h3 className="text-xl font-bold text-gray-800">Loan Details</h3>
                    <p className="text-sm text-gray-500">{details.loanAccountId}</p>
                </div>
            </div>

            <div className="space-y-4 mb-6">
                <div className="bg-white rounded-xl p-4 shadow-sm">
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <p className="text-xs text-gray-500 mb-1">Loan Type</p>
                            <p className="font-semibold text-gray-800">{details.loanType}</p>
                        </div>
                        <div>
                            <p className="text-xs text-gray-500 mb-1">Tenure</p>
                            <p className="font-semibold text-gray-800">{details.tenure}</p>
                        </div>
                    </div>
                </div>

                <div className="bg-white rounded-xl p-4 shadow-sm">
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <p className="text-xs text-gray-500 mb-1">Interest Rate</p>
                            <p className="font-semibold text-blue-600">{details.interestRate}%</p>
                        </div>
                        <div>
                            <p className="text-xs text-gray-500 mb-1">EMI Amount</p>
                            <p className="font-semibold text-green-600">₹{details.emiAmount?.toLocaleString()}</p>
                        </div>
                    </div>
                </div>

                <div className="bg-white rounded-xl p-4 shadow-sm">
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <p className="text-xs text-gray-500 mb-1">Principal Pending</p>
                            <p className="font-semibold text-orange-600">₹{details.principalPending?.toLocaleString()}</p>
                        </div>
                        <div>
                            <p className="text-xs text-gray-500 mb-1">Interest Pending</p>
                            <p className="font-semibold text-red-600">₹{details.interestPending?.toLocaleString()}</p>
                        </div>
                    </div>
                </div>

                <div className="bg-white rounded-xl p-4 shadow-sm">
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <p className="text-xs text-gray-500 mb-1">Nominee</p>
                            <p className="font-semibold text-gray-800">{details.nominee}</p>
                        </div>
                        <div>
                            <p className="text-xs text-gray-500 mb-1">Next Payment</p>
                            <p className="font-semibold text-gray-800">
                                {details.nextPaymentDate ? new Date(details.nextPaymentDate).toLocaleDateString() : 'N/A'}
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            <button
                onClick={onRateChat}
                className="w-full py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl font-medium hover:from-purple-700 hover:to-pink-700 transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-2"
            >
                <span>⭐</span>
                <span>Rate Our Chat</span>
            </button>
        </div>
    );
};

export default LoanDetailsCard;
