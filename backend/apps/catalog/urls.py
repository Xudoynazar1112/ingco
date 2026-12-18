from django.urls import path

from .views import (
    CategoryListView,
    FavoriteListView,
    FavoriteToggleView,
    HomeDataView,
    ProductDetailView,
    ProductListView,
)

urlpatterns = [
    path("home/", HomeDataView.as_view(), name="catalog-home"),
    path("categories/", CategoryListView.as_view(), name="category-list"),
    path("products/", ProductListView.as_view(), name="product-list"),
    path("products/<slug:slug>/", ProductDetailView.as_view(), name="product-detail"),
    path("favorites/", FavoriteListView.as_view(), name="favorite-list"),
    path("favorites/toggle/<int:product_id>/", FavoriteToggleView.as_view(), name="favorite-toggle"),
]
