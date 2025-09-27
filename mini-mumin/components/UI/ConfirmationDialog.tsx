import React from 'react';
import tailwindClasses from '@/tailwindClasses';

interface ConfirmationDialogProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: () => void;
    title: string;
    message: string;
}

const ConfirmationDialog: React.FC<ConfirmationDialogProps> = ({
    isOpen,
    onClose,
    onConfirm,
    title,
    message
}) => {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-gray-900/50 flex items-center justify-center z-50">
            <div className={`bg-background p-6 rounded-lg shadow-xl max-w-md w-full mx-4 ${tailwindClasses.border}`}>
                <h2 className="text-xl font-semibold mb-4 text-text">{title}</h2>
                <p className="mb-6 text-text">{message}</p>
                <div className="flex justify-end space-x-4">
                    <button
                        onClick={onClose}
                        className={`px-4 py-2 rounded ${tailwindClasses.button}`}
                    >
                        Cancel
                    </button>
                    <button
                        onClick={onConfirm}
                        className="px-4 py-2 rounded bg-primary text-white hover:bg-primary/90"
                    >
                        Confirm
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ConfirmationDialog; 