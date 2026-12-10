from django.conf import settings
from django.db import models


class Destinatario(models.Model):
    usuario = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="destinatarios_transferencia",
    )
    pluggy_recipient_id = models.UUIDField(unique=True)
    nome = models.CharField(max_length=150)
    cpf_cnpj = models.CharField(max_length=18)
    chave_pix = models.CharField(max_length=140, blank=True, default="")
    criado_em = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-criado_em"]

    def __str__(self):
        return f"{self.nome} ({self.pluggy_recipient_id})"


class Transferencia(models.Model):
    class Status(models.TextChoices):
        PENDENTE = "PENDENTE", "Pendente"
        AUTORIZADA = "AUTORIZADA", "Autorizada"
        CONCLUIDA = "CONCLUIDA", "Concluída"
        FALHA = "FALHA", "Falha"

    usuario = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="transferencias",
    )
    conta_origem = models.ForeignKey(
        "contas.Conta",
        on_delete=models.PROTECT,
        related_name="transferencias_origem",
    )
    conta_destino = models.ForeignKey(
        "contas.Conta",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="transferencias_destino",
    )
    destinatario = models.ForeignKey(
        Destinatario,
        on_delete=models.PROTECT,
        related_name="transferencias",
    )
    transacao_gerada = models.OneToOneField(
        "transacoes.Transacao",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="transacao_despesa_transferencia",
    )
    cpf_pagador = models.CharField(max_length=14)
    pluggy_preauth_id = models.UUIDField(null=True, blank=True)
    consent_url = models.URLField(max_length=500, blank=True, default="")
    pluggy_payment_id = models.UUIDField(null=True, blank=True)
    valor = models.DecimalField(max_digits=12, decimal_places=2)
    descricao = models.CharField(max_length=255, blank=True, default="")
    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.PENDENTE,
    )
    criado_em = models.DateTimeField(auto_now_add=True)
    atualizado_em = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-criado_em"]

    def __str__(self):
        return f"Transferência #{self.id} - R$ {self.valor} ({self.status})"