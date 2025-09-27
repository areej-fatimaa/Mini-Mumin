from flask import Flask, request, send_file
from flask_cors import CORS
from gtts import gTTS
import os

app = Flask(__name__)
CORS(app)  # Allow requests from Next.js

@app.route('/generate-urdu-speech', methods=['POST'])
def generate_speech():
    try:
        data = request.get_json()
        text = data.get('text')
        language = data.get('language', 'ur')  # Default Urdu
   
        if not text:
            return {"error": "Text is required"}, 400
        
        if language not in ['ur', 'ar', 'en']:
            return {"error": "Unsupported language"}, 400

        # Generate Urdu speech
        tts = gTTS(text=text, lang=language, slow=False)
        audio_file = "output.mp3"
        tts.save(audio_file)

        return send_file(
            audio_file,
            mimetype="audio/mp3",
            as_attachment=True,
            download_name="speech.mp3"
        )

    except Exception as e:
        return {"error": str(e)}, 500

if __name__ == '__main__':
    app.run(port=5000, debug=True)