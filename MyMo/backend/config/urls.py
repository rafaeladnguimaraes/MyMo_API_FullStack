from django.contrib import admin
from django.urls import include, path
from drf_spectacular.views import SpectacularAPIView, SpectacularSwaggerView
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView

from apps.contas.views import ContaViewSet
from apps.usuarios.views import PerfilView, RegistroView
from apps.transacoes.views import TransacaoViewSet
from apps.financeiro.views import PlanejamentoView, ResumoMensalView


router = DefaultRouter()
router.register("contas", ContaViewSet, basename="conta")
router.register("transacoes", TransacaoViewSet, basename="transacao")

urlpatterns = [
    path("admin/", admin.site.urls),
    # autenticação
    path("api/auth/registro/", RegistroView.as_view(), name="registro"),
    path("api/auth/login/", TokenObtainPairView.as_view(), name="login"),
    path("api/auth/refresh/", TokenRefreshView.as_view(), name="refresh"),
    # perfil
    path("api/usuarios/me/", PerfilView.as_view(), name="perfil"),
    # planejamento financeiro
    path("api/financeiro/", PlanejamentoView.as_view(), name="planejamento"),
    path("api/financeiro/resumo/", ResumoMensalView.as_view(), name="resumo"),
    # contas (e os próximos recursos registrados no router)
    path("api/", include(router.urls)),
    # documentação da API
    path("api/schema/", SpectacularAPIView.as_view(), name="schema"),
    path("api/docs/", SpectacularSwaggerView.as_view(url_name="schema"), name="swagger-ui"),
    # pluggy 
    path("api/pluggy/", include("apps.integracoes.pluggy.urls")),
    #transferencias
    path("api/transferencias/", include("apps.transferencias.urls")),
]