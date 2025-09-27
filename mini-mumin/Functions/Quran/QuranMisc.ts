export function isQuranicSymbol(word: string): boolean {
    return /^[\u0610-\u061A\u06D6-\u06ED]+$/.test(word);
  }

export function removeTatweel(word: string): string {
    return word.replace(/ـ/g, ""); // Remove Tatweel
}
  
  export  function levenshteinDistance(a: string, b: string) {
    let dp = Array(a.length + 1)
      .fill(null)
      .map(() => Array(b.length + 1).fill(0));
  
    for (let i = 0; i <= a.length; i++) dp[i][0] = i;
    for (let j = 0; j <= b.length; j++) dp[0][j] = j;
  
    for (let i = 1; i <= a.length; i++) {
      for (let j = 1; j <= b.length; j++) {
        let cost = a[i - 1] === b[j - 1] ? 0 : 1;
        dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
      }
    }
  
    return dp[a.length][b.length];
  }
  export function normalizeElongation(word: string): string {
    return word.replace(/([ب-ي])([اوي])([ب-ي])/g, "$1$3"); 
  }
        export function isSimilar(word1: string, word2: string, word3: string, threshold = 1, longWordThreshold = 2) {
            if (
            (word1.includes("﴿") && word1.includes("﴾")) || 
            (word2.includes("﴿") && word2.includes("﴾")) || 
            !isNaN(Number(word1)) || 
            !isNaN(Number(word2)) || 
            /^[\u0660-\u0669]+$/.test(word1) || 
            /^[\u0660-\u0669]+$/.test(word2)    
            ) {
            console.log("Skipping comparison for:", word1, word2, word3);
            return true;
            }
    
        let cleanWord1 = normalizeElongation(removeTatweel(word1));
        let cleanWord2 = normalizeElongation(removeTatweel(word2));
        let cleanWord21 = removeTatweel(word2);
        let cleanWord3 = normalizeElongation(removeTatweel(word3 + word1));
        let cleanWord4 = removeTatweel(word1);
        let cleanWord5 = normalizeElongation(word1);
    
        const distanceThreshold = word2.length > 5 ? longWordThreshold : threshold;
    
        const x = levenshteinDistance(cleanWord1, cleanWord2);
        const y = levenshteinDistance(cleanWord3, cleanWord2);
        const z = levenshteinDistance(cleanWord4, cleanWord2);
        const u = levenshteinDistance(cleanWord5, cleanWord2);
        const v = levenshteinDistance(word1, cleanWord2);
    
        const x2 = levenshteinDistance(cleanWord1, cleanWord21);
        const y2 = levenshteinDistance(cleanWord3, cleanWord21);
        const z2 = levenshteinDistance(cleanWord4, cleanWord21);
        const u2 = levenshteinDistance(cleanWord5, cleanWord21);
        const v2 = levenshteinDistance(word1, cleanWord21);
    
        console.log(x, y, cleanWord1, cleanWord2);
    
        return (
            x <= distanceThreshold ||
            y <= distanceThreshold ||
            z <= distanceThreshold ||
            u <= distanceThreshold ||
            v <= distanceThreshold ||
            x2 <= distanceThreshold ||
            y2 <= distanceThreshold ||
            z2 <= distanceThreshold ||
            u2 <= distanceThreshold ||
            v2 <= distanceThreshold
        );
    }
  
  
export const normalizeArabic = (text: string) =>
    text
        .normalize("NFKD")
        .replace(/[ً-ٰٟ]/g, "") // Remove diacritics
        .replace(/ٱ/g, "ا") // Normalize "ٱ" to "ا"
        .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, "") // Remove all Arabic diacritics and combining marks
        .replace("ۦ", "") // Remove "ۦ"
        .replace(/ـ/g, "") // Remove Tatweel
        .replace(/لا/g, "") 
        .replace(/ي/g, "")
        .replace(/[^\u0600-\u06FF\s]/g, "") // Remove non-Arabic characters
        .trim();