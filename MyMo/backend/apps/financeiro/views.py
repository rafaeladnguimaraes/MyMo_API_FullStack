from datetime import date
from decimal import Decimal

from django.db.models import Sum
from rest_framework import generics
from rest_framework.exceptions import ValidationError
from rest_framework.response import Response
from rest_framework.views import APIView


from apps.transacoes.models import Transacao
from .models import DadosFinanceiros
from .serializers import DadosFinanceirosSerializer


class PlanejamentoView(generics.RetrieveUpdateAPIView):
    serializer_class = DadosFinanceirosSerializer

    def get_object(self):
        dados, _ = DadosFinanceiros.objects.get_or_create(usuario=self.request.user)
        return dados


class ResumoMensalView(APIView):
    def get(self, request):
        hoje = date.today()
        try:
            mes = int(request.query_params.get("mes", hoje.month))
            ano = int(request.query_params.get("ano", hoje.year))
        except ValueError:
            raise ValidationError("mes e ano devem ser números.")
        if not 1 <= mes <= 12:
            raise ValidationError("mes deve ser de 1 a 12.")

        # só as transações do usuário logado, no mês e ano pedidos
        transacoes = Transacao.objects.filter(
            usuario=request.user,
            data_transacao__month=mes,
            data_transacao__year=ano,
        )
        total_receitas = (
            transacoes.filter(tipo="RECEITA").aggregate(total=Sum("valor"))["total"]
            or Decimal("0")
        )
        total_despesas = (
            transacoes.filter(tipo="DESPESA").aggregate(total=Sum("valor"))["total"]
            or Decimal("0")
        )

        dados, _ = DadosFinanceiros.objects.get_or_create(usuario=request.user)
        economizado = total_receitas - total_despesas
        restante_teto = dados.teto_gastos - total_despesas

        return Response({
            "mes": mes,
            "ano": ano,
            "total_receitas": total_receitas,
            "total_despesas": total_despesas,
            "economizado": economizado,
            "teto_gastos": dados.teto_gastos,
            "restante_teto": restante_teto,
            "teto_excedido": restante_teto < 0,
            "meta_economica": dados.meta_economica,
            "meta_atingida": economizado >= dados.meta_economica,
        })