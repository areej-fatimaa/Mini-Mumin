import React from 'react';

interface PaymentCardProps {
    title: string;
    description: string;
    price: string;
    isCurrentPlan: boolean;
    onPay: () => void;
}

const PaymentCard: React.FC<PaymentCardProps> = ({ title, description, price, isCurrentPlan, onPay }) => {
    return (
        <div className="payment-card border border-primary rounded-lg p-4 max-w-sm text-center shadow-md">
            <h3 className="text-xl font-semibold mb-2">{title}</h3>
            <p className="text-base text-gray-600 mb-2">{description}</p>
            <p className="text-lg font-bold text-gray-800 mb-4">Price: {price}</p>
            <button
                className={`px-4 py-2 text-white rounded ${
                    isCurrentPlan
                        ? 'bg-gray-400 cursor-not-allowed'
                        : 'bg-blue-500 hover:bg-blue-600'
                }`}
                onClick={onPay}
                disabled={isCurrentPlan}
            >
                {isCurrentPlan ? 'Current Plan' : 'Pay'}
            </button>
        </div>
    );
};

export default PaymentCard;
