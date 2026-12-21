from django.contrib.auth.password_validation import validate_password
from django.utils import timezone
from rest_framework import serializers

from .models import Product, User, Ingredient, Recipe


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, validators=[validate_password])
    agree_to_pd = serializers.BooleanField(
        write_only=True,
        error_messages={"required": "Необходимо согласие на обработку персональных данных."},
    )

    class Meta:
        model = User
        fields = ("id", "username", "email", "password", "goal", "allergies", "agree_to_pd")

    def validate_agree_to_pd(self, value):
        if not value:
            raise serializers.ValidationError(
                "Необходимо согласие на обработку персональных данных."
            )
        return value

    def create(self, validated_data):
        validated_data.pop("agree_to_pd")
        password = validated_data.pop("password")
        user = User(**validated_data)
        user.set_password(password)  # в базу попадает только хеш
        user.pd_consent = True
        user.pd_consent_at = timezone.now()
        user.save()
        return user


class LoginSerializer(serializers.Serializer):
    username = serializers.CharField()
    password = serializers.CharField(write_only=True)


class ProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ("id", "username", "email", "goal", "allergies")
        read_only_fields = ("id", "username")
class RecipeSearchSerializer(serializers.Serializer):
    product_ids = serializers.ListField(
        child=serializers.IntegerField(min_value=1),
        allow_empty=False,
        max_length=100,
        error_messages={
            "required": "Передайте список product_ids.",
            "empty": "Список product_ids не должен быть пустым.",
        },
    )
class ProductSerializer(serializers.ModelSerializer):
    class Meta:
        model = Product
        fields = ("id", "name", "expiry_date")

    def validate_name(self, value):
        """Один и тот же продукт нельзя добавить в холодильник дважды."""
        value = " ".join(value.split())
        wanted = value.lower().replace("ё", "е")

        request = self.context.get("request")
        if request is None or not request.user.is_authenticated:
            return value

        others = Product.objects.filter(user=request.user)
        if self.instance is not None:  # при редактировании не считаем сам продукт
            others = others.exclude(pk=self.instance.pk)
        for existing in others.values_list("name", flat=True):
            if " ".join(existing.split()).lower().replace("ё", "е") == wanted:
                raise serializers.ValidationError(
                    f"Продукт «{value}» уже есть в холодильнике."
                )
        return value

class RecipeIngredientSerializer(serializers.ModelSerializer):
    name = serializers.CharField(source="product.name", read_only=True)

    class Meta:
        model = Ingredient
        fields = ("name", "amount", "unit")


class RecipeListSerializer(serializers.ModelSerializer):
    ingredients = serializers.SerializerMethodField()

    class Meta:
        model = Recipe
        fields = (
            "id", "title", "difficulty", "base_portions", "cooking_time",
            "calories", "proteins", "fats", "carbs",
            "steps", "suitable_for", "allergens", "ingredients",
        )

    def get_ingredients(self, obj):
        items = Ingredient.objects.filter(recipe=obj).select_related("product")
        return RecipeIngredientSerializer(items, many=True).data