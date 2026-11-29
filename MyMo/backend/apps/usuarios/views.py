from rest_framework import generics, permissions
from .serializers import RegistroSerializer, PerfilSerializer


class RegistroView(generics.CreateAPIView):
    serializer_class = RegistroSerializer
    permission_classes = [permissions.AllowAny]  


class PerfilView(generics.RetrieveUpdateAPIView):
    serializer_class = PerfilSerializer

    def get_object(self):
        return self.request.user  