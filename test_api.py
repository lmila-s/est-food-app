import json
import random
import urllib.error
import urllib.request

BASE = "http://localhost/api"
PASSWORD = "Tr0ub4dor-xyz-91"


def call(method, path, data=None, token=None):
    body = json.dumps(data).encode() if data is not None else None
    req = urllib.request.Request(BASE + path, data=body, method=method)
    req.add_header("Content-Type", "application/json")
    if token:
        req.add_header("Authorization", f"Token {token}")
    try:
        with urllib.request.urlopen(req) as resp:
            return resp.status, json.loads(resp.read() or b"{}")
    except urllib.error.HTTPError as e:
        return e.code, json.loads(e.read() or b"{}")


def show(title, result):
    print(f"\n{title}\n  -> {result[0]} {result[1]}")


n = random.randint(1000, 9999)
u1, u2 = f"user{n}a", f"user{n}b"

show("1. Регистрация БЕЗ согласия (ждём 400)",
     call("POST", "/register/", {"username": u1, "password": PASSWORD}))

show("2. Регистрация с agree_to_pd=false (ждём 400)",
     call("POST", "/register/", {"username": u1, "password": PASSWORD, "agree_to_pd": False}))

status, data = call("POST", "/register/", {
    "username": u1, "password": PASSWORD, "agree_to_pd": True,
    "goal": "Похудеть", "allergies": "Орехи"})
show("3. Регистрация с согласием (ждём 201)", (status, data))
token1 = data.get("token")

show("4. Вход с неверным паролем (ждём 400 и понятное сообщение)",
     call("POST", "/login/", {"username": u1, "password": "wrong"}))

status, data = call("POST", "/login/", {"username": u1, "password": PASSWORD})
show("5. Вход с верным паролем (ждём 200 и token)", (status, data))
token1 = data.get("token", token1)

show("6. Изменение своего профиля (ждём 200)",
     call("PATCH", "/profile/", {"goal": "Набрать массу", "allergies": "Мёд"}, token1))

show("7. Профиль после 'обновления страницы' по тому же токену",
     call("GET", "/profile/", token=token1))

status, data = call("POST", "/register/", {
    "username": u2, "password": PASSWORD, "agree_to_pd": True})
id2 = data["user"]["id"]
show("8. Изменить ЧУЖОЙ профиль (ждём 403)",
     call("PATCH", f"/users/{id2}/", {"goal": "взлом"}, token1))

show("9. Профиль без токена (ждём 401)", call("GET", "/profile/"))

show("10. Выход (ждём 200)", call("POST", "/logout/", token=token1))
show("11. Профиль со старым токеном после выхода (ждём 401)",
     call("GET", "/profile/", token=token1))