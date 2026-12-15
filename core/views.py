from django.contrib.auth import authenticate
from django.shortcuts import get_object_or_404
from rest_framework import status, generics
from rest_framework.authtoken.models import Token
from rest_framework.decorators import api_view, authentication_classes, permission_classes
from rest_framework.generics import ListCreateAPIView, RetrieveUpdateAPIView, RetrieveUpdateDestroyAPIView
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Product, User, Recipe
from .permissions import IsOwner
from .serializers import LoginSerializer, ProductSerializer, ProfileSerializer, RecipeSearchSerializer, RegisterSerializer, RecipeListSerializer
from .recommender import suggest_recipes
from .shopping import build_shopping_list

@api_view(["GET"])
@permission_classes([AllowAny])
def health(request):
    return Response({"status": "ok"})


class RegisterView(APIView):
    permission_classes = [AllowAny]
    authentication_classes = []

    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        token, _ = Token.objects.get_or_create(user=user)
        return Response(
            {"token": token.key, "user": ProfileSerializer(user).data},
            status=status.HTTP_201_CREATED,
        )


class LoginView(APIView):
    permission_classes = [AllowAny]
    authentication_classes = []

    def post(self, request):
        serializer = LoginSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = authenticate(
            username=serializer.validated_data["username"],
            password=serializer.validated_data["password"],
        )
        if user is None:
            return Response(
                {"detail": "Неверный логин или пароль."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        token, _ = Token.objects.get_or_create(user=user)
        return Response({"token": token.key, "user": ProfileSerializer(user).data})


class LogoutView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        Token.objects.filter(user=request.user).delete()
        return Response({"detail": "Вы вышли из аккаунта."})


class ProfileView(RetrieveUpdateAPIView):
    """/api/profile/ — свой профиль; /api/users/<id>/ — только если это вы."""

    serializer_class = ProfileSerializer
    permission_classes = [IsAuthenticated, IsOwner]
    http_method_names = ["get", "patch", "put", "head", "options"]

    def get_object(self):
        pk = self.kwargs.get("pk")
        obj = self.request.user if pk is None else get_object_or_404(User, pk=pk)
        self.check_object_permissions(self.request, obj)
        return obj

@api_view(["GET", "POST", "PUT", "PATCH", "DELETE"])
@permission_classes([AllowAny])
@authentication_classes([])
def api_not_found(request, *args, **kwargs):
    return Response({"detail": "Эндпоинт не найден."}, status=404)
class RecipeSearchView(APIView):
    """POST /api/recipes/search/ — подбор рецептов по продуктам пользователя."""

    permission_classes = [IsAuthenticated]

    def post(self, request):
        serializer = RecipeSearchSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        ids = set(serializer.validated_data["product_ids"])

        products = list(Product.objects.filter(user=request.user, id__in=ids))
        unknown = sorted(ids - {p.id for p in products})
        if unknown:
            return Response(
                {"product_ids": [f"Продукты не найдены: {unknown}"]},
                status=status.HTTP_400_BAD_REQUEST,
            )

        suggestions = suggest_recipes(
            [p.name for p in products],
            allergies=request.user.allergies,
            goal=request.user.goal,
        )
        recipes = [
            {
                "id": s.recipe.id,
                "title": s.recipe.title,
                "cooking_time": s.recipe.cooking_time,
                "difficulty": s.recipe.difficulty,
                "calories": float(s.recipe.calories),
                "proteins": float(s.recipe.proteins),
                "fats": float(s.recipe.fats),
                "carbs": float(s.recipe.carbs),
                "steps": [line for line in s.recipe.steps.split("\n") if line],
                "match_percent": s.percent,
                "matched": s.matched,
                "missing": s.missing,
            }
            for s in suggestions
        ]

        if not recipes:
            return Response(
                {
                    "found": False,
                    "count": 0,
                    "recipes": [],
                    "message": "Подходящих рецептов не найдено. Добавьте продукты или проверьте аллергии и цель в профиле.",
                }
            )
        return Response({"found": True, "count": len(recipes), "recipes": recipes})
class ShoppingListView(APIView):
    """GET /api/shopping-list/?recipe_id=5 — список покупок под рецепт(ы), считается на лету."""

    permission_classes = [IsAuthenticated]

    def get(self, request):
        raw = ",".join(request.query_params.getlist("recipe_id"))
        recipe_ids = None
        if raw.strip():
            try:
                recipe_ids = sorted({int(x) for x in raw.split(",") if x.strip()})
            except ValueError:
                return Response(
                    {"detail": "recipe_id должен быть числом или списком чисел через запятую."},
                    status=status.HTTP_400_BAD_REQUEST,
                )
            found = Recipe.objects.filter(id__in=recipe_ids).count()
            if found != len(recipe_ids):
                return Response(
                    {"detail": "Рецепт не найден."},
                    status=status.HTTP_404_NOT_FOUND,
                )

        items = build_shopping_list(request.user, recipe_ids)
        if not items:
            return Response(
                {"all_in_stock": True, "message": "Всё есть", "count": 0, "items": []}
            )
        return Response(
            {
                "all_in_stock": False,
                "message": f"Нужно купить продуктов: {len(items)}",
                "count": len(items),
                "items": items,
            }
        )
class FridgeListCreateView(ListCreateAPIView):
    """GET /api/fridge/ — продукты пользователя; POST — добавить продукт."""

    serializer_class = ProductSerializer
    permission_classes = [IsAuthenticated]
    pagination_class = None

    def get_queryset(self):
        return Product.objects.filter(user=self.request.user)

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


class FridgeDetailView(RetrieveUpdateDestroyAPIView):
    """GET, PATCH, PUT, DELETE /api/fridge/<id>/ — только свои продукты."""

    serializer_class = ProductSerializer
    permission_classes = [IsAuthenticated]
    http_method_names = ["get", "patch", "put", "delete", "head", "options"]

    def get_queryset(self):
        return Product.objects.filter(user=self.request.user)

class RecipeListView(generics.ListAPIView):
    """GET /api/recipes/ — все рецепты из базы (только для авторизованных)."""
    permission_classes = [IsAuthenticated]
    serializer_class = RecipeListSerializer
    queryset = Recipe.objects.all().order_by("id")
    pagination_class = None  # отдаём простой массив, без обёртки

class RecipeDetailView(generics.RetrieveAPIView):
    """GET /api/recipes/<id>/ — полная информация о рецепте с ингредиентами."""
    permission_classes = [IsAuthenticated]
    serializer_class = RecipeListSerializer
    queryset = Recipe.objects.all()