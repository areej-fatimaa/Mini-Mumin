export interface QuranVerse {
    id: number;
    verse_key: string;
    text_indopak: string;
    text_uthmani?: string;
    text_simple?: string;
    chapter_id: number;
    page_number: number;
    juz_number: number;
    hizb_number: number;
    rub_el_hizb_number: number;
    sajdah?: boolean;
  }

  export interface QuranSurah {
    id: number;
    revelation_place: "makkah" | "madinah";
    revelation_order: number;
    bismillah_pre: boolean;
    name_complex: string;
    name_arabic: string;
    verses_count: number;
    pages: number[];
    translated_name: {
      language_name: string;
      name: string;
    };
  }
  
  
  export interface QuranJuz {
    id: number;
    juz_number: number;
    verse_mapping: Record<string, string>; // Surah to verse range (e.g., "2": "1-141")
    first_verse_id: number;
    last_verse_id: number;
    verses_count: number;
  }
  
  
  export interface QuranRecitation {
    id: number;
    reciter_name: string;
    audio_url: string;
  }
  
  export interface QuranResponse<T> {
    data: T;
  }
  