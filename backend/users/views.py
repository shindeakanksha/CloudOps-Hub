from rest_framework import generics, permissions

from .serializers import RegisterSerializer, UserSerializer


class RegisterView(generics.CreateAPIView):
    """Anyone can register, so this view needs no login."""

    serializer_class = RegisterSerializer
    permission_classes = [permissions.AllowAny]
    authentication_classes = []


class MeView(generics.RetrieveAPIView):
    """Returns the currently logged-in user."""

    serializer_class = UserSerializer

    def get_object(self):
        return self.request.user