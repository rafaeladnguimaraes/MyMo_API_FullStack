from rest_framework import serializers
from .models import User


class RegistroSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=8)

    class Meta:
        model = User
        fields = ["id", "username", "nome", "email", "password", "cpf", "data_nsc", "endereco", "telefone"]

    def create(self, validated_data):
        return User.objects.create_user(**validated_data)


class PerfilSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ["id", "username", "nome", "email", "password", "cpf", "data_nsc", "endereco", "telefone"]
        read_only_fields = ["id", "username"]