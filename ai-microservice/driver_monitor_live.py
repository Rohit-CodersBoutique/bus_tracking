import cv2
import mediapipe as mp
import numpy as np
import time
from ultralytics import YOLO
import threading
import requests

# ---------------- YOLOv8 for Phone Detection ----------------
model = YOLO("yolov8n.pt")
PHONE_CLASS_ID = 67  # COCO ID for "cell phone"

# ---------------- Mediapipe for Face & Pose ----------------
mp_face_mesh = mp.solutions.face_mesh
mp_pose = mp.solutions.pose

face_mesh = mp_face_mesh.FaceMesh(static_image_mode=False, max_num_faces=1,
                                 refine_landmarks=True, min_detection_confidence=0.5)
pose = mp_pose.Pose(static_image_mode=False, min_detection_confidence=0.5)

# ---------------- Thresholds ----------------
EYE_AR_THRESH = 0.25
EYE_CLOSED_TIME_THRESH = 5.0
MOUTH_OPEN_THRESH = 0.3
YAWN_CONSEC_FRAMES = 2
YAWN_TOTAL_COUNT = 12
NO_MOVEMENT_TIMEOUT = 20
HAND_CHEST_TIME = 10

# ---------------- Counters / timers ----------------
yawn_counter = 0
total_yawns = 0
alert_triggered = False
prev_head_position = None
last_movement_time = time.time()
eye_closed_start = None
drowsy = False
hand_chest_start = None
hand_near_chest = False

# ---------------- Flask server URL ----------------
FLASK_URL = "http://127.0.0.1:5005"
ALERT_URL = f"{FLASK_URL}/alert"
VIDEO_URL = f"{FLASK_URL}/video"

# ---------------- Helper functions ----------------
def send_alert(alert_type):
    try:
        response = requests.post(ALERT_URL, json={"type": alert_type, "timestamp": time.strftime("%H:%M:%S")})
        response.raise_for_status()
    except requests.exceptions.RequestException as e:
        print("Failed to send alert:", e)

def eye_aspect_ratio(eye):
    A = np.linalg.norm(np.array(eye[1]) - np.array(eye[5]))
    B = np.linalg.norm(np.array(eye[2]) - np.array(eye[4]))
    C = np.linalg.norm(np.array(eye[0]) - np.array(eye[3]))
    return (A + B) / (2.0 * C) if C != 0 else 0.0

def is_mouth_open(landmarks):
    lip_top = landmarks[13]
    lip_bottom = landmarks[14]
    nose = landmarks[1]
    chin = landmarks[152]
    mouth_height = abs(lip_bottom.y - lip_top.y)
    face_height = abs(chin.y - nose.y)
    return (mouth_height / face_height) > MOUTH_OPEN_THRESH

# ---------------- Open webcam ----------------
cap = cv2.VideoCapture(1)
if not cap.isOpened():
    print("❌ ERROR: Could not open webcam.")
    exit()

print("🚀 LIVE DRIVER MONITORING STARTED...")
print("Press 'q' to quit.")

# ---------------- Main Loop ----------------
while True:
    ret, frame = cap.read()
    if not ret:
        break
    h, w, _ = frame.shape
    rgb_frame = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)

    # ---------- Drowsiness Detection ----------
    face_results = face_mesh.process(rgb_frame)
    if face_results.multi_face_landmarks:
        for face_landmarks in face_results.multi_face_landmarks:
            left_eye = [(int(face_landmarks.landmark[i].x * w), int(face_landmarks.landmark[i].y * h))
                        for i in [362, 385, 387, 263, 373, 380]]
            right_eye = [(int(face_landmarks.landmark[i].x * w), int(face_landmarks.landmark[i].y * h))
                         for i in [33, 160, 158, 133, 153, 144]]
            left_ear = eye_aspect_ratio(left_eye)
            right_ear = eye_aspect_ratio(right_eye)
            ear = (left_ear + right_ear) / 2.0

            if ear < EYE_AR_THRESH:
                if eye_closed_start is None:
                    eye_closed_start = time.time()
                elif time.time() - eye_closed_start >= EYE_CLOSED_TIME_THRESH:
                    drowsy = True
                    threading.Thread(target=send_alert, args=("SLEEPY",)).start()
                    cv2.putText(frame, "⚠ SLEEPY DETECTED!", (10, 60),
                                cv2.FONT_HERSHEY_SIMPLEX, 0.7, (0, 0, 255), 2)
            else:
                eye_closed_start = None
                drowsy = False

            # ---------- Yawning Detection ----------
            if is_mouth_open(face_landmarks.landmark):
                yawn_counter += 1
                if yawn_counter >= YAWN_CONSEC_FRAMES:
                    total_yawns += 1
                    yawn_counter = 0
                    if total_yawns >= YAWN_TOTAL_COUNT:
                        threading.Thread(target=send_alert, args=("YAWNING x12",)).start()
                    cv2.putText(frame, "⚠ YAWN DETECTED!", (10, 90),
                                cv2.FONT_HERSHEY_SIMPLEX, 0.7, (0, 0, 255), 2)
            else:
                yawn_counter = 0

    # ---------- Pose Estimation ----------
    pose_results = pose.process(rgb_frame)
    if pose_results.pose_landmarks:
        landmarks = pose_results.pose_landmarks.landmark

        # ---------- Heart Attack Detection ----------
        left_wrist = landmarks[mp_pose.PoseLandmark.LEFT_WRIST.value]
        right_wrist = landmarks[mp_pose.PoseLandmark.RIGHT_WRIST.value]
        chest_top = landmarks[mp_pose.PoseLandmark.LEFT_SHOULDER.value].y
        chest_bottom = landmarks[mp_pose.PoseLandmark.LEFT_HIP.value].y

        hand_on_chest = False
        for wrist in [left_wrist, right_wrist]:
            if wrist.visibility > 0.5 and chest_top <= wrist.y <= chest_bottom:
                hand_on_chest = True
        if hand_on_chest:
            if hand_chest_start is None:
                hand_chest_start = time.time()
            elif time.time() - hand_chest_start >= HAND_CHEST_TIME:
                hand_near_chest = True
                threading.Thread(target=send_alert, args=("HEART ATTACK",)).start()
                cv2.putText(frame, "⚠ HEART ATTACK POSSIBLE!", (10, 150),
                            cv2.FONT_HERSHEY_SIMPLEX, 0.7, (0, 0, 255), 2)
        else:
            hand_chest_start = None

        # ---------- Loss of Consciousness Detection ----------
        nose_x = landmarks[mp_pose.PoseLandmark.NOSE.value].x
        nose_y = landmarks[mp_pose.PoseLandmark.NOSE.value].y
        current_pos = (nose_x, nose_y)
        if prev_head_position is not None:
            dx = abs(current_pos[0] - prev_head_position[0])
            dy = abs(current_pos[1] - prev_head_position[1])
            if dx < 0.01 and dy < 0.01 and time.time() - last_movement_time >= NO_MOVEMENT_TIMEOUT:
                threading.Thread(target=send_alert, args=("LOSS OF CONSCIOUSNESS",)).start()
                cv2.putText(frame, "⚠ NO MOVEMENT!", (10, 180),
                            cv2.FONT_HERSHEY_SIMPLEX, 0.7, (0, 0, 255), 2)
            elif dx >= 0.01 or dy >= 0.01:
                last_movement_time = time.time()
        prev_head_position = current_pos

    # ---------- Phone Usage Detection ----------
    results = model(frame, verbose=False, classes=[PHONE_CLASS_ID])
    for r in results:
        for box in r.boxes:
            cls = int(box.cls[0])
            conf = float(box.conf[0])
            if cls == PHONE_CLASS_ID and conf > 0.65:
                x1, y1, x2, y2 = map(int, box.xyxy[0])
                cv2.rectangle(frame, (x1, y1), (x2, y2), (0, 0, 255), 2)
                cv2.putText(frame, f"PHONE {conf:.2f}", (x1, y1 - 10),
                            cv2.FONT_HERSHEY_SIMPLEX, 0.7, (0, 0, 255), 2)
                threading.Thread(target=send_alert, args=("USING PHONE",)).start()

    # ---------- Send frame to Flask server ----------
    try:
        _, buffer = cv2.imencode('.jpg', frame)
        requests.post(VIDEO_URL, data=buffer.tobytes())
    except requests.exceptions.RequestException as e:
        print(f"Failed to send frame to Flask server: {e}")

    # ---------- Display ----------
    cv2.imshow("Driver Monitoring + Phone Detection", frame)
    if cv2.waitKey(1) & 0xFF == ord('q'):
        break

cap.release()
cv2.destroyAllWindows()
print("\n👋 Demo ended.")
