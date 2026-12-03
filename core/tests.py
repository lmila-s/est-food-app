import time

from django.test import TestCase

from .models import Ingredient, Product, Recipe, User
from .recommender import suggest_recipes


class SuggestRecipesTests(TestCase):
    @classmethod
    def setUpTestData(cls):
        cls.owner = User.objects.create_user("tester", password="Test-pass-12345")

    def make(self, title, minutes, calories, names, proteins=10, allergens=None):
        recipe = Recipe.objects.create(
            title=title, cooking_time=minutes, calories=calories,
            proteins=proteins, steps="...", allergens=allergens or [],
        )
        for name in names:
            product, _ = Product.objects.get_or_create(name=name, user=self.owner)
            Ingredient.objects.create(recipe=recipe, product=product)
        return recipe

    @staticmethod
    def titles(results):
        return [s.recipe.title for s in results]

    # Критерий 1: аллерген никогда не попадает в результат
    def test_allergen_never_returned(self):
        self.make("Салат", 10, 200, ["Грецкий орех", "Огурец"])
        self.make("Каша", 10, 200, ["Овсянка", "Мед"])
        self.make("Омлет", 10, 200, ["Яйца", "Молоко"])
        have = ["грецкий орех", "огурец", "овсянка", "мед", "яйца", "молоко"]  # 100% совпадение

        res = suggest_recipes(have, allergies="Орехи")
        self.assertNotIn("Салат", self.titles(res))

        res = suggest_recipes(have, allergies="аллергия на молоко; мёд")
        self.assertEqual(self.titles(res), ["Салат"])

    def test_allergen_in_title(self):
        self.make("Пирог с орехами", 30, 300, ["Мука", "Яйца"])
        self.assertEqual(suggest_recipes(["мука", "яйца"], allergies="орехи"), [])

    # Аллерген, указанный только в поле allergens рецепта (как в recipes.json)
    def test_allergen_from_recipe_field(self):
        self.make("Паста", 15, 400, ["Макароны", "Фарш"], allergens=["Глютен"])
        have = ["макароны", "фарш"]
        self.assertEqual(suggest_recipes(have, allergies="глютен"), [])
        self.assertEqual(self.titles(suggest_recipes(have, allergies="молоко")), ["Паста"])
        self.assertEqual(self.titles(suggest_recipes(have)), ["Паста"])

    # Критерий 2: порядок 100% -> нехватка 1 -> нехватка 2
    def test_order_by_missing(self):
        self.make("C: нехватка 2", 1, 300, ["Яйца", "Сахар", "Сыр"])
        self.make("B: нехватка 1", 5, 300, ["Яйца", "Молоко", "Сахар"])
        self.make("A: полное", 90, 300, ["Яйца", "Молоко", "Мука"])
        self.make("D: нехватка 3", 1, 300, ["Сахар", "Сыр", "Перец", "Яйца"])

        res = suggest_recipes(["яйца", "молоко", "мука"])
        self.assertEqual(self.titles(res), ["A: полное", "B: нехватка 1", "C: нехватка 2"])
        self.assertEqual(res[0].percent, 100)

    # Критерий 3: при равенстве — быстрее готовятся выше
    def test_tie_sorted_by_time(self):
        self.make("Долгий", 40, 300, ["Яйца", "Сахар"])
        self.make("Быстрый", 10, 300, ["Яйца", "Сыр"])
        res = suggest_recipes(["яйца"])
        self.assertEqual(self.titles(res), ["Быстрый", "Долгий"])

    def test_goal_lose_weight(self):
        self.make("Лёгкий", 10, 300, ["Яйца"])
        self.make("Тяжёлый", 10, 800, ["Яйца"])
        res = suggest_recipes(["яйца"], goal="Похудеть")
        self.assertEqual(self.titles(res), ["Лёгкий"])

    # Базовые продукты не считаются нехваткой
    def test_basic_products_ignored(self):
        self.make("Яичница", 10, 200,
                  ["Яйца", "Соль", "Вода", "Масло растительное", "Перец черный"])
        res = suggest_recipes(["яйца"], max_missing=0)
        self.assertEqual(self.titles(res), ["Яичница"])
        self.assertEqual(res[0].missing, [])
        self.assertEqual(res[0].percent, 100)

    # Рецепт без единого совпадения не возвращается
    def test_no_match_not_returned(self):
        self.make("Рис с сыром", 10, 300, ["Рис", "Сыр"])
        self.assertEqual(suggest_recipes(["яйца"]), [])

    # Критерий 4: 30 рецептов — не дольше 2 секунд
    def test_speed_30_recipes(self):
        pool = ("Яйца Молоко Мука Сахар Соль Перец Масло Сыр Рис Гречка Курица Говядина "
                "Свинина Лосось Тунец Помидор Огурец Морковь Лук Чеснок Картофель Капуста "
                "Брокколи Шпинат Яблоко Банан Лимон Йогурт Творог Сметана Кефир Овсянка "
                "Макароны Фасоль Горох Кукуруза Грибы Тыква Кабачок Орехи").split()
        for i in range(30):
            self.make(f"Рецепт {i}", 10 + i, 300, [pool[(i * 3 + j) % len(pool)] for j in range(8)])

        start = time.perf_counter()
        suggest_recipes(pool[:25], allergies="Орехи, мёд", goal="Похудеть", max_missing=8)
        elapsed = time.perf_counter() - start
        print(f"\n30 рецептов: {elapsed:.3f} с")
        self.assertLess(elapsed, 2)