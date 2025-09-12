# 🚌 AI/ML Service – Bus Tracking Project

This is the **AI/ML microservice** for the SIH Bus Tracking project.  
It provides ETA prediction, route safety classification, anomaly detection, peak-hour checks, and bus recommender features for commuters.

The service is written in **Python (Flask + scikit-learn + XGBoost)** and runs independently of the Node.js backend.  
Your Node backend can call this service internally to provide predictions to the frontend and mobile clients.

---

```
## 📂 Project Structure

```

ai-tracker/
│── code.py # Main Flask app with all models + routes
│── train.csv # Training dataset (ETA)
│── test.csv # Test dataset
│── route_safety.csv # Safety dataset
│── simulated_personalized_commuter_data.csv # Recommender data
│── weatherhistory.csv # Weather data
│── models/ # Saved ML models (pkl files)
│── README.md # Documentation (this file)
│── requirements.txt # Python dependencies

````

---

## ⚙️ Setup

### 1. Environment
Install Python ≥ 3.9.
Create a virtual environment (recommended):

```bash
python -m venv venv
source venv/bin/activate   # Linux / macOS
venv\Scripts\activate      # Windows
````

### 2. Install dependencies

```bash
pip install -r requirements.txt
```

---

## 🚀 Run the service

```bash
python code.py
```

By default, it starts at:

```
http://127.0.0.1:5002
```

---

## ✅ Health check

- **Root**

  ```
  GET /
  ```

  Returns service info and endpoints.

- **Status**

  ```
  GET /status
  ```

  Checks if models are loaded.

---

## 🏋️ Train models

Train all models from datasets:

```
POST /train
```

Returns metrics (ETA MAE/MSE if test set is present).

---

## 🔮 Endpoints

### 1. ETA Prediction

```
POST /predict_eta
```

**Body:**

```json
{
  "pickup_datetime": "2025-09-10 09:30:00",
  "pickup_latitude": 28.6139,
  "pickup_longitude": 77.209,
  "dropoff_latitude": 28.4595,
  "dropoff_longitude": 77.0266,
  "passenger_count": 1
}
```

**Response:**

```json
{
  "eta_minutes": 17.42,
  "predicted_delay_minutes": 2
}
```

---

### 2. Route Safety

```
POST /predict_safety
```

**Body:**

```json
{ "crime_count": 3, "weather_condition": 1 }
```

**Response:**

```json
{ "route_safety": "medium risk" }
```

---

### 3. Anomaly Detection

```
POST /predict_anomaly
```

**Body:**

```json
{ "trip_duration": 25, "distance": 12 }
```

**Response:**

```json
{ "anomaly_status": "Normal" }
```

---

### 4. Peak Hour Check

```
POST /predict_peak
```

**Body:**

```json
{ "pickup_datetime": "2025-09-10 18:10:00" }
```

**Response:**

```json
{ "is_peak_hour": true }
```

---

### 5. Recommender

```
POST /recommend
```

**Body:**

```json
{ "preferred_bus_id": 12 }
```

**Response:**

```json
{ "recommended_bus_ids": [13, 14, 15] }
```

---

### 6. Unified Inference

```
POST /infer
```

**Body (combined example):**

```json
{
  "pickup_datetime": "2025-09-10 09:30:00",
  "pickup_latitude": 28.6139,
  "pickup_longitude": 77.209,
  "dropoff_latitude": 28.4595,
  "dropoff_longitude": 77.0266,
  "passenger_count": 1,
  "crime_count": 3,
  "weather_condition": 1,
  "trip_duration": 25,
  "distance": 12,
  "preferred_bus_id": 12
}
```

**Response:**

```json
{
  "status": "ok",
  "result": {
    "eta_minutes": 17.42,
    "predicted_delay_minutes": 2,
    "route_safety": "medium risk",
    "anomaly_status": "Normal",
    "is_peak_hour": true,
    "recommended_bus_ids": [13, 14, 15]
  }
}
```

---

## 🧠 Models Used

| Model                        | Library                                   | Purpose                                                                                     |
| ---------------------------- | ----------------------------------------- | ------------------------------------------------------------------------------------------- |
| **XGBoost Regressor**        | `xgboost.XGBRegressor`                    | Predicts **ETA (in minutes)** based on distance, passenger count, and time of day.          |
| **Random Forest Classifier** | `sklearn.ensemble.RandomForestClassifier` | Classifies **route safety** into categories (low / medium risk) using crime & weather data. |
| **Isolation Forest**         | `sklearn.ensemble.IsolationForest`        | Detects **anomalies** in trip duration vs. distance (flagging delays, route diversions).    |
| **Nearest Neighbors**        | `sklearn.neighbors.NearestNeighbors`      | Provides **bus recommendations** (similar buses to the commuter’s preference).              |

All trained models are saved in the `models/` folder as `.pkl` files (via `joblib`).

---

## 🔗 Data Flow: Backend ↔ AI ↔ Frontend

1. **Frontend (React ) → Node Backend**

   - User selects a bus, stop, or route.
   - Frontend sends data to Node backend (e.g., `/api/bus/update-location` or `/api/ai/predict-eta`).

2. **Node Backend → Flask AI Service**

   - Node backend prepares a JSON payload (`pickup_datetime`, `lat/lon`, etc.).
   - Sends a `POST` request to Flask AI service (`http://127.0.0.1:5002/...`).
   - Example (Node using `axios`):

     ```js
     const axios = require("axios");
     const res = await axios.post("http://127.0.0.1:5002/predict_eta", payload);
     const eta = res.data;
     ```

3. **Flask AI Service → Node Backend**

   - Flask runs ML models (`XGBoost`, `RandomForest`, etc.).
   - Returns prediction results in JSON (e.g., `{ eta_minutes: 17.42 }`).

4. **Node Backend → Frontend / Clients**

   - Node backend sends the AI response back via:

     - **HTTP API response** (if frontend called via REST).
     - **Socket.IO broadcast** (e.g., `io.to(passengerId).emit("eta:update", eta)`).

This way, the **frontend never talks directly to Flask**.
Everything flows through the Node backend → ensuring consistency, logging, and security.

---

## ⚠️ Notes

- Always start Flask **before** Node if Node depends on it.
- If you want Flask on a different port (e.g., `5002`), update:

```python
app.run(host="0.0.0.0", port=5002)
```

and set `AI_BASE_URL=http://127.0.0.1:5002` in your Node `.env`.

---

````

---

## 📄 `requirements.txt`

```txt
flask==3.0.3
scikit-learn==1.5.1
xgboost==2.1.1
pandas==2.2.2
numpy==1.26.4
joblib==1.4.2
````

---
