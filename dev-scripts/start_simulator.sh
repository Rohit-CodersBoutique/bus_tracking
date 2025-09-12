#!/bin/bash
echo "Starting Bus GPS Simulator for Angul, Odisha"
echo "============================================"

# Check if Python is installed
if ! command -v python3 &> /dev/null; then
    echo "Error: Python 3 is not installed"
    exit 1
fi

# Check if requirements are installed  
echo "Checking dependencies..."
if ! python3 -c "import requests" &> /dev/null; then
    echo "Installing requirements..."
    pip3 install -r requirements.txt
fi

echo ""
echo "Available startup options:"
echo "1. Standard Simulation (3 hours real-time)"
echo "2. Fast Test (30 minutes accelerated)" 
echo "3. Route Deviation Test (focused on alerts)"
echo "4. Custom Configuration"
echo ""

read -p "Select option (1-4): " choice

case $choice in
    1)
        echo "Starting standard simulation..."
        python3 simulate_gps_to_node.py
        ;;
    2)
        echo "Starting fast test..."
        python3 simulate_gps_to_node.py --config config_fast_test.json
        ;;
    3)
        echo "Starting route deviation test..."
        python3 simulate_gps_to_node.py --fast-forward --time-scale 20 --duration 1
        ;;
    4)
        read -p "Enter config file path: " config_file
        echo "Starting with custom config..."
        python3 simulate_gps_to_node.py --config "$config_file"
        ;;
    *)
        echo "Invalid option selected"
        exit 1
        ;;
esac

echo ""
echo "Simulation completed. Check logs/ directory for output files."