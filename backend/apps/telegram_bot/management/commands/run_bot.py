import asyncio
import logging

from aiogram import Bot, Dispatcher, F
from aiogram.filters import CommandStart
from aiogram.types import InlineKeyboardButton, InlineKeyboardMarkup, Message, WebAppInfo
from django.conf import settings
from django.core.management.base import BaseCommand

logger = logging.getLogger(__name__)


async def run_bot_async(token: str, webapp_url: str):
    bot = Bot(token=token)
    dp = Dispatcher()

    @dp.message(CommandStart())
    async def cmd_start(message: Message):
        kb = InlineKeyboardMarkup(
            inline_keyboard=[
                [
                    InlineKeyboardButton(
                        text="🛠 INGCO Do'konini ochish",
                        web_app=WebAppInfo(url=webapp_url),
                    )
                ],
                [
                    InlineKeyboardButton(
                        text="📞 Aloqa: +998 93 128 30 30",
                        callback_data="contact_info",
                    )
                ],
            ]
        )
        await message.answer(
            "Assalomu alaykum! <b>INGCO Asboblar Do'koni</b>ga xush kelibsiz.\n\n"
            "Elektr asboblar, qo'l asboblari va bog' texnikasini to'g'ridan-to'g'ri "
            "Telegram ichida ko'rish va buyurtma berish uchun quyidagi tugmani bosing 👇",
            parse_mode="HTML",
            reply_markup=kb,
        )

    @dp.callback_query(F.data == "contact_info")
    async def cb_contact(callback):
        await callback.message.answer(
            "📞 Telefon: +998 93 128 30 30\n"
            "🚚 O'zbekiston bo'ylab yetkazib berish\n"
            "🕘 Ish vaqti: 09:00 – 20:00"
        )
        await callback.answer()

    await dp.start_polling(bot)


class Command(BaseCommand):
    help = "Run the INGCO Telegram WebApp Bot"

    def handle(self, *args, **options):
        token = settings.TELEGRAM_BOT_TOKEN
        if not token:
            self.stderr.write(
                self.style.ERROR("TELEGRAM_BOT_TOKEN is not set in .env! Please set it and retry.")
            )
            return
        webapp_url = settings.TELEGRAM_WEBAPP_URL
        self.stdout.write(self.style.SUCCESS(f"Starting INGCO Telegram Bot (WebApp: {webapp_url})..."))
        asyncio.run(run_bot_async(token, webapp_url))
