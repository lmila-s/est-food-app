from django.test import TestCase
from rest_framework.test import APIClient

from core.models import User


class RecipeListApiTests(TestCase):
    def test_requires_auth(self):
        resp = APIClient().get("/api/recipes/")
        self.assertEqual(resp.status_code, 401)

    def test_returns_list(self):
        user = User.objects.create_user(username="u1", password="pass12345")
        client = APIClient()
        client.force_authenticate(user=user)
        resp = client.get("/api/recipes/")
        self.assertEqual(resp.status_code, 200)
        self.assertIsInstance(resp.json(), list)