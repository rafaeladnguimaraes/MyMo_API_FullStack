from rest_framework import viewsets
from .models import Conta
from .serializers import ContaSerializer


class ContaViewSet(viewsets.ModelViewSet):
    serializer_class = ContaSerializer

    def get_queryset(self):
        # cada usuário enxerga só as próprias contas
        return Conta.objects.filter(titular=self.request.user)

    def perform_create(self, serializer):
        # ao criar, o dono é o usuário logado
        serializer.save(titular=self.request.user)