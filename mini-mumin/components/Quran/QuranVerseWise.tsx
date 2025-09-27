import {
  fetchQuranChapter,
} from "@/Functions/Quran/QuranAPI";
import React, { useEffect, useState, useRef } from "react";
import tailwindClasses from "@/tailwindClasses";
import { Bismillah } from "@/Constants";
import { VERSE_BY_VERSE_AUDIO_BASE_URL } from "@/APIEnpoints";
import {
  fetchReciters,
  fetchVerseRecitation,
} from "@/Functions/Quran/QuranAudio";
import { getCookie, setCookie } from "@/Functions/cookies/cookieAbstractions";
import { FFmpeg } from "@ffmpeg/ffmpeg";



interface QuranChapterWiseProps {
  chapterNumber: number;
  isUthmani: boolean;
  accessSurahText: (arg0: string) => void;
  ayahNumber?: number;
}

const QuranVerseWise: React.FC<QuranChapterWiseProps> = ({
  chapterNumber,
  isUthmani,
  accessSurahText,
  ayahNumber
}) => {
  const [chapterText, setChapterText] = useState<string | null>(null);
  const [reciters, setReciters] = useState<{ id: string; name: string }[]>([]);
  const [activeMicVerse, setActiveMicVerse] = useState<string | null>(null);
  const [mediaRecorder, setMediaRecorder] = useState<MediaRecorder | null>(null);
  // const [audioChunks, setAudioChunks] = useState<Blob[]>([]);
  const [error, setError] = useState<string>("");
  // const [ffmpeg, setFfmpeg] = useState<FFmpeg | null>(null);
  const ffmpegLoaded = useRef(false);
  const ffmpegRef = useRef<FFmpeg | null>(null);
  
  const [selectedReciter, setSelectedReciter] = useState<string>(getCookie("reciter") ?? "1");

  // Initialize FFmpeg - Updated with better loading logic
// Initialize FFmpeg - More robust loading logic
// Use a more reliable FFmpeg loading approach
useEffect(() => {
  let isMounted = true;
  
  const loadFFmpeg = async () => {
    try {
      console.log("FFmpeg loading started");
      const ffmpegInstance = new FFmpeg();
      
      ffmpegInstance.on('log', ({ message }) => {
        console.log('FFmpeg Log:', message);
      });
      
      await ffmpegInstance.load();
      console.log("FFmpeg successfully loaded");
      
      if (isMounted) {
        // Store in ref instead of state for more reliable access
        ffmpegRef.current = ffmpegInstance;
        console.log("FFmpeg stored in ref", ffmpegRef.current);
        
        ffmpegLoaded.current = true;
        console.log("FFmpeg is now ready to use");
      }
    } catch (error) {
      console.error("Failed to load FFmpeg:", error);
      if (isMounted) {
        setError(`Failed to initialize audio processing: ${error instanceof Error ? error.message : String(error)}`);
      }
    }
  };
  
  loadFFmpeg();
  
  return () => {
    isMounted = false;
  };
}, []);

  useEffect(() => {
    const fetchRecitersData = async () => {
      const recitersData = await fetchReciters();
      setReciters(recitersData);
    };

    fetchRecitersData();
  }, []);

  const handleReciterChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedReciter(event.target.value);
    setCookie("reciter", event.target.value);
  };

  const startRecording = async (): Promise<void> => {
    try {
      setError("");
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream, { mimeType: "audio/webm" });
      const chunks: Blob[] = [];
      console.log("Stream, recorder initialized");
  
      recorder.ondataavailable = (event: BlobEvent) => {
        chunks.push(event.data);
      };
  
      // This is the critical part that's failing
      recorder.onstop = async () => {
        console.log("Recorder stopped, beginning processing");
        const webmBlob = new Blob(chunks, { type: "audio/webm" });
        console.log("Webm blob created with size:", webmBlob.size);
        
        // Check FFmpeg using the ref
        console.log("FFmpeg status:", { ffmpegRef: !!ffmpegRef.current, loaded: ffmpegLoaded.current });
        
        if (!ffmpegRef.current || !ffmpegLoaded.current) {
          console.error("FFmpeg not ready:", { ffmpegInstance: !!ffmpegRef.current, loaded: ffmpegLoaded });
          setError("FFmpeg not ready. Please try again in a moment.");
          stream.getTracks().forEach(track => track.stop());
          return;
        }
        
        try {
          console.log("Starting MP3 conversion with FFmpeg");
          const mp3Blob = await convertWebMToMP3(webmBlob, ffmpegRef.current);
          console.log("MP3 conversion completed successfully");
          await transcribeAudio(mp3Blob);
        } catch (err) {
          console.error("Processing error:", err);
          setError(`Audio processing failed: ${err instanceof Error ? err.message : String(err)}`);
        } finally {
          stream.getTracks().forEach(track => track.stop());
        }
      };
  
      setMediaRecorder(recorder);
      recorder.start();
      console.log("Recording started");
  
    } catch (err) {
      console.error("Microphone access error:", err);
      setError("Failed to access microphone. Check permissions.");
    }
  };

  const stopRecording = () => {
    console.log("Stopping recording...", { mediaRecorder: mediaRecorder?.state });
    if (mediaRecorder && mediaRecorder.state !== "inactive") {
      try {
        mediaRecorder.stop();
        console.log("Recording stopped");
      } catch (err) {
        console.error("Error stopping recording:", err);
      }
      setMediaRecorder(null);
    } else {
      console.warn("No active recorder to stop or recorder already inactive");
    }
  };

  const convertWebMToMP3 = async (webmBlob: Blob, ffmpegInstance: FFmpeg): Promise<Blob> => {
    console.log("Starting WebM to MP3 conversion");
    
    if (!ffmpegInstance) {
      throw new Error("FFmpeg instance not available");
    }
    
    try {
      // Write WebM to FFmpeg's virtual filesystem
      console.log("Writing WebM file to FFmpeg virtual filesystem");
      await ffmpegInstance.writeFile("input.webm", new Uint8Array(await webmBlob.arrayBuffer()));
      
      // Run conversion
      console.log("Running FFmpeg conversion command");
      await ffmpegInstance.exec(["-i", "input.webm", "-c:a", "libmp3lame", "-q:a", "2", "output.mp3"]);
      
      // Read the output
      console.log("Reading converted MP3 file");
      const data = await ffmpegInstance.readFile("output.mp3");
      const mp3Blob = new Blob([data], { type: "audio/mpeg" });
      
      // Clean up
      try {
        await ffmpegInstance.deleteFile("input.webm");
        await ffmpegInstance.deleteFile("output.mp3");
      } catch (e) {
        console.warn("Cleanup warning:", e);
      }
      
      return mp3Blob;
    } catch (err) {
      console.error("FFmpeg conversion error:", err);
      throw new Error(`MP3 conversion failed: ${err instanceof Error ? err.message : String(err)}`);
    }
  };

  const transcribeAudio = async (audioBlob: Blob): Promise<void> => {
    try {
      console.log(`Transcribing audio for verse...`);
      const formData = new FormData();
      formData.append("audio", audioBlob, "recording.mp3");
      formData.append("language", "arabic");

      const response = await fetch("/api/transcribe", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();
      if (response.ok && data.text) {
        console.log(`Transcription for verse: ${data.text}`);
      } else {
        throw new Error(data.error || "No transcription available");
      }
    } catch (err) {
      console.error("Transcription error:", err);
      const errorMessage = err instanceof Error ? err.message : "An unknown error occurred";
      setError(`Transcription failed: ${errorMessage}`);
    }
  };

  // Updated toggleMic function
  const toggleMic = (verseNumber: string) => {
    console.log("Toggling mic for verse", verseNumber, "current active:", activeMicVerse);
    
    if (activeMicVerse === verseNumber) {
      // Turn off the current mic and stop recording
      console.log("Turning OFF mic for verse", verseNumber);
      stopRecording();
      setActiveMicVerse(null);
    } else if (activeMicVerse === null) {
      // Only allow turning on if no mic is currently active
      console.log("Turning ON mic for verse", verseNumber);
      startRecording();
      setActiveMicVerse(verseNumber);
    } else {
      // If another mic is already on, do nothing or show a message
      console.log(`Cannot turn on mic for verse ${verseNumber} because verse ${activeMicVerse} mic is already active`);
    }
  };

  useEffect(() => {
    const fetchChapterData = async () => {
      const data = await fetchQuranChapter(chapterNumber, isUthmani);
      const pages = Math.ceil(data.length / 10);
      const verseAudios: { audio_files: { verse_key: string; url: string }[] } = {
        audio_files: [],
      };

      for (let page = 1; page <= pages; page++) {
        const pageAudios = await fetchVerseRecitation(parseInt(selectedReciter), chapterNumber, page);
        verseAudios.audio_files = verseAudios.audio_files.concat(
          pageAudios.audio_files
        );
      }

      const combinedText = data
        .map((verse) => {
          const text = isUthmani ? verse.text_uthmani : verse.text_indopak;
          const verseNumber = verse.verse_key.split(":")[1];
          const audioUrl: string | undefined = verseAudios.audio_files.find(
            (audio: { verse_key: string; url: string }) =>
              audio.verse_key === verse.verse_key
          )?.url;
          if (!text) {
            alert("Verse text is missing!");
            return "";
          }
          return `<div class="grid grid-cols-[10%_90%] items-center w-full rtl">
                                        <div class="flex flex-col items-center">
                                            <div class="flex">
                                                <button class="text-3x1 play-button mr-2" id="play-button-${verseNumber}" onclick="document.getElementById('audio-${verseNumber}').play()">▶️</button>
                                                <button class="text-3x1 stop-button mr-2" id="stop-button-${verseNumber}" onclick="document.getElementById('audio-${verseNumber}').pause(); document.getElementById('audio-${verseNumber}').currentTime = 0;" style="display: none;">⏹️</button>
                                                <button class="text-3x1 mic-button" id="mic-button-${verseNumber}" onclick="window.toggleMic('${verseNumber}')">🎤</button>
                                                <button class="text-3x1 mic-off-button" id="mic-off-button-${verseNumber}" onclick="window.toggleMic('${verseNumber}')" style="display: none;">🔇</button>
                                            </div>
                                            <div id="progress-${verseNumber}" class="w-full bg-gray-200 rounded-full h-2.5 dark:bg-gray-700 mt-2" style="display: none;">
                                                <div id="progress-bar-${verseNumber}" class="bg-blue-600 h-2.5 rounded-full" style="width: 0%;"></div>
                                            </div>
                                        </div>
                                        <audio id="audio-${verseNumber}" src="${VERSE_BY_VERSE_AUDIO_BASE_URL}/${audioUrl}" onplay="document.getElementById('progress-${verseNumber}').style.display='block'; document.getElementById('play-button-${verseNumber}').style.display='none'; document.getElementById('stop-button-${verseNumber}').style.display='inline';" onpause="document.getElementById('progress-${verseNumber}').style.display='none'; document.getElementById('play-button-${verseNumber}').style.display='inline'; document.getElementById('stop-button-${verseNumber}').style.display='none';" onended="document.getElementById('progress-${verseNumber}').style.display='none'; document.getElementById('play-button-${verseNumber}').style.display='inline'; document.getElementById('stop-button-${verseNumber}').style.display='none';" ontimeupdate="document.getElementById('progress-bar-${verseNumber}').style.width = (this.currentTime / this.duration) * 100 + '%';"></audio>
                                        <span class="text-right">${text.replace(
            /[\u06DD\u06DE\u06E0-\u06E4]/g,
            ""
          )} <span data-verse-key="${verse.verse_key}">(${verseNumber})</span></span>
                                </div>`;
        })
        .join("<br/>");

      const Text =
        chapterNumber !== 1 ? `${Bismillah}<br/>${combinedText}` : combinedText;
      const plainText = Text.replace(/<[^>]+>/g, "");
      const finalText =
        chapterNumber !== 1
          ? `<div style="text-align: right;">${Bismillah}</div><br/>${combinedText}`
          : combinedText;
      accessSurahText(plainText);
      setChapterText(finalText);
    };

    fetchChapterData();
  }, [chapterNumber, isUthmani, selectedReciter]);


  useEffect(() => {
    const handleTextSelection = () => {
      const selection = window.getSelection();
      if (selection && selection.rangeCount > 0) {
        const range = selection.getRangeAt(0);
        let container: Node | null = range.endContainer;
        const selectedText = selection.toString().trim();
        let verseKey = null;

        let parentElement = container.parentElement;
        while (parentElement) {
          if (parentElement.dataset.verseKey) {
            verseKey = parentElement.dataset.verseKey;
            break;
          }
          parentElement = parentElement.parentElement;
        }

        while (!verseKey && container) {
          if (container.nodeType === Node.ELEMENT_NODE) {
            const element = container as HTMLElement;
            if (element.dataset.verseKey) {
              verseKey = element.dataset.verseKey;
              break;
            }
          }
          container = container.nextSibling;
        }

        if (verseKey) {
          console.log("Selected Text:", selectedText);
          console.log("Verse Key:", verseKey);
          setCookie("verse-key", verseKey);
        }
      }
    };

    document.addEventListener("mouseup", handleTextSelection);
    return () => {
      document.removeEventListener("mouseup", handleTextSelection);
    };
  }, []);


  const scrollToVerse = () => {
    let targetVerse = null;

    if (ayahNumber) {
      targetVerse = document.querySelector(`[data-verse-key="${chapterNumber}:${ayahNumber}"]`);
      console.log(`[data-verse-key="${chapterNumber}:${ayahNumber}"]`);
      console.log(targetVerse);
    }

    if (targetVerse) {
      targetVerse.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  };

  useEffect(() => {
    if (chapterText) {
      scrollToVerse();
    }
  }, [chapterText, ayahNumber]);

  // Updated window.toggleMic implementation
  useEffect(() => {
    // @ts-expect-error pata ni yaar
    window.toggleMic = (verseNumber: string) => {
      console.log("window.toggleMic called for verse", verseNumber);
      
      // Update UI first to provide immediate feedback
      const micButton = document.getElementById(`mic-button-${verseNumber}`);
      const micOffButton = document.getElementById(`mic-off-button-${verseNumber}`);
      
      if (!micButton || !micOffButton) {
        console.error("Could not find mic buttons for verse", verseNumber);
        return;
      }
      
      if (activeMicVerse === verseNumber) {
        // Currently recording this verse, so stop it
        console.log("UI update: Turning OFF mic for verse", verseNumber);
        micButton.style.display = 'inline';
        micOffButton.style.display = 'none';
        toggleMic(verseNumber);
      } else if (activeMicVerse === null) {
        // No active recording, so start for this verse
        console.log("UI update: Turning ON mic for verse", verseNumber);
        micButton.style.display = 'none';
        micOffButton.style.display = 'inline';
        toggleMic(verseNumber);
      } else {
        // Another verse is already being recorded
        console.log(`Cannot toggle mic for verse ${verseNumber} - verse ${activeMicVerse} is already active`);
        alert(`Please stop recording verse ${activeMicVerse} first.`);
      }
    };
  
    return () => {
      // @ts-expect-error ye bhi ni pata
      delete window.toggleMic;
    };
  }, [activeMicVerse, mediaRecorder]);

  if (!chapterText) {
    return <div>Loading...</div>;
  }

  if (error) {
    console.error(error);
  }

  return (
    <div>
      <select value={selectedReciter} onChange={handleReciterChange} className={tailwindClasses.button}>
        {Object.entries(reciters).map(([id, name]) => (
          <option key={id} value={id}>
            {String(name)}
          </option>
        ))}
      </select>

      <div
        className={`text-4xl leading-[8rem] m-32 text-right ${tailwindClasses.foreground}`}
        style={{ fontFamily: "Noto Nastaliq Urdu, serif" }}
        dangerouslySetInnerHTML={{ __html: chapterText }}
      />
    </div>
  );
};

export default QuranVerseWise;