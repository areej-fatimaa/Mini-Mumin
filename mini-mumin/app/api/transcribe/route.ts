import { NextRequest, NextResponse } from "next/server";
// import { writeFile } from "fs/promises";

export async function POST(req: NextRequest) {
  try {
    
    const apiMapping = {"english":"https://v-e-n-o-m-my-whisper-asr.hf.space/transcribe" , "urdu": "https://v-e-n-o-m-urdu-whisper-asr.hf.space/transcribe" , "arabic": "https://v-e-n-o-m-quran-transcription-api.hf.space/transcribe"}
    console.log("HF_API token:", process.env.HF_API ? "Present" : "Missing");

    const formData = await req.formData();
    const audioFile = formData.get("audio") as File;
    const language = formData.get("language") as string;

    if (!audioFile || !language) {
      return NextResponse.json({ error: "Missing audio file or language" }, { status: 400 });
    }

    const validTypes = ["audio/mpeg"];
    if (!validTypes.includes(audioFile.type)) {
      return NextResponse.json({ error: `Invalid audio type: ${audioFile.type}` }, { status: 400 });
    }

    // Save audio file for debugging
    // const buffer = Buffer.from(await audioFile.arrayBuffer());
    // await writeFile(`./debug_audio_${Date.now()}.mp3`, buffer);


    console.log("Audio file:", {
      name: audioFile.name,
      size: audioFile.size,
      type: audioFile.type,
    });

    // Retry logic for Inference API
    const maxRetries = 3;
    let attempt = 0;
    let response;

    while (attempt < maxRetries) {
      try {
        const mp3FormData = new FormData();
        mp3FormData.append("file", audioFile);

        const model = apiMapping[language as "english" | "urdu" | "arabic"];
        console.log(model);
        response = await fetch(`${model}`, {
          method: "POST",
          // headers: {
          //   Authorization: `Bearer ${process.env.HF_API}`,
          // },
          body: mp3FormData,
        });

        console.log("API response status:", response.status);
        if (response.ok) break;
        if (response.status === 503) {
          attempt++;
          await new Promise((resolve) => setTimeout(resolve, 2000 * Math.pow(2, attempt))); // 2s, 4s, 8s
          continue;
        }
        throw new Error("API request failed");
      } catch (err) {
        attempt++;
        if (attempt === maxRetries) throw err;
        await new Promise((resolve) => setTimeout(resolve, 2000 * Math.pow(2, attempt)));
      }
    }

    if (!response || !response.ok) {
      if (response?.status === 503) {
        return NextResponse.json(
          { error: "Transcription service temporarily unavailable. Please try again later." },
          { status: 503 }
        );
      }
      throw new Error("Failed to transcribe after retries");
    }

    const data = await response.json();
    console.log(data)
    if (!data.transcription) {
      throw new Error("No transcription returned");
    }

    return NextResponse.json({ text: data.transcription });
  } catch (error) {
    console.error("Error:", error);
    const errorMessage = error instanceof Error ? error.message : "Internal server error";
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}
// inference apis
// https://api-inference.huggingface.co/models/ihanif/whisper-medium-urdu
// https://api-inference.huggingface.co/models/openai/whisper-small.en
// replace 'transcribe' by 'text' for the received response

// personal apis
// https://v-e-n-o-m-my-whisper-asr.hf.space/transcribe
// https://v-e-n-o-m-urdu-whisper-asr.hf.space/transcribe
// https://v-e-n-o-m-quran-transcription-api.hf.space/transcribe