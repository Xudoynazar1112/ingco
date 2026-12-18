import json
import logging
import urllib.request

from django.conf import settings

logger = logging.getLogger(__name__)


def _send_telegram_message(chat_id: str | int, text: str) -> None:
    token = settings.TELEGRAM_BOT_TOKEN
    if not token or not chat_id:
        return
    url = f"https://api.telegram.org/bot{token}/sendMessage"
    payload = json.dumps(
        {
            "chat_id": chat_id,
            "text": text,
            "parse_mode": "HTML",
        }
    ).encode("utf-8")
    req = urllib.request.Request(
        url,
        data=payload,
        headers={"Content-Type": "application/json"},
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=5):
            pass
    except Exception as exc:
        logger.warning("Failed to send Telegram notification: %s", exc)


def notify_new_order(order) -> None:
    """Notify admin chat and customer (if linked to Telegram) about a new order."""
    items_lines = "\n".join(
        f"• {item.product_name} ({item.product_sku}) × {item.quantity} = {item.line_total:,} so'm"
        for item in order.items.all()
    )
    text = (
        f"🛠 <b>Yangi buyurtma: {order.order_number}</b>\n"
        f"👤 Mijoz: {order.customer_name}\n"
        f"📞 Telefon: {order.customer_phone}\n"
        f"🚚 Yetkazib berish: {order.get_delivery_method_display()}\n"
        f"📍 Manzil: {order.city}, {order.address or 'Do‘kondan olib ketish'}\n"
        f"💳 To‘lov: {order.get_payment_method_display()}\n\n"
        f"<b>Mahsulotlar:</b>\n{items_lines}\n\n"
        f"💰 <b>Jami: {order.total:,} so'm</b>"
    )
    if settings.TELEGRAM_ADMIN_CHAT_ID:
        _send_telegram_message(settings.TELEGRAM_ADMIN_CHAT_ID, text)

    if order.user and order.user.telegram_id:
        user_text = (
            f"✅ <b>Buyurtmangiz qabul qilindi: {order.order_number}</b>\n"
            f"Jami summa: <b>{order.total:,} so'm</b>\n"
            f"Tez orada operatorimiz siz bilan bog‘lanadi."
        )
        _send_telegram_message(order.user.telegram_id, user_text)
