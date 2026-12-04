from rest_framework import viewsets

from .models import Transacao
from .serializers import TransacaoSerializer


class TransacaoViewSet(viewsets.ModelViewSet):
    serializer_class = TransacaoSerializer

    def get_queryset(self):
        transacoes = Transacao.objects.filter(usuario=self.request.user)

        
        filtros = self.request.query_params
        if filtros.get("tipo"):
            transacoes = transacoes.filter(tipo=filtros["tipo"])
        if filtros.get("categoria"):
            transacoes = transacoes.filter(categoria=filtros["categoria"])
        if filtros.get("mes"):
            transacoes = transacoes.filter(data_transacao__month=filtros["mes"])
        if filtros.get("ano"):
            transacoes = transacoes.filter(data_transacao__year=filtros["ano"])

        return transacoes.order_by("-data_transacao")

    def perform_create(self, serializer):
        serializer.save(usuario=self.request.user)