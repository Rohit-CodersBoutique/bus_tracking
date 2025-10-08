from flask import Flask, Response, jsonify, request
from flask_cors import CORS
import threading
import time
import os

app = Flask(__name__)
CORS(app)  # Allow frontend requests

alerts_history = []
latest_frame = None
latest_frame_lock = threading.Lock()

# Track last alert time
last_alert_time = 0
ALERT_COOLDOWN = 5  # seconds

@app.route('/')
def home():
    return "🚀 Driver Monitoring Server Running!"

# ---------------- ALERT HANDLING ----------------
@app.route('/alert', methods=['POST'])
def receive_alert():
    global last_alert_time

    try:
        data = request.get_json()
        if data and "type" in data and "timestamp" in data:
            now = time.time()
            if now - last_alert_time >= ALERT_COOLDOWN:
                alerts_history.append(data)
                last_alert_time = now
                print(f"🚨 Alert stored: {data['type']} at {data['timestamp']}")
                return jsonify({"status": "success", "message": "Alert stored"}), 200
            else:
                return jsonify({"status": "ignored", "message": f"Cooldown active, wait {ALERT_COOLDOWN}s"}), 200
        else:
            return jsonify({"status": "error", "message": "Invalid alert data"}), 400
    except Exception as e:
        print("Error receiving alert:", e)
        return jsonify({"status": "error", "message": str(e)}), 500

@app.route('/alerts')
def get_alerts():
    return jsonify(alerts_history)

# ---------------- VIDEO STREAM ----------------
@app.route('/video_feed')
def video_feed():
    def gen_frames():
        global latest_frame, latest_frame_lock
        while True:
            with latest_frame_lock:
                if latest_frame is not None:
                    yield (b'--frame\r\n'
                           b'Content-Type: image/jpeg\r\n\r\n' + latest_frame + b'\r\n')
            time.sleep(0.05)  # Throttle the stream to 20 FPS
    return Response(gen_frames(), mimetype='multipart/x-mixed-replace; boundary=frame')

@app.route('/video', methods=['POST'])
def receive_frame():
    global latest_frame, latest_frame_lock
    frame_bytes = request.data
    with latest_frame_lock:
        latest_frame = frame_bytes
    return '', 200

if __name__ == "__main__":
    port = int(os.environ.get('PORT', 5000))
    print(f"🚀 Flask AI Microservice server running at http://0.0.0.0:{port}")
    app.run(host='0.0.0.0', port=port, threaded=True)
