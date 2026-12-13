from django.urls import path, re_path

from . import views

urlpatterns = [
    path("health/", views.health),
    path("register/", views.RegisterView.as_view()),
    path("login/", views.LoginView.as_view()),
    path("logout/", views.LogoutView.as_view()),
    path("profile/", views.ProfileView.as_view()),
    path("users/<int:pk>/", views.ProfileView.as_view()),
    # любой другой адрес под /api/ — JSON-404, а не HTML-страница Django
    path("recipes/search/", views.RecipeSearchView.as_view()),
    path("shopping-list/", views.ShoppingListView.as_view()),
    path("fridge/", views.FridgeListCreateView.as_view()),
    path("fridge/<int:pk>/", views.FridgeDetailView.as_view()),
    path("recipes/", views.RecipeListView.as_view()),
    path("recipes/<int:pk>/", views.RecipeDetailView.as_view()),
    re_path(r"^.*$", views.api_not_found),
]