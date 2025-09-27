'use client'
import { useState, useRef, useEffect } from "react";
import SpeechRecognitionListener from "@/components/SpeechRecognitionListener";
import SurahList from "@/components/Quran/SurahList";
import "@/app/globals.css"
import { getSelectedSurah } from "@/Functions/cookies/getters";
import QuranHighlighting from "@/components/Quran/QuranHighlighting";
import { useRouter } from "next/navigation";
import tailwindClasses from "@/tailwindClasses";
import { onPageLoadApplyTheme } from "@/Functions/ThemeApply";
import { fetchChapterData } from "@/Functions/Quran/QuranFetch";
import rtlStyles from "@/styles";

export default function SpeechHighlight() {
  const [recognizedIndex, setRecognizedIndex] = useState(0);
  const [SelectedSurah, setSelectedSurah] = useState<number>(getSelectedSurah() ?? 1);
  const [SurahText, setSurahText ] = useState<string>("");
  const router = useRouter();

  const speechRef = useRef<{ manualAdvance: () => void } | null>(null);
  const handleIndexChange = () => {
    setRecognizedIndex(recognizedIndex + 1);
    speechRef.current?.manualAdvance(); 
  };

  const handleSurahClick = async (surahNumber:number) => {
    setSurahText(await fetchChapterData(surahNumber, false));
  }

  useEffect(()=>{onPageLoadApplyTheme()},[])

  return (
    <div>
      <SpeechRecognitionListener 
        ref={speechRef}
        onRecognizedIndex={setRecognizedIndex} 
        originalText={SurahText.replace(/\([^)]*\)/g, "")}
      />

      <button className={tailwindClasses.button} onClick={()=>router.push("/")}>Go back</button>
      <div className="flex">
        <div className="w-1/4 p-4 overflow-y-auto h-screen">
          <SurahList onSurahClick={(surah, id) => {setSelectedSurah(id); handleSurahClick(id)}} />
        </div>
        <div className="w-3/4 p-4 overflow-y-auto h-screen" style={{ ...rtlStyles, textAlign: 'center' }}>
          <QuranHighlighting 
            SurahText={SurahText} 
            recognizedIndex={recognizedIndex} 
            SurahNumber={SelectedSurah}
            OnIndexChange={handleIndexChange}
          />
        </div>
      </div>
    </div>
  );
}
