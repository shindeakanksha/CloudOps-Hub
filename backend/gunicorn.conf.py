import os

bind = "0.0.0.0:8000"
workers = int(os.getenv("GUNICORN_WORKERS", "3"))
timeout = 30
accesslog = "-"  # access log to the console
errorlog = "-"   # error log to the console