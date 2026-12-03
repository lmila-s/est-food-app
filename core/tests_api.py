from rest_framework.authtoken.models import Token
from rest_framework.test import APITestCase

from .models import Ingredient, Product, Recipe, User

URL = "/api/recipes/search/"


class RecipeSearchApiTests(APITestCase):
    def setUp(self):
        self.user = User.objects.create_user("api_user", password="Test-pass-12345")
        token = Token.objects.create(user=self.user)
        self.client.credentials(HTTP_AUTHORIZATION=f"Token {token.key}")

        self.egg = Product.objects.create(name="Яйца", user=self.user)
        self.milk = Product.objects.create(name="Молоко", user=self.user)
        self.rice = Product.objects.create(name="Рис", user=self.user)

        self.make_recipe("Яичница", [self.egg])
        self.make_recipe("Омлет", [self.egg, self.milk], allergens=["Молоко"])

    def make_recipe(self, title, products, allergens=None):
        recipe = Recipe.objects.create(
            title=title, cooking_time=10, calories=300, proteins=10,
            fats=5, carbs=20, steps="1. Шаг", allergens=allergens or [],
        )
        for product in products:
            Ingredient.objects.create(recipe=recipe, product=product)
        return recipe

    def test_requires_auth(self):
        self.client.credentials()
        response = self.client.post(URL, {"product_ids": [self.egg.id]}, format="json")
        self.assertEqual(response.status_code, 401)

    def test_found(self):
        response = self.client.post(URL, {"product_ids": [self.egg.id, self.milk.id]}, format="json")
        self.assertEqual(response.status_code, 200)
        self.assertTrue(response.data["found"])
        self.assertEqual(response.data["count"], 2)
        self.assertEqual(response.data["recipes"][0]["match_percent"], 100)

    def test_nothing_found_returns_flag_not_error(self):
        response = self.client.post(URL, {"product_ids": [self.rice.id]}, format="json")
        self.assertEqual(response.status_code, 200)
        self.assertFalse(response.data["found"])
        self.assertEqual(response.data["recipes"], [])
        self.assertEqual(response.data["count"], 0)
        self.assertIn("message", response.data)

    def test_allergen_excluded(self):
        self.user.allergies = "молоко"
        self.user.save()
        response = self.client.post(URL, {"product_ids": [self.egg.id, self.milk.id]}, format="json")
        titles = [r["title"] for r in response.data["recipes"]]
        self.assertEqual(titles, ["Яичница"])

    def test_bad_requests(self):
        other = User.objects.create_user("other", password="Test-pass-12345")
        foreign = Product.objects.create(name="Чужой продукт", user=other)
        for body in ({}, {"product_ids": []}, {"product_ids": "abc"}, {"product_ids": [foreign.id]}):
            response = self.client.post(URL, body, format="json")
            self.assertEqual(response.status_code, 400, body)