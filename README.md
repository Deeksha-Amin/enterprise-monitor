# Enterprise Monitor

A comprehensive enterprise system monitoring and management solution with real-time metrics, automated backups, alert management, and troubleshooting capabilities.

## Features

- **Real-time Monitoring**: Track CPU, memory, disk, and network usage
- **Server Management**: Monitor multiple servers from a single dashboard
- **Backup System**: Automated and on-demand backups with restore capabilities
- **Alert Management**: Real-time notifications with severity levels
- **Storage Analysis**: Monitor disk usage, database sizes, and directory storage
- **Troubleshooting**: Run diagnostic checks for system health

## Architecture

```
enterprise-monitor/
├── frontend/          # React Dashboard
├── backend/           # Flask Backend
├── scripts/           # Linux Scripts
├── company_data/      # Sample company files
└── docs/              # Documentation
```

## Quick Start

### Prerequisites
- Node.js 18+
- Python 3.9+
- npm or yarn

### Installation

1. **Clone the repository**
```bash
git clone <repository-url>
cd enterprise-monitor
```

2. **Install Frontend Dependencies**
```bash
cd frontend
npm install
```

3. **Install Backend Dependencies**
```bash
cd ../backend
pip install -r requirements.txt
```

4. **Run the Application**

Start the backend:
```bash
cd backend
python app.py
```

Start the frontend (in a new terminal):
```bash
cd frontend
npm run dev
```

5. **Access the Application**
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000/api

## Usage

### Dashboard
View real-time system metrics, server status, and recent alerts.

### Backups
- Create on-demand backups
- View backup history
- Restore from previous backups

### Alerts
- Monitor system alerts
- Filter by severity (Critical, Warning, Info)
- Resolve alerts

### Storage
- Analyze disk usage
- Monitor database sizes
- Track directory storage

### Troubleshooting
- Run diagnostic checks
- Analyze system health
- Review system logs

## Configuration

### Environment Variables
Create a `.env` file in the backend directory:
```
FLASK_ENV=development
FLASK_DEBUG=True
DATABASE_URL=sqlite:///enterprise_monitor.db
```

### Thresholds
Configure monitoring thresholds in `backend/utils/constants.py`:
- CPU_THRESHOLD_WARNING: 70%
- CPU_THRESHOLD_CRITICAL: 90%
- MEMORY_THRESHOLD_WARNING: 70%
- MEMORY_THRESHOLD_CRITICAL: 90%
- DISK_THRESHOLD_WARNING: 70%
- DISK_THRESHOLD_CRITICAL: 90%

## Scripts

The `scripts/` directory contains Linux bash scripts for system monitoring:

- `monitor.sh` - System resource monitoring
- `backup.sh` - Automated backup creation
- `restore.sh` - Backup restoration
- `disk_check.sh` - Disk health checks

Make scripts executable:
```bash
chmod +x scripts/*.sh
```

## Docker Deployment

Build and run with Docker Compose:
```bash
docker-compose up --build
```

## API Documentation

See `docs/api-design.md` for detailed API documentation.

## Project Report

See `docs/project-report.md` for comprehensive project documentation.

## License

MIT License

## Support

For issues and questions, please refer to the project documentation.