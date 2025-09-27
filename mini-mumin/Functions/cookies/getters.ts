import { getCookie, deleteCookie, safeJSONParse } from "@/Functions/cookies/cookieAbstractions";

export function getSelectedSurah(): number | null {
    const cookie = getCookie('SelectedSurah');
    if (!cookie || cookie === '0') {
        return null;
    }
    return safeJSONParse(cookie);
}

export function getBookmarkAyah(): number | null {
    const cookie = getCookie('bookmarkAyah');
    if (!cookie || cookie === '0') {
        return null;
    }
    return safeJSONParse(cookie);
}