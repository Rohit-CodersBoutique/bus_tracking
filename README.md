# 🚌 Bus Tracking System

End-to-end, real-time bus tracking with a Next.js frontend, Node/Express backend, AI services for driver/passenger monitoring, and a GPS simulator that streams telemetry. Designed for local-first development with clear scripts, structured logging, and live WebSocket updates.

## Table of Contents

- Overview
- Architecture
- Features
- Tech Stack
- Quick Start (Windows)
- Configuration (Env & Ports)
- Running Services
- APIs and Events
- GPS Simulator
- Data & Models
- Logging & Observability
- Security & Reliability
- Testing & QA
- Troubleshooting
- Project Structure
- Roadmap
- Contributing & License

---

## Overview

The system tracks buses in real time, shows live locations and status on an interactive UI, and surfaces alerts (speed, route deviation, emergency). It includes:

- Web UI for riders and admins (tracking, search, fleet view)
- Backend REST API with Socket.IO for live updates
- AI microservices for driver alerts and passenger counting
- A deterministic GPS simulator to generate realistic telemetry

## Architecture

Services and responsibilities:

- Frontend (Next.js) — UI (rider + admin), maps, sockets, dashboards
- Backend API (Node.js/Express + Socket.IO) — REST, auth middleware, telemetry ingestion, alert broadcast, data sync, cron jobs
- AI Microservice (Flask) — driver monitoring alerts, MJPEG stream proxy
- Camera Backend (FastAPI + OpenCV YuNet) — passenger count, camera feed
- MongoDB — core data storage for buses, routes, bookings, emergencies, etc.
- GPS Simulator (Node) — generates bus movement and sends telemetry to backend

High-level flow:

1) Simulator POSTs telemetry to Backend → 2) Backend stores latest state + logs → 3) Backend emits Socket.IO events → 4) Frontend updates maps/dashboards → 5) AI services surface driver/passenger signals to UI.

## Features

User-facing

- Real-time bus locations with next/previous stops and distance to next stop
- Route and stop details, search by bus number/license
- ETAs (endpoint available), live status (moving/dwell), responsive UI

Admin-facing

- Fleet overview (active/live buses)
- Emergency/SOS integration (routes present), alert stream (speed, route deviation, brake)
- Data sync endpoints to seed/update simulator data into DB

Platform capabilities

- Live updates via Socket.IO (telemetry, alert channels)
- Rate-limited, CORS-enabled API with no-cache headers for fresh data
- Auto-cancel cron for PENDING tickets (TTL-based)
- Structured logs to disk (telemetry.log, alerts.log)

## Tech Stack

- Frontend: Next.js (App Router), React
- Backend: Node.js, Express, Socket.IO, MongoDB (Mongoose)
- AI: Flask (alerts/video), FastAPI + OpenCV (YuNet face detection)
- Simulator: Node.js (ESM), custom kinematics and route adherence logic

## Quick Start (Windows)

Prerequisites

- Node.js 18+
- Python 3.8+
- MongoDB 5+
- Git

Install & run

1) Clone

```powershell
git clone <repository-url>
cd bus_tracking
```

2) One-time setup

```powershell
./setup.ps1
```

3) Start all core services (multiple windows)

```powershell
./start-dev.ps1
```

4) Start the GPS simulator (optional for live movement)

```powershell
./start-simulator.ps1
```

Access

- Main App: http://localhost:3000
- Admin Dashboard: http://localhost:3000/admin
- Bus Tracker: http://localhost:3000/tracker
- Simulator Dashboard: http://localhost:3000/simulator
- Backend API Root: http://localhost:3001/api
- AI Microservice: http://localhost:5000
- Camera Backend: http://localhost:5001

Tip: You can also use package scripts (see Running Services) for granular control.

## Configuration (Env & Ports)

Frontend (.env.local)

```env
NEXT_PUBLIC_TELEMETRY_API=http://localhost:3001
NEXT_PUBLIC_AI_API_URL=http://localhost:5000
NEXT_PUBLIC_CAMERA_API_URL=http://localhost:5001
NEXT_PUBLIC_BACKEND_API=http://localhost:3001/api
```

Backend (.env)

```env
PORT=3001
MONGO_URI=mongodb://127.0.0.1:27017/bustracking
CORS_ORIGIN=http://localhost:3000
LOG_DIR=backend_logs
AI_MICROSERVICE_URL=http://localhost:5000
CAMERA_BACKEND_URL=http://localhost:5001

# Optional
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX=100
AUTO_CANCEL_MINUTES=15
PORT_TRIES=5
```

Service ports

- Frontend: 3000 (HTTP)
- Backend: 3001 (HTTP + WebSocket)
- AI Microservice: 5000 (HTTP)
- Camera Backend: 5001 (HTTP)
- MongoDB: 27017 (TCP)

## Running Services

PowerShell scripts (Windows)

```powershell
# Setup everything
./setup.ps1

# Start all core services
./start-dev.ps1

# Start only the simulator
./start-simulator.ps1
```

Package scripts (from repo root)

```powershell
# Start individual services
pnpm run dev:backend
pnpm run dev:frontend
pnpm run dev:ai
pnpm run dev:camera

# Seed database with simulator data
pnpm run dev:seed

# Run simulator (Node)
pnpm run dev:simulator

# Start everything (Windows-only helper)
pnpm run dev:all
```

## APIs and Events

Backend API (selected)

- Health: GET /api/health → { ok, ts }
- Telemetry ingest: POST /api/telemetry → stores latest state, emits events
- Buses (list): GET /api/buses → enriched with live_status
- Bus (by id): GET /api/buses/:bus_id → static + live merge
- Latest states (all): GET /api/states → in-memory latestState
- Sync simulator data → POST /api/sync/sync-simulator-data
- Simulator buses → GET /api/sync/simulator-buses
- Simulator routes → GET /api/sync/simulator-routes
- Tracking search → GET /api/sync/search-bus/:query
- Bus helpers →
  - GET /api/bus/route/:routeId
  - GET /api/bus/location/:busId
  - GET /api/bus/eta/:busId
  - GET /api/bus/active
  - GET /api/bus/live
  - GET /api/bus/:id

Socket.IO events (emitted by backend)

- telemetry — payload from simulator/vehicles
- alert — derived alerts (speed, route deviation, emergency brake)

AI Microservice (Flask)

- GET / → health text (Driver Monitoring Server Running)
- POST /alert → store a driver alert (cooldown controlled)
- GET /alerts → list recent alerts
- GET /video_feed → MJPEG stream (latest frames)
- POST /video → push a JPEG frame

Camera Backend (FastAPI)

- GET /bus/passengers → { passengers }
- GET /bus/camera_feed → MJPEG camera stream with detections and overlay

Sample telemetry payload (ingested at POST /api/telemetry)

```json
{
  "bus_id": 101,
  "timestamp": "2025-09-24T12:34:56.000Z",
  "lat": 28.123456,
  "lon": 77.123456,
  "speed_kmh": 32.5,
  "heading": 145.0,
  "route_id": "route_1",
  "next_stop_id": "stop_2",
  "prev_stop_id": "stop_1",
  "distance_to_next_stop_m": 380,
  "status": "moving",
  "event": null,
  "note": null
}
```

Backend derives alerts such as SPEED_VIOLATION, ROUTE_DEVIATION, EMERGENCY_BRAKE and broadcasts them on the alert channel.

## GPS Simulator

Script: dev-scripts/simulate_gps_to_node.js (Node ESM)

What it does

- Loads route shapes, assigns buses to routes, and simulates motion with dwell times
- Calculates bearings, distances (Haversine), and basic route adherence
- Posts telemetry to the backend at a set interval; logs deviations to sim_deviations.csv

Key configuration (within the script)

- number_of_buses, bus_ids
- update_interval_seconds
- endpoint_url (defaults to http://localhost:3001/api/telemetry)
- route_deviation_threshold_m (meters)
- dwell_times for endpoints and mid-route
- start_stagger_seconds, gps_jitter_deg, time_scale

Run

```powershell
pnpm run dev:simulator
```

Output

- Console summaries of posts and alerts
- sim_deviations.csv (at repo root)

## Data & Models

MongoDB stores core entities (see backend/models). Typical collections include:

- buses — fleet entries, capacity, status, currentLocation
- routes — name, endpoints, polyline, stops
- stops — stopId, name, location, facilities
- bookings/tickets — status lifecycle (PENDING → CANCELLED via cron if stale)
- emergencies — SOS and incident records

Live vehicle state is also kept in-memory (latestState) for fast reads and appended to disk logs.

## Logging & Observability

- Request logs via morgan
- Telemetry and alert logs to backend/backend_logs (auto-created)
- Health endpoints: GET /api/health (backend), GET / (Flask), FastAPI boot logs
- No-cache headers on /api to avoid stale clients

## Security & Reliability

- CORS configured for the frontend origin
- Global rate limiting (window/max configurable via env)
- Raw body route for booking webhook (before JSON parser)
- Auto-cancel cron for PENDING tickets (TTL via AUTO_CANCEL_MINUTES)
- Robust listen with retry if the desired port is in use
- Auth middleware present on selected routes (e.g., driver location update)

Note: Configure secrets via .env/.env.local and avoid committing them.

## Testing & QA

Quick API checks (examples)

```powershell
# Backend health
curl http://localhost:3001/api/health

# List buses (merged with live_status)
curl http://localhost:3001/api/buses

# Simulator routes
curl http://localhost:3001/api/sync/simulator-routes
```

Project scripts

```powershell
# Backend tests (if present)
pnpm run test:backend

# All tests (alias)
pnpm run test:all
```

## Troubleshooting

Port conflicts

```powershell
netstat -ano | findstr :3001
taskkill /PID <pid> /F
```

MongoDB connectivity

```powershell
mongosh --eval "db.adminCommand('ping')"
```

Python deps for AI services

```powershell
cd ai-microservice; pip install -r requirements.txt
cd ..\Camera-backend; pip install -r requirements.txt
```

Logs

- Backend: backend/backend_logs/
- Telemetry: backend/backend_logs/telemetry.log
- Alerts: backend/backend_logs/alerts.log

## Project Structure

```
bus_tracking/
├─ ai-microservice/              # Flask driver monitoring service
│  ├─ app.py                     # Alerts + MJPEG endpoint
│  └─ driver_monitor_live.py     # Live monitoring logic (optional)
├─ Camera-backend/               # FastAPI camera service
│  ├─ main.py                    # YuNet inference + camera feed
│  └─ *.onnx                     # Face detection models
├─ backend/                      # Node.js API
│  ├─ server.js                  # Express + Socket.IO + cron + rate-limit
│  ├─ routes/                    # REST routes (auth, bus, sync, telemetry, ...)
│  ├─ controllers/               # Business logic (telemetry, booking, ...)
│  ├─ models/                    # Mongoose schemas
│  └─ scripts/                   # Seeder and utilities
├─ frontend/                     # Next.js UI
│  ├─ src/app/                   # App Router pages
│  ├─ src/components/            # UI components (admin/shared)
│  └─ public/                    # Static assets
├─ dev-scripts/                  # Simulator and helpers
│  └─ simulate_gps_to_node.js    # Telemetry generator
├─ config/                       # Configuration
│  └─ simulator_config.json      # Simulator settings
├─ package.json                  # Root scripts
├─ setup.ps1                     # Windows setup helper
├─ start-dev.ps1                 # Start all services
└─ start-simulator.ps1           # Start simulator only
```

## Roadmap

- Persist telemetry to DB (time-series) for historical playback
- Role-based admin controls and audit logs
- CI/CD pipelines and containerization
- Map provider abstraction and offline caching

## Contributing & License

Contributions are welcome. Please open an issue/PR with context and testing notes.

Licensed under the MIT License.

— Happy Tracking! 🚌📍