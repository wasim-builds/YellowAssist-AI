import React, { useState } from 'react';

const CSATSurvey = ({ onSubmitRating, onSubmitFeedback }) => {
    const [selectedRating, setSelectedRating] = useState(null);
    const [feedback, setFeedback] = useState('');
    const [submitted, setSubmitted] = useState(false);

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

export default CSATSurvey;
