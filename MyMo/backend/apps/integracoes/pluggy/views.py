import requests
from drf_spectacular.utils import OpenApiParameter, extend_schema
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from .client import (
    consultar_preautorizacao,
    criar_connect_token,
    criar_destinatario,
    criar_pagamento_smart_transfer,
    criar_preautorizacao,
)
from .serializers import (
    SmartTransferPaymentInputSerializer,
    SmartTransferPreauthorizationInputSerializer,
    SmartTransferRecipientInputSerializer,
)


def _tratar_erro_pluggy(erro: requests.RequestException, contexto: str) -> Response:
    detalhe_api = None
    if getattr(erro, "response", None) is not None:
        try:
            detalhe_api = erro.response.json()
        except ValueError:
            detalhe_api = erro.response.text

    print(f"Erro Pluggy ({contexto}):", detalhe_api or erro)
    return Response(
        {
            "detail": f"Erro ao comunicar com a Pluggy ({contexto}).",
            "pluggy_error": detalhe_api,
        },
        status=status.HTTP_502_BAD_GATEWAY,
    )


class ConnectTokenView(APIView):
    permission_classes = [IsAuthenticated]

    @extend_schema(
        tags=["Pluggy - Open Finance"],
        summary="Gerar Connect Token",
        description="Gera um accessToken temporário para inicializar o widget Pluggy Connect no frontend.",
        request=None,
        responses={200: dict},
    )
    def post(self, request):
        try:
            dados = criar_connect_token(request.user.id)
        except requests.RequestException as erro:
            return _tratar_erro_pluggy(erro, "connect_token")
        return Response(dados, status=status.HTTP_200_OK)


class SmartTransferRecipientView(APIView):
    permission_classes = [IsAuthenticated]

    @extend_schema(
        tags=["Pluggy - Smart Transfers"],
        summary="Cadastrar destinatário",
        description="Cria um destinatário (recipient) no ambiente Sandbox da Pluggy para receber transferências.",
        request=SmartTransferRecipientInputSerializer,
        responses={201: dict},
    )
    def post(self, request):
        serializer = SmartTransferRecipientInputSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        try:
            dados = criar_destinatario(serializer.validated_data)
        except requests.RequestException as erro:
            return _tratar_erro_pluggy(erro, "recipient")
        return Response(dados, status=status.HTTP_201_CREATED)


class SmartTransferPreauthorizationView(APIView):
    permission_classes = [IsAuthenticated]

    @extend_schema(
        tags=["Pluggy - Smart Transfers"],
        summary="Iniciar pré-autorização",
        description="Cria uma pré-autorização no conector Sandbox (600) e devolve o id e a consentUrl para aprovação.",
        request=SmartTransferPreauthorizationInputSerializer,
        responses={201: dict},
    )
    def post(self, request):
        serializer = SmartTransferPreauthorizationInputSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        dados_validos = serializer.validated_data

        try:
            dados = criar_preautorizacao(
                cpf=dados_validos["cpf"],
                recipient_ids=[str(rid) for rid in dados_validos["recipientIds"]],
                connector_id=dados_validos.get("connectorId", 600),
            )
        except requests.RequestException as erro:
            return _tratar_erro_pluggy(erro, "preauthorization")
        return Response(dados, status=status.HTTP_201_CREATED)


class SmartTransferPreauthorizationDetailView(APIView):
    permission_classes = [IsAuthenticated]

    @extend_schema(
        tags=["Pluggy - Smart Transfers"],
        summary="Consultar status da pré-autorização",
        description="Verifica se a pré-autorização já mudou para COMPLETED após o utilizador aprovar na consentUrl.",
        parameters=[
            OpenApiParameter(
                name="preauth_id",
                type=str,
                location=OpenApiParameter.PATH,
                description="UUID da pré-autorização na Pluggy.",
            )
        ],
        responses={200: dict},
    )
    def get(self, request, preauth_id: str):
        try:
            dados = consultar_preautorizacao(preauth_id)
        except requests.RequestException as erro:
            return _tratar_erro_pluggy(erro, "consultar_preauthorization")
        return Response(dados, status=status.HTTP_200_OK)


class SmartTransferPaymentView(APIView):
    permission_classes = [IsAuthenticated]

    @extend_schema(
        tags=["Pluggy - Smart Transfers"],
        summary="Executar pagamento (Smart Transfer)",
        description="Dispara a transferência simulada usando uma pré-autorização com status COMPLETED.",
        request=SmartTransferPaymentInputSerializer,
        responses={201: dict},
    )
    def post(self, request):
        serializer = SmartTransferPaymentInputSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        dados_validos = serializer.validated_data

        try:
            dados = criar_pagamento_smart_transfer(
                preauth_id=str(dados_validos["preauthorizationId"]),
                recipient_id=str(dados_validos["recipientId"]),
                amount=float(dados_validos["amount"]),
                description=dados_validos.get("description", ""),
            )
        except requests.RequestException as erro:
            return _tratar_erro_pluggy(erro, "payment")
        return Response(dados, status=status.HTTP_201_CREATED)