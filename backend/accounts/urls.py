from django.urls import path
from rest_framework.routers import DefaultRouter
from . import views

app_name = "accounts"

router = DefaultRouter()
router.register("addresses", views.AddressViewSet, basename="addresses")

urlpatterns = [
    path("auth/register/", views.RegisterView.as_view(), name="register"),
    path(
        "auth/register/verify/",
        views.VerifyRegisterView.as_view(),
        name="register_verify",
    ),
    path(
        "auth/register/complete/",
        views.CompleteRegistrationView.as_view(),
        name="register_complete",
    ),
    path("auth/login/", views.LoginView.as_view(), name="login"),
    path("auth/refresh-token/", views.RefreshTokenView.as_view(), name="refresh"),
    path("auth/logout/", views.LogoutView.as_view(), name="logout"),
    path("profile/", views.ProfileView.as_view(), name="profile"),
] + router.urls
