from collections import OrderedDict
from decimal import Decimal

from django.db.models import Q
from django.utils import timezone

from .models import Ingredient
from .recommender import _is_basic, _same_product, _tokens


def _norm(name):
    return (name or "").lower().replace("ё", "е").strip()


def _number(value):
    value = float(value)
    return int(value) if value.is_integer() else round(value, 2)


def build_shopping_list(user):
    """Список покупок: ингредиенты всех рецептов минус продукты из холодильника.

    Ничего не хранится: список считается заново при каждом вызове.
    Количество продуктов в холодильнике в модели не хранится, поэтому продукт
    считается имеющимся целиком (по названию). Просроченные продукты и
    базовые (вода, соль, перец, масло) не учитываются.
    """
    today = timezone.localdate()
    fridge_names = user.products.filter(
        Q(expiry_date__isnull=True) | Q(expiry_date__gte=today)
    ).values_list("name", flat=True)
    fridge = [t for t in (_tokens(name) for name in fridge_names) if t]

    totals = OrderedDict()
    ingredients = Ingredient.objects.select_related("product", "recipe").order_by(
        "product__name", "recipe__title"
    )
    for ing in ingredients:
        name = ing.product.name
        if _is_basic(name):
            continue
        tokens = _tokens(name)
        if any(_same_product(tokens, have) for have in fridge):
            continue
        key = (_norm(name), ing.unit)
        item = totals.setdefault(
            key, {"name": name, "unit": ing.unit, "amount": Decimal(0), "recipes": []}
        )
        item["amount"] += ing.amount
        if ing.recipe.title not in item["recipes"]:
            item["recipes"].append(ing.recipe.title)

    items = [
        {
            "name": v["name"],
            "amount": _number(v["amount"]),
            "unit": v["unit"],
            "recipes": v["recipes"],
        }
        for v in totals.values()
    ]
    items.sort(key=lambda i: i["name"].lower())
    return items