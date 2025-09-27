import React, { useEffect, useState } from 'react';
import { QuranSurah } from '@/Types/Quran_API';
import styles from './SurahList.module.css';
import { setSelectedSurah as setSurahCookie } from "@/Functions/cookies/setters";
import { SurahService } from '@/Functions/Quran/SurahService';



interface SurahListProps {
    onSurahClick: (surah: QuranSurah, id: number) => void;
    currentSurah?: number;
}

const SurahList: React.FC<SurahListProps> = ({ onSurahClick, currentSurah }) => {
    const [surahs, setSurahs] = useState<QuranSurah[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [, setSelectedSurahState] = useState<QuranSurah | null>(null);
    const surahService = new SurahService();

    useEffect(() => {
        const fetchSurahs = async () => {
            if (surahs.length === 114) {
                setLoading(false);
                return;
            }
            const surahData = await surahService.fetchSurahs();
            setSurahs(surahData);
            setLoading(false);
        };

        fetchSurahs();
    }, [surahs.length, surahService]);

    const handleSurahClick = (surah: QuranSurah) => {
        setSurahCookie(surah.id);
        setSelectedSurahState(surah);
        if (onSurahClick) {
            onSurahClick(surah, surah.id);
        }
    };

    if (loading) {
        return <div className={styles.loading}>Loading...</div>;
    }

    return (
        <>
            <div className={`${styles.container}`} ></div>
            <h1 className={styles.title}>Surah List</h1>
            <div className={styles.scrollContainer}></div>
            <ul className={styles.list}>
                {surahs.map((surah) => (
                <li 
                    key={surah.id} 
                    className={`${styles.listItem} hover:bg-highlight ${surah.id === currentSurah ? 'bg-highlight' : ''}`} 
                    onClick={() => handleSurahClick(surah)}
                >
                    <span className={`${styles.surahId}`}>{surah.id}.</span> 
                    <span className={styles.surahName}>{surah.name_complex}</span> 
                    <span className={styles.surahArabic}>({surah.name_arabic})</span>
                </li>
                ))}
            </ul>
        </>
    );
};

export default SurahList;