import json
import logging
from django.views.decorators.csrf import csrf_exempt
from django.http import JsonResponse
from .handlers import handle_message, handle_callback

logger = logging.getLogger(__name__)

@csrf_exempt
def webhook(request):
    logger.info(f"Webhook recibido: {request.method}")
    
    if request.method == "POST":
        try:
            update = json.loads(request.body)
            logger.info(f"Update recibido: {update}")
            
            if "message" in update:
                logger.info("Manejando mensaje...")
                handle_message(update)
            elif "callback_query" in update:
                logger.info("Manejando callback...")
                handle_callback(update)
            else:
                logger.warning("Update sin message ni callback_query")
                
        except Exception as e:
            logger.error(f"❌ Error en webhook: {e}", exc_info=True)
        return JsonResponse({"ok": True})
    
    logger.warning(f"Método no permitido: {request.method}")
    return JsonResponse({"error": "Método no permitido"}, status=405)