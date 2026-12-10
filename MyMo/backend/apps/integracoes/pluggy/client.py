import requests
from django.conf import settings

from .authentication import TIMEOUT, obter_api_key


def criar_connect_token(client_user_id):
    
    api_key = obter_api_key()
    resposta = requests.post(
        f"{settings.PLUGGY_API_URL}/connect_token",
        headers={"X-API-KEY": api_key},
        
        json={"options": {"clientUserId": str(client_user_id)}},
        timeout=TIMEOUT,
    )
    resposta.raise_for_status()
    return resposta.json()

def criar_destinatario(payload: dict) -> dict:
    api_key = obter_api_key()
    resposta = requests.post(
        f"{settings.PLUGGY_API_URL}/smart-transfers/recipients",
        headers={"X-API-KEY": api_key},
        json=payload,
        timeout=TIMEOUT,
    )
    resposta.raise_for_status()
    return resposta.json()


def criar_preautorizacao(cpf: str, recipient_ids: list[str], connector_id: int = 600) -> dict:
    api_key = obter_api_key()
    body = {
        "connectorId": connector_id,  # 600 = conector Sandbox da Pluggy
        "parameters": {"cpf": cpf},
        "recipientIds": recipient_ids,
    }
    resposta = requests.post(
        f"{settings.PLUGGY_API_URL}/smart-transfers/preauthorizations",
        headers={"X-API-KEY": api_key},
        json=body,
        timeout=TIMEOUT,
    )
    resposta.raise_for_status()
    return resposta.json()


def consultar_preautorizacao(preauth_id: str) -> dict:
    api_key = obter_api_key()
    resposta = requests.get(
        f"{settings.PLUGGY_API_URL}/smart-transfers/preauthorizations/{preauth_id}",
        headers={"X-API-KEY": api_key},
        timeout=TIMEOUT,
    )
    resposta.raise_for_status()
    return resposta.json()


def criar_pagamento_smart_transfer(
    preauth_id: str,
    recipient_id: str,
    amount: float,
    description: str = "",
) -> dict:
    api_key = obter_api_key()
    body = {
        "preauthorizationId": preauth_id,
        "recipientId": recipient_id,
        "amount": amount,
    }
    if description:
        body["description"] = description

    resposta = requests.post(
        f"{settings.PLUGGY_API_URL}/smart-transfers/payments",
        headers={"X-API-KEY": api_key},
        json=body,
        timeout=TIMEOUT,
    )
    resposta.raise_for_status()
    return resposta.json()