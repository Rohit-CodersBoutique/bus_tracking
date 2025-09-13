#!/usr/bin/env python3
"""
Real-time Bus GPS Simulator for Angul, Odisha
=============================================

This simulator generates realistic GPS telemetry for 7 buses operating on predefined routes
in Angul city. It includes route deviation scenarios, realistic movement patterns, and 
comprehensive logging for testing the bus tracking system.

Features:
- 7 buses on different routes with realistic movement
- Configurable dwell times at stops (15 min endpoints, 30-60s middle stops)
- Route deviation alerts for buses 103 and 106  
- Telemetry updates every 5-10 seconds with GPS jitter
- Integration with backend APIs and AI prediction services
- Comprehensive logging and CSV output
"""

import json
import time
import requests
import random
import math
import threading
import logging
import csv
from datetime import datetime, timedelta
from dataclasses import dataclass
from typing import Dict, List, Tuple, Optional
import os
import sys

# Configuration
CONFIG = {
    "number_of_buses": 5,
    "bus_ids": ["68c460ece4c189739650b047", "68c460ece4c189739650b048", "68c460ece4c189739650b049", "68c460ece4c189739650b04a", "68c460ece4c189739650b04b"],
    "update_interval_seconds": 6,
    "endpoint_url": "http://localhost:5001/api/driver/update-location",
    "ai_endpoint_url": "http://localhost:5002",
    "route_deviation_threshold_m": 50,
    "dwell_times": {
        "endpoint": 900,  # 15 minutes in seconds
        "middle_range": [30, 60]  # 30-60 seconds range
    },
    "speeds": {
        "default_kmh": 30,
        "range": [20, 45]  # km/h range for realistic variation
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
    },
    "random_seed": 42,
    "fast_forward_mode": False,  # Set to True for faster testing
    "time_scale": 1.0,  # 1.0 = real time, 60.0 = 1 hour = 1 minute
    "simulation_duration_hours": 3,
    "log_level": "INFO"
}

@dataclass
class Position:
    lat: float
    lon: float
    
@dataclass 
class BusState:
    bus_id: int
    route_id: str
    current_position: Position
    current_waypoint_index: int
    target_waypoint_index: int
    speed_kmh: float
    heading: float
    status: str  # "moving", "dwell"
    dwell_start_time: Optional[float]
    dwell_duration: float
    is_on_alternate_route: bool
    alternate_route_triggered: bool
    last_update_time: float
    trip_direction: str  # "forward", "reverse"
    
class GPSSimulator:
    def __init__(self, config: dict):
        self.config = config
        self.routes_data = self.load_routes()
        self.buses: Dict[int, BusState] = {}
        self.simulation_start_time = time.time()
        self.running = False
        
        # Setup logging
        self.setup_logging()
        
        # Initialize CSV logging
        self.setup_csv_logging()
        
        # Seed random for reproducible results
        random.seed(config["random_seed"])
        
        # Initialize buses
        self.initialize_buses()
        
        # Track route deviations
        self.deviation_log = []
        
    def setup_logging(self):
        """Setup comprehensive logging system"""
        log_level = getattr(logging, self.config["log_level"], logging.INFO)
        
        # Create formatter
        formatter = logging.Formatter(
            '%(asctime)s - %(name)s - %(levelname)s - %(message)s'
        )
        
        # Console handler
        console_handler = logging.StreamHandler(sys.stdout)
        console_handler.setLevel(log_level)
        console_handler.setFormatter(formatter)
        
        # File handler
        os.makedirs('logs', exist_ok=True)
        file_handler = logging.FileHandler(f'logs/gps_simulator_{datetime.now().strftime("%Y%m%d_%H%M%S")}.log')
        file_handler.setLevel(logging.DEBUG)
        file_handler.setFormatter(formatter)
        
        # Setup loggers
        self.logger = logging.getLogger('GPSSimulator')
        self.logger.setLevel(logging.DEBUG)
        self.logger.addHandler(console_handler)
        self.logger.addHandler(file_handler)
        
        # API logger
        self.api_logger = logging.getLogger('APIRequests')
        self.api_logger.setLevel(logging.INFO)
        self.api_logger.addHandler(file_handler)
        
    def setup_csv_logging(self):
        """Setup CSV logging for telemetry and alerts"""
        os.makedirs('logs', exist_ok=True)
        
        # Telemetry CSV
        timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
        self.telemetry_csv = f'logs/telemetry_{timestamp}.csv'
        self.alerts_csv = f'logs/alerts_{timestamp}.csv'
        
        # Initialize telemetry CSV
        with open(self.telemetry_csv, 'w', newline='') as f:
            writer = csv.writer(f)
            writer.writerow([
                'timestamp', 'bus_id', 'route_id', 'lat', 'lon', 'speed_kmh',
                'heading', 'status', 'next_stop_id', 'prev_stop_id', 
                'distance_to_next_stop_m', 'event', 'note'
            ])
            
        # Initialize alerts CSV
        with open(self.alerts_csv, 'w', newline='') as f:
            writer = csv.writer(f)
            writer.writerow([
                'timestamp', 'alert_type', 'bus_id', 'expected_route',
                'actual_segment', 'at_stop', 'details'
            ])
            
    def load_routes(self) -> dict:
        """Load route data from JSON file"""
        routes_file = os.path.join(os.path.dirname(__file__), 'routes', 'angul_routes.json')
        try:
            with open(routes_file, 'r') as f:
                return json.load(f)
        except FileNotFoundError:
            self.logger.error(f"Routes file not found: {routes_file}")
            sys.exit(1)
        except json.JSONDecodeError as e:
            self.logger.error(f"Invalid JSON in routes file: {e}")
            sys.exit(1)
            
    def initialize_buses(self):
        """Initialize all bus states"""
        for bus_id in self.config["bus_ids"]:
            if str(bus_id) not in self.routes_data["buses"]:
                self.logger.error(f"Bus {bus_id} not found in routes data")
                continue
                
            bus_config = self.routes_data["buses"][str(bus_id)]
            route_id = bus_config["route_id"]
            route_data = self.routes_data["routes"][route_id]
            
            # Start at first waypoint
            start_pos = Position(
                route_data["waypoints"][0]["lat"],
                route_data["waypoints"][0]["lon"]
            )
            
            self.buses[bus_id] = BusState(
                bus_id=bus_id,
                route_id=route_id,
                current_position=start_pos,
                current_waypoint_index=0,
                target_waypoint_index=1,
                speed_kmh=random.uniform(*self.config["speeds"]["range"]),
                heading=0.0,
                status="dwell",  # Start with endpoint dwell
                dwell_start_time=time.time() + (bus_config["start_offset_minutes"] * 60),
                dwell_duration=self.config["dwell_times"]["endpoint"],
                is_on_alternate_route=False,
                alternate_route_triggered=False,
                last_update_time=time.time(),
                trip_direction="forward"
            )
            
        self.logger.info(f"Initialized {len(self.buses)} buses")
        
    def calculate_distance_meters(self, pos1: Position, pos2: Position) -> float:
        """Calculate distance between two GPS coordinates using Haversine formula"""
        R = 6371000  # Earth's radius in meters
        
        lat1_rad = math.radians(pos1.lat)
        lat2_rad = math.radians(pos2.lat) 
        delta_lat = math.radians(pos2.lat - pos1.lat)
        delta_lon = math.radians(pos2.lon - pos1.lon)
        
        a = (math.sin(delta_lat/2) * math.sin(delta_lat/2) + 
             math.cos(lat1_rad) * math.cos(lat2_rad) * 
             math.sin(delta_lon/2) * math.sin(delta_lon/2))
        c = 2 * math.atan2(math.sqrt(a), math.sqrt(1-a))
        
        return R * c
        
    def calculate_bearing(self, pos1: Position, pos2: Position) -> float:
        """Calculate bearing between two GPS coordinates"""
        lat1_rad = math.radians(pos1.lat)
        lat2_rad = math.radians(pos2.lat)
        delta_lon = math.radians(pos2.lon - pos1.lon)
        
        y = math.sin(delta_lon) * math.cos(lat2_rad)
        x = (math.cos(lat1_rad) * math.sin(lat2_rad) - 
             math.sin(lat1_rad) * math.cos(lat2_rad) * math.cos(delta_lon))
             
        bearing = math.atan2(y, x)
        return (math.degrees(bearing) + 360) % 360
        
    def add_gps_jitter(self, position: Position) -> Position:
        """Add realistic GPS noise to position"""
        jitter = self.config["gps_jitter_degrees"]
        return Position(
            position.lat + random.uniform(-jitter, jitter),
            position.lon + random.uniform(-jitter, jitter)
        )
        
    def get_route_waypoints(self, bus: BusState) -> List[dict]:
        """Get current route waypoints (normal or alternate)"""
        route_data = self.routes_data["routes"][bus.route_id]
        
        if bus.is_on_alternate_route:
            alt_config = self.config["alternate_route_buses"].get(bus.bus_id)
            if alt_config and alt_config["branch"] in route_data["alternate_branches"]:
                return route_data["alternate_branches"][alt_config["branch"]]["waypoints"]
                
        return route_data["waypoints"]
        
    def get_next_stop_info(self, bus: BusState) -> Tuple[Optional[str], Optional[str], float]:
        """Get next stop ID, previous stop ID, and distance to next stop"""
        route_data = self.routes_data["routes"][bus.route_id]
        stops = route_data["stops"]
        waypoints = self.get_route_waypoints(bus)
        
        # Find closest stops based on current position
        min_dist = float('inf')
        closest_stop_idx = 0
        
        for i, stop in enumerate(stops):
            stop_pos = Position(stop["lat"], stop["lon"])
            dist = self.calculate_distance_meters(bus.current_position, stop_pos)
            if dist < min_dist:
                min_dist = dist
                closest_stop_idx = i
                
        # Determine next and previous stops based on direction
        if bus.trip_direction == "forward":
            next_stop_idx = min(closest_stop_idx + 1, len(stops) - 1)
            prev_stop_idx = max(closest_stop_idx, 0)
        else:  # reverse
            next_stop_idx = max(closest_stop_idx - 1, 0)
            prev_stop_idx = min(closest_stop_idx + 1, len(stops) - 1)
            
        next_stop = stops[next_stop_idx]["stop_id"] if next_stop_idx < len(stops) else None
        prev_stop = stops[prev_stop_idx]["stop_id"] if prev_stop_idx >= 0 else None
        
        # Calculate distance to next stop
        if next_stop:
            next_stop_data = stops[next_stop_idx]
            next_stop_pos = Position(next_stop_data["lat"], next_stop_data["lon"])
            distance_to_next = self.calculate_distance_meters(bus.current_position, next_stop_pos)
        else:
            distance_to_next = 0.0
            
        return next_stop, prev_stop, distance_to_next
        
    def check_route_deviation(self, bus: BusState) -> bool:
        """Check if bus has deviated from its assigned route"""
        if bus.is_on_alternate_route:
            return False  # Expected alternate route
            
        waypoints = self.get_route_waypoints(bus)
        threshold = self.config["route_deviation_threshold_m"]
        
        # Check distance to nearest waypoint
        min_distance = float('inf')
        for waypoint in waypoints:
            waypoint_pos = Position(waypoint["lat"], waypoint["lon"])
            distance = self.calculate_distance_meters(bus.current_position, waypoint_pos)
            min_distance = min(min_distance, distance)
            
        return min_distance > threshold
        
    def should_trigger_alternate_route(self, bus: BusState) -> bool:
        """Check if bus should start alternate route"""
        if bus.bus_id not in self.config["alternate_route_buses"]:
            return False
            
        if bus.alternate_route_triggered:
            return False
            
        alt_config = self.config["alternate_route_buses"][bus.bus_id]
        
        # Check if enough time has passed
        simulation_time = (time.time() - self.simulation_start_time) * self.config["time_scale"]
        trigger_time = alt_config["trigger_after_minutes"] * 60
        
        if simulation_time < trigger_time:
            return False
            
        # Check if at correct stop
        route_data = self.routes_data["routes"][bus.route_id]
        stops = route_data["stops"]
        
        for stop in stops:
            if stop["stop_id"] == alt_config["diverge_at"]:
                stop_pos = Position(stop["lat"], stop["lon"])
                distance = self.calculate_distance_meters(bus.current_position, stop_pos)
                if distance < 30:  # Within 30 meters of diverge stop
                    return True
                    
        return False
        
    def update_bus_position(self, bus: BusState):
        """Update single bus position and state"""
        current_time = time.time()
        time_scale = self.config["time_scale"] if self.config["fast_forward_mode"] else 1.0
        delta_time = (current_time - bus.last_update_time) * time_scale
        
        # Handle dwell time
        if bus.status == "dwell":
            if bus.dwell_start_time and current_time >= bus.dwell_start_time + bus.dwell_duration:
                bus.status = "moving"
                bus.dwell_start_time = None
                self.logger.debug(f"Bus {bus.bus_id} finished dwelling, now moving")
            else:
                # Still dwelling, no position update needed
                bus.last_update_time = current_time
                return
                
        # Check for alternate route trigger
        if self.should_trigger_alternate_route(bus):
            bus.is_on_alternate_route = True
            bus.alternate_route_triggered = True
            
            # Emit route deviation start alert
            self.emit_route_deviation_alert(bus, "route_deviation_start")
            self.logger.warning(f"[ALERT] Bus {bus.bus_id} route_deviation_start at {self.config['alternate_route_buses'][bus.bus_id]['diverge_at']}")
            
        waypoints = self.get_route_waypoints(bus)
        
        if bus.target_waypoint_index >= len(waypoints):
            # Reached end of route, reverse direction
            if bus.trip_direction == "forward":
                bus.trip_direction = "reverse"
                bus.target_waypoint_index = len(waypoints) - 2
                bus.current_waypoint_index = len(waypoints) - 1
            else:
                bus.trip_direction = "forward"
                bus.target_waypoint_index = 1
                bus.current_waypoint_index = 0
                
            # Endpoint dwell
            bus.status = "dwell"
            bus.dwell_start_time = current_time
            bus.dwell_duration = self.config["dwell_times"]["endpoint"]
            
            self.logger.debug(f"Bus {bus.bus_id} reached endpoint, reversing direction")
            return
            
        # Get target waypoint
        if 0 <= bus.target_waypoint_index < len(waypoints):
            target = Position(
                waypoints[bus.target_waypoint_index]["lat"],
                waypoints[bus.target_waypoint_index]["lon"]
            )
        else:
            bus.last_update_time = current_time
            return
            
        # Calculate movement
        distance_to_target = self.calculate_distance_meters(bus.current_position, target)
        
        # Check if arrived at waypoint
        if distance_to_target < 10:  # Within 10 meters
            bus.current_position = target
            bus.current_waypoint_index = bus.target_waypoint_index
            
            # Move to next waypoint
            if bus.trip_direction == "forward":
                bus.target_waypoint_index += 1
            else:
                bus.target_waypoint_index -= 1
                
            # Check if this waypoint is a stop
            route_data = self.routes_data["routes"][bus.route_id]
            for stop in route_data["stops"]:
                stop_pos = Position(stop["lat"], stop["lon"])
                if self.calculate_distance_meters(bus.current_position, stop_pos) < 15:
                    # At a stop
                    if stop["is_endpoint"]:
                        dwell_time = self.config["dwell_times"]["endpoint"]
                    else:
                        dwell_time = random.uniform(*self.config["dwell_times"]["middle_range"])
                        
                    bus.status = "dwell"
                    bus.dwell_start_time = current_time
                    bus.dwell_duration = dwell_time
                    
                    self.logger.debug(f"Bus {bus.bus_id} arrived at stop {stop['stop_id']}, dwelling for {dwell_time:.1f}s")
                    
                    # Check if rejoining main route
                    if (bus.is_on_alternate_route and 
                        bus.bus_id in self.config["alternate_route_buses"] and
                        stop["stop_id"] == self.config["alternate_route_buses"][bus.bus_id]["rejoin_at"]):
                        
                        bus.is_on_alternate_route = False
                        self.emit_route_deviation_alert(bus, "route_deviation_end")
                        self.logger.warning(f"[ALERT] Bus {bus.bus_id} route_deviation_end at {stop['stop_id']}")
                    
                    break
        else:
            # Move towards target
            speed_ms = bus.speed_kmh * (1000 / 3600)  # Convert km/h to m/s
            distance_to_move = speed_ms * delta_time
            
            if distance_to_move > distance_to_target:
                distance_to_move = distance_to_target
                
            # Calculate new position
            bearing_rad = math.radians(self.calculate_bearing(bus.current_position, target))
            
            # Convert distance to degrees (approximate)
            lat_offset = (distance_to_move * math.cos(bearing_rad)) / 111000
            lon_offset = (distance_to_move * math.sin(bearing_rad)) / (111000 * math.cos(math.radians(bus.current_position.lat)))
            
            bus.current_position = Position(
                bus.current_position.lat + lat_offset,
                bus.current_position.lon + lon_offset
            )
            
            bus.heading = self.calculate_bearing(bus.current_position, target)
            
        bus.last_update_time = current_time
        
    def emit_route_deviation_alert(self, bus: BusState, event_type: str):
        """Emit route deviation alert"""
        alt_config = self.config["alternate_route_buses"].get(bus.bus_id, {})
        
        alert_data = {
            "alert_type": "route_deviation",
            "bus_id": bus.bus_id,
            "expected_route": bus.route_id,
            "actual_segment": alt_config.get("branch", "unknown"),
            "at_stop": alt_config.get("diverge_at" if event_type == "route_deviation_start" else "rejoin_at", "unknown"),
            "timestamp": datetime.now().isoformat()
        }
        
        # Log to CSV
        with open(self.alerts_csv, 'a', newline='') as f:
            writer = csv.writer(f)
            writer.writerow([
                alert_data["timestamp"], alert_data["alert_type"], alert_data["bus_id"],
                alert_data["expected_route"], alert_data["actual_segment"], 
                alert_data["at_stop"], f"Bus {bus.bus_id} {event_type}"
            ])
            
        # Store for summary
        self.deviation_log.append({
            **alert_data,
            "event_type": event_type
        })
        
        # Send to backend (optional - implement if needed)
        try:
            response = requests.post(
                f"{self.config['endpoint_url']}/alert",
                json=alert_data,
                timeout=2
            )
            if response.status_code == 200:
                self.api_logger.info(f"Alert sent: {event_type} for bus {bus.bus_id}")
        except Exception as e:
            self.api_logger.warning(f"Failed to send alert: {e}")
            
    def send_telemetry(self, bus: BusState):
        """Send telemetry data to backend"""
        # Add GPS jitter
        jittered_pos = self.add_gps_jitter(bus.current_position)
        
        # Get stop information  
        next_stop, prev_stop, distance_to_next = self.get_next_stop_info(bus)
        
        # Check for route deviation
        is_deviated = self.check_route_deviation(bus)
        event = "route_deviation_detected" if is_deviated else None
        
        # Prepare telemetry payload
        telemetry = {
            "busId": bus.bus_id,
            "timestamp": datetime.now().isoformat(),
            "lat": round(jittered_pos.lat, 6),
            "lon": round(jittered_pos.lon, 6),
            "speed": round(bus.speed_kmh, 1),
            "heading": round(bus.heading, 1),
            "route_id": bus.route_id,
            "next_stop_id": next_stop,
            "prev_stop_id": prev_stop,
            "distance_to_next_stop_m": round(distance_to_next, 1),
            "status": bus.status,
            "event": event,
            "note": f"alt_route_{self.config['alternate_route_buses'][bus.bus_id]['branch']}" if bus.is_on_alternate_route else None
        }
        
        # Log to CSV
        with open(self.telemetry_csv, 'a', newline='') as f:
            writer = csv.writer(f)
            writer.writerow([
                telemetry["timestamp"], telemetry["busId"], telemetry["route_id"],
                telemetry["lat"], telemetry["lon"], telemetry["speed"],
                telemetry["heading"], telemetry["status"], telemetry["next_stop_id"],
                telemetry["prev_stop_id"], telemetry["distance_to_next_stop_m"],
                telemetry["event"], telemetry["note"]
            ])
            
        # Send to backend
        try:
            response = requests.post(
                self.config["endpoint_url"],
                json=telemetry,
                timeout=5
            )
            
            if response.status_code == 200:
                self.api_logger.debug(f"Telemetry sent for bus {bus.bus_id}")
            else:
                self.api_logger.warning(f"Backend returned {response.status_code} for bus {bus.bus_id}")
                
        except Exception as e:
            self.api_logger.error(f"Failed to send telemetry for bus {bus.bus_id}: {e}")
            
        # Send to AI service for ETA prediction (optional)
        self.send_ai_prediction_request(telemetry)
        
    def send_ai_prediction_request(self, telemetry: dict):
        """Send data to AI service for ETA and safety predictions"""
        try:
            # Prepare AI payload
            ai_payload = {
                "pickup_datetime": telemetry["timestamp"],
                "pickup_latitude": telemetry["lat"],
                "pickup_longitude": telemetry["lon"],
                "dropoff_latitude": telemetry["lat"] + 0.01,  # Mock destination
                "dropoff_longitude": telemetry["lon"] + 0.01,
                "passenger_count": random.randint(1, 30),
                "crime_count": random.randint(0, 5),
                "weather_condition": random.randint(1, 3),
                "trip_duration": 25,
                "distance": random.uniform(5, 20),
                "preferred_bus_id": telemetry["busId"]
            }
            
            response = requests.post(
                f"{self.config['ai_endpoint_url']}/infer",
                json=ai_payload,
                timeout=3
            )
            
            if response.status_code == 200:
                ai_result = response.json()
                self.api_logger.debug(f"AI prediction for bus {telemetry['bus_id']}: ETA={ai_result.get('result', {}).get('eta_minutes', 'N/A')}min")
                
        except Exception as e:
            self.api_logger.warning(f"AI service request failed: {e}")
            
    def simulation_loop(self):
        """Main simulation loop"""
        self.logger.info("Starting GPS simulation...")
        self.running = True
        
        simulation_end_time = self.simulation_start_time + (self.config["simulation_duration_hours"] * 3600)
        
        while self.running and time.time() < simulation_end_time:
            loop_start = time.time()
            
            # Update all buses
            for bus_id, bus in self.buses.items():
                try:
                    self.update_bus_position(bus)
                    self.send_telemetry(bus)
                except Exception as e:
                    self.logger.error(f"Error updating bus {bus_id}: {e}")
                    
            # Wait for next update
            elapsed = time.time() - loop_start
            sleep_time = max(0, self.config["update_interval_seconds"] - elapsed)
            
            if sleep_time > 0:
                time.sleep(sleep_time)
                
        self.logger.info("Simulation completed")
        self.print_summary()
        
    def print_summary(self):
        """Print simulation summary"""
        self.logger.info("=== SIMULATION SUMMARY ===")
        self.logger.info(f"Total deviation events: {len(self.deviation_log)}")
        
        for event in self.deviation_log:
            self.logger.info(f"  Bus {event['bus_id']}: {event['event_type']} at {event['at_stop']}")
            
        self.logger.info(f"Telemetry log: {self.telemetry_csv}")
        self.logger.info(f"Alerts log: {self.alerts_csv}")
        
    def run(self):
        """Start the simulation"""
        try:
            self.simulation_loop()
        except KeyboardInterrupt:
            self.logger.info("Simulation interrupted by user")
            self.running = False
        except Exception as e:
            self.logger.error(f"Simulation error: {e}")
            raise
            
if __name__ == "__main__":
    import argparse
    
    parser = argparse.ArgumentParser(description="GPS Bus Simulator for Angul, Odisha")
    parser.add_argument("--config", help="Path to custom config file")
    parser.add_argument("--fast-forward", action="store_true", help="Enable fast-forward mode")
    parser.add_argument("--time-scale", type=float, default=1.0, help="Time scale multiplier (default: 1.0)")
    parser.add_argument("--duration", type=int, default=3, help="Simulation duration in hours (default: 3)")
    parser.add_argument("--endpoint", help="Backend endpoint URL")
    parser.add_argument("--ai-endpoint", help="AI service endpoint URL")
    
    args = parser.parse_args()
    
    # Override config with command line arguments
    if args.fast_forward:
        CONFIG["fast_forward_mode"] = True
    if args.time_scale != 1.0:
        CONFIG["time_scale"] = args.time_scale
    if args.duration != 3:
        CONFIG["simulation_duration_hours"] = args.duration
    if args.endpoint:
        CONFIG["endpoint_url"] = args.endpoint
    if args.ai_endpoint:
        CONFIG["ai_endpoint_url"] = args.ai_endpoint
        
    # Load custom config if provided
    if args.config:
        try:
            with open(args.config, 'r') as f:
                custom_config = json.load(f)
                CONFIG.update(custom_config)
        except Exception as e:
            print(f"Failed to load custom config: {e}")
            sys.exit(1)
            
    # Create and run simulator
    simulator = GPSSimulator(CONFIG)
    simulator.run()