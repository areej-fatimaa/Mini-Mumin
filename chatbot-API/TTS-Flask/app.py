from flask import Flask, Response
from flask_cors import CORS
from gtts import gTTS
import urllib.parse
import io

app = Flask(__name__)
CORS(app, resources={r"/*": {"origins": "*", 
"methods": ["GET", "POST", "OPTIONS"],
"allow_headers": ["Content-Type"]
 }})


@app.route('/tts/<path:text>', methods=['GET'])
def text_to_speech(text):
    try:
        decoded_text = urllib.parse.unquote(text)
        print(f"Received text: '{decoded_text}'")
        if not decoded_text:
            print("Error: Text is empty")
            return {"error": "Text is empty"}, 400
        lang = 'ur' if any(
            c in decoded_text for c in 'ابپتٹثجچحخدڈذرڑزژسشصضطظعغفقکگلمنوہھیے') else 'ar'
        print(f"Using language: {lang}")
        tts = gTTS(text=decoded_text, lang=lang)
        audio_buffer = io.BytesIO()
        tts.write_to_fp(audio_buffer)
        audio_buffer.seek(0)
        audio_size = audio_buffer.getbuffer().nbytes
        print(f"Audio size: {audio_size} bytes")
        if audio_size == 0:
            print("Error: Generated audio is empty")
            return {"error": "Generated audio is empty"}, 500
        return Response(
            audio_buffer,
            mimetype='audio/mpeg',
            headers={"Content-Disposition": "inline; filename=audio.mp3"}
        )
    except Exception as e:
        print(f"Error: {str(e)}")
        return {"error": str(e)}, 500


@app.route('/test', methods=['GET'])
def test():
    return {"message": "Flask-API is running"}, 200


if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)
