from django.conf import settings
from django.db import models

from apps.contas.models import Conta


class Transacao(models.Model):
    TIPOS = [
        ("RECEITA", "Receita"),
        ("DESPESA", "Despesa"),
    ]

    usuario = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="transacoes",
    )
    conta = models.ForeignKey(
        Conta,
        on_delete=models.CASCADE,
        related_name="transacoes",
    )
    descricao = models.CharField(max_length=255)
    valor = models.DecimalField(max_digits=12, decimal_places=2)
    tipo = models.CharField(max_length=10, choices=TIPOS)
    categoria = models.CharField(max_length=100)
    data_transacao = models.DateField()
    forma_pag = models.CharField(max_length=50)

    def __str__(self):
        return f"{self.tipo} - {self.descricao}"