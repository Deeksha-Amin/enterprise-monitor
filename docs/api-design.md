# Enterprise Monitor API Design

## Base URL
```
http://localhost:5000/api
```

## Authentication
Currently using no authentication. In production, implement JWT or API key authentication.

## Endpoints

### Metrics

#### Get Current Metrics
```http
GET /api/metrics
```

**Response:**
```json
{
  "cpu": 45.5,
  "cpu_trend": "down",
  "memory": 62.3,
  "memory_trend": "up",
  "disk":78.1,
  "disk_trend": "down",
  "network": 125.5
}
```

#### Get All Servers
```http
GET /api/metrics/servers
```

**Response:**
```json
[
  {
    "id": 1,
    "name": "Server-01",
    "ip": "192.168.1.10",
    "status": "online",
    "cpu": 45.5,
    "memory": 62.3,
    "disk": 78.1
  }
]
```

### Alerts

#### Get All Alerts
```http
GET /api/alerts
```

**Response:**
```json
[
  {
    "id": 1,
    "title": "High CPU Usage",
    "message": "CPU usage exceeded 90%",
    "severity": "critical",
    "timestamp": "2024-01-15 10:30:00"
  }
]
```

#### Resolve Alert
```http
POST /api/alerts/{alert_id}/resolve
```

**Response:**
```json
{
  "message": "Alert resolved successfully"
}
```

### Backups

#### Get All Backups
```http
GET /api/backups
```

**Response:**
```json
[
  {
    "id": 1,
    "name": "backup_20240115_103000",
    "path": "/path/to/backup",
    "size": "2.5 GB",
    "status": "completed",
    "date": "2024-01-15 10:30:00"
  }
]
```

#### Create Backup
```http
POST /api/backups
```

**Response:**
```json
{
  "id": 2,
  "name": "backup_20240115_110000",
  "path": "/path/to/backup",
  "size": "Calculating...",
  "status": "in_progress",
  "date": "2024-01-15 11:00:00"
}
```

#### Restore Backup
```http
POST /api/backups/{backup_id}/restore
```

**Response:**
```json
{
  "success": true,
  "message": "Backup restored successfully"
}
```

### Storage

#### Get Storage Information
```http
GET /api/storage
```

**Response:**
```json
{
  "disks": [
    {
      "name": "/",
      "total": "500 GB",
      "used": "390 GB",
      "percentage": 78.0
    }
  ],
  "databases": [
    {
      "name": "enterprise_db",
      "size": "2.5 GB"
    }
  ],
  "directories": [
    {
      "name": "company_data",
      "size": "1.2 GB"
    }
  ]
}
```

### Troubleshooting

#### Run Diagnostic Check
```http
POST /api/troubleshoot
```

**Request Body:**
```json
{
  "check_type": "disk_space"
}
```

**Available check types:**
- `disk_space` - Check available disk space
- `memory` - Check system memory usage
- `cpu` - Check CPU performance
- `services` - Check running services
- `network` - Test network connectivity
- `logs` - Check recent system logs

**Response:**
```json
{
  "results": [
    {
      "status": "success",
      "message": "Disk usage is healthy at 78%"
    }
  ]
}
```

## Error Responses

All endpoints may return error responses:

```json
{
  "error": "Error message description"
}
```

HTTP Status Codes:
- `200` - Success
- `400` - Bad Request
- `500` - Internal Server Error
