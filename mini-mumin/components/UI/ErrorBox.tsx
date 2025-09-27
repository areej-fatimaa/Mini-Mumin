import React from 'react';

interface ErrorBoxProps {
    message: string;
}

const ErrorBox: React.FC<ErrorBoxProps> = ({ message }) => {
    return (
        <div className="p-4 bg-primary text-text border border-red-400 rounded-md my-2">
            <strong>Error: </strong>{message}
        </div>
    );
};

export default ErrorBox;