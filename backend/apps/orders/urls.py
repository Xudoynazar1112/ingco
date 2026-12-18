from django.urls import path

from .views import OrderDetailByNumberView, OrderListCreateView

urlpatterns = [
    path("", OrderListCreateView.as_view(), name="order-list-create"),
    path("<str:order_number>/", OrderDetailByNumberView.as_view(), name="order-detail"),
]
