import TelegramBot from "node-telegram-bot-api";
import axios from "axios";

const token = "8238599470:AAGLiDZlLglt0EAhHx4McwJk5WD56UFVNow";
const bot = new TelegramBot(token, { polling: true });

bot.onText(/\/start/, (msg) => {
    bot.sendMessage(
        msg.chat.id,
        "سلام! 👋\nمن ربات تحلیل ارز دیجیتال هستم.\nدستورات:\n\n" +
        "⭐ /daily - ارزهای ستاره‌دار امروز\n" +
        "📈 /analyze <symbol> - تحلیل یک ارز خاص\n" +
        "🚀 /opportunities - ارزهای مستعد رشد کوتاه‌مدت"
    );
});

// گرفتن ارزهای ستاره‌دار
bot.onText(/\/daily/, async (msg) => {
    const res = await axios.get("https://api.coingecko.com/api/v3/search/trending");
    const coins = res.data.coins.map((c) => c.item);
    let text = "⭐ ارزهای ترند امروز:\n\n";
    coins.forEach((coin, i) => {
        text += `${i + 1}. ${coin.name} (${coin.symbol}) - قیمت: ${coin.data.price}\n`;
    });
    bot.sendMessage(msg.chat.id, text);
});

// تحلیل ارز خاص
bot.onText(/\/analyze (.+)/, async (msg, match) => {
    const symbol = match[1].toLowerCase();
    try {
        const res = await axios.get(`https://api.coingecko.com/api/v3/coins/${symbol}`);
        const data = res.data.market_data;
        const change = data.price_change_percentage_24h.toFixed(2);
        bot.sendMessage(
            msg.chat.id,
            `📊 تحلیل ${res.data.name}:\n` +
            `قیمت فعلی: $${data.current_price.usd}\n` +
            `تغییر ۲۴ساعت گذشته: ${change}%\n` +
            `ارزش بازار: $${data.market_cap.usd.toLocaleString()}\n` +
            `حجم معاملات: $${data.total_volume.usd.toLocaleString()}`
        );
    } catch {
        bot.sendMessage(msg.chat.id, "❌ متاسفم، چنین ارزی پیدا نشد.");
    }
});

// ارزهای مستعد رشد کوتاه‌مدت (خیلی ساده)
bot.onText(/\/opportunities/, async (msg) => {
    const res = await axios.get("https://api.coingecko.com/api/v3/coins/markets", {
        params: { vs_currency: "usd", order: "volume_desc", per_page: 10, page: 1 },
    });
    const coins = res.data.filter((c) => c.price_change_percentage_24h > 5);
    if (coins.length === 0)
        return bot.sendMessage(msg.chat.id, "امروز ارزی با رشد قوی دیده نمی‌شود 🚫");

    let text = "🚀 ارزهای مستعد رشد کوتاه‌مدت:\n\n";
    coins.forEach((c, i) => {
        text += `${i + 1}. ${c.name} (${c.symbol.toUpperCase()}) +${c.price_change_percentage_24h.toFixed(1)}%\n`;
    });
    bot.sendMessage(msg.chat.id, text);
});
