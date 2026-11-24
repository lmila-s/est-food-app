from django.contrib import admin
from django.contrib.auth.admin import UserAdmin

from .models import Ingredient, Product, Recipe, User


@admin.register(User)
class CustomUserAdmin(UserAdmin):
    fieldsets = UserAdmin.fieldsets + (
        ("Питание", {"fields": ("goal", "allergies")}),
    )
    add_fieldsets = UserAdmin.add_fieldsets + (
        ("Питание", {"fields": ("goal", "allergies")}),
    )


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = ("name", "expiry_date", "user")
    list_filter = ("expiry_date", "user")
    search_fields = ("name",)


class IngredientInline(admin.TabularInline):
    model = Ingredient
    extra = 1


@admin.register(Recipe)
class RecipeAdmin(admin.ModelAdmin):
    list_display = ("title", "cooking_time", "calories", "proteins", "fats", "carbs")
    search_fields = ("title",)
    inlines = [IngredientInline]


@admin.register(Ingredient)
class IngredientAdmin(admin.ModelAdmin):
    list_display = ("recipe", "product", "amount", "unit")
    list_filter = ("recipe",)