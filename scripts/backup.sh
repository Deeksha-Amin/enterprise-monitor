#!/bin/bash

# Enterprise Backup Script
# This script creates backups of company data

# Configuration
BACKUP_DIR="/var/backups/enterprise-monitor"
SOURCE_DIR="/opt/enterprise-monitor/company_data"
RETENTION_DAYS=30
API_URL="http://localhost:5000/api"

# Create backup directory if it doesn't exist
mkdir -p "$BACKUP_DIR"

# Generate timestamp
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
BACKUP_NAME="backup_$TIMESTAMP"
BACKUP_PATH="$BACKUP_DIR/$BACKUP_NAME"

# Create backup
echo "Creating backup: $BACKUP_NAME"
mkdir -p "$BACKUP_PATH"

# Copy company data
if [ -d "$SOURCE_DIR" ]; then
    cp -r "$SOURCE_DIR" "$BACKUP_PATH/"
    
    # Compress backup
    tar -czf "$BACKUP_PATH.tar.gz" -C "$BACKUP_DIR" "$BACKUP_NAME"
    rm -rf "$BACKUP_PATH"
    
    # Calculate size
    BACKUP_SIZE=$(du -h "$BACKUP_PATH.tar.gz" | cut -f1)
    
    echo "Backup created successfully: $BACKUP_PATH.tar.gz ($BACKUP_SIZE)"
    
    # Notify backend
    curl -X POST "$API_URL/backups" \
        -H "Content-Type: application/json" \
        -d "{\"name\": \"$BACKUP_NAME\", \"path\": \"$BACKUP_PATH.tar.gz\", \"size\": \"$BACKUP_SIZE\", \"status\": \"completed\"}"
else
    echo "Error: Source directory not found: $SOURCE_DIR"
    exit 1
fi

# Clean old backups
echo "Cleaning backups older than $RETENTION_DAYS days"
find "$BACKUP_DIR" -name "backup_*.tar.gz" -mtime +$RETENTION_DAYS -delete

echo "Backup process completed"
