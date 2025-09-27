# Install dependencies
!apt-get install -y ffmpeg
!pip install fastapi uvicorn transformers torch torchaudio python-multipart soundfile numpy nest-asyncio pyngrok pydub psutil accelerate

# Apply nest_asyncio to allow FastAPI in Colab
import nest_asyncio
nest_asyncio.apply()

# Import libraries
import asyncio
import logging
import time
from fastapi import FastAPI, File, UploadFile
from transformers import WhisperProcessor, WhisperForConditionalGeneration
import torch
import io
import soundfile as sf
import numpy as np
import torchaudio
import uvicorn
from pydub import AudioSegment
import tempfile
import os
import psutil
from pyngrok import ngrok

# Set up logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Initialize FastAPI app
app = FastAPI()

# Load the Arabic Quran model
model_name = "tarteel-ai/whisper-base-ar-quran"
try:
    logger.info(f"Loading processor for {model_name}")
    processor = WhisperProcessor.from_pretrained(model_name)
    logger.info(f"Loading model for {model_name}")
    model = WhisperForConditionalGeneration.from_pretrained(
        model_name,
        low_cpu_mem_usage=True,
        torch_dtype=torch.float16  # Optimize for GPU
    )
    # Set no_timestamps_token_id for Arabic model
    model.generation_config.no_timestamps_token_id = processor.tokenizer.convert_tokens_to_ids("<|notimestamps|>")
except Exception as e:
    logger.error(f"Error loading model or processor: {str(e)}")
    raise

# Move model to GPU
device = "cuda" if torch.cuda.is_available() else "cpu"
model.to(device)
logger.info(f"Model loaded and moved to {device}")

# Log memory usage (CPU and GPU)
def log_memory_usage():
    process = psutil.Process()
    mem_info = process.memory_info()
    logger.info(f"CPU Memory usage: {mem_info.rss / 1024**2:.2f} MB")
    if torch.cuda.is_available():
        gpu_mem = torch.cuda.memory_allocated() / 1024**2
        logger.info(f"GPU Memory usage: {gpu_mem:.2f} MB")

@app.post("/transcribe")
async def transcribe_audio(file: UploadFile = File(...)):
    try:
        # Log request details
        logger.info(f"Received request: audio_filename={file.filename}")
        start_time = time.time()
        log_memory_usage()

        # Read audio bytes
        audio_bytes = await file.read()
        logger.info("Reading audio file")

        # Try to read as WAV/MP3 directly
        try:
            audio_data, sample_rate = sf.read(io.BytesIO(audio_bytes))
            logger.info(f"Audio read directly in {time.time() - start_time:.2f} seconds")
        except Exception as e:
            logger.info(f"Direct read failed: {str(e)}. Converting with pydub.")
            # Convert to WAV using pydub
            with tempfile.NamedTemporaryFile(suffix=".tmp", delete=False) as temp_input:
                temp_input.write(audio_bytes)
                temp_input_path = temp_input.name

            with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as temp_wav:
                temp_wav_path = temp_wav.name

            # Convert to 16kHz WAV
            audio_segment = AudioSegment.from_file(temp_input_path)
            audio_segment = audio_segment.set_frame_rate(16000).set_channels(1)
            audio_segment.export(temp_wav_path, format="wav")

            # Read converted WAV
            audio_data, sample_rate = sf.read(temp_wav_path)
            logger.info(f"Audio converted and read in {time.time() - start_time:.2f} seconds")

            # Clean up temp files
            os.unlink(temp_input_path)
            os.unlink(temp_wav_path)

        # Ensure audio is mono
        if len(audio_data.shape) > 1:
            audio_data = np.mean(audio_data, axis=1)

        # Resample to 16kHz if necessary
        target_sample_rate = 16000
        if sample_rate != target_sample_rate:
            logger.info(f"Resampling audio from {sample_rate} Hz to {target_sample_rate} Hz")
            audio_tensor = torch.from_numpy(audio_data).float()
            resampler = torchaudio.transforms.Resample(orig_freq=sample_rate, new_freq=target_sample_rate)
            audio_data = resampler(audio_tensor).numpy()
            sample_rate = target_sample_rate

        # Process audio input
        logger.info("Processing audio input")
        inputs = processor(audio_data, sampling_rate=sample_rate, return_tensors="pt")
        input_features = inputs.input_features.to(device, dtype=torch.float16)  # Match model dtype
        logger.info(f"Input features dtype: {input_features.dtype}")

        # Generate transcription with async timeout
        logger.info("Generating transcription")
        async def generate_transcription():
            with torch.no_grad():
                generated_ids = model.generate(
                    input_features,
                    max_new_tokens=225,
                    num_beams=1,
                    length_penalty=0.0
                )
            return generated_ids

        try:
            generated_ids = await asyncio.wait_for(generate_transcription(), timeout=30)
        except asyncio.TimeoutError:
            logger.error("Transcription timed out after 30 seconds")
            return {"error": "Transcription took too long. Try a shorter audio file or check GPU availability."}

        transcription = processor.batch_decode(generated_ids, skip_special_tokens=True)[0]
        total_time = time.time() - start_time
        logger.info(f"Total transcription time: {total_time:.2f} seconds")
        log_memory_usage()
        return {"transcription": transcription}

    except Exception as e:
        logger.error(f"Error during transcription: {str(e)}")
        return {"error": str(e)}

# Set up ngrok with your auth token
ngrok.set_auth_token("2veLqO4uUYi5kKWkFl9tl3IA8Yh_4dZX8zMEfrz44dvUot5Wu")  # Using the same token from your code
public_url = ngrok.connect(8000)
print(f"Public URL: {public_url}")

# Run the server
uvicorn.run(app, host="0.0.0.0", port=8000)