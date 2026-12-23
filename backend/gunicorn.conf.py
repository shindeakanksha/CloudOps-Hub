import os
import shutil
import tempfile

# Prometheus multiprocess mode: each worker writes its metrics to files in this
# folder and /metrics adds them together. It must be set before the app starts.
prometheus_dir = os.environ.setdefault(
    "PROMETHEUS_MULTIPROC_DIR",
    os.path.join(tempfile.gettempdir(), "prometheus-multiproc"),
)

bind = "0.0.0.0:8000"
workers = int(os.getenv("GUNICORN_WORKERS", "3"))
timeout = 30
accesslog = "-"  # access log to the console
errorlog = "-"  # error log to the console


def on_starting(server):
    """Start with an empty metrics folder. Old files would give wrong numbers."""
    shutil.rmtree(prometheus_dir, ignore_errors=True)
    os.makedirs(prometheus_dir, exist_ok=True)


def child_exit(server, worker):
    """Tell Prometheus that a worker has stopped, so its values are cleaned up."""
    from prometheus_client import multiprocess

    multiprocess.mark_process_dead(worker.pid)