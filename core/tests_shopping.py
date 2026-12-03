from datetime import timedelta

from django.utils import timezone
from rest_framework.authtoken.models import Token
from rest_framework.test import APITestCase

from .models import Ingredient, Product, Recipe, User

URL = "/api/shopping-list/"


class ShoppingListApiTests(APITestCase):
    def setUp(self):
        self.user = User.objects.create_user("shop_user", password="Test-pass-12345")
        token = Token.objects.create(user=self.user)
        self.client.credentials(HTTP_AUTHORIZATION=f"Token {token.key}")
        self.catalog = User.objects.create_user("catalog", password="Test-pass-12345")

        # Контрольный пример: два рецепта с общим ингредиентом «Яйца»
        self.make_recipe("Омлет", [("Яйца", 4, "шт"), ("Молоко", 100, "мл")])
        self.make_recipe("Блины", [("Яйца", 2, "шт"), ("Мука", 200, "г"), ("Молоко", 300, "мл")])

    def make_recipe(self, title, ingredients):
        recipe = Recipe.objects.create(
            title=title, cooking_time=10, calories=300, steps="1. Шаг", allergens=[]
        )
        for name, amount, unit in ingredients:
            product, _ = Product.objects.get_or_create(name=name, user=self.catalog)
            Ingredient.objects.create(recipe=recipe, product=product, amount=amount, unit=unit)
        return recipe

    def fridge(self, name, expiry=None):
        return Product.objects.create(name=name, user=self.user, expiry_date=expiry)

    @staticmethod
    def by_name(response):
        return {i["name"]: i for i in response.data["items"]}

    def test_requires_auth(self):
        self.client.credentials()
        self.assertEqual(self.client.get(URL).status_code, 401)

    def test_control_example(self):
        self.fridge("Молоко")  # часть продуктов есть дома
        response = self.client.get(URL)
        self.assertEqual(response.status_code, 200)
        self.assertFalse(response.data["all_in_stock"])
        items = self.by_name(response)
        self.assertEqual(set(items), {"Мука", "Яйца"})
        self.assertEqual(items["Яйца"]["amount"], 6)       # 4 + 2 из двух рецептов
        self.assertEqual(items["Яйца"]["unit"], "шт")
        self.assertEqual(sorted(items["Яйца"]["recipes"]), ["Блины", "Омлет"])
        self.assertEqual(items["Мука"]["amount"], 200)

    def test_all_in_stock(self):
        for name in ("Яйца", "Молоко", "Мука"):
            self.fridge(name)
        response = self.client.get(URL)
        self.assertEqual(response.status_code, 200)
        self.assertTrue(response.data["all_in_stock"])
        self.assertEqual(response.data["message"], "Всё есть")
        self.assertEqual(response.data["items"], [])
        self.assertEqual(response.data["count"], 0)

    def test_recalculated_after_fridge_change(self):
        self.fridge("Молоко")
        self.assertIn("Яйца", self.by_name(self.client.get(URL)))
        self.fridge("Яйца")
        self.assertNotIn("Яйца", self.by_name(self.client.get(URL)))

    def test_expired_product_does_not_count(self):
        self.fridge("Яйца", expiry=timezone.localdate() - timedelta(days=1))
        self.assertIn("Яйца", self.by_name(self.client.get(URL)))

    def test_basic_products_ignored(self):
        self.make_recipe("Яичница", [("Яйца", 2, "шт"), ("Соль", 2, "г"), ("Вода", 100, "мл")])
        items = self.by_name(self.client.get(URL))
        self.assertNotIn("Соль", items)
        self.assertNotIn("Вода", items)

    def test_nothing_is_stored(self):
        before = (Product.objects.count(), Ingredient.objects.count(), Recipe.objects.count())
        self.client.get(URL)
        after = (Product.objects.count(), Ingredient.objects.count(), Recipe.objects.count())
        self.assertEqual(before, after)