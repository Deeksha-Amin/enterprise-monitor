#!/bin/bash

# Enterprise Monitor Script
# This script monitors system resources and sends alerts if thresholds are exceeded

# Configuration
CPU_THRESHOLD=80
MEMORY_THRESHOLD=80
DISK_THRESHOLD=80
API_URL="http://localhost:5000/api"

# Get CPU usage
CPU_USAGE=$(top -bn1 | grep "Cpu(s)" | sed "s/.*, *\([0-9.]*\)%* id.*/\1/" | awk '{print 100 - $1}')

# Get Memory usage
MEMORY_USAGE=$(free | grep Mem | awk '{print ($3/$2) * 100.0}')

# Get Disk usage
DISK_USAGE=$(df -h / | awk 'NR==2 {print $5}' | sed 's/%//')

# Check thresholds and send alerts
check_threshold() {
    local metric=$1
    local value=$2
    local threshold=$3
    
    if (( $(echo "$value > $threshold" | bc -l) )); then
        echo "ALERT: $metric usage is ${value}% (threshold: ${threshold}%)"
        # Send alert to backend API
        curl -X POST "$API_URL/alerts" \
            -H "Content-Type: application/json" \
            -d "{\"title\": \"$metric Alert\", \"message\": \"$metric usage is ${value}%\", \"severity\": \"warning\"}"
    fi
}

# Run checks
check_threshold "CPU" $CPU_USAGE $CPU_THRESHOLD
check_threshold "Memory" $MEMORY_USAGE $MEMORY_THRESHOLD
check_threshold "Disk" $DISK_USAGE $DISK_THRESHOLD

# Log metrics
echo "$(date): CPU: ${CPU_USAGE}%, Memory: ${MEMORY_USAGE}%, Disk: ${DISK_USAGE}%" >> /var/log/enterprise-monitor.log
