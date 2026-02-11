import React from 'react';
import { LoanAccountsCarousel } from './LoanAccountCard';
import LoanDetailsCard from './LoanDetailsCard';
import CSATSurvey from './CSATSurvey';

const RichMediaCards = ({ data }) => {
    const { type, content, actions } = data;

    switch (type) {
        case 'loan_accounts':
            return (
                <LoanAccountsCarousel
                    accounts={content}
                    onSelect={actions?.onSelect}
                />
            );
        case 'loan_details':
            return (
                <LoanDetailsCard
                    details={content}
                    onRateChat={actions?.onRateChat}
                />
            );
        case 'csat_survey':
            return (
                <CSATSurvey
                    onSubmitRating={actions?.onSubmitRating}
                    onSubmitFeedback={actions?.onSubmitFeedback}
                />
            );
        default:
            return null;
    }
};

export default RichMediaCards;
