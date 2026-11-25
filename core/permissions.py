from rest_framework.permissions import BasePermission


class IsOwner(BasePermission):
    message = "Нельзя просматривать или изменять чужой профиль."

    def has_object_permission(self, request, view, obj):
        return obj == request.user