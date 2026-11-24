import json
from decimal import Decimal
from pathlib import Path

from django.core.management.base import BaseCommand, CommandError
from django.db import transaction

from core.models import Ingredient, Product, Recipe, User

CATALOG_USERNAME = "catalog"


def dec(value):
    return Decimal(str(value))


class Command(BaseCommand):
    help = "Загружает рецепты из JSON-файла. Повторный запуск обновляет рецепты по названию."

    def add_arguments(self, parser):
        parser.add_argument("path", help="Путь к recipes.json")

    @transaction.atomic
    def handle(self, *args, **options):
        path = Path(options["path"])
        if not path.exists():
            raise CommandError(f"Файл не найден: {path}")
        try:
            data = json.loads(path.read_text(encoding="utf-8"))
        except json.JSONDecodeError as e:
            raise CommandError(f"Некорректный JSON: {e}")

        # Служебный пользователь: владелец продуктов из рецептов. Войти под ним нельзя.
        owner, created = User.objects.get_or_create(
            username=CATALOG_USERNAME, defaults={"is_active": False}
        )
        if created:
            owner.set_unusable_password()
            owner.save()

        created_count = updated_count = 0
        for item in data:
            recipe, was_created = Recipe.objects.update_or_create(
                title=item["name"],
                defaults={
                    "difficulty": item.get("difficulty", ""),
                    "base_portions": item.get("base_portions", 1),
                    "cooking_time": item["time"],
                    "calories": dec(item.get("calories", 0)),
                    "proteins": dec(item.get("proteins", 0)),
                    "fats": dec(item.get("fats", 0)),
                    "carbs": dec(item.get("carbs", 0)),
                    "steps": "\n".join(
                        f"{i}. {step}" for i, step in enumerate(item["steps"], 1)
                    ),
                    "suitable_for": item.get("suitable_for", []),
                    "allergens": item.get("allergens", []),
                },
            )

            # ингредиенты пересоздаём, чтобы повторный запуск не плодил дубликаты
            recipe.ingredients.all().delete()
            for ing in item["ingredients"]:
                product, _ = Product.objects.get_or_create(name=ing["name"], user=owner)
                Ingredient.objects.create(
                    recipe=recipe,
                    product=product,
                    amount=dec(ing["amount"]),
                    unit=ing["unit"],
                )

            if was_created:
                created_count += 1
            else:
                updated_count += 1

        self.stdout.write(
            self.style.SUCCESS(f"Готово: создано {created_count}, обновлено {updated_count}")
        )