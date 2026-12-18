import re
from rest_framework import serializers

from .models import SupportRequest, User


def normalize_phone(raw: str) -> str:
    digits = re.sub(r"\D", "", raw or "")
    if len(digits) == 9:
        digits = "998" + digits
    if not digits.startswith("998") or len(digits) != 12:
        raise serializers.ValidationError("Telefon raqami +998 XX XXX XX XX formatida bo'lishi kerak.")
    return "+" + digits


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = [
            "id",
            "username",
            "phone",
            "full_name",
            "telegram_id",
            "telegram_username",
            "language",
            "default_address",
        ]
        read_only_fields = ["id", "username", "telegram_id", "telegram_username"]


class RequestSmsSerializer(serializers.Serializer):
    phone = serializers.CharField(max_length=20)

    def validate_phone(self, value):
        return normalize_phone(value)


class VerifySmsSerializer(serializers.Serializer):
    phone = serializers.CharField(max_length=20)
    code = serializers.CharField(max_length=6)
    full_name = serializers.CharField(max_length=150, required=False, allow_blank=True)

    def validate_phone(self, value):
        return normalize_phone(value)


class SupportRequestSerializer(serializers.ModelSerializer):
    class Meta:
        model = SupportRequest
        fields = ["id", "name", "phone", "message", "created_at"]
        read_only_fields = ["id", "created_at"]
