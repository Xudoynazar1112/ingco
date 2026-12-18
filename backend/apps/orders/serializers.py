from rest_framework import serializers

from apps.catalog.models import Product
from .models import Order, OrderItem


class OrderItemCreateSerializer(serializers.Serializer):
    product_id = serializers.IntegerField()
    quantity = serializers.IntegerField(min_value=1, max_value=99)


class OrderItemReadSerializer(serializers.ModelSerializer):
    image_url = serializers.CharField(source="product.image_url", read_only=True)
    slug = serializers.CharField(source="product.slug", read_only=True)

    class Meta:
        model = OrderItem
        fields = [
            "id",
            "product",
            "product_name",
            "product_sku",
            "unit_price",
            "quantity",
            "line_total",
            "image_url",
            "slug",
        ]


class OrderCreateSerializer(serializers.ModelSerializer):
    items = OrderItemCreateSerializer(many=True, write_only=True)

    class Meta:
        model = Order
        fields = [
            "id",
            "order_number",
            "customer_name",
            "customer_phone",
            "delivery_method",
            "city",
            "address",
            "payment_method",
            "comment",
            "subtotal",
            "delivery_fee",
            "total",
            "status",
            "created_at",
            "items",
        ]
        read_only_fields = ["id", "order_number", "subtotal", "delivery_fee", "total", "status", "created_at"]

    def validate_items(self, value):
        if not value:
            raise serializers.ValidationError("Savat bo'sh bo'lishi mumkin emas.")
        return value

    def create(self, validated_data):
        items_data = validated_data.pop("items")
        request = self.context.get("request")
        user = request.user if request and request.user.is_authenticated else None

        subtotal = 0
        order_items = []
        for item in items_data:
            product = Product.objects.filter(id=item["product_id"]).first()
            if not product:
                raise serializers.ValidationError(f"Mahsulot topilmadi (id={item['product_id']}).")
            qty = item["quantity"]
            line_total = product.price * qty
            subtotal += line_total
            order_items.append(
                OrderItem(
                    product=product,
                    product_name=product.name_uz,
                    product_sku=product.sku,
                    unit_price=product.price,
                    quantity=qty,
                    line_total=line_total,
                )
            )

        delivery_fee = 0
        if validated_data.get("delivery_method") == "courier" and subtotal < 500_000:
            delivery_fee = 30_000

        order = Order.objects.create(
            user=user,
            subtotal=subtotal,
            delivery_fee=delivery_fee,
            total=subtotal + delivery_fee,
            **validated_data,
        )
        for oi in order_items:
            oi.order = order
        OrderItem.objects.bulk_create(order_items)
        return order


class OrderDetailSerializer(serializers.ModelSerializer):
    items = OrderItemReadSerializer(many=True, read_only=True)

    class Meta:
        model = Order
        fields = [
            "id",
            "order_number",
            "customer_name",
            "customer_phone",
            "delivery_method",
            "city",
            "address",
            "payment_method",
            "comment",
            "status",
            "subtotal",
            "delivery_fee",
            "total",
            "created_at",
            "items",
        ]
