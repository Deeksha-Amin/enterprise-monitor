#!/bin/bash

# Disk Check Script
# This script checks disk usage and sends alerts if thresholds are exceeded

# Configuration
DISK_THRESHOLD=80
CRITICAL_THRESHOLD=90
API_URL="http://localhost:5000/api"

# Get disk usage for all mounted partitions
df -h | grep -vE '^Filesystem|tmpfs|cdrom' | while read line; do
    # Extract disk usage percentage
    USAGE=$(echo $line | awk '{print $5}' | sed 's/%//')
    MOUNT_POINT=$(echo $line | awk '{print $6}')
    
    # Check if usage exceeds critical threshold
    if [ $USAGE -ge $CRITICAL_THRESHOLD ]; then
        echo "CRITICAL: Disk $MOUNT_POINT is at ${USAGE}%"
        curl -X POST "$API_URL/alerts" \
            -H "Content-Type: application/json" \
            -d "{\"title\": \"Critical Disk Usage\", \"message\": \"Disk $MOUNT_POINT is at ${USAGE}%\", \"severity\": \"critical\"}"
    # Check if usage exceeds warning threshold
    elif [ $USAGE -ge $DISK_THRESHOLD ]; then
        echo "WARNING: Disk $MOUNT_POINT is at ${USAGE}%"
        curl -X POST "$API_URL/alerts" \
            -H "Content-Type: application/json" \
            -d "{\"title\": \"Disk Usage Warning\", \"message\": \"Disk $MOUNT_POINT is at ${USAGE}%\", \"severity\": \"warning\"}"
    else
        echo "OK: Disk $MOUNT_POINT is at ${USAGE}%"
    fi
done
