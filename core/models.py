from django.contrib.auth.models import AbstractUser
from django.db import models


class User(AbstractUser):
    """Встроенная модель пользователя + доп. поля."""

    goal = models.CharField("Цель", max_length=255, blank=True)
    allergies = models.TextField("Аллергии", blank=True)
    pd_consent = models.BooleanField("Согласие на обработку ПД", default=False)
    pd_consent_at = models.DateTimeField("Дата согласия", null=True, blank=True)

    class Meta:
        verbose_name = "Пользователь"
        verbose_name_plural = "Пользователи"


class Product(models.Model):
    name = models.CharField("Название", max_length=255)
    expiry_date = models.DateField("Срок годности", null=True, blank=True)
    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name="products",
        verbose_name="Пользователь",
    )

    class Meta:
        verbose_name = "Продукт"
        verbose_name_plural = "Продукты"
        ordering = ["expiry_date", "name"]

    def __str__(self):
        return self.name


class Recipe(models.Model):
    title = models.CharField("Название", max_length=255)
    difficulty = models.CharField("Сложность", max_length=20, blank=True)
    base_portions = models.PositiveSmallIntegerField("Порций в рецепте", default=1)
    cooking_time = models.PositiveIntegerField("Время приготовления, мин")
    calories = models.DecimalField("Калории, ккал", max_digits=7, decimal_places=1, default=0)
    proteins = models.DecimalField("Белки, г", max_digits=6, decimal_places=1, default=0)
    fats = models.DecimalField("Жиры, г", max_digits=6, decimal_places=1, default=0)
    carbs = models.DecimalField("Углеводы, г", max_digits=6, decimal_places=1, default=0)
    steps = models.TextField("Шаги приготовления")
    suitable_for = models.JSONField("Подходит для", default=list, blank=True)
    allergens = models.JSONField("Аллергены", default=list, blank=True)
    products = models.ManyToManyField(
        Product,
        through="Ingredient",
        related_name="recipes",
        verbose_name="Продукты",
    )

    class Meta:
        verbose_name = "Рецепт"
        verbose_name_plural = "Рецепты"

    def __str__(self):
        return self.title


class Ingredient(models.Model):
    """Связь «многие-ко-многим» между рецептами и продуктами."""

    recipe = models.ForeignKey(
        Recipe, on_delete=models.CASCADE, related_name="ingredients", verbose_name="Рецепт"
    )
    product = models.ForeignKey(
        Product, on_delete=models.CASCADE, related_name="ingredients", verbose_name="Продукт"
    )
    amount = models.DecimalField("Количество", max_digits=8, decimal_places=2, default=1)
    unit = models.CharField("Единица измерения", max_length=20, default="г")

    class Meta:
        verbose_name = "Ингредиент"
        verbose_name_plural = "Ингредиенты"
        constraints = [
            models.UniqueConstraint(fields=["recipe", "product"], name="unique_recipe_product")
        ]

    def __str__(self):
        return f"{self.product} — {self.amount} {self.unit} ({self.recipe})"