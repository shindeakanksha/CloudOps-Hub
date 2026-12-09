from django.urls import path

from .views import health_check, live

urlpatterns = [
    path("health/", health_check, name="health-check"),
    path("live/", live, name="live"),
]