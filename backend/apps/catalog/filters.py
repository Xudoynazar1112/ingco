import django_filters

from .models import Product


class ProductFilter(django_filters.FilterSet):
    category = django_filters.CharFilter(field_name="category__slug", lookup_expr="exact")
    min_price = django_filters.NumberFilter(field_name="price", lookup_expr="gte")
    max_price = django_filters.NumberFilter(field_name="price", lookup_expr="lte")
    power_type = django_filters.CharFilter(field_name="power_type", lookup_expr="exact")
    in_stock = django_filters.BooleanFilter(field_name="in_stock")
    is_new = django_filters.BooleanFilter(field_name="is_new")
    is_deal_of_day = django_filters.BooleanFilter(field_name="is_deal_of_day")
    is_popular = django_filters.BooleanFilter(field_name="is_popular")

    class Meta:
        model = Product
        fields = [
            "category",
            "min_price",
            "max_price",
            "power_type",
            "in_stock",
            "is_new",
            "is_deal_of_day",
            "is_popular",
        ]
