from django.db.models import F
from rest_framework import viewsets

from apps.contas.models import Conta
from .models import Transacao
from .serializers import TransacaoSerializer


def efeito(transacao):
    if transacao.tipo == "RECEITA":
        return transacao.valor
    return -transacao.valor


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
        transacao = serializer.save(usuario=self.request.user)
        Conta.objects.filter(pk=transacao.conta_id).update(
            saldo=F("saldo") + efeito(transacao)
        )

    def perform_update(self, serializer):
        antiga = serializer.instance
        conta_antiga, efeito_antigo = antiga.conta_id, efeito(antiga)
        nova = serializer.save()
        Conta.objects.filter(pk=conta_antiga).update(saldo=F("saldo") - efeito_antigo)
        Conta.objects.filter(pk=nova.conta_id).update(saldo=F("saldo") + efeito(nova))

    def perform_destroy(self, instance):
        Conta.objects.filter(pk=instance.conta_id).update(
            saldo=F("saldo") - efeito(instance)
        )
        instance.delete()