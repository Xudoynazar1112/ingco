from rest_framework import filters, generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView

from .filters import ProductFilter
from .models import Category, Favorite, Product
from .serializers import (
    CategorySerializer,
    FavoriteSerializer,
    ProductDetailSerializer,
    ProductListSerializer,
)


class CategoryListView(generics.ListAPIView):
    queryset = Category.objects.filter(parent__isnull=True)
    serializer_class = CategorySerializer
    pagination_class = None


class ProductListView(generics.ListAPIView):
    queryset = Product.objects.select_related("category").all()
    serializer_class = ProductListSerializer
    filterset_class = ProductFilter
    filter_backends = [
        *generics.ListAPIView.filter_backends,
    ]
    search_fields = ["name_uz", "name_ru", "sku", "description_uz", "category__name_uz"]
    ordering_fields = ["price", "created_at", "is_popular"]


class ProductDetailView(generics.RetrieveAPIView):
    queryset = Product.objects.select_related("category").all()
    serializer_class = ProductDetailSerializer
    lookup_field = "slug"


class HomeDataView(APIView):
    """Single aggregated endpoint for the Home page (mobile & desktop)."""

    def get(self, request):
        categories = Category.objects.filter(parent__isnull=True, is_featured=True)[:6]
        new_arrivals = Product.objects.select_related("category").filter(is_new=True)[:8]
        popular = Product.objects.select_related("category").filter(is_popular=True)[:8]
        deal_of_day = Product.objects.select_related("category").filter(is_deal_of_day=True).first()

        return Response(
            {
                "categories": CategorySerializer(categories, many=True).data,
                "new_arrivals": ProductListSerializer(new_arrivals, many=True).data,
                "popular": ProductListSerializer(popular, many=True).data,
                "deal_of_day": ProductDetailSerializer(deal_of_day).data if deal_of_day else None,
            }
        )


class FavoriteListView(generics.ListAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = FavoriteSerializer
    pagination_class = None

    def get_queryset(self):
        return Favorite.objects.filter(user=self.request.user).select_related("product", "product__category")


class FavoriteToggleView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, product_id):
        product = generics.get_object_or_404(Product, id=product_id)
        fav, created = Favorite.objects.get_or_create(user=request.user, product=product)
        if not created:
            fav.delete()
            return Response({"favorited": False, "product_id": product_id})
        return Response({"favorited": True, "product_id": product_id}, status=status.HTTP_201_CREATED)
