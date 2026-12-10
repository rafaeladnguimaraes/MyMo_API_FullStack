from django.urls import path

from .views import (
    ConfirmarPagamentoTransferenciaView,
    DestinatarioListCreateView,
    IniciarTransferenciaView,
    SincronizarAutorizacaoTransferenciaView,
)

urlpatterns = [
    path(
        "destinatarios/",
        DestinatarioListCreateView.as_view(),
        name="transferencia-destinatarios",
    ),
    path("", IniciarTransferenciaView.as_view(), name="transferencia-iniciar"),
    path(
        "<int:pk>/sincronizar/",
        SincronizarAutorizacaoTransferenciaView.as_view(),
        name="transferencia-sincronizar",
    ),
    path(
        "<int:pk>/confirmar/",
        ConfirmarPagamentoTransferenciaView.as_view(),
        name="transferencia-confirmar",
    ),
]