from rest_framework import serializers

from .models import Destinatario, Transferencia


class DestinatarioSerializer(serializers.ModelSerializer):
    paymentInstitutionId = serializers.UUIDField(write_only=True, required=False)
    pixKey = serializers.CharField(write_only=True, required=False, allow_blank=True)

    class Meta:
        model = Destinatario
        fields = [
            "id",
            "pluggy_recipient_id",
            "nome",
            "cpf_cnpj",
            "chave_pix",
            "paymentInstitutionId",
            "pixKey",
            "criado_em",
        ]
        read_only_fields = ["id", "pluggy_recipient_id", "criado_em"]


class IniciarTransferenciaSerializer(serializers.Serializer):
    conta_origem_id = serializers.IntegerField()
    conta_destino_id = serializers.IntegerField(required=False, allow_null=True)
    destinatario_id = serializers.IntegerField()
    cpf_pagador = serializers.CharField(max_length=14, required=False, allow_blank=True)
    valor = serializers.DecimalField(max_digits=12, decimal_places=2, min_value=0.01)
    descricao = serializers.CharField(
        max_length=255, required=False, allow_blank=True, default=""
    )
    connector_id = serializers.IntegerField(required=False, default=600)


class TransferenciaSerializer(serializers.ModelSerializer):
    destinatario_nome = serializers.CharField(source="destinatario.nome", read_only=True)

    class Meta:
        model = Transferencia
        fields = [
            "id",
            "conta_origem",
            "conta_destino",
            "destinatario",
            "destinatario_nome",
            "transacao_gerada",
            "cpf_pagador",
            "pluggy_preauth_id",
            "consent_url",
            "pluggy_payment_id",
            "valor",
            "descricao",
            "status",
            "criado_em",
            "atualizado_em",
        ]
        read_only_fields = fields