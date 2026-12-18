from django.urls import path

from .views import TelegramWebAppAuthView

urlpatterns = [
    path("auth/", TelegramWebAppAuthView.as_view(), name="telegram-webapp-auth"),
]
