# GPS Bus Simulator for Angul, Odisha

A comprehensive real-time GPS simulator for testing the bus tracking system. This simulator generates realistic telemetry data for 7 buses operating on predefined routes in Angul city, complete with route deviation scenarios, realistic movement patterns, and integration with backend APIs.

## Features

### Core Functionality
- **7 Buses**: IDs 101-107 operating on different routes
- **Realistic Movement**: Buses follow polyline routes with realistic speeds (20-45 km/h)
- **Smart Dwell Times**: 15 minutes at endpoints, 30-60 seconds at middle stops
- **GPS Jitter**: Realistic ±5 meter GPS noise simulation
- **Round-trip Routes**: Buses reverse direction at endpoints

### Advanced Features
- **Route Deviation Alerts**: Buses 103 and 106 perform temporary route deviations
- **Real-time Telemetry**: Updates every 5-10 seconds with comprehensive data
- **Backend Integration**: Direct HTTP POST to Node.js backend endpoints
- **AI Service Integration**: Automatic ETA and safety predictions
- **Comprehensive Logging**: Console logs, file logs, and CSV exports
- **Fast-forward Mode**: Accelerated testing with configurable time scaling

## Project Structure

```
dev-scripts/
├── simulate_gps_to_node.py    # Main simulator script
├── requirements.txt           # Python dependencies
├── routes/
│   └── angul_routes.json     # Route definitions and bus assignments
└── logs/                     # Generated during simulation
    ├── gps_simulator_*.log   # Detailed application logs
    ├── telemetry_*.csv       # All telemetry data
    └── alerts_*.csv          # Route deviation alerts
```

## Installation

### 1. Prerequisites
- Python 3.7+
- Node.js backend running on port 3000 (default)
- AI service running on port 5002 (optional)

### 2. Install Dependencies
```bash
cd dev-scripts
pip install -r requirements.txt
```

### 3. Verify Route Data
Ensure `routes/angul_routes.json` exists with valid route definitions.

## Usage

### Basic Usage
```bash
# Run with default settings (3-hour simulation)
python simulate_gps_to_node.py

# Run in fast-forward mode (1 hour = 1 minute)
python simulate_gps_to_node.py --fast-forward --time-scale 60.0

# Run for 1 hour with custom endpoint
python simulate_gps_to_node.py --duration 1 --endpoint "http://localhost:4000/api/driver/update-location"
```

### Command Line Options
```bash
python simulate_gps_to_node.py [OPTIONS]

Options:
  --config FILE             Custom configuration file (JSON)
  --fast-forward           Enable fast-forward mode
  --time-scale FLOAT       Time scale multiplier (default: 1.0)
  --duration INT           Simulation duration in hours (default: 3)
  --endpoint URL           Backend endpoint URL
  --ai-endpoint URL        AI service endpoint URL
  --help                   Show help message
```

## Configuration

### Default Configuration
The simulator includes comprehensive default settings:

```python
CONFIG = {
    "number_of_buses": 7,
    "bus_ids": [101, 102, 103, 104, 105, 106, 107],
    "update_interval_seconds": 6,
    "endpoint_url": "http://localhost:3000/api/driver/update-location",
    "ai_endpoint_url": "http://localhost:5002",
    "route_deviation_threshold_m": 50,
    "dwell_times": {
        "endpoint": 900,  # 15 minutes
        "middle_range": [30, 60]  # 30-60 seconds
    },
    "speeds": {
        "default_kmh": 30,
        "range": [20, 45]
    },
    "gps_jitter_degrees": 0.00005,  # ~5 meter jitter
    "alternate_route_buses": {
        103: {
            "diverge_at": "stop_2",
            "rejoin_at": "stop_4",
            "branch": "alt_103_1",
            "trigger_after_minutes": 30
        },
        106: {
            "diverge_at": "stop_2", 
            "rejoin_at": "stop_5",
            "branch": "alt_106_1",
            "trigger_after_minutes": 45
        }
    }
}
```

### Custom Configuration
Create a JSON file with custom settings:

```json
{
    "update_interval_seconds": 10,
    "speeds": {
        "range": [15, 35]
    },
    "simulation_duration_hours": 1,
    "fast_forward_mode": true,
    "time_scale": 30.0
}
```

Use with: `python simulate_gps_to_node.py --config custom_config.json`

## Route Deviation Scenarios

### Bus 103: Construction Detour
- **Trigger**: 30 minutes into simulation
- **Location**: Diverges at stop_2, rejoins at stop_4
- **Route**: Construction detour via Market Road
- **Duration**: ~5-10 minutes additional travel time

### Bus 106: Festival Route  
- **Trigger**: 45 minutes into simulation
- **Location**: Diverges at stop_2, rejoins at stop_5
- **Route**: Festival route via Durga Temple
- **Duration**: ~8-15 minutes additional travel time

Both scenarios automatically generate:
- `route_deviation_start` alerts when diverging
- `route_deviation_end` alerts when rejoining
- Detailed logging and CSV records

## API Integration

### Backend Telemetry
Each telemetry update sends comprehensive data:

```json
{
    "bus_id": 101,
    "timestamp": "2025-09-12T08:05:10Z",
    "lat": 20.8467,
    "lon": 85.1021,
    "speed_kmh": 32.1,
    "heading": 87.5,
    "route_id": "route_1",
    "next_stop_id": "stop_3",
    "prev_stop_id": "stop_2",
    "distance_to_next_stop_m": 320,
    "status": "moving",  // or "dwell"
    "event": null,       // or "route_deviation_detected"
    "note": null         // or alternate route info
}
```

### AI Service Integration
Automatically sends prediction requests:

```json
{
    "pickup_datetime": "2025-09-12T08:05:10Z",
    "pickup_latitude": 20.8467,
    "pickup_longitude": 85.1021,
    "dropoff_latitude": 20.8578,
    "dropoff_longitude": 85.1134,
    "passenger_count": 15,
    "crime_count": 2,
    "weather_condition": 1,
    "trip_duration": 25,
    "distance": 12,
    "preferred_bus_id": 101
}
```

## Logging and Monitoring

### Console Output
Real-time status updates and alerts:
```
2025-09-12 08:05:10 - GPSSimulator - INFO - Initialized 7 buses
2025-09-12 08:35:15 - GPSSimulator - WARNING - [ALERT] Bus 103 route_deviation_start at stop_2
2025-09-12 08:42:30 - GPSSimulator - WARNING - [ALERT] Bus 103 route_deviation_end at stop_4
```

### File Logs
- `logs/gps_simulator_YYYYMMDD_HHMMSS.log`: Detailed application logs
- All log levels: DEBUG, INFO, WARNING, ERROR

### CSV Exports
- `logs/telemetry_YYYYMMDD_HHMMSS.csv`: Complete telemetry history
- `logs/alerts_YYYYMMDD_HHMMSS.csv`: All deviation alerts and events

### CSV Format: Telemetry
```csv
timestamp,bus_id,route_id,lat,lon,speed_kmh,heading,status,next_stop_id,prev_stop_id,distance_to_next_stop_m,event,note
2025-09-12T08:05:10,101,route_1,20.8467,85.1021,32.1,87.5,moving,stop_3,stop_2,320.0,,
```

### CSV Format: Alerts
```csv
timestamp,alert_type,bus_id,expected_route,actual_segment,at_stop,details
2025-09-12T08:35:15,route_deviation,103,route_3,alt_103_1,stop_2,Bus 103 route_deviation_start
```

## Testing Scenarios

### 1. Basic Operation Test
```bash
# 30-minute test with default settings
python simulate_gps_to_node.py --duration 0.5
```

### 2. Route Deviation Test
```bash  
# Fast-forward test focusing on deviations
python simulate_gps_to_node.py --fast-forward --time-scale 20 --duration 2
```

### 3. Performance Test
```bash
# High-frequency updates for load testing
python simulate_gps_to_node.py --config high_frequency.json
```

### 4. Backend Integration Test
```bash
# Test with different backend endpoint
python simulate_gps_to_node.py --endpoint "http://localhost:4000/api/bus/update-location"
```

## Troubleshooting

### Common Issues

1. **Connection Refused**
   - Ensure backend server is running
   - Check endpoint URL configuration
   - Verify port availability

2. **Route File Not Found**
   - Verify `routes/angul_routes.json` exists
   - Check file permissions
   - Validate JSON syntax

3. **Permission Errors**
   - Ensure write permissions for `logs/` directory
   - Check disk space availability

4. **Memory Issues**
   - Reduce simulation duration
   - Increase update intervals
   - Use fast-forward mode for testing

### Debug Mode
Enable detailed logging:
```python
CONFIG["log_level"] = "DEBUG"
```

### Network Issues
Test backend connectivity:
```bash
curl -X POST http://localhost:3000/api/health
```

## Performance Considerations

### Resource Usage
- **Memory**: ~50-100MB for 7 buses
- **CPU**: Low impact, mostly I/O bound
- **Network**: ~1-2 KB per telemetry update
- **Storage**: ~500KB CSV data per hour

### Scaling
- Tested with up to 50 buses simultaneously
- Linear scaling with number of buses
- Network latency may affect update frequency

## Integration with Frontend

The simulator works seamlessly with the Leaflet-based frontend:

1. **Real-time Updates**: Telemetry data appears on live map
2. **Route Visualization**: Bus movements follow displayed routes  
3. **Alert Handling**: Deviation alerts trigger frontend notifications
4. **Historical Data**: CSV exports can be imported for replay

### WebSocket Alternative
For higher frequency updates, consider implementing WebSocket mode:
```python
# Future enhancement - not yet implemented
CONFIG["use_websocket"] = True
CONFIG["websocket_url"] = "ws://localhost:3000"
```

## Development

### Adding New Routes
1. Edit `routes/angul_routes.json`
2. Add route definition with waypoints
3. Assign buses to new routes
4. Test with short simulation

### Custom Scenarios
1. Create custom configuration file
2. Define specific deviation patterns
3. Adjust timing parameters
4. Run targeted tests

### Extending Functionality
Key areas for extension:
- Weather-based speed variations
- Traffic congestion simulation  
- Emergency scenario testing
- Multi-city support
- Real-time user interaction

## License

This simulator is part of the Phoenicia Bus Tracking System, developed for Smart India Hackathon 2025.

## Support

For issues or questions:
1. Check logs for error details
2. Verify backend connectivity
3. Review configuration settings
4. Test with minimal parameters