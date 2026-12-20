# CI/CD проекта «Есть»

## Как это работает
Используется GitHub Actions (файл `.github/workflows/ci.yml`) и автодеплой Render.

| Событие | Что происходит |
|---|---|
| Pull Request в `main` | Запускаются проверки `backend` и `frontend`. Деплоя нет. |
| Push (merge) в `main` | Запускаются проверки. Если все прошли, Render сам выкладывает новую версию. Если хоть одна упала, деплоя нет. |

### Проверки (jobs)
1. **Backend (Django tests)**: установка зависимостей, `manage.py check`, `manage.py test core` на тестовых настройках (SQLite в памяти).
2. **Frontend (lint + build)**: `npm ci`, линтер (Oxlint), тесты (если появятся), `npm run build`.

### Автодеплой
В Render у сервиса включён режим Auto-Deploy: **After CI Checks Pass**. Render ждёт результата проверок GitHub Actions по коммиту и деплоит только при успехе. Если проверка падает, на сайте остаётся предыдущая рабочая версия.

## Как посмотреть результат
- GitHub → вкладка **Actions** → нужный запуск. Зелёная галочка означает успех, красный крестик — ошибка (логи открываются по клику на шаг).
- Render → сервис → **Events / Logs**: запись о деплое, запущенном после успешных проверок.

## Настройка (один раз)
В Render: сервис → Settings → Auto-Deploy → **After CI Checks Pass**.

## Как проверить локально то же, что делает CI
    python manage.py check --settings=food.test_settings
    python manage.py test core --settings=food.test_settings
    cd frontend
    npm ci
    npm run lint
    npm run build

## Важно
- На бесплатном тарифе Render сервис «засыпает», первый запрос после простоя может выполняться до минуты.