import logging

from rest_framework.response import Response
from rest_framework.views import exception_handler

logger = logging.getLogger(__name__)


def api_exception_handler(exc, context):
    """Все ошибки API отдаём в JSON, в том числе непредвиденные (500)."""
    response = exception_handler(exc, context)
    if response is None:
        logger.exception("Необработанная ошибка в API", exc_info=exc)
        return Response({"detail": "Внутренняя ошибка сервера."}, status=500)
    return response