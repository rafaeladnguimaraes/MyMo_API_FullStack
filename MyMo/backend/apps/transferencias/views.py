import requests
from django.shortcuts import get_object_or_404
from drf_spectacular.utils import extend_schema
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.contas.models import Conta
from apps.integracoes.pluggy.client import (
    consultar_preautorizacao,
    criar_destinatario,
    criar_pagamento_smart_transfer,
    criar_preautorizacao,
)

from .models import Destinatario, Transferencia
from .serializers import (
    DestinatarioSerializer,
    IniciarTransferenciaSerializer,
    TransferenciaSerializer,
)
from .services import registrar_transacao_de_transferencia


def _tratar_erro_pluggy(erro: requests.RequestException, contexto: str) -> Response:
    detalhe_api = None
    if getattr(erro, "response", None) is not None:
        try:
            detalhe_api = erro.response.json()
        except ValueError:
            detalhe_api = erro.response.text

    print(f"Erro Transferências/Pluggy ({contexto}):", detalhe_api or erro)
    return Response(
        {
            "detail": f"Erro ao comunicar com a Pluggy ({contexto}).",
            "pluggy_error": detalhe_api,
        },
        status=status.HTTP_502_BAD_GATEWAY,
    )


class DestinatarioListCreateView(APIView):
    permission_classes = [IsAuthenticated]

    @extend_schema(
        tags=["Transferências"],
        responses={200: DestinatarioSerializer(many=True)},
    )
    def get(self, request):
        qs = Destinatario.objects.filter(usuario=request.user)
        return Response(DestinatarioSerializer(qs, many=True).data)

    @extend_schema(
        tags=["Transferências"],
        request=DestinatarioSerializer,
        responses={201: DestinatarioSerializer},
    )
    def post(self, request):
        serializer = DestinatarioSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        dados = serializer.validated_data

        payload_pluggy = {
            "name": dados["nome"],
            "taxNumber": dados["cpf_cnpj"],
        }
        if dados.get("pixKey"):
            payload_pluggy["pixKey"] = dados["pixKey"]
        if dados.get("paymentInstitutionId"):
            payload_pluggy["paymentInstitutionId"] = str(dados["paymentInstitutionId"])

        try:
            resposta_pluggy = criar_destinatario(payload_pluggy)
        except requests.RequestException as erro:
            return _tratar_erro_pluggy(erro, "criar_destinatario")

        destinatario = Destinatario.objects.create(
            usuario=request.user,
            pluggy_recipient_id=resposta_pluggy["id"],
            nome=dados["nome"],
            cpf_cnpj=dados["cpf_cnpj"],
            chave_pix=dados.get("pixKey", ""),
        )
        return Response(
            DestinatarioSerializer(destinatario).data,
            status=status.HTTP_201_CREATED,
        )


class IniciarTransferenciaView(APIView):
    permission_classes = [IsAuthenticated]

    @extend_schema(
        tags=["Transferências"],
        request=IniciarTransferenciaSerializer,
        responses={201: TransferenciaSerializer},
    )
    def post(self, request):
        serializer = IniciarTransferenciaSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        dados = serializer.validated_data

        conta_origem = get_object_or_404(
            Conta, id=dados["conta_origem_id"], titular=request.user
        )
        conta_destino = None
        if dados.get("conta_destino_id"):
            conta_destino = get_object_or_404(
                Conta, id=dados["conta_destino_id"], titular=request.user
            )

        destinatario = get_object_or_404(
            Destinatario, id=dados["destinatario_id"], usuario=request.user
        )

        cpf_pagador = dados.get("cpf_pagador") or getattr(request.user, "cpf", "")
        if not cpf_pagador:
            return Response(
                {
                    "detail": "Informe 'cpf_pagador' ou cadastre o CPF no perfil do usuário."
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            preauth = criar_preautorizacao(
                cpf=cpf_pagador,
                recipient_ids=[str(destinatario.pluggy_recipient_id)],
                connector_id=dados.get("connector_id", 600),
            )
        except requests.RequestException as erro:
            return _tratar_erro_pluggy(erro, "criar_preautorizacao")

        transferencia = Transferencia.objects.create(
            usuario=request.user,
            conta_origem=conta_origem,
            conta_destino=conta_destino,
            destinatario=destinatario,
            cpf_pagador=cpf_pagador,
            pluggy_preauth_id=preauth.get("id"),
            consent_url=preauth.get("consentUrl", ""),
            valor=dados["valor"],
            descricao=dados.get("descricao", ""),
            status=Transferencia.Status.PENDENTE,
        )
        return Response(
            TransferenciaSerializer(transferencia).data,
            status=status.HTTP_201_CREATED,
        )


class SincronizarAutorizacaoTransferenciaView(APIView):
    permission_classes = [IsAuthenticated]

    @extend_schema(
        tags=["Transferências"],
        responses={200: TransferenciaSerializer},
    )
    def post(self, request, pk: int):
        transferencia = get_object_or_404(
            Transferencia, pk=pk, usuario=request.user
        )

        try:
            preauth = consultar_preautorizacao(str(transferencia.pluggy_preauth_id))
        except requests.RequestException as erro:
            return _tratar_erro_pluggy(erro, "consultar_preautorizacao")

        if preauth.get("status") == "COMPLETED":
            transferencia.status = Transferencia.Status.AUTORIZADA
            transferencia.save(update_fields=["status", "atualizado_em"])

        return Response(TransferenciaSerializer(transferencia).data)


class ConfirmarPagamentoTransferenciaView(APIView):
    permission_classes = [IsAuthenticated]

    @extend_schema(
        tags=["Transferências"],
        responses={200: TransferenciaSerializer},
    )
    def post(self, request, pk: int):
        transferencia = get_object_or_404(
            Transferencia, pk=pk, usuario=request.user
        )

        if transferencia.status == Transferencia.Status.CONCLUIDA:
            return Response(TransferenciaSerializer(transferencia).data)

        try:
            pagamento = criar_pagamento_smart_transfer(
                preauth_id=str(transferencia.pluggy_preauth_id),
                recipient_id=str(transferencia.destinatario.pluggy_recipient_id),
                amount=float(transferencia.valor),
                description=transferencia.descricao,
            )
        except requests.RequestException as erro:
            transferencia.status = Transferencia.Status.FALHA
            transferencia.save(update_fields=["status", "atualizado_em"])
            return _tratar_erro_pluggy(erro, "confirmar_pagamento")

        transferencia.pluggy_payment_id = pagamento.get("id")
        transferencia.save(update_fields=["pluggy_payment_id", "atualizado_em"])
        registrar_transacao_de_transferencia(transferencia)
        transferencia.refresh_from_db()

        return Response(TransferenciaSerializer(transferencia).data)