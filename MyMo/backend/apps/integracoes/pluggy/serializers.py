from rest_framework import serializers


class SmartTransferRecipientInputSerializer(serializers.Serializer):
    taxNumber = serializers.CharField(
        help_text="CPF ou CNPJ do destinatário (somente números). Ex.: 12345678901"
    )
    name = serializers.CharField(
        help_text="Nome completo ou razão social do destinatário."
    )
    paymentInstitutionId = serializers.UUIDField(
        required=False,
        help_text="UUID da instituição financeira na Pluggy (opcional se usar chave Pix).",
    )
    pixKey = serializers.CharField(
        required=False,
        help_text="Chave Pix do destinatário (CPF, e-mail, telefone ou EVP).",
    )


class SmartTransferPreauthorizationInputSerializer(serializers.Serializer):
    cpf = serializers.CharField(
        max_length=14,
        help_text="CPF do pagador no Sandbox. Ex.: 12345678901",
    )
    recipientIds = serializers.ListField(
        child=serializers.UUIDField(),
        allow_empty=False,
        help_text="Lista com um ou mais IDs de destinatários criados na Pluggy.",
    )
    connectorId = serializers.IntegerField(
        default=600,
        required=False,
        help_text="ID do conector (padrão 600 = Sandbox da Pluggy).",
    )


class SmartTransferPaymentInputSerializer(serializers.Serializer):
    preauthorizationId = serializers.UUIDField(
        help_text="ID da pré-autorização já aprovada (status COMPLETED)."
    )
    recipientId = serializers.UUIDField(
        help_text="ID do destinatário incluído na pré-autorização."
    )
    amount = serializers.DecimalField(
        max_digits=12,
        decimal_places=2,
        min_value=0.01,
        help_text="Valor da transferência em reais. Ex.: 100.00",
    )
    description = serializers.CharField(
        required=False,
        allow_blank=True,
        default="",
        help_text="Descrição opcional da transferência.",
    )