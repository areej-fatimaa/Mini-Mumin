import { fetchQuranPage } from "@/Functions/Quran/QuranAPI";
import React, { useEffect, useState } from "react";
import tailwindClasses from "@/tailwindClasses";
import rtlStyles from "@/styles";
import { Bismillah } from "@/Constants";
import { setCookie, getCookie } from "@/Functions/cookies/cookieAbstractions";
import ConfirmationDialog from "../UI/ConfirmationDialog";
import LoadingSpinner from "../UI/LoadingSpinner";

interface QuranPageWiseProps {
    isUthmani: boolean;
    accessSurahText: (arg0: string) => void;
    pageNumber: number;
    selectedSurah: number;
}

const QuranPageWise: React.FC<QuranPageWiseProps> = ({ isUthmani, accessSurahText, pageNumber, selectedSurah }) => {
    const [chapterText, setChapterText] = useState<string | null>(null);
    const [currentPage, setCurrentPage] = useState<number>(pageNumber);
    const [totalPages,] = useState<number>(604);
    const [bookmarkedVerses, setBookmarkedVerses] = useState<string[]>([]);
    const [showConfirmation, setShowConfirmation] = useState(false);
    const [selectedVerseKey, setSelectedVerseKey] = useState<string | null>(null);
    const [hasNextPageInSurah, setHasNextPageInSurah] = useState<boolean>(true);

    useEffect(() => {
        const bookmarks = getCookie("bookmarked-verses");
        if (bookmarks) {
            setBookmarkedVerses(JSON.parse(bookmarks));
        }
    }, []);

    useEffect(() => {
        setCurrentPage(pageNumber);
    }, [pageNumber]);

    useEffect(() => {
        const fetchChapterData = async () => {
            const data = await fetchQuranPage(currentPage + 1, isUthmani);

            // Filter verses to only show those from the selected surah
            const filteredData = data.filter(verse => {
                const verseChapterId = parseInt(verse.verse_key.split(':')[0]);
                return verseChapterId === selectedSurah;
            });

            if (filteredData.length === 0) {
                setChapterText("No verses from this surah on this page.");
                accessSurahText("");
                setHasNextPageInSurah(false);
                return;
            }

            const combinedText = filteredData.map(verse => {
                const text = isUthmani ? verse.text_uthmani : verse.text_indopak;
                const verseNumber = verse.verse_key.split(':')[1];
                const verseKey = verse.verse_key;
                const isBookmarked = bookmarkedVerses.includes(verseKey);

                if(text === void 0)
                    return <LoadingSpinner key={`loading-spinner-${verse.verse_key}`} />

                return `
                    <span class="verse-text ${isBookmarked ? 'bookmarked' : ''}" data-verse-key="${verseKey}">
                        ${text.replace(/[\u06DD\u06DE\u06E0-\u06E4]/g, '')} 
                        <span class="verse-circle ${verseKey === getCookie("verse-key") ? 'selected' : ''}" data-verse-key="${verseKey}">(${verseNumber})</span>
                    </span>
                `;
            }).join(' ');

            let finalText = '';
            const firstVerse = filteredData[0];
            const isFirstVerseOfSurah = firstVerse && parseInt(firstVerse.verse_key.split(':')[1]) === 1;

            if (selectedSurah === 1 || !isFirstVerseOfSurah) {
                finalText = combinedText;
            } else {
                finalText = `<div style="text-align: center;">${Bismillah}</div> ${combinedText}`;
            }

            const plainText = finalText.replace(/<[^>]+>/g, '');
            setChapterText(finalText);
            accessSurahText(plainText);

            // Check next page for verses from selectedSurah
            const nextPage = currentPage + 2;
            if (nextPage <= totalPages) {
                const nextPageData = await fetchQuranPage(nextPage, isUthmani);
                const hasMore = nextPageData.some(verse =>
                    parseInt(verse.verse_key.split(':')[0]) === selectedSurah
                );
                setHasNextPageInSurah(hasMore);
            } else {
                setHasNextPageInSurah(false);
            }
        };

        fetchChapterData();
    }, [isUthmani, currentPage, selectedSurah]);

    const handleNextPage = () => {
        if (currentPage < totalPages - 1 && hasNextPageInSurah) {
            setCurrentPage(currentPage + 1);
        }
    };

    const handlePreviousPage = () => {
        if (currentPage > 0) {
            setCurrentPage(currentPage - 1);
        }
    };

    const handleTextSelection = () => {
        const selection = window.getSelection();
        if (selection && selection.rangeCount > 0) {
            const range = selection.getRangeAt(0);
            const container: Node | null = range.endContainer;
            let verseKey = null;

            let parentElement = container.parentElement;
            while (parentElement) {
                if (parentElement.dataset.verseKey) {
                    verseKey = parentElement.dataset.verseKey;
                    break;
                }
                parentElement = parentElement.parentElement;
            }

            if (verseKey) {
                setCookie("verse-key", verseKey);
                setSelectedVerseKey(verseKey);
                setShowConfirmation(true);
            }
        }
    };

    const handleConfirmBookmark = () => {
        if (selectedVerseKey) {
            const newBookmarks = [...bookmarkedVerses, selectedVerseKey];
            setBookmarkedVerses(newBookmarks);
            setCookie("bookmarked-verses", JSON.stringify(newBookmarks));
            setShowConfirmation(false);
            setSelectedVerseKey(null);
        }
    };

    useEffect(() => {
        document.addEventListener('mouseup', handleTextSelection);
        return () => {
            document.removeEventListener('mouseup', handleTextSelection);
        };
    }, []);

    if (!chapterText) {
        return <div>Loading...</div>;
    }

    return (
        <div>
            <div
                className={`text-4xl leading-[8rem] m-32 text-center ${tailwindClasses.foreground}`}
                style={{ ...rtlStyles, textAlign: 'center' }}
                dangerouslySetInnerHTML={{ __html: chapterText }}
            />
            <div className="flex justify-center items-center mt-4 space-x-4 mb-4">
                <button
                    onClick={handlePreviousPage}
                    disabled={currentPage === 0}
                    className={`px-4 py-2 rounded disabled:bg-gray-300 ${tailwindClasses.button}`}
                >
                    Previous
                </button>
                <span className="text-lg font-medium">
                    Page {currentPage + 1} of {totalPages}
                </span>
                <button
                    onClick={handleNextPage}
                    disabled={!hasNextPageInSurah || currentPage === totalPages - 1}
                    className={`px-4 py-2 rounded disabled:bg-gray-300 ${tailwindClasses.button}`}
                >
                    Next
                </button>
            </div>
            <ConfirmationDialog
                isOpen={showConfirmation}
                onClose={() => {
                    setShowConfirmation(false);
                    setSelectedVerseKey(null);
                }}
                onConfirm={handleConfirmBookmark}
                title="Add Bookmark"
                message="Do you want to add this verse to your bookmarks?"
            />
        </div>
    );
};

export default QuranPageWise;
