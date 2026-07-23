from flask import Flask, jsonify
from flask_cors import CORS
from config.db import init_db
from routes.metrics import metrics_bp
from routes.alerts import alerts_bp
from routes.backups import backups_bp
from routes.storage import storage_bp
from routes.troubleshoot import troubleshoot_bp


app = Flask(__name__)
CORS(app)

app.register_blueprint(metrics_bp)

if __name__ == "__main__":
    app.run(debug=True)