from rest_framework import serializers

from .models import Transacao


class TransacaoSerializer(serializers.ModelSerializer):
    class Meta:
        model = Transacao
        fields = ["id", "conta", "descricao", "valor", "tipo",
                  "categoria", "data_transacao", "forma_pag"]

    def validate_valor(self, valor):
        if valor <= 0:
            raise serializers.ValidationError("O valor deve ser maior que zero.")
        return valor

    def validate_conta(self, conta):

        if conta.titular != self.context["request"].user:
            raise serializers.ValidationError("Conta inválida.")
        return conta