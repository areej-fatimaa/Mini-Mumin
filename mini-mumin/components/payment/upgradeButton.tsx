import React from 'react';

interface UpgradeButtonProps {
    onClick: () => void;
}

const UpgradeButton: React.FC<UpgradeButtonProps> = ({ onClick }) => {
    return (
        <button
            className="px-4 py-2 bg-primary text-white rounded-md hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-400"
            onClick={onClick}
        >
            Upgrade
        </button>
    );
};

export default UpgradeButton;
