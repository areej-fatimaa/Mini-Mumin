import { fetchQuranChapter, fetchQuranSurahsInfo } from "@/Functions/Quran/QuranAPI";
import React, { useEffect, useState } from "react";
import tailwindClasses from "@/tailwindClasses";
import rtlStyles from "@/styles";
import { Bismillah } from "@/Constants";
import { getCookie, setCookie } from "@/Functions/cookies/cookieAbstractions";
import { fetchReciters } from "@/Functions/Quran/QuranAudio";
import { fetchChapterRecitation } from "@/Functions/Quran/QuranAudio";

interface QuranChapterWiseProps {
    chapterNumber: number;
    isUthmani: boolean;
    accessSurahText: (arg0: string) => void;
    ayahNumber?: number;
    verseKey?: string;
}

const QuranChapterWise: React.FC<QuranChapterWiseProps> = ({ chapterNumber, isUthmani, accessSurahText, ayahNumber, verseKey }) => {
    const [chapterText, setChapterText] = useState<string | null>(null);
    const [selectedReciter, setSelectedReciter] = useState<string>(getCookie("reciter") ?? "1");
    const [reciters, setReciters] = useState<{ id: string; name: string }[]>([]);
    const [audioUrl, setAudioUrl] = useState("");

    useEffect(() => {
        const fetchRecitersData = async () => {
            const recitersData = await fetchReciters();
            setReciters(recitersData);
        };

        fetchRecitersData();
    }, []);

    const handleReciterChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
        setSelectedReciter(event.target.value);
        setCookie("reciter", event.target.value);
    };

    useEffect(() => {
        const fetchChapterData = async () => {
            const chapterInfoRes = (await fetchQuranSurahsInfo(chapterNumber))[0];

            const data = await fetchQuranChapter(chapterNumber, isUthmani);
            const Audio = await fetchChapterRecitation(parseInt(selectedReciter), chapterNumber);
            setAudioUrl(Audio.audio_file.audio_url);

            const combinedText = data
                .map((verse) => {
                    const text = isUthmani ? verse.text_uthmani : verse.text_indopak;
                    const verseNumber = verse.verse_key.split(":")[1];
                    const verseKey = verse.verse_key;
                    if (!text) {
                        alert("Verse text is missing!");
                        return "";
                    }
                    return `
                        <span class="verse-circle" data-verse-key="${verseKey}" id="verse-${verseKey}">
                            ${text.replace(/[\u06DD\u06DE\u06E0-\u06E4]/g, "")} (${verseNumber})
                        </span>
                    `;
                })
                .join(" ");

            const Text = chapterNumber !== 1 ? `${Bismillah} ${combinedText}` : combinedText;
            const plainText = Text.replace(/<[^>]+>/g, "");
            const finalText = chapterNumber !== 1 ? `<div style="text-align: center;">${Bismillah}</div> ${combinedText}` : combinedText;
            setChapterText(`<div style="text-align: center; font-weight: bold;">سورة ${chapterInfoRes.name_arabic}</div>${finalText}`);
            accessSurahText(plainText);
        };

        fetchChapterData();
    }, [chapterNumber, isUthmani, selectedReciter]);

    useEffect(() => {
        const handleTextSelection = () => {
            const selection = window.getSelection();
            if (selection && selection.rangeCount > 0) {
                const range = selection.getRangeAt(0);
                let container: Node | null = range.endContainer;
                let verseKey = null;
                const selectedText = selection.toString().trim();

                let parentElement = container.parentElement;
                while (parentElement) {
                    if (parentElement.dataset.verseKey) {
                        verseKey = parentElement.dataset.verseKey;
                        break;
                    }
                    parentElement = parentElement.parentElement;
                }

                while (!verseKey && container) {
                    if (container.nodeType === Node.ELEMENT_NODE) {
                        const element = container as HTMLElement;
                        if (element.dataset.verseKey) {
                            verseKey = element.dataset.verseKey;
                            break;
                        }
                    }
                    container = container.nextSibling;
                }

                if (verseKey) {
                    console.log("Selected Text:", selectedText);
                    console.log("Verse Key:", verseKey);
                    setCookie("verse-key", verseKey);
                }
            }
        };

        document.addEventListener("mouseup", handleTextSelection);
        return () => {
            document.removeEventListener("mouseup", handleTextSelection);
        };
    }, []);

    const scrollToVerse = () => {
        let targetVerse = null;

        if (verseKey) {
            targetVerse = document.querySelector(`[data-verse-key="${verseKey}"]`);
        } else if (ayahNumber) {
            targetVerse = document.querySelector(`[data-verse-key="${chapterNumber}:${ayahNumber}"]`);
        }

        if (targetVerse) {
            targetVerse.scrollIntoView({ behavior: "smooth", block: "center" });
        }
    };

    useEffect(() => {
        if (verseKey || ayahNumber) {
            setTimeout(scrollToVerse, 500);
        }
    }, [verseKey, ayahNumber]);

    if (!chapterText) {
        return <div>Loading...</div>;
    }

    return (
        <div>
            <select value={selectedReciter} onChange={handleReciterChange} className={tailwindClasses.button}>
            {Object.entries(reciters).map(([id, name]) => (
                  <option key={id} value={id}>
                    {String(name)}
                  </option>
                ))}
            </select>
            <audio controls src={`${audioUrl}`}></audio>
            <div
                className={`text-4xl leading-[8rem] m-32 text-center ${tailwindClasses.foreground}`}
                style={{ ...rtlStyles, textAlign: "center" }}
                dangerouslySetInnerHTML={{ __html: chapterText }}
            />
        </div>
    );
};

export default QuranChapterWise;
