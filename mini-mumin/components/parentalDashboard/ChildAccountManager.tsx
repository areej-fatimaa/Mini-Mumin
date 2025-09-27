'use client';
import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { User } from '@/Types/User';
import Modal from 'react-modal';
import { format } from 'date-fns';
import tailwindClasses from '@/tailwindClasses';
import LoadingSpinner from '../UI/LoadingSpinner';

Modal.setAppElement('#__next');

interface ChildAccount {
    name: string;
    points: number;
    badges: string;
    themes: string;
    DaysReadConsecutively: number;
    ReadingDetails: string[];
}

interface Badge {
    badgeId: string;
    Name: string;
    ImageURL: string;
    Description: string;
}

// New Qaida interface
interface QaidaProgress {
    surah: string;
    date: string;
    completed: boolean;
}

export default function ChildAccountManager() {
    const { user } = useAuth();
    const [childAccounts, setChildAccounts] = useState<{ [key: string]: ChildAccount }>({});
    const [loading, setLoading] = useState(true);
    const [loadingBadge, setLoadingBadge] = useState(false);
    const [error, setError] = useState('');
    const [selectedChild, setSelectedChild] = useState<ChildAccount | null>(null);
    const [badges, setBadges] = useState<{ [key: string]: Badge[] }>({});
    const [selectedBadge, setSelectedBadge] = useState<Badge | null>(null);
    const [showBadgeDetails, setShowBadgeDetails] = useState<{ [key: string]: boolean }>({});
    const [newChildName, setNewChildName] = useState('');

    // Qaida state
    const [qaidaModalOpen, setQaidaModalOpen] = useState(false);
    const [qaidaProgress, setQaidaProgress] = useState<QaidaProgress[]>([]);
    const [selectedQaidaChild, setSelectedQaidaChild] = useState<string | null>(null);

    useEffect(() => {
        fetchChildAccounts();
    }, []);

    const fetchChildAccounts = async () => {
        try {
            const response = await fetch('/api/user-data');
            const data = await response.json();
            if (data.success) {
                const userData = data.items.find((item: User) => item.userId === user?.uid);
                if (userData && userData.childAccounts) {
                    setChildAccounts(userData.childAccounts);
                }
            }
        } catch (err) {
            setError('Failed to fetch child accounts');
            console.error('Error fetching child accounts:', err);
        } finally {
            setLoading(false);
        }
    };

    const addChildAccount = async () => {
        if (!newChildName.trim()) return;

        try {
            const response = await fetch('/api/user-data', {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    userId: user?.uid,
                    childName: newChildName
                })
            });

            const data = await response.json();
            if (data.success) {
                setChildAccounts(prev => ({
                    ...prev,
                    [data.data.childId]: data.data
                }));
                setNewChildName('');
            }
        } catch (err) {
            setError('Failed to add child account');
            console.error('Error adding child account:', err);
        }
    };

    const deleteChildAccount = async (childId: string) => {
        try {
            const response = await fetch('/api/user-data', {
                method: 'DELETE',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    userId: user?.uid,
                    childId
                })
            });

            const data = await response.json();
            if (data.success) {
                setChildAccounts(prev => {
                    const newAccounts = { ...prev };
                    delete newAccounts[childId];
                    return newAccounts;
                });
            }
        } catch (err) {
            setError('Failed to delete child account');
            console.error('Error deleting child account:', err);
        }
    };

    const openReadingDetailsModal = (child: ChildAccount) => {
        setSelectedChild(child);
    };

    const closeReadingDetailsModal = () => {
        setSelectedChild(null);
    };

    const formatReadingDetails = (reading: string) => {
        const [surah, timestamp] = reading.split(' - ');
        const formattedDate = format(new Date(timestamp), 'MMMM d, yyyy h:mm a');
        return `${surah} - ${formattedDate}`;
    };

    const fetchBadges = async (childName: string) => {
        try {
            const child = Object.values(childAccounts).find(c => c.name === childName);
            if (!child || !child.badges) return;

            const badgeIds = child.badges.split(',').filter(id => id.trim() !== '');
            const badgeDetails = await Promise.all(
                badgeIds.map(async (badgeId) => {
                    const response = await fetch(`/api/badges/${badgeId}`);
                    const data = await response.json();
                    return data.success ? data.data : null;
                })
            );

            setBadges(prev => ({
                ...prev,
                [childName]: badgeDetails.filter((badge): badge is Badge => badge !== null)
            }));
        } catch (err) {
            console.error('Failed to fetch badge details:', err);
        }
    };

    const handleBadgeClick = (badge: Badge) => {
        setSelectedBadge(badge);
    };

    const closeBadgeModal = () => {
        setSelectedBadge(null);
    };

    const toggleBadgeDetails = async (childName: string) => {
        if (!showBadgeDetails[childName]) {
            setLoadingBadge(true);
            await fetchBadges(childName);
            setLoadingBadge(false);
        }
        setShowBadgeDetails(prev => ({
            ...prev,
            [childName]: !prev[childName]
        }));
    };

    // Qaida logic
    const openQaidaModal = async (childName: string) => {
        setSelectedQaidaChild(childName);
        setQaidaModalOpen(true);

        // Simulate fetch
        const mockQaida: QaidaProgress[] = [
            { surah: 'Al-Fatiha', date: '2025-04-15', completed: true },
            { surah: 'Al-Baqara', date: '2025-04-17', completed: false },
        ];
        setQaidaProgress(mockQaida);
    };

    const closeQaidaModal = () => {
        setQaidaModalOpen(false);
        setSelectedQaidaChild(null);
        setQaidaProgress([]);
    };

    if (loading) {
        return <LoadingSpinner/>
    }

    return (
        <>
            <div className="space-y-6">
                {error && (
                    <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
                        {error}
                    </div>
                )}
                {loadingBadge && <LoadingSpinner/>}

                <div className="bg-white p-6 rounded-lg shadow">
                    <h2 className="text-xl font-semibold mb-4">Add New Child Account</h2>
                    <div className="flex gap-4">
                        <input
                            type="text"
                            value={newChildName}
                            onChange={(e) => setNewChildName(e.target.value)}
                            placeholder="Enter child's name"
                            className="flex-1 p-2 border rounded"
                        />
                        <button
                            onClick={addChildAccount}
                            className={tailwindClasses.button}
                        >
                            Add Child
                        </button>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {Object.entries(childAccounts).map(([childId, child]) => (
                        <div key={childId} className="bg-white p-6 rounded-lg shadow">
                            <div className="flex justify-between items-start mb-4">
                                <h3 className="text-lg font-semibold">{child.name}</h3>
                                <button
                                    onClick={() => deleteChildAccount(childId)}
                                    className="text-red-500 hover:text-red-700"
                                >
                                    Delete
                                </button>
                            </div>
                            <div className="space-y-4">
                                <p className="text-gray-600">Points: {child.points}</p>
                                <p className="text-gray-600">Themes: {child.themes || 'None'}</p>

                                <button
                                    onClick={() => openReadingDetailsModal(child)}
                                    className="px-3 py-1 text-sm rounded bg-gray-200 hover:bg-gray-300"
                                >
                                    Show Reading Details
                                </button>

                                <button
                                    onClick={() => openQaidaModal(child.name)}
                                    className="px-3 py-1 text-sm rounded bg-green-200 hover:bg-green-300"
                                >
                                    Show Qaida Progress
                                </button>

                                <div className="flex justify-between items-center">
                                    <p className="text-gray-600">Badges: {child.badges || 'None'}</p>
                                    <button
                                        onClick={() => toggleBadgeDetails(child.name)}
                                        className={`px-3 py-1 text-sm rounded ${
                                            showBadgeDetails[child.name]
                                                ? 'bg-primary text-white'
                                                : 'bg-gray-200 hover:bg-gray-300'
                                        }`}
                                    >
                                        {showBadgeDetails[child.name] ? 'Hide Badges' : 'Show Badges'}
                                    </button>
                                </div>

                                {showBadgeDetails[child.name] && (
                                    <div className="mt-4 grid grid-cols-2 gap-2">
                                        {badges[child.name]?.map((badge) => (
                                            <div
                                                key={badge.badgeId}
                                                className="bg-white p-2 rounded-lg shadow cursor-pointer hover:shadow-lg transition-shadow"
                                                onClick={() => handleBadgeClick(badge)}
                                            >
                                                <img
                                                    src={badge.ImageURL}
                                                    alt={badge.Name}
                                                    className="w-16 h-16 mx-auto mb-1"
                                                />
                                                <h4 className="text-center text-sm font-semibold">{badge.Name}</h4>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                </div>

                {/* Badge Modal */}
                {selectedBadge && (
                    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
                        <div className="bg-white rounded-lg p-6 max-w-md w-full">
                            <div className="flex justify-between items-start mb-4">
                                <h3 className="text-xl font-bold">{selectedBadge.Name}</h3>
                                <button onClick={closeBadgeModal} className="text-gray-500 hover:text-gray-700">✕</button>
                            </div>
                            <img src={selectedBadge.ImageURL} alt={selectedBadge.Name} className="w-32 h-32 mx-auto mb-4" />
                            <p className="text-gray-600">{selectedBadge.Description}</p>
                        </div>
                    </div>
                )}

                {/* Reading Details Modal */}
                <Modal
                    isOpen={!!selectedChild}
                    onRequestClose={closeReadingDetailsModal}
                    contentLabel="Reading Details Modal"
                    className="bg-white p-6 rounded-lg shadow-lg max-w-lg mx-auto mt-20"
                    overlayClassName="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center"
                >
                    {selectedChild && (
                        <div>
                            <h3 className="text-lg font-semibold mb-4">
                                Reading Details for {selectedChild.name}
                            </h3>
                            <ul className="list-disc list-inside text-gray-600">
                                {selectedChild.ReadingDetails?.map((reading, index) => (
                                    <li key={index}>{formatReadingDetails(reading)}</li>
                                ))}
                            </ul>
                            <button onClick={closeReadingDetailsModal} className="mt-4 px-4 py-2 bg-gray-200 rounded hover:bg-gray-300">Close</button>
                        </div>
                    )}
                </Modal>

                {/* Qaida Progress Modal */}
                <Modal
                    isOpen={qaidaModalOpen}
                    onRequestClose={closeQaidaModal}
                    contentLabel="Qaida Progress"
                    className="bg-white p-6 rounded-lg shadow-lg max-w-lg mx-auto mt-20"
                    overlayClassName="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center"
                >
                    <div>
                        <h3 className="text-lg font-semibold mb-4">Qaida Progress for {selectedQaidaChild}</h3>
                        <ul className="list-disc list-inside text-gray-600 space-y-2">
                            {qaidaProgress.map((item, index) => (
                                <li key={index}>
                                    {item.surah} - {format(new Date(item.date), 'MMMM d, yyyy')} - 
                                    <span className={`ml-2 font-semibold ${item.completed ? 'text-green-600' : 'text-red-600'}`}>
                                        {item.completed ? 'Completed' : 'Incomplete'}
                                    </span>
                                </li>
                            ))}
                        </ul>
                        <button onClick={closeQaidaModal} className="mt-4 px-4 py-2 bg-gray-200 rounded hover:bg-gray-300">Close</button>
                    </div>
                </Modal>
            </div>
        </>
    );
}
