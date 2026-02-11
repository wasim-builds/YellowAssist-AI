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

export const LoanDetailsCard = ({ details, onRateChat }) => {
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

export const CSATSurvey = ({ onSubmitRating, onSubmitFeedback }) => {
    const [selectedRating, setSelectedRating] = React.useState(null);
    const [feedback, setFeedback] = React.useState('');
    const [submitted, setSubmitted] = React.useState(false);

    const ratings = [
        { value: 'Good', emoji: '😊', color: 'from-green-500 to-emerald-600', hoverColor: 'hover:from-green-600 hover:to-emerald-700' },
        { value: 'Average', emoji: '😐', color: 'from-yellow-500 to-orange-600', hoverColor: 'hover:from-yellow-600 hover:to-orange-700' },
        { value: 'Bad', emoji: '😞', color: 'from-red-500 to-pink-600', hoverColor: 'hover:from-red-600 hover:to-pink-700' }
    ];

    const handleRatingClick = async (rating) => {
        setSelectedRating(rating);
        await onSubmitRating(rating);
    };

    const handleFeedbackSubmit = async () => {
        if (feedback.trim()) {
            await onSubmitFeedback(feedback);
            setSubmitted(true);
        }
    };

    if (submitted) {
        return (
            <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-2xl p-8 shadow-lg border border-green-200 max-w-md text-center">
                <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4">
                    <span className="text-4xl">✓</span>
                </div>
                <h3 className="text-2xl font-bold text-gray-800 mb-2">Thank You!</h3>
                <p className="text-gray-600">Your feedback helps us improve our service.</p>
            </div>
        );
    }

    return (
        <div className="bg-gradient-to-br from-white to-purple-50 rounded-2xl p-6 shadow-xl border border-purple-100 max-w-md">
            <div className="text-center mb-6">
                <h3 className="text-xl font-bold text-gray-800 mb-2">How was your experience?</h3>
                <p className="text-sm text-gray-600">Your feedback helps us serve you better</p>
            </div>

            <div className="flex gap-3 mb-6">
                {ratings.map((rating) => (
                    <button
                        key={rating.value}
                        onClick={() => handleRatingClick(rating.value)}
                        className={`flex-1 py-4 rounded-xl font-medium transition-all shadow-md ${selectedRating === rating.value
                                ? `bg-gradient-to-br ${rating.color} text-white scale-105 shadow-lg`
                                : `bg-white text-gray-700 hover:shadow-lg ${rating.hoverColor} hover:text-white`
                            }`}
                    >
                        <div className="text-3xl mb-1">{rating.emoji}</div>
                        <div className="text-sm">{rating.value}</div>
                    </button>
                ))}
            </div>

            {selectedRating && (
                <div className="animate-fadeIn">
                    <textarea
                        value={feedback}
                        onChange={(e) => setFeedback(e.target.value)}
                        placeholder="Tell us more about your experience... (optional)"
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none mb-4"
                        rows="3"
                    />
                    <button
                        onClick={handleFeedbackSubmit}
                        className="w-full py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl font-medium hover:from-purple-700 hover:to-pink-700 transition-all shadow-md hover:shadow-lg"
                    >
                        Submit Feedback
                    </button>
                </div>
            )}
        </div>
    );
};
