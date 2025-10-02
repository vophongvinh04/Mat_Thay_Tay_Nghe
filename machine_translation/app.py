from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
import base64, cv2, numpy as np
import mediapipe as mp
import torch, soundfile as sf
from transformers import Wav2Vec2ForCTC, Wav2Vec2Processor
from pydub import AudioSegment
from pathlib import Path
from threading import Lock
import os

BASE_DIR = Path(__file__).resolve().parent
FRONTEND_DIST = BASE_DIR.parent / "translation-frontend" / "dist"
TM_MODEL_DIR = BASE_DIR / "static" / "tm_model"

# Initialize Flask app
if FRONTEND_DIST.exists():
    app = Flask(__name__, static_folder=str(FRONTEND_DIST), static_url_path="")
else:
    app = Flask(__name__)

# Enable CORS for API endpoints
CORS(app, resources={
    r"/api/*": {"origins": "*"},
    r"/upload": {"origins": "*"},
    r"/predict": {"origins": "*"},
    r"/conversation/*": {"origins": "*"},
    r"/static/tm_model/*": {"origins": "*"}
})

conversation_lock = Lock()
conversation_log = []

print("⏳ Load STT...")
model_name = "nguyenvulebinh/wav2vec2-base-vietnamese-250h"
processor = Wav2Vec2Processor.from_pretrained(model_name)
stt_model = Wav2Vec2ForCTC.from_pretrained(model_name)
print("✅ STT loaded!")

mp_holistic = mp.solutions.holistic
holistic = mp_holistic.Holistic(
    static_image_mode=False,
    min_detection_confidence=0.5,
    min_tracking_confidence=0.5
)

def extract_keypoints(results):
    pose = np.array([[lm.x, lm.y, lm.z] for lm in results.pose_landmarks.landmark]).flatten() if results.pose_landmarks else np.zeros(33*3)
    lh   = np.array([[lm.x, lm.y, lm.z] for lm in results.left_hand_landmarks.landmark]).flatten() if results.left_hand_landmarks else np.zeros(21*3)
    rh   = np.array([[lm.x, lm.y, lm.z] for lm in results.right_hand_landmarks.landmark]).flatten() if results.right_hand_landmarks else np.zeros(21*3)
    return np.concatenate([pose, lh, rh])

# =============================================================================
# API ROUTES (Prioritize API routes first)
# =============================================================================

@app.route("/api/upload", methods=["POST"])
@app.route("/upload", methods=["POST"])
def upload():
    try:
        if 'audio' not in request.files:
            return jsonify({"error": "No audio file provided"}), 400
            
        file = request.files["audio"]
        if file.filename == '':
            return jsonify({"error": "No file selected"}), 400
            
        temp_webm = "temp.webm"
        temp_wav = "temp.wav"
        
        file.save(temp_webm)
        sound = AudioSegment.from_file(temp_webm, format="webm").set_frame_rate(16000).set_channels(1)
        sound.export(temp_wav, format="wav")
        
        speech, sr = sf.read(temp_wav)
        inputs = processor(speech, sampling_rate=16000, return_tensors="pt", padding=True)
        
        with torch.no_grad():
            logits = stt_model(inputs.input_values).logits
            
        pred_ids = torch.argmax(logits, dim=-1)
        text = processor.decode(pred_ids[0])
        
        # Cleanup temp files
        try:
            os.remove(temp_webm)
            os.remove(temp_wav)
        except:
            pass
            
        return jsonify({"text": text.lower()})
        
    except Exception as e:
        print(f"❌ Upload error: {str(e)}")
        return jsonify({"error": f"Processing failed: {str(e)}"}), 500

@app.route("/api/predict", methods=["POST"])
@app.route("/predict", methods=["POST"])
def predict():
    try:
        data = request.json.get("image", None)
        if not data:
            return jsonify({"error": "Missing image"}), 400
            
        img_b64 = data.split(",")[1] if "," in data else data
        nparr = np.frombuffer(base64.b64decode(img_b64), np.uint8)
        frame = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
        
        if frame is None:
            return jsonify({"error": "Invalid image data"}), 400
            
        frame_rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
        results = holistic.process(frame_rgb)

        if not (results.pose_landmarks or results.left_hand_landmarks or results.right_hand_landmarks):
            return jsonify({"status": "no_keypoints"}), 200

        keypoints = extract_keypoints(results)
        kp2d = [[keypoints[i], keypoints[i+1]] for i in range(0, len(keypoints), 3)]
        
        return jsonify({"keypoints": kp2d})
        
    except Exception as e:
        print(f"❌ Predict error: {str(e)}")
        return jsonify({"error": f"Prediction failed: {str(e)}"}), 500

@app.route("/api/conversation/reset", methods=["POST"])
@app.route("/conversation/reset", methods=["POST"])
def conversation_reset():
    try:
        with conversation_lock:
            conversation_log.clear()
        return jsonify({"status": "reset"})
    except Exception as e:
        print(f"❌ Reset error: {str(e)}")
        return jsonify({"error": str(e)}), 500

@app.route("/api/conversation/fallback-message", methods=["POST"])
@app.route("/conversation/fallback-message", methods=["POST"])
def conversation_fallback_message():
    try:
        payload = request.get_json(silent=True) or {}
        sender = payload.get("sender")
        content = payload.get("content", "").strip()

        if sender not in {"voice", "signer"}:
            return jsonify({"error": "sender must be 'voice' or 'signer'"}), 400
        if not content:
            return jsonify({"error": "content không được rỗng"}), 400

        entry = {
            "sender": sender,
            "content": content,
        }
        with conversation_lock:
            conversation_log.append(entry)

        print(f"🗒️  Fallback message [{sender}]: {content}")
        return jsonify({"status": "stored"})
        
    except Exception as e:
        print(f"❌ Fallback message error: {str(e)}")
        return jsonify({"error": str(e)}), 500

# =============================================================================
# STATIC FILE SERVING
# =============================================================================

@app.route("/static/tm_model/<path:filename>")
def serve_tm_model(filename):
    try:
        if not TM_MODEL_DIR.exists():
            return jsonify({"error": "TM model directory not found"}), 404
        return send_from_directory(TM_MODEL_DIR, filename)
    except Exception as e:
        print(f"❌ TM Model serve error: {str(e)}")
        return jsonify({"error": "Model file not found"}), 404

# =============================================================================
# FRONTEND SERVING (Keep at the end to avoid conflicts)
# =============================================================================

@app.route("/")
def serve_root():
    if FRONTEND_DIST.exists():
        return send_from_directory(FRONTEND_DIST, "index.html")
    return jsonify({
        "error": "Frontend build not ready", 
        "message": "Please run 'npm run build' in translation-frontend directory"
    }), 503

@app.route("/<path:path>")
def serve_frontend(path):
    if FRONTEND_DIST.exists():
        target = FRONTEND_DIST / path
        if path and target.exists() and target.is_file():
            return send_from_directory(FRONTEND_DIST, path)
        # SPA fallback - return index.html for any route not found
        return send_from_directory(FRONTEND_DIST, "index.html")
    
    return jsonify({
        "error": "Frontend build not ready",
        "message": "Please run 'npm run build' in translation-frontend directory"
    }), 503

# =============================================================================
# ERROR HANDLERS
# =============================================================================

@app.errorhandler(404)
def not_found(e):
    # Check if this is an API request
    if request.path.startswith('/api/') or request.path.startswith('/upload') or request.path.startswith('/predict'):
        return jsonify({"error": "API endpoint not found"}), 404
    
    # For frontend routes, return index.html (SPA behavior)
    if FRONTEND_DIST.exists():
        return send_from_directory(FRONTEND_DIST, "index.html")
    
    return jsonify({"error": "Page not found"}), 404

@app.errorhandler(500)
def internal_error(e):
    print(f"❌ Internal server error: {str(e)}")
    return jsonify({"error": "Internal server error"}), 500

# =============================================================================
# HEALTH CHECK
# =============================================================================

@app.route("/api/health")
def health_check():
    return jsonify({
        "status": "healthy",
        "frontend_ready": FRONTEND_DIST.exists(),
        "tm_model_ready": TM_MODEL_DIR.exists()
    })

if __name__ == "__main__":
    host = os.getenv("HOST", "0.0.0.0")
    port = int(os.getenv("PORT", "5000"))
    debug = os.getenv("FLASK_DEBUG", "true").lower() == "true"

    print(f" Frontend dist: {'✅ Ready' if FRONTEND_DIST.exists() else '❌ Not found'}")
    print(f"🤖 TM Model: {'✅ Ready' if TM_MODEL_DIR.exists() else '❌ Not found'}")

    app.run(host=host, port=port, debug=debug)