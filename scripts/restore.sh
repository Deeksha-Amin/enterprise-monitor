#!/bin/bash

# Enterprise Restore Script
# This script restores data from a backup

# Configuration
BACKUP_DIR="/var/backups/enterprise-monitor"
RESTORE_DIR="/opt/enterprise-monitor/company_data"
API_URL="http://localhost:5000/api"

# Check if backup ID is provided
if [ -z "$1" ]; then
    echo "Usage: $0 <backup_id>"
    exit 1
fi

BACKUP_ID=$1

# Get backup info from API
BACKUP_INFO=$(curl -s "$API_URL/backups")
BACKUP_NAME=$(echo "$BACKUP_INFO" | jq -r ".[] | select(.id==$BACKUP_ID) | .name")
BACKUP_PATH=$(echo "$BACKUP_INFO" | jq -r ".[] | select(.id==$BACKUP_ID) | .path")

if [ -z "$BACKUP_NAME" ]; then
    echo "Error: Backup with ID $BACKUP_ID not found"
    exit 1
fi

echo "Restoring backup: $BACKUP_NAME"

# Check if backup file exists
if [ ! -f "$BACKUP_PATH" ]; then
    echo "Error: Backup file not found: $BACKUP_PATH"
    exit 1
fi

# Create temporary directory for extraction
TEMP_DIR="/tmp/restore_$TIMESTAMP"
mkdir -p "$TEMP_DIR"

# Extract backup
echo "Extracting backup..."
tar -xzf "$BACKUP_PATH" -C "$TEMP_DIR"

# Remove existing data
if [ -d "$RESTORE_DIR" ]; then
    echo "Removing existing data..."
    rm -rf "$RESTORE_DIR"
fi

# Restore data
echo "Restoring data..."
mv "$TEMP_DIR/$BACKUP_NAME/company_data" "$RESTORE_DIR"

# Cleanup
rm -rf "$TEMP_DIR"

echo "Restore completed successfully"

# Notify backend
curl -X POST "$API_URL/backups/$BACKUP_ID/restore" \
    -H "Content-Type: application/json"
