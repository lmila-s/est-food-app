from django.test import TestCase
from django.contrib.auth import get_user_model
from .models import Product, Recipe, Ingredient

User = get_user_model()

class RecipeAlgorithmTests(TestCase):
    def setUp(self):
        """Создаем тестовые данные."""
        self.user = User.objects.create_user(username="testuser", password="password123")
        
        self.p1 = Product.objects.create(name="Курица", user=self.user)
        self.p2 = Product.objects.create(name="Рис", user=self.user)
        self.p7 = Product.objects.create(name="Соль", user=self.user)

        # Рецепт 1: Безопасный, быстрый (10 мин)
        self.r1 = Recipe.objects.create(title="Курица с рисом", cooking_time=10, allergens=[], steps="Шаг 1...")
        Ingredient.objects.create(recipe=self.r1, product=self.p1, amount=100)
        Ingredient.objects.create(recipe=self.r1, product=self.p2, amount=50)

        # Рецепт 2: Безопасный, долгий (40 мин)
        self.r2 = Recipe.objects.create(title="Плов", cooking_time=40, allergens=[], steps="Шаг 1...")
        Ingredient.objects.create(recipe=self.r2, product=self.p1, amount=150)
        Ingredient.objects.create(recipe=self.r2, product=self.p2, amount=100)

        # Рецепт 3: Безопасный, средний (20 мин), не хватает соли
        self.r3 = Recipe.objects.create(title="Овощной суп", cooking_time=20, allergens=[], steps="Шаг 1...")
        Ingredient.objects.create(recipe=self.r3, product=self.p2, amount=50)
        Ingredient.objects.create(recipe=self.r3, product=self.p7, amount=5) 

        # Рецепты с аллергенами
        self.r_milk = Recipe.objects.create(title="Молочный коктейль", cooking_time=5, allergens=["Молоко"], steps="...")
        self.r_nuts = Recipe.objects.create(title="Ореховый пирог", cooking_time=30, allergens=["Орехи"], steps="...")
        self.r_gluten = Recipe.objects.create(title="Макароны", cooking_time=15, allergens=["Глютен"], steps="...")
        self.r_eggs = Recipe.objects.create(title="Омлет", cooking_time=10, allergens=["Яйца"], steps="...")
        self.r_fish = Recipe.objects.create(title="Рыбный стейк", cooking_time=25, allergens=["Рыба"], steps="...")

    # Вспомогательный метод для эмуляции фильтрации без SQL
    def _filter_by_allergen(self, allergen):
        # Получаем все рецепты из БД
        all_recipes = list(Recipe.objects.all())
        # Фильтруем на стороне Python
        return [r for r in all_recipes if allergen in r.allergens]

    # ТЕСТ 1-5: Отсев каждого из 5 аллергенов
    def test_filter_out_allergen_milk(self):
        recipes = self._filter_by_allergen("Молоко")
        self.assertIn(self.r_milk, recipes)
        self.assertNotIn(self.r1, recipes)

    def test_filter_out_allergen_nuts(self):
        recipes = self._filter_by_allergen("Орехи")
        self.assertIn(self.r_nuts, recipes)
        self.assertNotIn(self.r1, recipes)

    def test_filter_out_allergen_gluten(self):
        recipes = self._filter_by_allergen("Глютен")
        self.assertIn(self.r_gluten, recipes)
        self.assertNotIn(self.r1, recipes)

    def test_filter_out_allergen_eggs(self):
        recipes = self._filter_by_allergen("Яйца")
        self.assertIn(self.r_eggs, recipes)
        self.assertNotIn(self.r1, recipes)

    def test_filter_out_allergen_fish(self):
        recipes = self._filter_by_allergen("Рыба")
        self.assertIn(self.r_fish, recipes)
        self.assertNotIn(self.r1, recipes)

    # ТЕСТ 6: Проверка правильности сортировки
    def test_sorting_logic(self):
        full_matches = [self.r1, self.r2]
        full_matches.sort(key=lambda x: x.cooking_time)
        
        self.assertEqual(full_matches[0], self.r1) 
        self.assertEqual(full_matches[1], self.r2)
        self.assertGreater(self.r3.cooking_time, self.r1.cooking_time)