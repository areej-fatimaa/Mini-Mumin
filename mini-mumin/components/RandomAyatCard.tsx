import { useState } from 'react';
import { SparklesIcon } from '@heroicons/react/24/outline';

interface Ayat {
    surah_ayat: string;
    Arabic: string;
    English: string;
    Urdu: string;
    parsedSurah: string;
    parsedAyat: string;
}

export default function RandomAyatCard() {
    const [selectedAyat, setSelectedAyat] = useState<Ayat | null>(null);
    const [loadingAyat, setLoadingAyat] = useState(false);

    const fetchRandomAyat = async () => {
        setLoadingAyat(true);
        try {
            const response = await fetch('/api/ayat/random');
            const data = await response.json();
            if (data.success) {
                setSelectedAyat(data.data);
            }
        } catch (error) {
            console.error('Error fetching random ayat:', error);
        } finally {
            setLoadingAyat(false);
        }
    };

    return (
        <>
            <div className="bg-background p-6 rounded-lg shadow-md hover:shadow-lg transition-shadow border border-border cursor-pointer" onClick={fetchRandomAyat}>
                <div className="flex items-center gap-3">
                    <SparklesIcon className="w-5 h-5 text-primary" />
                    <h3 className="text-lg font-medium text-text">Random Ayat</h3>
                </div>
                <p className="mt-2 text-sm text-text/60">
                    {loadingAyat ? 'Loading...' : 'Get a random ayat from the Quran'}
                </p>
            </div>

            {/* Ayat Modal */}
            {selectedAyat && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
                    <div className="bg-background rounded-lg p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-border">
                        <div className="flex justify-between items-start mb-4">
                            <h3 className="text-xl font-bold text-text">Quran Ayat</h3>
                            <button
                                onClick={() => setSelectedAyat(null)}
                                className="text-text/60 hover:text-text"
                            >
                                ✕
                            </button>
                        </div>
                        
                        <div className="space-y-6">
                            {/* Arabic Text */}
                            <div className="text-right">
                                <p className="text-3xl font-arabic mb-2 text-text">{selectedAyat.Arabic}</p>
                                <p className="text-sm text-text/60">
                                    {selectedAyat.parsedSurah}, Ayat {selectedAyat.parsedAyat}
                                </p>
                            </div>

                            {/* English Translation */}
                            <div>
                                <h4 className="text-sm font-semibold text-text/60 mb-1">English Translation</h4>
                                <p className="text-lg text-text">{selectedAyat.English}</p>
                            </div>

                            {/* Urdu Translation */}
                            <div>
                                <h4 className="text-sm font-semibold text-text/60 mb-1">اردو ترجمہ</h4>
                                <p className="text-lg text-right text-text">{selectedAyat.Urdu}</p>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
} 