import { FETCH_QURAN_TEXT_INDOPAK, FETCH_QURAN_TEXT_UTHMANI, FETCH_CHAPTERS } from "@/APIEnpoints";
import { QuranVerse, QuranSurah } from "@/Types/Quran_API";
import axios from 'axios';

function getEndpoint(isUthmani: boolean): string {
    return isUthmani ? FETCH_QURAN_TEXT_UTHMANI : FETCH_QURAN_TEXT_INDOPAK;
}

export async function fetchCompleteQuranText(isUthmani: boolean): Promise<QuranVerse[]> {
    try {
        const endpoint = getEndpoint(isUthmani);
        const response = await axios.get(endpoint);
        if (response.status !== 200) {
            throw new Error(`Error fetching Quran text: ${response.statusText}`);
        }
        const data: QuranVerse[] = response.data.verses;
        return data;
    } catch (error) {
        console.error(error);
        throw error;
    }
}

export async function fetchQuranChapter(chapter: number, isUthmani: boolean): Promise<QuranVerse[]> {
    try {
        const endpoint = getEndpoint(isUthmani);
        const response = await axios.get(`${endpoint}?chapter_number=${chapter}`);
        if (response.status !== 200) {
            throw new Error(`Error fetching Quran chapter: ${response.statusText}`);
        }
        const data: QuranVerse[] = response.data.verses;
        return data;
    } catch (error) {
        console.error(error);
        throw error;
    }
}

export async function fetchQuranPage(page: number, isUthmani: boolean): Promise<QuranVerse[]> {
    try {
        const endpoint = getEndpoint(isUthmani);
        const response = await axios.get(`${endpoint}?page_number=${page}`);
        if (response.status !== 200) {
            throw new Error(`Error fetching Quran page: ${response.statusText}`);
        }
        const data: QuranVerse[] = response.data.verses;
        return data;
    } catch (error) {
        console.error(error);
        throw error;
    }
}

export async function fetchQuranJuz(juz: number, isUthmani: boolean): Promise<QuranVerse[]> {
    try {
        const endpoint = getEndpoint(isUthmani);
        const response = await axios.get(`${endpoint}?juz_number=${juz}`);
        if (response.status !== 200) {
            throw new Error(`Error fetching Quran juz: ${response.statusText}`);
        }
        const data: QuranVerse[] = response.data.verses;
        return data;
    } catch (error) {
        console.error(error);
        throw error;
    }
}

export async function fetchQuranSurahsInfo(chapter?: number): Promise<QuranSurah[]> {
    try {
        const response = await axios.get(FETCH_CHAPTERS);
        if (response.status !== 200) {
            throw new Error(`Error fetching Quran surahs: ${response.statusText}`);
        }
        const data: QuranSurah[] = response.data.chapters;
        if (chapter !== undefined && chapter >= 1 && chapter <= 114) {
            return data.filter(surah => surah.id === chapter);
        }
        return data;
    } catch (error) {
        console.error(error);
        throw error;
    }
}
