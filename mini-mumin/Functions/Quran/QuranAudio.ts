import { RECITER_ID, FETCH_CHAPTER_RECITATION, FETCH_VERSE_RECITATION } from "@/APIEnpoints";

export async function fetchReciters() {
    try {
        const response = await fetch(RECITER_ID);
        if (!response.ok) {
            throw new Error('Network response was not ok');
        }
        const reciters = await response.json();
        const reciterMap = reciters.recitations.reduce((acc: Record<string, string>, reciter: { id: number, reciter_name: string }) => {
            acc[reciter.id] = reciter.reciter_name;
            return acc;
        }, {});
        return reciterMap;
    } catch (error) {
        console.error('Failed to fetch reciters:', error);
        return {};
    }
}


export async function fetchChapterRecitation(reciterId: number, chapterNumber: number) {
    try {
        const response = await fetch(FETCH_CHAPTER_RECITATION(reciterId, chapterNumber));
        if (!response.ok) {
            throw new Error('Network response was not ok');
        }
        const audioFile = await response.json();
        return audioFile;
    } catch (error) {
        console.error('Failed to fetch chapter recitation:', error);
        return null;
    }
}

export async function fetchVerseRecitation(reciterId: number, chapterNumber: number, pageNumber: number) {
    try {
        const response = await fetch(FETCH_VERSE_RECITATION(reciterId, chapterNumber, pageNumber));
        if (!response.ok) {
            throw new Error('Network response was not ok');
        }
        const audioFile = await response.json();
        return audioFile;
    } catch (error) {
        console.error('Failed to fetch verse recitation:', error);
        return null;
    }
}