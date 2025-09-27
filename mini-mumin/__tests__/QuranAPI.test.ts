import axios from 'axios';
import MockAdapter from 'axios-mock-adapter';
import { fetchCompleteQuranText, fetchQuranChapter, fetchQuranJuz } from "../Functions/Quran/QuranAPI";
import { FETCH_QURAN_TEXT_UTHMANI, FETCH_QURAN_TEXT_INDOPAK } from "@/APIEnpoints";

const mock = new MockAdapter(axios);

describe("Quran API functions", () => {
    beforeEach(() => {
        mock.reset();
    });

    it("should fetch and return Quran text successfully (Indopak)", async () => {
        const mockQuranText = [
            { id: 1, verse_key: "1:1", text_indopak: "بِسۡمِ اللهِ الرَّحۡمٰنِ الرَّحِيۡمِ" },
            { id: 2, verse_key: "1:2", text_indopak: "اَلۡحَمۡدُ لِلّٰهِ رَبِّ الۡعٰلَمِيۡنَۙ‏" }
        ];
        mock.onGet(FETCH_QURAN_TEXT_INDOPAK).reply(200, { verses: mockQuranText });

        const result = await fetchCompleteQuranText(false);
        expect(result.slice(0, 2)).toEqual(mockQuranText);
        expect(mock.history.get[0].url).toBe(FETCH_QURAN_TEXT_INDOPAK);
    }, 10000);

    it("should fetch and return Quran text successfully (Uthmani)", async () => {
        const mockQuranText = [
            { id: 1, verse_key: "1:1", text_uthmani: "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ" },
            { id: 2, verse_key: "1:2", text_uthmani: "الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ" }
        ];
        mock.onGet(FETCH_QURAN_TEXT_UTHMANI).reply(200, { verses: mockQuranText });

        const result = await fetchCompleteQuranText(true);
        expect(result.slice(0, 2)).toEqual(mockQuranText);
        expect(mock.history.get[0].url).toBe(FETCH_QURAN_TEXT_UTHMANI);
    }, 10000);

    it("should throw an error if the fetch fails (Indopak)", async () => {
        mock.onGet(FETCH_QURAN_TEXT_INDOPAK).reply(404, { statusText: "Not Found" });

        await expect(fetchCompleteQuranText(false)).rejects.toThrow("Request failed with status code 404");
        expect(mock.history.get[0].url).toBe(FETCH_QURAN_TEXT_INDOPAK);
    }, 10000);

    it("should throw an error if the fetch fails (Uthmani)", async () => {
        mock.onGet(FETCH_QURAN_TEXT_UTHMANI).reply(404, { statusText: "Not Found" });

        await expect(fetchCompleteQuranText(true)).rejects.toThrow("Request failed with status code 404");
        expect(mock.history.get[0].url).toBe(FETCH_QURAN_TEXT_UTHMANI);
    }, 10000);

    it("should fetch and return Quran chapter successfully (Indopak)", async () => {
        const chapter = 1;
        const mockQuranChapter = [
            { id: 1, verse_key: "1:1", text_indopak: "بِسۡمِ اللهِ الرَّحۡمٰنِ الرَّحِيۡمِ" },
            { id: 2, verse_key: "1:2", text_indopak: "اَلۡحَمۡدُ لِلّٰهِ رَبِّ الۡعٰلَمِيۡنَۙ‏" }
        ];
        mock.onGet(`${FETCH_QURAN_TEXT_INDOPAK}?chapter_number=${chapter}`).reply(200, { verses: mockQuranChapter });

        const result = await fetchQuranChapter(chapter, false);
        expect(result.slice(0, 2)).toEqual(mockQuranChapter);
        expect(mock.history.get[0].url).toBe(`${FETCH_QURAN_TEXT_INDOPAK}?chapter_number=${chapter}`);
    }, 10000);

    it("should fetch and return Quran chapter successfully (Uthmani)", async () => {
        const chapter = 1;
        const mockQuranChapter = [
            { id: 1, verse_key: "1:1", text_uthmani: "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ" },
            { id: 2, verse_key: "1:2", text_uthmani: "الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ" }
        ];
        mock.onGet(`${FETCH_QURAN_TEXT_UTHMANI}?chapter_number=${chapter}`).reply(200, { verses: mockQuranChapter });

        const result = await fetchQuranChapter(chapter, true);
        expect(result.slice(0, 2)).toEqual(mockQuranChapter);
        expect(mock.history.get[0].url).toBe(`${FETCH_QURAN_TEXT_UTHMANI}?chapter_number=${chapter}`);
    }, 10000);

    it("should throw an error if fetching Quran chapter fails (Indopak)", async () => {
        const chapter = 1;
        mock.onGet(`${FETCH_QURAN_TEXT_INDOPAK}?chapter_number=${chapter}`).reply(404, { statusText: "Not Found" });

        await expect(fetchQuranChapter(chapter, false)).rejects.toThrow("Request failed with status code 404");
        expect(mock.history.get[0].url).toBe(`${FETCH_QURAN_TEXT_INDOPAK}?chapter_number=${chapter}`);
    }, 10000);

    it("should throw an error if fetching Quran chapter fails (Uthmani)", async () => {
        const chapter = 1;
        mock.onGet(`${FETCH_QURAN_TEXT_UTHMANI}?chapter_number=${chapter}`).reply(404, { statusText: "Not Found" });

        await expect(fetchQuranChapter(chapter, true)).rejects.toThrow("Request failed with status code 404");
        expect(mock.history.get[0].url).toBe(`${FETCH_QURAN_TEXT_UTHMANI}?chapter_number=${chapter}`);
    }, 10000);

    it("should fetch and return Quran Juz successfully (Indopak)", async () => {
        const juz = 1;
        const mockQuranJuz = [
            { id: 1, verse_key: "1:1", text_indopak: "بِسۡمِ اللهِ الرَّحۡمٰنِ الرَّحِيۡمِ" },
            { id: 2, verse_key: "1:2", text_indopak: "اَلۡحَمۡدُ لِلّٰهِ رَبِّ الۡعٰلَمِيۡنَۙ‏" }
        ];
        mock.onGet(`${FETCH_QURAN_TEXT_INDOPAK}?juz_number=${juz}`).reply(200, { verses: mockQuranJuz });

        const result = await fetchQuranJuz(juz, false);
        expect(result.slice(0, 2)).toEqual(mockQuranJuz);
        expect(mock.history.get[0].url).toBe(`${FETCH_QURAN_TEXT_INDOPAK}?juz_number=${juz}`);
    }, 10000);

    it("should fetch and return Quran Juz successfully (Uthmani)", async () => {
        const juz = 1;
        const mockQuranJuz = [
            { id: 1, verse_key: "1:1", text_uthmani: "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ" },
            { id: 2, verse_key: "1:2", text_uthmani: "الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ" }
        ];
        mock.onGet(`${FETCH_QURAN_TEXT_UTHMANI}?juz_number=${juz}`).reply(200, { verses: mockQuranJuz });

        const result = await fetchQuranJuz(juz, true);
        expect(result.slice(0, 2)).toEqual(mockQuranJuz);
        expect(mock.history.get[0].url).toBe(`${FETCH_QURAN_TEXT_UTHMANI}?juz_number=${juz}`);
    }, 10000);

    it("should throw an error if fetching Quran Juz fails (Indopak)", async () => {
        const juz = 1;
        mock.onGet(`${FETCH_QURAN_TEXT_INDOPAK}?juz_number=${juz}`).reply(404, { statusText: "Not Found" });

        await expect(fetchQuranJuz(juz, false)).rejects.toThrow("Request failed with status code 404");
        expect(mock.history.get[0].url).toBe(`${FETCH_QURAN_TEXT_INDOPAK}?juz_number=${juz}`);
    }, 10000);

    it("should throw an error if fetching Quran Juz fails (Uthmani)", async () => {
        const juz = 1;
        mock.onGet(`${FETCH_QURAN_TEXT_UTHMANI}?juz_number=${juz}`).reply(404, { statusText: "Not Found" });

        await expect(fetchQuranJuz(juz, true)).rejects.toThrow("Request failed with status code 404");
        expect(mock.history.get[0].url).toBe(`${FETCH_QURAN_TEXT_UTHMANI}?juz_number=${juz}`);
    }, 10000);
});