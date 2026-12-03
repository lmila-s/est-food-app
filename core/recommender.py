import re
from dataclasses import dataclass

from django.db.models import Prefetch, Q
from django.utils import timezone

from .models import Ingredient, Recipe

# ---------------------------------------------------------------------------
# Настройки целей. Поле User.goal — свободный текст, поэтому ищем по ключевым
# словам. Пороги условные: при необходимости поменяйте под ваш датасет.
# ---------------------------------------------------------------------------
LOSE_MAX_CALORIES = 500      # похудение: не больше ккал в рецепте
GAIN_MIN_PROTEINS = 20       # набор массы: не меньше белка (г) в рецепте

GOAL_RULES = [
    (("похуд", "сушк", "снизить вес", "сбросить"),
     lambda r: r.calories <= LOSE_MAX_CALORIES),
    (("набор", "набрать", "масс"),
     lambda r: r.proteins >= GAIN_MIN_PROTEINS),
]

# Базовые продукты: считаем, что они есть у всех, и не учитываем при подсчёте
# совпадений (но при поиске аллергенов они по-прежнему проверяются).
BASIC_PRODUCTS = {"вода", "соль", "перец черный", "масло растительное"}


# ---------------------------------------------------------------------------
# Работа с названиями: приводим к словам, чтобы «Яйца» == «яйцо», а
# «Орехи» находили «Грецкий орех».
# ---------------------------------------------------------------------------
_WORD_RE = re.compile(r"[a-zа-я0-9]+")


def _tokens(text):
    text = (text or "").lower().replace("ё", "е")
    return [w for w in _WORD_RE.findall(text) if len(w) >= 3]


def _is_basic(name):
    return (name or "").lower().replace("ё", "е").strip() in BASIC_PRODUCTS


def _stem(word):
    if len(word) >= 6:
        return word[:-2]
    if len(word) >= 4:
        return word[:-1]
    return word


def _tok_match(a, b):
    return a.startswith(_stem(b)) or b.startswith(_stem(a))


def _same_product(ingredient_tokens, product_tokens):
    """Все слова одного названия найдены среди слов другого."""
    if not ingredient_tokens or not product_tokens:
        return False
    i_in_p = all(any(_tok_match(i, p) for p in product_tokens) for i in ingredient_tokens)
    p_in_i = all(any(_tok_match(p, i) for i in ingredient_tokens) for p in product_tokens)
    return i_in_p or p_in_i


def _parse_allergens(allergies):
    """«Орехи, мёд; аллергия на цитрусы» -> список списков слов."""
    if not allergies:
        return []
    parts = re.split(r"[,;\n]+", allergies) if isinstance(allergies, str) else list(allergies)
    return [t for t in (_tokens(p) for p in parts) if t]


def _has_allergen(texts_tokens, allergens):
    """Строго: срабатывает, если совпало ХОТЯ БЫ ОДНО слово аллергена
    с названием рецепта, любым ингредиентом или полем allergens рецепта
    (лучше лишнее исключить)."""
    for allergen in allergens:
        for tokens in texts_tokens:
            if any(_tok_match(a, t) for a in allergen for t in tokens):
                return True
    return False


def _goal_filter(goal):
    goal = (goal or "").lower().replace("ё", "е")
    for keywords, predicate in GOAL_RULES:
        if any(k in goal for k in keywords):
            return predicate
    return None


# ---------------------------------------------------------------------------
# Результат и основная функция
# ---------------------------------------------------------------------------
@dataclass
class Suggestion:
    recipe: Recipe
    matched: list
    missing: list

    @property
    def percent(self):
        total = len(self.matched) + len(self.missing)
        return round(100 * len(self.matched) / total) if total else 0


def suggest_recipes(products, allergies="", goal="", max_missing=2, limit=None):
    """Подбор рецептов по списку продуктов.

    products     — список названий продуктов, например ["Яйца", "Молоко"]
    allergies    — строка («Орехи, мёд») или список аллергенов
    goal         — цель пользователя («Похудеть», «Набрать массу»)
    max_missing  — сколько ингредиентов может не хватать (0, 1, 2 ...)
    limit        — сколько рецептов вернуть максимум

    Порядок: меньше нехватки -> быстрее готовится -> название.
    Базовые продукты (вода, соль, перец, масло) в подсчёте не участвуют.
    Рецепты без единого совпадения в результат не попадают.
    """
    have = [t for t in (_tokens(p) for p in products) if t]
    allergens = _parse_allergens(allergies)
    goal_ok = _goal_filter(goal)

    recipes = Recipe.objects.prefetch_related(
        Prefetch("ingredients", queryset=Ingredient.objects.select_related("product"))
    )

    result = []
    for recipe in recipes:
        ingredients = [i.product.name for i in recipe.ingredients.all()]
        if not ingredients:
            continue
        ingredient_tokens = [_tokens(name) for name in ingredients]

        # 1. аллергены — самый строгий фильтр, идёт первым
        if allergens:
            recipe_texts = (
                [_tokens(recipe.title)]
                + ingredient_tokens
                + [_tokens(a) for a in (recipe.allergens or [])]
            )
            if _has_allergen(recipe_texts, allergens):
                continue

        # 2. цель
        if goal_ok and not goal_ok(recipe):
            continue

        # 3. совпадения (базовые продукты пропускаем)
        matched, missing = [], []
        for name, tokens in zip(ingredients, ingredient_tokens):
            if _is_basic(name):
                continue
            if any(_same_product(tokens, h) for h in have):
                matched.append(name)
            else:
                missing.append(name)
        if not matched or len(missing) > max_missing:
            continue
        result.append(Suggestion(recipe, matched, missing))

    result.sort(key=lambda s: (len(s.missing), s.recipe.cooking_time, s.recipe.title))
    return result[:limit] if limit else result


def suggest_for_user(user, **kwargs):
    """Подбор по непросроченным продуктам пользователя, с его аллергиями и целью."""
    today = timezone.localdate()
    names = user.products.filter(
        Q(expiry_date__isnull=True) | Q(expiry_date__gte=today)
    ).values_list("name", flat=True)
    return suggest_recipes(list(names), allergies=user.allergies, goal=user.goal, **kwargs)