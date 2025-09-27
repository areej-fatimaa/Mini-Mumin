import { useState, useEffect } from "react";
import "./chatbot.css";
import { Send, Mic, MicOff, Languages, Loader2, Volume2 } from "lucide-react";
import { FFmpeg } from "@ffmpeg/ffmpeg";
import ThemeToggle from "../Buttons/ThemeToggle";

const Chatbot = () => {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<{ role: string; content: string; clicked?: boolean, language: "English" | "Urdu" }[]>([]);
  const [loading, setLoading] = useState(false);
  const [mediaRecorder, setMediaRecorder] = useState<MediaRecorder | null>(null);
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [error, setError] = useState<string>("");
  const [language, setLanguage] = useState<string>("English");
  const [ffmpeg, setFfmpeg] = useState<FFmpeg | null>(null);
  const [ffmpegLoaded, setFfmpegLoaded] = useState(false);

  useEffect(() => {
    const loadFfmpeg = async () => {
      const ffmpegInstance = new FFmpeg();
      await ffmpegInstance.load();
      setFfmpeg(ffmpegInstance);
      setFfmpegLoaded(true);
    };
    loadFfmpeg();
  }, []);

  const startRecording = async (): Promise<void> => {
    try {
      setError("");
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream, { mimeType: "audio/webm" });
      const audioChunks: Blob[] = [];

      recorder.ondataavailable = (event: BlobEvent) => {
        audioChunks.push(event.data);
      };

      recorder.onstop = async () => {
        const webmBlob = new Blob(audioChunks, { type: "audio/webm" });
        try {
          if (!ffmpegLoaded) {
            throw new Error("FFmpeg not loaded");
          }
          const mp3Blob = await convertWebMToMP3(webmBlob);
          await transcribeAudio(mp3Blob);
        } catch (err) {
          setError("Audio conversion failed. Try again.");
          console.log(err);
        }
        stream.getTracks().forEach((track) => track.stop());
      };

      setMediaRecorder(recorder);
      recorder.start();
      setIsRecording(true);
    } catch {
      setError("Failed to access microphone. Check permissions.");
      setIsRecording(false);
    }
  };

  const stopRecording = (): void => {
    if (mediaRecorder) {
      mediaRecorder.stop();
      setIsRecording(false);
    }
  };

  const convertWebMToMP3 = async (webmBlob: Blob): Promise<Blob> => {
    if (!ffmpeg) {
      throw new Error("FFmpeg not initialized");
    }

    try {
      await ffmpeg.writeFile("input.webm", new Uint8Array(await webmBlob.arrayBuffer()));
      await ffmpeg.exec(["-i", "input.webm", "-c:a", "mp3", "output.mp3"]);
      const mp3Data = await ffmpeg.readFile("output.mp3");
      const mp3Blob = new Blob([mp3Data], { type: "audio/mpeg" });
      await ffmpeg.deleteFile("input.webm");
      await ffmpeg.deleteFile("output.mp3");
      return mp3Blob;
    } catch (err) {
      console.error("FFmpeg conversion error:", err);
      throw new Error("Failed to convert audio to MP3");
    }
  };

  const transcribeAudio = async (audioBlob: Blob): Promise<void> => {
    try {
      setInput("Transcribing...");
      const formData = new FormData();
      formData.append("audio", audioBlob, "recording.mp3");
      formData.append("language", language.toLowerCase());

      const response = await fetch("/api/transcribe", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();
      if (response.ok && data.text) {
        setInput(data.text);
      } else {
        throw new Error(data.error || "No transcription available");
      }
    } catch (err) {
      console.error("Transcription error:", err);
      const errorMessage = err instanceof Error ? err.message : "An unknown error occurred";
      setError(`Transcription failed: ${errorMessage}`);
      setInput("");
    }
  };

  const sendMessage = async () => {
    if (!input.trim()) return;

    setLoading(true);
    setInput("");
    const userMessage = { role: "user", content: input, language: language as "English" | "Urdu" };
    setMessages([...messages, userMessage]);

    try {
      const response = await fetch("/api/chatbot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: [...messages, userMessage], language }),
      });

      const data = await response.json();
      console.log(data);
      const botMessage = data.choices?.[0]?.message;
      const lang = data.language;

      if (botMessage) {
        setMessages((prev) => [...prev, { ...botMessage, clicked: false, language: lang }]);
      }
    } catch (error) {
      console.error("Error:", error);
    }

    setLoading(false);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const handleMessageClick = (index: number) => {
    setMessages(messages.map((msg, i) => 
      i === index ? { ...msg, clicked: !msg.clicked } : msg
    ));
    
    const text = messages[index].content;
    
    // Speech synthesis
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel(); // Cancel any ongoing speech
      
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.9;
      utterance.lang = "en-US";
      
      // Try to get English voice
      const voices = window.speechSynthesis.getVoices();
      const englishVoice = voices.find((v) => v.lang === "en-US") || 
                           voices.find((v) => v.name.toLowerCase().includes("english")) || 
                           voices[0];
      
      if (englishVoice) {
        utterance.voice = englishVoice;
      }
      
      utterance.onend = () => {
        setMessages((prevMessages) =>
          prevMessages.map((msg, idx) =>
            idx === index ? { ...msg, clicked: false } : msg
          )
        );
      };
      
      utterance.onerror = (event) => {
        console.error("Speech error:", event.error);
        setError("Failed to generate speech. Try again.");
        setMessages((prevMessages) =>
          prevMessages.map((msg, idx) =>
            idx === index ? { ...msg, clicked: false } : msg
          )
        );
      };
      
      window.speechSynthesis.speak(utterance);
    } else {
      console.error("Speech synthesis not supported in this browser");
      setError("Speech synthesis not supported in your browser.");
      setMessages((prevMessages) =>
        prevMessages.map((msg, idx) =>
          idx === index ? { ...msg, clicked: false } : msg
        )
      );
    }
    
    console.log("Message clicked:", text);
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="absolute top-4 right-4">
        <ThemeToggle />
      </div>
      <div className="w-full max-w-2xl bg-contrast rounded-2xl shadow-xl overflow-hidden">
        <div className="bg-primary p-4 flex items-center justify-between">
          <h2 className="text-xl font-semibold text-background">AI Assistant</h2>
          <div className="flex items-center gap-2">
            <Languages className="text-background w-5 h-5" />
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="bg-highlight/20 text-text border-none rounded-lg px-2 py-1 text-sm focus:ring-2 focus:ring-text/20 outline-none bg-contrast"
            >
              <option value="English">English</option>
              <option value="Urdu">Urdu</option>
            </select>
          </div>
        </div>
        <div className="h-[500px] overflow-y-auto p-4 space-y-4 bg-background">
          {messages.map((msg, i) => (
            <div
              key={i}
              className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[80%] rounded-2xl px-4 py-2 shadow-sm ${
                  msg.role === "user" ? "bg-highlight text-background" : "bg-contrast text-text"
                } flex items-start gap-2`}
              >
                <p className="text-sm leading-relaxed">{msg.content}</p>
                {msg.role === "assistant" && (
                  <button 
                    onClick={() => handleMessageClick(i)}
                    className={`transition-colors ${msg.clicked ? 'text-highlight' : 'text-text/40'} hover:text-highlight`}
                  >
                    <Volume2 className="w-4 h-4 mt-1" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
        {error && (
          <div className="px-4 py-2 bg-red-50 border-l-4 border-red-500">
            <p className="text-red-600 text-sm flex items-center">
              <span className="mr-2">⚠️</span>
              {error}
            </p>
          </div>
        )}
        <div className="p-4 border-t border-primary/10 bg-contrast">
          <div className="flex items-center gap-2">
            <button
              onClick={isRecording ? stopRecording : startRecording}
              disabled={!!error && !isRecording}
              className={`p-2 rounded-full transition-colors ${
                isRecording
                  ? "bg-red-100 text-red-600 hover:bg-red-200"
                  : "bg-background text-text hover:bg-background/80"
              } disabled:opacity-50 disabled:cursor-not-allowed`}
            >
              {isRecording ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
            </button>
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={handleKeyPress}
              onKeyDown={handleKeyPress}
              placeholder="Type your message..."
              className="flex-1 bg-background rounded-full px-4 py-2 text-text placeholder:text-text/50 focus:outline-none focus:ring-2 focus:ring-highlight"
            />
            <button
              onClick={sendMessage}
              disabled={loading || !input.trim()}
              className="bg-primary text-text p-2 rounded-full hover:bg-highlight transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <Send className="w-5 h-5 text-background" />
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Chatbot;