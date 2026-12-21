from django.test import TestCase
from rest_framework.test import APIClient

from core.models import Product, User


class FridgeDuplicateTests(TestCase):
    def setUp(self):
        self.user = User.objects.create_user(username="dup1", password="pass12345")
        self.other = User.objects.create_user(username="dup2", password="pass12345")
        self.client = APIClient()
        self.client.force_authenticate(self.user)

    def test_duplicate_is_rejected(self):
        first = self.client.post("/api/fridge/", {"name": "Молоко"}, format="json")
        self.assertEqual(first.status_code, 201)
        second = self.client.post("/api/fridge/", {"name": "  молоко "}, format="json")
        self.assertEqual(second.status_code, 400)
        self.assertIn("name", second.json())
        self.assertEqual(Product.objects.filter(user=self.user).count(), 1)

    def test_yo_and_ye_are_same_product(self):
        self.client.post("/api/fridge/", {"name": "Мёд"}, format="json")
        resp = self.client.post("/api/fridge/", {"name": "мед"}, format="json")
        self.assertEqual(resp.status_code, 400)

    def test_different_products_are_ok(self):
        self.client.post("/api/fridge/", {"name": "Молоко"}, format="json")
        resp = self.client.post("/api/fridge/", {"name": "Рис"}, format="json")
        self.assertEqual(resp.status_code, 201)

    def test_other_user_can_have_same_product(self):
        self.client.post("/api/fridge/", {"name": "Молоко"}, format="json")
        other = APIClient()
        other.force_authenticate(self.other)
        resp = other.post("/api/fridge/", {"name": "Молоко"}, format="json")
        self.assertEqual(resp.status_code, 201)