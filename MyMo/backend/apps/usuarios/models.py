from django.contrib.auth.models import AbstractUser
from django.db import models


class User(AbstractUser):
    nome = models.CharField(max_length=150)
    data_nsc = models.DateField(null=True, blank=True)
    cpf = models.CharField(max_length=11, unique=True)
    endereco = models.CharField(max_length=255, blank=True)
    telefone = models.CharField(max_length=20, blank=True)
    email = models.EmailField(unique=True)

    REQUIRED_FIELDS = ["email", "nome", "cpf"]

    def __str__(self):
        return self.email