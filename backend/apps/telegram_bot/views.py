from django.conf import settings
from rest_framework import permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.tokens import RefreshToken

from apps.users.models import User
from apps.users.serializers import UserSerializer
from .auth import verify_telegram_webapp_init_data


class TelegramWebAppAuthView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        init_data = request.data.get("init_data", "")
        tg_user = verify_telegram_webapp_init_data(init_data, settings.TELEGRAM_BOT_TOKEN)
        if not tg_user:
            return Response(
                {"detail": "Telegram WebApp ma'lumotlari tasdiqlanmadi."},
                status=status.HTTP_401_UNAUTHORIZED,
            )

        tg_id = tg_user["id"]
        full_name = " ".join(
            p for p in [tg_user.get("first_name", ""), tg_user.get("last_name", "")] if p
        ).strip()
        tg_username = tg_user.get("username", "")
        lang = "ru" if tg_user.get("language_code") == "ru" else "uz"

        user, _ = User.objects.get_or_create(
            telegram_id=tg_id,
            defaults={
                "username": f"tg_{tg_id}",
                "full_name": full_name,
                "telegram_username": tg_username,
                "language": lang,
            },
        )
        updated = False
        if full_name and not user.full_name:
            user.full_name = full_name
            updated = True
        if tg_username and user.telegram_username != tg_username:
            user.telegram_username = tg_username
            updated = True
        if updated:
            user.save(update_fields=["full_name", "telegram_username"])

        refresh = RefreshToken.for_user(user)
        return Response(
            {
                "access": str(refresh.access_token),
                "refresh": str(refresh),
                "user": UserSerializer(user).data,
            }
        )
