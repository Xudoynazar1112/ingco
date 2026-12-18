from rest_framework import serializers

from .models import Category, Favorite, Product


class CategorySerializer(serializers.ModelSerializer):
    product_count = serializers.SerializerMethodField()

    class Meta:
        model = Category
        fields = [
            "id",
            "parent",
            "name_uz",
            "name_ru",
            "slug",
            "image_url",
            "display_count",
            "product_count",
            "sort_order",
            "is_featured",
        ]

    def get_product_count(self, obj):
        actual = obj.products.count()
        return obj.display_count or actual


class ProductListSerializer(serializers.ModelSerializer):
    category_name_uz = serializers.CharField(source="category.name_uz", read_only=True)
    category_name_ru = serializers.CharField(source="category.name_ru", read_only=True)
    category_slug = serializers.CharField(source="category.slug", read_only=True)
    discount_percent = serializers.SerializerMethodField()

    class Meta:
        model = Product
        fields = [
            "id",
            "sku",
            "name_uz",
            "name_ru",
            "slug",
            "brand",
            "category",
            "category_name_uz",
            "category_name_ru",
            "category_slug",
            "price",
            "old_price",
            "discount_percent",
            "image_url",
            "power_type",
            "voltage",
            "is_new",
            "is_deal_of_day",
            "is_popular",
            "in_stock",
            "stock_qty",
        ]

    def get_discount_percent(self, obj):
        if obj.old_price and obj.old_price > obj.price:
            return round((obj.old_price - obj.price) * 100 / obj.old_price)
        return 0


class ProductDetailSerializer(ProductListSerializer):
    class Meta(ProductListSerializer.Meta):
        fields = ProductListSerializer.Meta.fields + [
            "description_uz",
            "description_ru",
            "gallery",
            "specs",
            "warranty_months",
            "created_at",
        ]


class FavoriteSerializer(serializers.ModelSerializer):
    product = ProductListSerializer(read_only=True)

    class Meta:
        model = Favorite
        fields = ["id", "product", "created_at"]
