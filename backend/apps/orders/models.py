import random
import string

from django.conf import settings
from django.db import models

from apps.catalog.models import Product


def generate_order_number() -> str:
    suffix = "".join(random.choices(string.digits, k=5))
    return f"ING-{suffix}"


class Order(models.Model):
    DELIVERY_CHOICES = (
        ("courier", "Kuryer orqali yetkazib berish"),
        ("pickup", "Do'kondan olib ketish"),
    )
    PAYMENT_CHOICES = (
        ("cash", "Naqd pul / Kuryerga to'lov"),
        ("click", "Click"),
        ("payme", "Payme"),
    )
    STATUS_CHOICES = (
        ("new", "Yangi"),
        ("confirmed", "Tasdiqlangan"),
        ("delivering", "Yetkazilmoqda"),
        ("completed", "Yetkazib berildi"),
        ("cancelled", "Bekor qilindi"),
    )

    order_number = models.CharField(max_length=20, unique=True, default=generate_order_number)
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="orders",
    )
    customer_name = models.CharField(max_length=150)
    customer_phone = models.CharField(max_length=25)
    delivery_method = models.CharField(max_length=20, choices=DELIVERY_CHOICES, default="courier")
    city = models.CharField(max_length=100, default="Toshkent")
    address = models.CharField(max_length=350, blank=True)
    payment_method = models.CharField(max_length=20, choices=PAYMENT_CHOICES, default="cash")
    comment = models.TextField(blank=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default="new")
    subtotal = models.PositiveBigIntegerField(default=0)
    delivery_fee = models.PositiveBigIntegerField(default=0)
    total = models.PositiveBigIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.order_number} ({self.customer_phone})"


class OrderItem(models.Model):
    order = models.ForeignKey(Order, on_delete=models.CASCADE, related_name="items")
    product = models.ForeignKey(Product, on_delete=models.PROTECT)
    product_name = models.CharField(max_length=220)
    product_sku = models.CharField(max_length=60)
    unit_price = models.PositiveBigIntegerField()
    quantity = models.PositiveIntegerField(default=1)
    line_total = models.PositiveBigIntegerField()

    def __str__(self):
        return f"{self.product_sku} x{self.quantity}"
