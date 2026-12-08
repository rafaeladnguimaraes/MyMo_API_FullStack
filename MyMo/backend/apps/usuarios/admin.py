from django.contrib import admin
from django.contrib.auth.admin import UserAdmin

from .models import User


@admin.register(User)
class UsuarioAdmin(UserAdmin):
    fieldsets = UserAdmin.fieldsets + (
        ("Dados do projeto", {"fields": ("nome", "data_nsc", "cpf", "endereco", "telefone")}),
    )
    list_display = ("username", "email", "nome", "cpf", "is_staff")