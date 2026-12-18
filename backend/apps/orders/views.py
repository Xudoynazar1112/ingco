from rest_framework import generics, permissions, status
from rest_framework.response import Response

from apps.telegram_bot.notifier import notify_new_order
from .models import Order
from .serializers import OrderCreateSerializer, OrderDetailSerializer


class OrderListCreateView(generics.ListCreateAPIView):
    def get_permissions(self):
        if self.request.method == "POST":
            return [permissions.AllowAny()]
        return [permissions.IsAuthenticated()]

    def get_queryset(self):
        return Order.objects.filter(user=self.request.user).prefetch_related("items__product")

    def get_serializer_class(self):
        if self.request.method == "POST":
            return OrderCreateSerializer
        return OrderDetailSerializer

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        order = serializer.save()
        notify_new_order(order)
        return Response(OrderDetailSerializer(order).data, status=status.HTTP_201_CREATED)


class OrderDetailByNumberView(generics.RetrieveAPIView):
    permission_classes = [permissions.AllowAny]
    queryset = Order.objects.prefetch_related("items__product").all()
    serializer_class = OrderDetailSerializer
    lookup_field = "order_number"
