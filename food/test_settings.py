from .settings import *

# Переопределяем базу данных на SQLite в памяти для тестов
DATABASES = {
    'default': {
        'ENGINE': 'django.db.backends.sqlite3',
        'NAME': ':memory:',
    }
}