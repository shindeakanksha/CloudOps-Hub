from django.db import connection
from rest_framework import status
from rest_framework.decorators import (
    api_view,
    authentication_classes,
    permission_classes,
)
from rest_framework.permissions import AllowAny
from rest_framework.response import Response


@api_view(["GET"])
@authentication_classes([])
@permission_classes([AllowAny])
def live(request):
    """Liveness: the process is running. It never touches the database."""
    return Response({"status": "alive"}, status=status.HTTP_200_OK)


@api_view(["GET"])
@authentication_classes([])
@permission_classes([AllowAny])
def health_check(request):
    """
    Readiness: the API and the database both work.
    Docker, the CI/CD pipeline and monitoring will call this URL.
    """
    try:
        with connection.cursor() as cursor:
            cursor.execute("SELECT 1")
        database = "ok"
    except Exception:
        database = "error"

    if database == "ok":
        return Response(
            {"status": "ok", "database": database},
            status=status.HTTP_200_OK,
        )
    return Response(
        {"status": "unhealthy", "database": database},
        status=status.HTTP_503_SERVICE_UNAVAILABLE,
    )