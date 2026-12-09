import json
import logging

import pytest

from core.json_logging import JsonFormatter


@pytest.mark.django_db
def test_live_endpoint_returns_alive(api_client):
    response = api_client.get("/api/live/")

    assert response.status_code == 200
    assert response.json() == {"status": "alive"}


@pytest.mark.django_db
def test_metrics_endpoint_is_available(api_client):
    response = api_client.get("/metrics")

    assert response.status_code == 200
    assert b"python_info" in response.content


def test_json_formatter_writes_valid_json():
    record = logging.LogRecord(
        name="cloudops", level=logging.WARNING, pathname=__file__,
        lineno=1, msg="hello %s", args=("world",), exc_info=None,
    )

    data = json.loads(JsonFormatter().format(record))

    assert data["level"] == "WARNING"
    assert data["message"] == "hello world"
    assert data["logger"] == "cloudops"