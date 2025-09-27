'use client'
import { useEffect, useState } from "react";
import SurahList from "@/components/Quran/SurahList";
import { onPageLoadApplyTheme } from "@/Functions/ThemeApply";
import "@/app/globals.css"
import router from "next/router";
import QuranVerseWise from "@/components/Quran/QuranVerseWise";
import styles from './Read.module.css';
import QuranPageWise from "@/components/Quran/QuranPageWise";
import { getCookie } from "@/Functions/cookies/cookieAbstractions";
import { FETCH_PAGENUMBER_FROM_VERSEKEY } from "@/APIEnpoints";
import { 
    BookmarkIcon, 
    ListBulletIcon,
    ArrowsRightLeftIcon,
    ArrowLeftIcon
} from '@heroicons/react/24/outline';
import { Surah } from "@/Types/Surah";

export default function SpeechHighlight() {
    const [SelectedSurah, setSelectedSurah] = useState<number>(1);
    const [SelectedAyah, setSelectedAyah] = useState<number>(1);
    const [, setpageNumberBookMark] = useState<number>(0);
    const [currentPage, setCurrentPage] = useState<number>(0);
    const [, setSurahText] = useState<string>("");
    const [isVerseMode, setIsVerseMode] = useState(false);
    const [showSurahList, setShowSurahList] = useState(true);
    const [verseKey, setVerseKey] = useState(getCookie("verse-key"));

    useEffect(()=>{onPageLoadApplyTheme()}, [])

    function handleBookmarkButtonClick(){
        setVerseKey(getCookie("verse-key"));
        setSelectedSurah(parseInt((verseKey??"1:1")?.split(":")[0]));
        setSelectedAyah(parseInt((verseKey??"1:1")?.split(":")[1]))
        const pageNum = async () => {
            const res = await FETCH_PAGENUMBER_FROM_VERSEKEY(verseKey ?? "1:1");
            setpageNumberBookMark(res.verse.page_number);
            setCurrentPage(res.verse.page_number);
        };
        pageNum();
    }

    const handleSurahSelect = async (surah: Surah, id: number) => {
        setSelectedSurah(id);
        // Special case for Surah Al-Fatiha (Surah 1)
        if (id === 1) {
            setCurrentPage(0); // Surah Al-Fatiha starts on page 0
        } else {
            // For all other surahs, fetch their first page
            const res = await FETCH_PAGENUMBER_FROM_VERSEKEY(`${id}:1`);
            setCurrentPage(res.verse.page_number - 1); // Convert to 0-based index
        }
    };

    return (
        <div className="min-h-screen bg-background">
            {/* Header */}
            <div className="sticky top-0 z-50 bg-background border-b border-primary shadow-sm">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center justify-between h-16">
                        <div className="flex items-center space-x-4">
                            <button 
                                onClick={() => router.push("/")}
                                className="flex items-center text-text hover:text-primary transition-colors"
                            >
                                <ArrowLeftIcon className="h-5 w-5 mr-1" />
                                Back
                            </button>
                            <h1 className="text-xl font-semibold text-text">Quran Reader</h1>
                        </div>
                        <div className="flex items-center space-x-2">
                            <button 
                                onClick={() => setShowSurahList(!showSurahList)}
                                className="flex items-center px-3 py-2 rounded-md text-text hover:bg-primary/10 transition-colors"
                            >
                                <ListBulletIcon className="h-5 w-5 mr-1" />
                                {showSurahList ? "Hide List" : "Show List"}
                            </button>
                            <button 
                                onClick={() => setIsVerseMode(!isVerseMode)}
                                className="flex items-center px-3 py-2 rounded-md text-text hover:bg-primary/10 transition-colors"
                            >
                                <ArrowsRightLeftIcon className="h-5 w-5 mr-1" />
                                {isVerseMode ? "Page View" : "Verse View"}
                            </button>
                            <button 
                                onClick={handleBookmarkButtonClick}
                                className="flex items-center px-3 py-2 rounded-md text-text hover:bg-primary/10 transition-colors"
                            >
                                <BookmarkIcon className="h-5 w-5 mr-1" />
                                Bookmark
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Main Content */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
                <div className="flex">
                    {/* Surah List Sidebar */}
                    <div className={`${styles.surahList} ${showSurahList ? styles.show : styles.hide}`}>
                        <div className="bg-background border-r border-primary h-full">
                            <SurahList 
                                onSurahClick={handleSurahSelect} 
                                currentSurah={SelectedSurah}
                            />
                        </div>
                    </div>

                    {/* Quran Content */}
                    <div className="flex-1 min-h-[calc(100vh-4rem)] overflow-y-auto">
                        {isVerseMode ? (
                            <QuranVerseWise 
                                isUthmani={true} 
                                chapterNumber={SelectedSurah} 
                                accessSurahText={(surahTextInput: string) => { setSurahText(surahTextInput); }}
                                ayahNumber={SelectedAyah}
                            />
                        ) : (
                            <QuranPageWise 
                                isUthmani={true} 
                                accessSurahText={(surahTextInput: string) => { setSurahText(surahTextInput); }}
                                pageNumber={currentPage}
                                selectedSurah={SelectedSurah}
                            />
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
