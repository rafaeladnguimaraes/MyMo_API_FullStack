from rest_framework import serializers

from .models import DadosFinanceiros


class DadosFinanceirosSerializer(serializers.ModelSerializer):
    class Meta:
        model = DadosFinanceiros
        fields = ["id", "renda_mensal", "renda_extra", "dia_pag_fixo", "teto_gastos", "meta_economica"]