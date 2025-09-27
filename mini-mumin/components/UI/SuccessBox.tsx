import React from 'react';

interface SuccessBoxProps {
    message: string;
}

const SuccessBox: React.FC<SuccessBoxProps> = ({ message }) => {
    return (
        <div className="p-4 bg-primary text-text border border-red-400 rounded-md my-2">
            <strong>Error: </strong>{message}
        </div>
    );
};

export default SuccessBox;