from django.contrib import admin

from .models import Order, OrderItem


class OrderItemInline(admin.TabularInline):
    model = OrderItem
    extra = 0
    readonly_fields = ("product", "product_name", "product_sku", "unit_price", "quantity", "line_total")


@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = ("order_number", "customer_name", "customer_phone", "status", "total", "created_at")
    list_filter = ("status", "delivery_method", "payment_method")
    search_fields = ("order_number", "customer_name", "customer_phone")
    inlines = [OrderItemInline]
