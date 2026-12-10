import requests
from django.conf import settings

TIMEOUT = 20


def obter_api_key():
    resposta = requests.post(
        f"{settings.PLUGGY_API_URL}/auth",
        json={
            "clientId": settings.PLUGGY_CLIENT_ID,
            "clientSecret": settings.PLUGGY_CLIENT_SECRET,
        },
        timeout=TIMEOUT,
    )
    resposta.raise_for_status()
    return resposta.json()["apiKey"]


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