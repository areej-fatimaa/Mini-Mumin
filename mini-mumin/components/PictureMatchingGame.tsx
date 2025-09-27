"use client";
import { useState, useEffect } from "react";
import Image from "next/image";
import axios from "axios";
import { motion } from "framer-motion";
import { Check, RefreshCw, Volume2 } from "lucide-react";

interface ImageData {
  id: number;
  pairId: number; // New field to identify matching pairs
  name: string;
  src: string;
}

const PictureMatchingGame = () => {
  // Game images data
  const images: ImageData[] = [
    { id: 1, pairId: 1, name: "Hira Cave", src: "/HiraCave.jpeg" },
    { id: 2, pairId: 2, name: "Holy Kaaba", src: "/HolyKaaba.jpeg" },
    { id: 3, pairId: 3, name: "Maqam Ibrahim", src: "/MaqamIbrahim.jpeg" },
    { id: 4, pairId: 4, name: "Masjid-e-Nabvi", src: "/Masjid-e-Nabvi.jpg" },
    { id: 5, pairId: 5, name: "Mount of Arafaat", src: "/MountArafat.jpg" },
    { id: 6, pairId: 6, name: "Mount Uhud", src: "/MountUhud.jpg" },
    { id: 7, pairId: 7, name: "Safa Marwa", src: "/SafaMarwa.jpg" },
    { id: 8, pairId: 8, name: "Al-Aqsa Mosque", src: "/AlAqsaMosque.jpg" },
    { id: 9, pairId: 9, name: "Jannatul Baqi", src: "/Jannat-tul-baqi.jpg" },
    { id: 10, pairId: 10, name: "Imam Ali Mosque", src: "/ImamAliMosque.jpg" },
  ];

  // Game state
  const [imagePairs, setImagePairs] = useState<ImageData[]>([]);
  const [flippedIndices, setFlippedIndices] = useState<number[]>([]);
  const [matchedPairs, setMatchedPairs] = useState<number[]>([]); // Now stores pairId
  const [score, setScore] = useState(0);
  const [lastMatchedName, setLastMatchedName] = useState("");
  
  // Story state
  const [story, setStory] = useState<string | null>(null);
  const [displayedStory, setDisplayedStory] = useState("");
  const [loading, setLoading] = useState(false);
  
  // Speech state
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [audioElement, setAudioElement] = useState<HTMLAudioElement | null>(null);
  const [isBrowserReady, setIsBrowserReady] = useState(false);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [language, setLanguage] = useState("en");

  const [showCelebration, setShowCelebration] = useState(false);

  // Initialize game
  useEffect(() => {
    setIsBrowserReady(true);
    shuffleCards();
    if (typeof window !== 'undefined') {
      setAudioElement(new Audio());
    }
  }, []);

  // Shuffle cards
  const shuffleCards = () => {
    const shuffled = [...images, ...images.map(img => ({ ...img, id: img.id + images.length }))] // Assign unique id for second set
      .sort(() => Math.random() - 0.5)
      .map((card, index) => ({ ...card, id: index })); // Override id for unique key
    setImagePairs(shuffled);
    setFlippedIndices([]);
    setMatchedPairs([]);
    setStory(null);
    setDisplayedStory("");
  };

  const handleRestart = () => {
    shuffleCards();
    setScore(0);
    setLastMatchedName("");
    setShowCelebration(false);
  };

  // Handle card click
  const handleCardClick = (index: number) => {
    if (flippedIndices.length >= 2 || flippedIndices.includes(index) || matchedPairs.includes(imagePairs[index].pairId)) {
      return;
    }

    const newFlippedIndices = [...flippedIndices, index];
    setFlippedIndices(newFlippedIndices);

    if (newFlippedIndices.length === 2) {
      const [firstIndex, secondIndex] = newFlippedIndices;
      if (imagePairs[firstIndex].name === imagePairs[secondIndex].name) {
        const pairId = imagePairs[firstIndex].pairId;
        setMatchedPairs([...matchedPairs, pairId]);

        const updatedMatchedPairs = [...matchedPairs, pairId];
        setMatchedPairs(updatedMatchedPairs);

        if (updatedMatchedPairs.length === images.length) {
          setShowCelebration(true);
        }
        setLastMatchedName(imagePairs[firstIndex].name);
        fetchStory(imagePairs[firstIndex].name);
        setScore(score + 10);
        setTimeout(() => {
          setFlippedIndices([]);
        }, 1000);
      } else {
        setTimeout(() => setFlippedIndices([]), 1000);
      }
    }
  };

  // Fetch story from API
  const fetchStory = async (query: string) => {
    setLoading(true);
    setDisplayedStory("");
    try {
      const response = await axios.post<{story: string}>('/api/gemini-proxy', { query, language });
      setStory(response.data.story);
      if (language === "ur") {
        await speakWithFlaskTTS(response.data.story);
      } else if (isBrowserReady) {
        speakStory(response.data.story);
      }
    } catch (error) {
      console.error("Error fetching story:", error);
    } finally {
      setLoading(false);
    }
  };

  // Type text effect
  useEffect(() => {
    if (!story) return;
    
    let currentIndex = 0;
    setDisplayedStory("");
    const typingInterval = setInterval(() => {
      if (currentIndex < story.length) {
        setDisplayedStory(prev => prev + story[currentIndex]);
        currentIndex++;
      } else {
        clearInterval(typingInterval);
      }
    }, 30);

    return () => clearInterval(typingInterval);
  }, [story]);

  // Speech synthesis
  const speakWithFlaskTTS = async (text: string) => {
    if (!text || !audioElement) return;
    setIsSpeaking(true);
    try {
      const response = await fetch('https://urdu-tts-11.onrender.com/generate-urdu-speech', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text }),
      });

      if (!response.ok) throw new Error("TTS failed");

      const audioBlob = await response.blob();
      const audioUrl = URL.createObjectURL(audioBlob);
      audioElement.src = audioUrl;
      audioElement.onended = () => setIsSpeaking(false);
      audioElement.onerror = () => setIsSpeaking(false);
      await audioElement.play();
    } catch (error) {
      console.error("TTS Error:", error);
      setIsSpeaking(false);
    }
  };

  const speakStory = (text: string) => {
    if (!isBrowserReady || !window.speechSynthesis) {
      console.log("Speech synthesis not available");
      return;
    }

    if (voices.length === 0) {
      console.log("Voices not loaded yet, waiting...");
      const loadVoicesPromise = new Promise<void>((resolve) => {
        window.speechSynthesis.onvoiceschanged = () => {
          const availableVoices = window.speechSynthesis.getVoices();
          setVoices(availableVoices);
          resolve();
        };
      });
      loadVoicesPromise.then(() => speakStory(text));
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.9;

    switch (language) {
      case "ar":
        utterance.lang = "ar-SA";
        utterance.voice = voices.find((v) => v.lang === "ar-SA") || voices.find((v) => v.name.toLowerCase().includes("arabic")) || voices[0];
        break;
      case "ur":
        utterance.lang = "ur-PK";
        utterance.voice = voices.find((v) => v.lang === "ur-PK") || voices.find((v) => v.name.toLowerCase().includes("urdu")) || voices[0];
        break;
      case "en":
        utterance.lang = "en-US";
        utterance.voice = voices.find((v) => v.lang === "en-US") || voices.find((v) => v.name.toLowerCase().includes("english")) || voices[0];
        break;
    }

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = (event) => {
      console.error("Speech error:", event.error);
      setIsSpeaking(false);
    };

    window.speechSynthesis.speak(utterance);
  };

  const stopSpeaking = () => {
    if (audioElement) {
      audioElement.pause();
      audioElement.currentTime = 0;
    }
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  };

  return (
    <div className="min-h-screen bg-black py-8 px-4">
      <div className="max-w-4xl mx-auto bg-white/10 backdrop-blur-sm rounded-xl shadow-2xl overflow-hidden">
        <div className="p-6">
          <div className="flex flex-col md:flex-row justify-between items-center mb-6">
            <h1 className="text-3xl font-bold text-white mb-4 md:mb-0">Islamic Heritage Memory Game</h1>
            <div className="flex flex-wrap items-center gap-4">
              <div className="bg-white/20 px-4 py-2 rounded-lg">
                <span className="text-lg font-semibold text-white">Score: {score}</span>
              </div>
              <select
                className="px-4 py-2 rounded-lg bg-black text-white border border-white/30 focus:outline-none focus:ring-2 focus:ring-white/50"
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
              >
                <option value="en">English</option>
                <option value="ur">Urdu</option>
                <option value="ar">Arabic</option>
              </select>
              <button
                className="flex items-center gap-2 px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-white rounded-lg transition-colors duration-300 shadow-lg"
                onClick={handleRestart}
              >
                <RefreshCw className="w-5 h-5" />
                <span>Restart</span>
              </button>
            </div>
          </div>
          
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {imagePairs.map((img, index) => {
              const isFlipped = flippedIndices.includes(index) || matchedPairs.includes(img.pairId);
              const isMatched = matchedPairs.includes(img.pairId);

              return (
                <motion.div
                  key={img.id}
                  className={`relative cursor-pointer rounded-xl shadow-lg ${isMatched ? "ring-4 ring-green-500" : ""}`}
                  onClick={() => handleCardClick(index)}
                  initial={false}
                  animate={{
                    rotateY: isFlipped ? 180 : 0,
                    scale: isMatched ? 1.05 : 1,
                  }}
                  transition={{ duration: 0.6 }}
                  style={{ transformStyle: "preserve-3d", aspectRatio: "1/1" }}
                >
                  <div
                    className="absolute inset-0 w-full h-full rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center"
                    style={{ backfaceVisibility: "hidden" }}
                  >
                    <span className="text-white text-2xl font-bold">?</span>
                  </div>
                  {isFlipped && (
                    <div
                      className="absolute inset-0 w-full h-full rounded-xl overflow-hidden flex items-center justify-center"
                      style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)" }}
                    >
                      <Image
                        src={img.src}
                        alt={img.name}
                        fill
                        sizes="(max-width: 640px) 50vw, (max-width: 768px) 33vw, 25vw"
                        className="object-cover"
                        priority={isFlipped}
                      />
                      {isMatched && (
                        <div className="absolute inset-0 bg-green-500/30 flex items-center justify-center">
                          <Check className="w-12 h-12 text-white" />
                        </div>
                      )}
                    </div>
                  )}
                </motion.div>
              );
            })}
          </div>

          {loading && (
            <div className="w-full flex flex-col items-center my-4 gap-2">
              <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-purple-500"></div>
              <span className="text-purple-300 text-sm">
                {language === "ar" ? "جارٍ توليد القصة..." : 
                 language === "ur" ? "اردو کہانی تیار ہو رہی ہے..." : 
                 "Generating story..."}
              </span>
            </div>
          )}

          {lastMatchedName && (
            <div className="text-center mb-4">
              <h2 className="text-xl font-bold text-white bg-purple-600/50 inline-block px-4 py-1 rounded-full">
                {lastMatchedName}
              </h2>
            </div>
          )}

          {story && (
            <div className="relative mt-6 p-6 bg-white/20 backdrop-blur-md rounded-xl shadow-inner">
              {isSpeaking ? (
                <button
                  onClick={stopSpeaking}
                  className="absolute top-3 right-3 p-2 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors"
                  aria-label="Stop speaking"
                >
                  <Volume2 className="w-5 h-5" />
                </button>
              ) : (
                <button
                  onClick={() => language === "ur" ? speakWithFlaskTTS(story) : speakStory(story)}
                  className="absolute top-3 right-3 p-2 bg-blue-500 text-white rounded-full hover:bg-blue-600 transition-colors"
                  aria-label="Read aloud"
                  disabled={!story}
                >
                  <Volume2 className="w-5 h-5" />
                </button>
              )}
              <p className="whitespace-pre-line text-white text-lg font-medium leading-relaxed">
                {displayedStory}
              </p>
            </div>
          )}
          {showCelebration && (
            <div className="fixed inset-0 bg-black/80 flex flex-col items-center justify-center z-50">
              <h1 className="text-4xl md:text-6xl font-bold text-white mb-4 animate-bounce">
                Congratulations! 🎉
              </h1>
              <p className="text-lg md:text-2xl text-purple-300">
                You matched all the cards!
              </p>
              <button
                className="mt-6 px-6 py-3 bg-emerald-500 hover:bg-emerald-600 text-white rounded-lg text-lg"
                onClick={shuffleCards}
              >
                Play Again
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PictureMatchingGame;