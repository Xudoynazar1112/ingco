from django.conf import settings
from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.tokens import RefreshToken

from .models import SmsVerificationCode, SupportRequest, User
from .serializers import (
    RequestSmsSerializer,
    SupportRequestSerializer,
    UserSerializer,
    VerifySmsSerializer,
)


class RequestSmsView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = RequestSmsSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        phone = serializer.validated_data["phone"]
        otp = SmsVerificationCode.create_for_phone(phone)

        payload = {
            "detail": "Tasdiqlash kodi yuborildi.",
            "phone": phone,
            "expires_in": 300,
        }
        if settings.DEBUG:
            payload["dev_code"] = otp.code
        return Response(payload, status=status.HTTP_200_OK)


class VerifySmsView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = VerifySmsSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        phone = serializer.validated_data["phone"]
        code = serializer.validated_data["code"].strip()
        full_name = serializer.validated_data.get("full_name", "").strip()

        otp = SmsVerificationCode.objects.filter(phone=phone, code=code, is_used=False).first()
        if not otp or not otp.is_valid():
            return Response(
                {"detail": "Tasdiqlash kodi noto'g'ri yoki muddati tugagan."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        otp.is_used = True
        otp.save(update_fields=["is_used"])

        user, created = User.objects.get_or_create(
            phone=phone,
            defaults={"username": phone, "full_name": full_name},
        )
        if full_name and not user.full_name:
            user.full_name = full_name
            user.save(update_fields=["full_name"])

        refresh = RefreshToken.for_user(user)
        return Response(
            {
                "access": str(refresh.access_token),
                "refresh": str(refresh),
                "user": UserSerializer(user).data,
                "is_new": created,
            },
            status=status.HTTP_200_OK,
        )


class ProfileView(generics.RetrieveUpdateAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = UserSerializer

    def get_object(self):
        return self.request.user


class SupportRequestCreateView(generics.CreateAPIView):
    permission_classes = [permissions.AllowAny]
    queryset = SupportRequest.objects.all()
    serializer_class = SupportRequestSerializer

    def perform_create(self, serializer):
        user = self.request.user if self.request.user.is_authenticated else None
        serializer.save(user=user)
