from django.contrib import admin

from .models import Category, Favorite, Product


@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ("id", "name_uz", "slug", "display_count", "sort_order", "is_featured")
    prepopulated_fields = {"slug": ("name_uz",)}


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = ("sku", "name_uz", "category", "price", "in_stock", "is_new", "is_deal_of_day")
    list_filter = ("category", "power_type", "in_stock", "is_new", "is_deal_of_day")
    search_fields = ("sku", "name_uz", "name_ru")
    prepopulated_fields = {"slug": ("name_uz",)}


@admin.register(Favorite)
class FavoriteAdmin(admin.ModelAdmin):
    list_display = ("user", "product", "created_at")
