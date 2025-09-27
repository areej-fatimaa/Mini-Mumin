import { useMemo, useEffect } from "react";
import { isQuranicSymbol } from "@/Functions/Quran/QuranMisc";
import tailwindClasses from "@/tailwindClasses";
import { rewardVerseReading, rewardSurahCompletion, updateReadingDetails } from '@/Functions/quranRewards';
import { SurahService } from "@/Functions/Quran/SurahService"; 

interface QuranHighlightingProps {
    SurahText: string;
    recognizedIndex: number;
    SurahNumber: number;
    OnIndexChange: () => void;
}

const QuranHighlighting: React.FC<QuranHighlightingProps> = ({ SurahText, recognizedIndex, SurahNumber, OnIndexChange }) => {
    const surahService = new SurahService();

    const highlightedWords = useMemo(() => {
        let adjustedIndex = recognizedIndex === 0 ? 0 : recognizedIndex + 1;
        const words = SurahText.split(" ");

        console.log(adjustedIndex, recognizedIndex);

        const slice = SurahNumber === 1 ? 5 : 4;
        const firstLine = words.slice(0, slice).map((word, index) => {
            // Skip highlighting for words matching the regex ([0-9]*)
            if (/^\(\d+\)$/.test(word)) {
                adjustedIndex++;
            }
            return (
                <span key={index} className={index < adjustedIndex ? "bg-highlight" : ""}>
                    {word}{" "}
                </span>
            );
        });

        const remainingWords = words.slice(slice).map((word, index) => {
            // Skip highlighting for words matching the regex ([0-9]*)
            if (/^\(\d+\)$/.test(word) || isQuranicSymbol(word)) {
                adjustedIndex++;
            }
            return (
                <span key={index + slice} className={index + slice < adjustedIndex ? "bg-highlight" : ""}>
                    {word}{" "}
                </span>
            );
        });

        return (
            <>
                <div>{firstLine}</div>
                <div>{remainingWords}</div>
            </>
        );
    }, [SurahText, recognizedIndex]);

    const handleButtonClick = () => {
        OnIndexChange();
    };

    // Track word highlighting and give points
    useEffect(() => {
        const words = SurahText.split(" ").filter(word => !isQuranicSymbol(word));
        if (recognizedIndex > 0 && recognizedIndex <= words.length) {
            const currentWord = words[recognizedIndex - 1];
            if (currentWord) {
                rewardVerseReading(currentWord);
            }
        }
    }, [recognizedIndex, SurahText]);

    // Check for Surah completion
    useEffect(() => {
        const words = SurahText.split(" ").filter(word => !isQuranicSymbol(word));
        console.log(recognizedIndex, "/", words.length);

        if (recognizedIndex + 1 === words.length) {
            surahService.getSurahArabicName(SurahNumber).then((surahName: string | null) => {
                if (surahName) {
                    console.log(`Surah ${surahName} completed`);

                    updateReadingDetails(`Surah ${surahName}`).then((success: boolean) => {
                        if (success) {
                            console.log(`Reading details updated for Surah ${surahName}`);
                        } else {
                            console.error(`Failed to update reading details for Surah ${surahName}`);
                        }
                    });
                } else {
                    console.error(`Failed to fetch Surah name for SurahNumber ${SurahNumber}`);
                }
            });

            if (SurahNumber === 1) {
                rewardSurahCompletion(1);
            }
        }
    }, [recognizedIndex, SurahText, SurahNumber]);

    return (
        <div className="text-center text-4xl leading-[8rem] m-32 h-3/4" style={{ fontFamily: 'Noto Nastaliq Urdu, serif' }}>
            <button
                className={`sticky p-4 pb-8 text-xl rounded ${tailwindClasses.button}`}
                onClick={handleButtonClick}
            >
                Next
            </button>
            {highlightedWords}
        </div>
    );
};

export default QuranHighlighting;