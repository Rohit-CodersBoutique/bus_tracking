# code.py - corrected single-file AI/ML service for SIH project

import os
from datetime import datetime
import numpy as np
import pandas as pd
from math import radians, cos, sin, asin, sqrt

from sklearn.ensemble import IsolationForest, RandomForestClassifier
from sklearn.neighbors import NearestNeighbors
from sklearn.metrics import mean_absolute_error, mean_squared_error
from xgboost import XGBRegressor
import joblib

from flask import Flask, request, jsonify

# ---------------------------
# Paths and config
# ---------------------------
BASE_DIR = os.path.dirname(os.path.abspath(__file__))

# NOTE: your dataset files are directly in ai-tracker folder (not inside "eta data").
# If you *do* have a subfolder named "eta data", change DATA_DIR accordingly.
DATA_DIR = BASE_DIR  # << uses files at project root (train.csv, test.csv, etc.)

TRAIN_PATH = os.path.join(DATA_DIR, "train.csv")
TEST_PATH = os.path.join(DATA_DIR, "test.csv")
ROUTE_SAFETY_PATH = os.path.join(DATA_DIR, "route_safety.csv")
FEEDBACK_PATH = os.path.join(DATA_DIR, "simulated_personalized_commuter_data.csv")
WEATHER_PATH = os.path.join(DATA_DIR, "weatherhistory.csv")  # optional

MODEL_DIR = os.path.join(BASE_DIR, "models")
os.makedirs(MODEL_DIR, exist_ok=True)

ETA_MODEL_PATH = os.path.join(MODEL_DIR, "eta_model.pkl")
SAFETY_MODEL_PATH = os.path.join(MODEL_DIR, "route_safety_model.pkl")
ANOMALY_MODEL_PATH = os.path.join(MODEL_DIR, "anomaly_model.pkl")
RECO_MODEL_PATH = os.path.join(MODEL_DIR, "recommender_model.pkl")

# Globals (cached models)
_models = {"eta": None, "safety": None, "anomaly": None, "reco": None}


# ---------------------------
# Utils
# ---------------------------
def haversine(lon1, lat1, lon2, lat2):
    """Return distance in kilometers between two lat/lon points."""
    try:
        lon1, lat1, lon2, lat2 = map(radians, [lon1, lat1, lon2, lat2])
        dlon, dlat = lon2 - lon1, lat2 - lat1
        a = sin(dlat / 2) ** 2 + cos(lat1) * cos(lat2) * sin(dlon / 2) ** 2
        return 6371 * 2 * asin(sqrt(a))
    except Exception:
        return 0.0


def save_model(obj, path):
    joblib.dump(obj, path)


def load_model(path):
    return joblib.load(path)


# ---------------------------
# Training functions
# ---------------------------
def train_eta(train_df, test_df=None):
    print("Training ETA model...")
    # Preprocess
    if "pickup_datetime" in train_df.columns:
        train_df["pickup_datetime"] = pd.to_datetime(train_df["pickup_datetime"], errors="coerce")
        train_df["hour"] = train_df["pickup_datetime"].dt.hour.fillna(0).astype(int)
    else:
        train_df["hour"] = 0

    if {"pickup_latitude", "pickup_longitude", "dropoff_latitude", "dropoff_longitude"}.issubset(train_df.columns):
        train_df["distance_km"] = train_df.apply(
            lambda r: haversine(r["pickup_longitude"], r["pickup_latitude"], r["dropoff_longitude"], r["dropoff_latitude"]), axis=1
        )
    else:
        train_df["distance_km"] = np.random.uniform(1, 10, size=len(train_df))

    # Target - prefer 'trip_duration' if available
    if "trip_duration" in train_df.columns:
        y = pd.to_numeric(train_df["trip_duration"], errors="coerce").fillna(train_df["trip_duration"].median())
        # heuristic: if durations look like seconds (>1000), convert to minutes
        if y.median() > 1000:
            y = y / 60.0
    else:
        y = np.random.randint(5, 30, size=len(train_df))  # fallback simulated

    features = []
    for f in ["distance_km", "passenger_count", "hour"]:
        if f in train_df.columns:
            features.append(f)
    if not features:
        # ensure at least one feature
        train_df["distance_km"] = np.random.uniform(1, 10, size=len(train_df))
        features = ["distance_km"]

    X = train_df[features].fillna(0)

    model = XGBRegressor(n_estimators=50, max_depth=4, verbosity=0, random_state=42)
    model.fit(X, y)
    save_model(model, ETA_MODEL_PATH)
    _models["eta"] = model
    metrics = {}

    if test_df is not None:
        print("Evaluating ETA model on test set...")
        if "pickup_datetime" in test_df.columns:
            test_df["pickup_datetime"] = pd.to_datetime(test_df["pickup_datetime"], errors="coerce")
            test_df["hour"] = test_df["pickup_datetime"].dt.hour.fillna(0).astype(int)
        if {"pickup_latitude", "pickup_longitude", "dropoff_latitude", "dropoff_longitude"}.issubset(test_df.columns):
            test_df["distance_km"] = test_df.apply(
                lambda r: haversine(r["pickup_longitude"], r["pickup_latitude"], r["dropoff_longitude"], r["dropoff_latitude"]), axis=1
            )
        else:
            test_df["distance_km"] = np.random.uniform(1, 10, size=len(test_df))

        if "trip_duration" in test_df.columns:
            y_test = pd.to_numeric(test_df["trip_duration"], errors="coerce").fillna(test_df["trip_duration"].median())
            if y_test.median() > 1000:
                y_test = y_test / 60.0
        else:
            y_test = np.random.randint(5, 30, size=len(test_df))

        X_test = test_df[features].fillna(0)
        preds = model.predict(X_test)
        metrics = {"mae": float(mean_absolute_error(y_test, preds)), "mse": float(mean_squared_error(y_test, preds))}
        print("ETA evaluation metrics:", metrics)

    return model, metrics


def train_route_safety(route_df):
    print("Training Route Safety model...")
    if "Rate of Cognizable Crimes (IPC) (2022)" in route_df.columns:
        route_df["crime_count"] = pd.to_numeric(route_df["Rate of Cognizable Crimes (IPC) (2022)"], errors="coerce").fillna(0)
    else:
        route_df["crime_count"] = np.random.randint(0, 10, size=len(route_df))

    if "weather_condition" not in route_df.columns:
        route_df["weather_condition"] = np.random.choice([0, 1], size=len(route_df))

    X = route_df[["crime_count", "weather_condition"]].fillna(0)
    y = np.where(route_df["crime_count"] + route_df["weather_condition"] > 5, 2, 1)
    clf = RandomForestClassifier(n_estimators=50, random_state=42)
    clf.fit(X, y)
    save_model(clf, SAFETY_MODEL_PATH)
    _models["safety"] = clf
    return clf


def train_anomaly(eta_df):
    print("Training Anomaly Detection model...")
    df = eta_df.copy()
    if "trip_duration" in df.columns:
        df["trip_duration_min"] = pd.to_numeric(df["trip_duration"], errors="coerce").fillna(df["trip_duration"].median())
        if df["trip_duration_min"].median() > 1000:
            df["trip_duration_min"] = df["trip_duration_min"] / 60.0
    else:
        df["trip_duration_min"] = np.random.randint(5, 120, size=len(df))

    if {"pickup_latitude", "pickup_longitude", "dropoff_latitude", "dropoff_longitude"}.issubset(df.columns):
        df["distance_km"] = df.apply(
            lambda r: haversine(r["pickup_longitude"], r["pickup_latitude"], r["dropoff_longitude"], r["dropoff_latitude"]), axis=1
        )
    else:
        df["distance_km"] = np.random.uniform(1, 50, size=len(df))

    X = df[["trip_duration_min", "distance_km"]].fillna(0)
    model = IsolationForest(contamination=0.03, random_state=42)
    model.fit(X)
    save_model(model, ANOMALY_MODEL_PATH)
    _models["anomaly"] = model
    return model


def train_recommender(feedback_df):
    print("Training Recommender model...")
    if not {"preferred_bus_id", "rating"}.issubset(feedback_df.columns):
        feedback_df = pd.DataFrame({
            "preferred_bus_id": np.random.randint(1, 50, size=500),
            "rating": np.random.uniform(1, 5, size=500)
        })
    features = feedback_df[["preferred_bus_id", "rating"]].fillna(0).values
    model = NearestNeighbors(n_neighbors=3, algorithm="ball_tree")
    model.fit(features)
    save_model(model, RECO_MODEL_PATH)
    _models["reco"] = model
    return model


def train_all_models():
    print("Loading datasets from:", DATA_DIR)
    results = {}
    eta_train_df = pd.DataFrame()
    test_df = None
    route_df = pd.DataFrame()
    feedback_df = pd.DataFrame()

    if os.path.exists(TRAIN_PATH):
        eta_train_df = pd.read_csv(TRAIN_PATH)
        print("Loaded train rows:", len(eta_train_df))
    else:
        print("Train file not found at:", TRAIN_PATH)

    if os.path.exists(TEST_PATH):
        test_df = pd.read_csv(TEST_PATH)
        print("Loaded test rows:", len(test_df))
    else:
        print("Test file not found (skipping evaluation).")

    if os.path.exists(ROUTE_SAFETY_PATH):
        route_df = pd.read_csv(ROUTE_SAFETY_PATH)
        print("Loaded route safety rows:", len(route_df))
    else:
        print("Route safety file not found (using synthetic).")

    if os.path.exists(FEEDBACK_PATH):
        feedback_df = pd.read_csv(FEEDBACK_PATH)
        print("Loaded feedback rows:", len(feedback_df))
    else:
        print("Feedback file not found (using synthetic).")

    # Train only if train_df exists
    if not eta_train_df.empty:
        eta_model, metrics = train_eta(eta_train_df, test_df)
        results["eta_metrics"] = metrics
    else:
        print("Skipping ETA training due to missing train data.")

    # Train others (route safety can train even on small table)
    try:
        train_route_safety(route_df)
    except Exception as e:
        print("Route safety train skipped:", str(e))

    try:
        if not eta_train_df.empty:
            train_anomaly(eta_train_df)
        else:
            print("Skipping anomaly train (no ETA train data).")
    except Exception as e:
        print("Anomaly train skipped:", str(e))

    try:
        train_recommender(feedback_df)
    except Exception as e:
        print("Recommender train skipped:", str(e))

    return results


# ---------------------------
# Inference wrappers (JSON -> dict)
# ---------------------------
def predict_eta_from_json(json_in):
    if _models.get("eta") is None and os.path.exists(ETA_MODEL_PATH):
        _models["eta"] = load_model(ETA_MODEL_PATH)

    model = _models.get("eta")
    if model is None:
        return {"error": "ETA model not available (train or place eta_model.pkl in models/)"}

    try:
        pickup_datetime = json_in.get("pickup_datetime", None)
        if pickup_datetime:
            hour = datetime.strptime(pickup_datetime, "%Y-%m-%d %H:%M:%S").hour
        else:
            hour = 0
    except Exception:
        hour = 0

    distance_km = haversine(
        float(json_in.get("pickup_longitude", 0)),
        float(json_in.get("pickup_latitude", 0)),
        float(json_in.get("dropoff_longitude", 0)),
        float(json_in.get("dropoff_latitude", 0)),
    )
    passenger_count = float(json_in.get("passenger_count", 1))
    X = np.array([[distance_km, passenger_count, hour]])
    pred = model.predict(X)[0]
    return {"eta_minutes": float(round(float(pred), 2)), "predicted_delay_minutes": int(max(0, int(np.random.normal(loc=3, scale=2))))}


def predict_safety_from_json(json_in):
    if _models.get("safety") is None and os.path.exists(SAFETY_MODEL_PATH):
        _models["safety"] = load_model(SAFETY_MODEL_PATH)

    model = _models.get("safety")
    if model is None:
        return {"error": "Safety model not available (train or place route_safety_model.pkl in models/)"}

    crime_count = float(json_in.get("crime_count", 0))
    weather_condition = int(json_in.get("weather_condition", 0))
    df = pd.DataFrame({"crime_count": [crime_count], "weather_condition": [weather_condition]})
    pred = int(model.predict(df)[0])
    return {"route_safety": "low risk" if pred == 1 else "medium risk"}


def predict_anomaly_from_json(json_in):
    if _models.get("anomaly") is None and os.path.exists(ANOMALY_MODEL_PATH):
        _models["anomaly"] = load_model(ANOMALY_MODEL_PATH)

    model = _models.get("anomaly")
    if model is None:
        return {"error": "Anomaly model not available (train or place anomaly_model.pkl in models/)"}

    trip_duration = float(json_in.get("trip_duration", 10))
    distance = float(json_in.get("distance", 1))
    X = np.array([[trip_duration, distance]])
    pred = model.predict(X)[0]
    return {"anomaly_status": "Anomaly Detected" if int(pred) == -1 else "Normal"}


def predict_peak_from_json(json_in):
    try:
        hour = datetime.strptime(json_in.get("pickup_datetime"), "%Y-%m-%d %H:%M:%S").hour
    except Exception:
        hour = 0
    return {"is_peak_hour": hour in [7, 8, 9, 17, 18, 19]}


def predict_recommend_from_json(json_in):
    if _models.get("reco") is None and os.path.exists(RECO_MODEL_PATH):
        _models["reco"] = load_model(RECO_MODEL_PATH)

    # simple demo: return next 3 bus ids
    bus_id = int(json_in.get("preferred_bus_id", 1))
    return {"recommended_bus_ids": [bus_id + 1, bus_id + 2, bus_id + 3]}


# ---------------------------
# Flask API
# ---------------------------
app = Flask(__name__)


@app.route("/", methods=["GET"])
def home():
    return jsonify({
        "message": "AI/ML Tracker API is running 🚀",
        "endpoints": [
            "/status", "/train", "/predict_eta", "/predict_safety",
            "/predict_anomaly", "/predict_peak", "/recommend", "/infer"
        ]
    })


@app.route("/status", methods=["GET"])
def status():
    loaded = {k: (v is not None) for k, v in _models.items()}
    # try auto-loading models from disk if present
    for path, name in [(ETA_MODEL_PATH, "eta"), (SAFETY_MODEL_PATH, "safety"), (ANOMALY_MODEL_PATH, "anomaly"), (RECO_MODEL_PATH, "reco")]:
        if os.path.exists(path) and _models.get(name) is None:
            try:
                _models[name] = load_model(path)
            except Exception:
                pass
    loaded = {k: (v is not None) for k, v in _models.items()}
    return jsonify({"status": "ok", "models_loaded": loaded})


@app.route("/train", methods=["POST"])
def train_route():
    try:
        result = train_all_models()
        return jsonify({"status": "trained", "result": result})
    except Exception as e:
        return jsonify({"status": "error", "message": str(e)}), 500


@app.route("/predict_eta", methods=["POST"])
def api_predict_eta():
    payload = request.get_json(force=True)
    return jsonify(predict_eta_from_json(payload))


@app.route("/predict_safety", methods=["POST"])
def api_predict_safety():
    payload = request.get_json(force=True)
    return jsonify(predict_safety_from_json(payload))


@app.route("/predict_anomaly", methods=["POST"])
def api_predict_anomaly():
    payload = request.get_json(force=True)
    return jsonify(predict_anomaly_from_json(payload))


@app.route("/predict_peak", methods=["POST"])
def api_predict_peak():
    payload = request.get_json(force=True)
    return jsonify(predict_peak_from_json(payload))


@app.route("/recommend", methods=["POST"])
def api_recommend():
    payload = request.get_json(force=True)
    return jsonify(predict_recommend_from_json(payload))


@app.route("/infer", methods=["POST"])
def api_infer():
    payload = request.get_json(force=True)
    try:
        eta_out = predict_eta_from_json(payload)
        safety_out = predict_safety_from_json(payload)
        anomaly_out = predict_anomaly_from_json(payload)
        peak_out = predict_peak_from_json(payload)
        reco_out = predict_recommend_from_json(payload)
        combined = {**eta_out, **safety_out, **anomaly_out, **peak_out, **reco_out}
        return jsonify({"status": "ok", "result": combined})
    except Exception as e:
        return jsonify({"status": "error", "message": str(e)}), 500


# ---------------------------
# Run server
# ---------------------------
if __name__ == "__main__":
    # attempt to load models if present (speeds up first inference)
    for name, p in [("eta", ETA_MODEL_PATH), ("safety", SAFETY_MODEL_PATH), ("anomaly", ANOMALY_MODEL_PATH), ("reco", RECO_MODEL_PATH)]:
        if os.path.exists(p):
            try:
                _models[name] = load_model(p)
                print(f"Loaded model {name} from {p}")
            except Exception:
                print(f"Failed to load {name} from {p}")

    # if none loaded, try one-time train (but only if datasets present)
    if all(v is None for v in _models.values()):
        try:
            print("No models loaded from disk — attempting to train from data (if present)...")
            train_all_models()
        except Exception as e:
            print("Training skipped due to error (call POST /train to train later). Error:", str(e))

    print("Starting Flask server on http://127.0.0.1:5000")
    # debug=True prints useful request logs and auto-reloads on code changes
    app.run(host="0.0.0.0", port=5002, debug=True)
