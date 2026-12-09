import json
import logging
from datetime import datetime, timezone


class JsonFormatter(logging.Formatter):
    """Writes every log line as one JSON object."""

    def format(self, record):
        data = {
            "time": datetime.fromtimestamp(record.created, tz=timezone.utc).isoformat(),
            "level": record.levelname,
            "logger": record.name,
            "message": record.getMessage(),
        }
        if record.exc_info:
            data["exception"] = self.formatException(record.exc_info)
        return json.dumps(data)