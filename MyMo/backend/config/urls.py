from django.contrib import admin
from django.urls import path
from drf_spectacular.views import SpectacularAPIView, SpectacularSwaggerView
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView

from apps.usuarios.views import PerfilView, RegistroView

urlpatterns = [
    path("admin/", admin.site.urls),
    # autenticação
    path("api/auth/registro/", RegistroView.as_view(), name="registro"),
    path("api/auth/login/", TokenObtainPairView.as_view(), name="login"),
    path("api/auth/refresh/", TokenRefreshView.as_view(), name="refresh"),
    # perfil
    path("api/usuarios/me/", PerfilView.as_view(), name="perfil"),
    # documentação da API
    path("api/schema/", SpectacularAPIView.as_view(), name="schema"),
    path("api/docs/", SpectacularSwaggerView.as_view(url_name="schema"), name="swagger-ui"),
]