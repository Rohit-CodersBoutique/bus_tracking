from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
import threading
import cv2
import os
import uvicorn

app = FastAPI()

# Allow frontend access
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],  # React/Next dev server
    allow_methods=["*"],
    allow_headers=["*"],
)

# Global passenger count
passenger_count = 0

# Face detection function
def start_face_detection(source=0, model_path="face_detection_yunet_2023mar.onnx"):
    global passenger_count

    if not os.path.exists(model_path):
        print(f"Error: ONNX model not found at {model_path}")
        return

    cap = cv2.VideoCapture(source)
    if not cap.isOpened():
        print("Error: cannot open camera")
        return

    face_detector = cv2.FaceDetectorYN_create(
        model=model_path,
        config="",
        input_size=(320, 320),
        score_threshold=0.85,
        nms_threshold=0.3,
        top_k=5000
    )

    while True:
        ret, frame = cap.read()
        if not ret:
            break

        h, w, _ = frame.shape
        face_detector.setInputSize((w, h))
        faces = face_detector.detect(frame)[1]

        # Update global passenger count
        passenger_count = faces.shape[0] if faces is not None else 0

        # Draw rectangles
        if faces is not None:
            for face in faces:
                x, y, w_box, h_box = map(int, face[:4])
                cv2.rectangle(frame, (x, y), (x + w_box, y + h_box), (0, 255, 0), 2)

        cv2.putText(frame, f"Passengers: {passenger_count}", (10, 30),
                    cv2.FONT_HERSHEY_SIMPLEX, 0.8, (0, 255, 255), 2)

        # Show local video (optional, remove if headless)
        cv2.imshow("Bus Face Detection - YuNet (press q to quit)", frame)
        if cv2.waitKey(1) & 0xFF == ord("q"):
            break

    cap.release()
    cv2.destroyAllWindows()

# Start face detection in a background thread
threading.Thread(
    target=start_face_detection,
    args=(0, "face_detection_yunet_2023mar.onnx"),
    daemon=True
).start()

# Endpoint to get passenger count
@app.get("/bus/passengers")
def get_passengers():
    global passenger_count
    return {"passengers": passenger_count}

# MJPEG streaming generator
def gen_frames(source=0, model_path="face_detection_yunet_2023mar.onnx"):
    global passenger_count

    face_detector = cv2.FaceDetectorYN_create(
        model=model_path,
        config="",
        input_size=(320, 320),
        score_threshold=0.85,
        nms_threshold=0.3,
        top_k=5000
    )

    cap = cv2.VideoCapture(source)
    if not cap.isOpened():
        print("Error: cannot open camera")
        return

    while True:
        ret, frame = cap.read()
        if not ret:
            continue

        h, w, _ = frame.shape
        face_detector.setInputSize((w, h))
        faces = face_detector.detect(frame)[1]
        passenger_count = faces.shape[0] if faces is not None else 0

        # Draw rectangles
        if faces is not None:
            for face in faces:
                x, y, w_box, h_box = map(int, face[:4])
                cv2.rectangle(frame, (x, y), (x + w_box, y + h_box), (0, 255, 0), 2)

        cv2.putText(frame, f"Passengers: {passenger_count}", (10, 30),
                    cv2.FONT_HERSHEY_SIMPLEX, 0.8, (0, 255, 255), 2)

        # Encode frame as JPEG
        ret, buffer = cv2.imencode(".jpg", frame)
        frame_bytes = buffer.tobytes()

        yield (b"--frame\r\n"
               b"Content-Type: image/jpeg\r\n\r\n" + frame_bytes + b"\r\n")

# Endpoint to stream camera feed
@app.get("/bus/camera_feed")
def camera_feed():
    return StreamingResponse(gen_frames(), media_type="multipart/x-mixed-replace; boundary=frame")

if __name__ == "__main__":
    port = int(os.environ.get('PORT', 5001))
    print(f"🚀 FastAPI Camera backend running at http://0.0.0.0:{port}")
    uvicorn.run(app, host="0.0.0.0", port=port)
