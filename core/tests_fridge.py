from rest_framework.authtoken.models import Token
from rest_framework.test import APITestCase

from .models import Product, User

URL = "/api/fridge/"


class FridgeApiTests(APITestCase):
    def setUp(self):
        self.user = User.objects.create_user("fridge_user", password="Test-pass-12345")
        token = Token.objects.create(user=self.user)
        self.client.credentials(HTTP_AUTHORIZATION=f"Token {token.key}")
        self.other = User.objects.create_user("other_user", password="Test-pass-12345")

    def test_requires_auth(self):
        self.client.credentials()
        self.assertEqual(self.client.get(URL).status_code, 401)

    def test_create_and_list(self):
        response = self.client.post(URL, {"name": "Молоко", "expiry_date": "2030-01-01"}, format="json")
        self.assertEqual(response.status_code, 201)
        self.assertEqual(Product.objects.get(pk=response.data["id"]).user, self.user)
        listing = self.client.get(URL)
        self.assertEqual([p["name"] for p in listing.data], ["Молоко"])

    def test_list_only_own_products(self):
        Product.objects.create(name="Чужой", user=self.other)
        Product.objects.create(name="Мой", user=self.user)
        names = [p["name"] for p in self.client.get(URL).data]
        self.assertEqual(names, ["Мой"])

    def test_empty_name_is_400(self):
        response = self.client.post(URL, {"name": ""}, format="json")
        self.assertEqual(response.status_code, 400)

    def test_update_and_delete_own(self):
        product = Product.objects.create(name="Яйца", user=self.user)
        response = self.client.patch(f"{URL}{product.id}/", {"name": "Яйца куриные"}, format="json")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["name"], "Яйца куриные")
        self.assertEqual(self.client.delete(f"{URL}{product.id}/").status_code, 204)
        self.assertFalse(Product.objects.filter(pk=product.id).exists())

    def test_foreign_product_is_not_accessible(self):
        foreign = Product.objects.create(name="Чужой", user=self.other)
        path = f"{URL}{foreign.id}/"
        self.assertEqual(self.client.get(path).status_code, 404)
        self.assertEqual(self.client.patch(path, {"name": "x"}, format="json").status_code, 404)
        self.assertEqual(self.client.delete(path).status_code, 404)
        self.assertTrue(Product.objects.filter(pk=foreign.id).exists())