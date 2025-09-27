import { Bismillah } from "@/Constants";
import { fetchQuranChapter, fetchQuranSurahsInfo } from "./QuranAPI";

const arabicNumbers = ["٠", "١", "٢", "٣", "٤", "٥", "٦", "٧", "٨", "٩"];
const arabicBrackets = { open: "﴾", close: "﴿" };

const toArabicNumber = (number: string) => {
    return number.split("").map((digit) => arabicNumbers[parseInt(digit)]).join("");
};

export const fetchChapterData = async (
    chapterNumber: number,
    isUthmani: boolean
) => {
    const chapterInfoRes = (await fetchQuranSurahsInfo(chapterNumber))[0];

    const data = await fetchQuranChapter(chapterNumber, isUthmani);
    const combinedText = data
        .map((verse) => {
            const text = isUthmani ? verse.text_uthmani : verse.text_indopak;
            const verseNumber = toArabicNumber(verse.verse_key.split(":")[1]);
            if (!text) {
                alert("Verse text is missing!");
                return "";
            }
            return `${text.replace(
                / /g,
                " "
            )} <span class="verse-circle">${arabicBrackets.close}${verseNumber}${arabicBrackets.open}</span>`;
        })
        .join(" ");

    const Text = chapterNumber !== 1 ? `${Bismillah} ${combinedText}` : combinedText;
    const plainText = Text.replace(/<[^>]+>/g, "");
    const plainText2 = plainText.replace(/\([^)]*\)/g, "");
    return plainText2;
    
};
