import { setCookie, deleteCookie, safeJSONParse } from "@/Functions/cookies/cookieAbstractions";

export function setSelectedSurah(x: number) {
    setCookie('SelectedSurah', JSON.stringify(x));
  }

  export function setBookmarkAyah(x: number) {
    setCookie('bookmarkAyah', JSON.stringify(x));
  }