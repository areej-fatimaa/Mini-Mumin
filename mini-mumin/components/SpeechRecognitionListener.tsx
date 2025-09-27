"use client";
import { forwardRef, useImperativeHandle, useEffect, useState, useRef } from "react";
import { isQuranicSymbol, isSimilar, normalizeArabic } from "@/Functions/Quran/QuranMisc";

/* eslint-disable @typescript-eslint/no-explicit-any */
declare global {
  interface Window {
    SpeechRecognition: any;
    webkitSpeechRecognition: any;
  }
}
/* eslint-enable @typescript-eslint/no-explicit-any */
interface SpeechRecognitionEvent extends Event {
  results: SpeechRecognitionResultList;
  resultIndex: number;
}
const SpeechRecognitionListener = forwardRef(function Recog(
  { onRecognizedIndex, originalText }: { onRecognizedIndex: (index: number) => void; originalText: string },
  ref
) {
  const [isListening, setIsListening] = useState(false);
  const [recognition, setRecognition] = useState<Window["SpeechRecognition"] | null>(null);
  const [normalizedWords, setNormalizedWords] = useState<string[]>([]);
  const [skipWord, setSkipWord] = useState<boolean>(false);
  const recognizedIndexRef = useRef(0);

  useEffect(() => {
    setNormalizedWords(
      originalText
        .split(" ")
        .map(normalizeArabic)
        .filter(word => word !== "" && !isQuranicSymbol(word))
    );
  }, [originalText]);

  useEffect(() => {
    const requestMicrophonePermission = async () => {
      try {
        await navigator.mediaDevices.getUserMedia({ audio: true });
      } catch (error) {
        console.error("Microphone permission denied", error);
        return;
      }

      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!SpeechRecognition) {
        console.error("Speech Recognition API not supported in this browser.");
        return;
      }

      const recognitionInstance = new SpeechRecognition();
      recognitionInstance.lang = "ar-SA";
      recognitionInstance.continuous = true;
      recognitionInstance.interimResults = true;

      recognitionInstance.onstart = () => setIsListening(true);
      recognitionInstance.onaudioend = () => {
        setIsListening(false);
        setTimeout(() => recognitionInstance.start(), 500); // Restart
      };

      if (skipWord) {
        console.log(recognizedIndexRef.current);
        setSkipWord(false);
        recognizedIndexRef.current++;
        onRecognizedIndex(recognizedIndexRef.current);
      }

      recognitionInstance.onresult = (event: SpeechRecognitionEvent) => {
        let lastRecognizedWord = "";
        let spokenText = "";
        for (let i = event.resultIndex; i < event.results.length; i++) {
          spokenText += event.results[i][0].transcript.trim() + " ";
        }

        const spokenArray = spokenText.trim().split(" ").map(normalizeArabic);

        for (const word of spokenArray) {
          if (/^﴿\d+﴾$/.test(normalizedWords[recognizedIndexRef.current])) {
            // Skip ayat numbers in Arabic-style brackets
            recognizedIndexRef.current++;
          }

          if (
            recognizedIndexRef.current < normalizedWords.length &&
            isSimilar(word, normalizedWords[recognizedIndexRef.current], lastRecognizedWord) &&
            word !== lastRecognizedWord
          ) {
            lastRecognizedWord = word;
            recognizedIndexRef.current++;
          }
        }

        onRecognizedIndex(recognizedIndexRef.current);
      };

      setRecognition(recognitionInstance);
    };

    requestMicrophonePermission();
  }, [onRecognizedIndex, normalizedWords, skipWord]);

  const startListening = () => {
    if (recognition) {
      recognition.start();
    }
  };

  useImperativeHandle(ref, () => ({
    manualAdvance: () => {
      setSkipWord(true);
    }
  }));

  return (
    <>
      {isListening ? (
        <p>🎤 Listening...</p>
      ) : (
        <button onClick={startListening}>Start Listening</button>
      )}
    </>
  );
});

export default SpeechRecognitionListener;