from django.conf import settings
from django.db import models


class Category(models.Model):
    parent = models.ForeignKey(
        "self",
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        related_name="children",
    )
    name_uz = models.CharField(max_length=120)
    name_ru = models.CharField(max_length=120)
    slug = models.SlugField(max_length=140, unique=True)
    image_url = models.CharField(max_length=300, blank=True)
    display_count = models.PositiveIntegerField(default=0, help_text="Shown count badge (e.g. 360 ta)")
    sort_order = models.PositiveIntegerField(default=0)
    is_featured = models.BooleanField(default=True)

    class Meta:
        ordering = ["sort_order", "id"]
        verbose_name_plural = "Categories"

    def __str__(self):
        return self.name_uz


class Product(models.Model):
    POWER_TYPES = (
        ("battery", "Akkumulyatorli (20V)"),
        ("corded", "Elektr tarmoq (220V)"),
        ("manual", "Qo'l asbobi"),
        ("accessory", "Sarf materiali"),
    )

    category = models.ForeignKey(
        Category,
        on_delete=models.PROTECT,
        related_name="products",
    )
    sku = models.CharField(max_length=60, unique=True, db_index=True)
    name_uz = models.CharField(max_length=220)
    name_ru = models.CharField(max_length=220)
    slug = models.SlugField(max_length=240, unique=True)
    brand = models.CharField(max_length=60, default="INGCO")
    price = models.PositiveBigIntegerField(help_text="Price in UZS")
    old_price = models.PositiveBigIntegerField(null=True, blank=True, help_text="Old price in UZS")
    description_uz = models.TextField(blank=True)
    description_ru = models.TextField(blank=True)
    image_url = models.CharField(max_length=300, blank=True)
    gallery = models.JSONField(default=list, blank=True)
    specs = models.JSONField(default=list, blank=True)
    power_type = models.CharField(max_length=20, choices=POWER_TYPES, default="battery")
    voltage = models.CharField(max_length=30, blank=True)
    warranty_months = models.PositiveIntegerField(default=12)
    is_new = models.BooleanField(default=False)
    is_deal_of_day = models.BooleanField(default=False)
    is_popular = models.BooleanField(default=False)
    in_stock = models.BooleanField(default=True)
    stock_qty = models.PositiveIntegerField(default=15)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-is_new", "-created_at", "id"]

    def __str__(self):
        return f"{self.sku} - {self.name_uz}"


class Favorite(models.Model):
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="favorites",
    )
    product = models.ForeignKey(
        Product,
        on_delete=models.CASCADE,
        related_name="favorited_by",
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ("user", "product")
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.user} -> {self.product.sku}"
