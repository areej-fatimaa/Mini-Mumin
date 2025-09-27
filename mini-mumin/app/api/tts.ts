async function fetchUrduSpeech(text: string) {
  try {
    const res = await fetch("https://urdu-tts-11.onrender.com/generate-urdu-speech", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(text), // FastAPI expects raw string
    });
    const blob = await res.blob();
    const audioUrl = URL.createObjectURL(blob);
    const audio = new Audio(audioUrl);
    audio.play();
  } catch (error) {
    console.error("TTS Error:", error);
  }
}

// Usage
fetchUrduSpeech("آپ کی کہانی یہاں ہے");