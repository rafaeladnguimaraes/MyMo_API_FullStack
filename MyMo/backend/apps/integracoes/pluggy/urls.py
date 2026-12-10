from django.urls import path

from .views import (
    ConnectTokenView,
    SmartTransferPaymentView,
    SmartTransferPreauthorizationDetailView,
    SmartTransferPreauthorizationView,
    SmartTransferRecipientView,
)

urlpatterns = [
    path("connect-token/", ConnectTokenView.as_view(), name="pluggy-connect-token"),
    path(
        "smart-transfers/recipients/",
        SmartTransferRecipientView.as_view(),
        name="pluggy-smart-transfer-recipient",
    ),
    path(
        "smart-transfers/preauthorizations/",
        SmartTransferPreauthorizationView.as_view(),
        name="pluggy-smart-transfer-preauth",
    ),
    path(
        "smart-transfers/preauthorizations/<str:preauth_id>/",
        SmartTransferPreauthorizationDetailView.as_view(),
        name="pluggy-smart-transfer-preauth-detail",
    ),
    path(
        "smart-transfers/payments/",
        SmartTransferPaymentView.as_view(),
        name="pluggy-smart-transfer-payment",
    ),
]