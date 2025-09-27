import { QuranVerse } from "./Types/Quran_API";

export const QURAN_API_BASE="https://api.quran.com/api/v4";

// requires file path like AbdulBaset/Mujawwad/mp3/018001.mp3
export const VERSE_BY_VERSE_AUDIO_BASE_URL="https://verses.quran.com/"


/** 
 * response format verse[] where each verse has: 
 *      id integer
        verse_key string
        text_indopak string
 * 
 * Query parameters:     chapter_number integer

    Possible values: >= 1 and <= 114

    If you want to get indopak script of a specific surah.
    juz_number integer

    Possible values: >= 1 and <= 30

    If you want to get indopak script of a specific juz.
    page_number integer

    Possible values: >= 1 and <= 604

    If you want to get indopak script of a Madani Muhsaf page
    hizb_number integer

    Possible values: >= 1 and <= 60

    If you want to get indopak script of a specific hizb.
    rub_el_hizb_number integer

    Possible values: >= 1 and <= 240

    If you want to get indopak script of a specific Rub el Hizb.
    verse_key string

    If you want to get indopak script of a specific ayah.
    https://api-docs.quran.com/docs/quran.com_versioned/quran-verses-indopak
    */
export const FETCH_QURAN_TEXT_UTHMANI=`${QURAN_API_BASE}/quran/verses/uthmani`;
export const FETCH_QURAN_TEXT_INDOPAK=`${QURAN_API_BASE}/quran/verses/indopak`;

export const FETCH_CHAPTER_RECITATION = (reciterId: number, chapterId: number) => 
    `${QURAN_API_BASE}/chapter_recitations/${reciterId}/${chapterId}`;

export const FETCH_VERSE_RECITATION = (reciterId: number, chapterId: number, page: number) => 
    `${QURAN_API_BASE}/recitations/${reciterId}/by_chapter/${chapterId}?page=${page}`;

export const FETCH_PAGENUMBER_FROM_VERSEKEY = (versekey: string): Promise<{ verse: QuranVerse }> =>
    fetch(`${QURAN_API_BASE}/verses/by_key/${versekey}?fields=page_number`)
        .then(response => response.json());

export const FETCH_CHAPTERS=`${QURAN_API_BASE}/chapters`
export const RECITER_ID=`${QURAN_API_BASE}/resources/recitations`

