import { QuranSurah } from "@/Types/Quran_API";
import { fetchQuranSurahsInfo } from "./QuranAPI";

export class SurahService {
    async fetchSurahs(): Promise<QuranSurah[]> {
        try {
            return await fetchQuranSurahsInfo();
        } catch (error) {
            console.error("Error fetching surah info:", error);
            return [];
        }
    }

    async getSurahArabicName(surahNumber: number): Promise<string | null> {
        try {
            const surahs = await this.fetchSurahs();
            const surah = surahs.find(s => s.id === surahNumber);
            return surah ? surah.name_arabic : null;
        } catch (error) {
            console.error("Error fetching surah Arabic name:", error);
            return null;
        }
    }
}