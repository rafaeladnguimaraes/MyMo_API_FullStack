from django.conf import settings
from django.db import models


class Conta(models.Model):
    TIPOS = [
        ("corrente", "Conta corrente"),
        ("poupanca", "Poupança"),
        ("investimento", "Investimento"),
    ]
    titular = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="contas",
    )
    banco = models.CharField(max_length=100)
    tipo = models.CharField(max_length=50)
    agencia = models.CharField(max_length=20)
    numero = models.CharField(max_length=30)
    saldo = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    limite = models.DecimalField(max_digits=12, decimal_places=2, default=0)

    def __str__(self):
        return f"{self.banco} - {self.numero}"