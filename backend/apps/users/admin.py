from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin

from .models import SmsVerificationCode, SupportRequest, User


@admin.register(User)
class UserAdmin(BaseUserAdmin):
    list_display = ("id", "username", "phone", "full_name", "telegram_id", "language", "is_staff")
    search_fields = ("username", "phone", "full_name", "telegram_username")
    fieldsets = BaseUserAdmin.fieldsets + (
        ("INGCO Profile", {"fields": ("phone", "full_name", "telegram_id", "telegram_username", "language", "default_address")}),
    )


@admin.register(SmsVerificationCode)
class SmsVerificationCodeAdmin(admin.ModelAdmin):
    list_display = ("phone", "code", "is_used", "created_at", "expires_at")
    search_fields = ("phone",)


@admin.register(SupportRequest)
class SupportRequestAdmin(admin.ModelAdmin):
    list_display = ("name", "phone", "is_resolved", "created_at")
    list_filter = ("is_resolved",)
