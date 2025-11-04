#!/bin/bash
# Quick start script for Airline Maintenance AI Dashboard (Linux/Mac)

echo ""
echo "========================================"
echo "  Airline Maintenance AI Dashboard"
echo "========================================"
echo ""

# Check if Python is installed
if ! command -v python3 &> /dev/null; then
    echo "ERROR: Python 3 is not installed"
    echo "Please install Python 3.8 or later"
    exit 1
fi

echo "Installing/updating dependencies..."
pip3 install -r requirements.txt

if [ $? -ne 0 ]; then
    echo "ERROR: Failed to install dependencies"
    exit 1
fi

echo ""
echo "Starting dashboard..."
echo ""
echo "The dashboard will open in your web browser."
echo "Use Ctrl+C to stop the server."
echo ""

python3 main.py dashboard --share --debug