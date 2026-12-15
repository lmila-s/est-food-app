from django.test import TestCase
from rest_framework.test import APIClient

from core.models import User


class ShoppingByRecipeTests(TestCase):
    def setUp(self):
        self.user = User.objects.create_user(username="u2", password="pass12345")
        self.client = APIClient()

    def test_requires_auth(self):
        self.assertEqual(self.client.get("/api/shopping-list/?recipe_id=1").status_code, 401)
        self.assertEqual(self.client.get("/api/recipes/1/").status_code, 401)

    def test_bad_recipe_id(self):
        self.client.force_authenticate(user=self.user)
        resp = self.client.get("/api/shopping-list/?recipe_id=abc")
        self.assertEqual(resp.status_code, 400)

    def test_unknown_recipe(self):
        self.client.force_authenticate(user=self.user)
        self.assertEqual(self.client.get("/api/shopping-list/?recipe_id=99999").status_code, 404)
        self.assertEqual(self.client.get("/api/recipes/99999/").status_code, 404)