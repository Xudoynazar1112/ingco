from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView

from .views import (
    ProfileView,
    RequestSmsView,
    SupportRequestCreateView,
    VerifySmsView,
)

urlpatterns = [
    path("sms/request/", RequestSmsView.as_view(), name="sms-request"),
    path("sms/verify/", VerifySmsView.as_view(), name="sms-verify"),
    path("token/refresh/", TokenRefreshView.as_view(), name="token-refresh"),
    path("profile/", ProfileView.as_view(), name="profile"),
    path("support/", SupportRequestCreateView.as_view(), name="support-create"),
]
