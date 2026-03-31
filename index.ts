import TelegramBot from 'node-telegram-bot-api';
import type { Message } from 'node-telegram-bot-api';
import dotenv from 'dotenv';
import getProductData from './scraper.js';
import targets from './targets.js';

dotenv.config();

const token = process.env.BOT_TOKEN!;
const bot = new TelegramBot(token, { polling: true });

// Variable to store our active interval
let trackingInterval: NodeJS.Timeout | null = null;

// --- Command: /start <minutes> ---
bot.onText(/\/start (\d+)/, async (msg: Message, match: RegExpExecArray | null) => {
  const chatId = msg.chat.id;

  if (trackingInterval) {
    bot.sendMessage(chatId, "⚠️ A tracker is already running. Use /stop first.");
    return;
  }

  const minutes = parseInt(match![1]);
  if (minutes < 1) {
    bot.sendMessage(chatId, "❌ Please provide a interval of at least 1 minute.");
    return;
  }

  bot.sendMessage(chatId, `🚀 Starting price tracker every ${minutes} minute(s)...`);

  // Start the loop
  trackingInterval = setInterval(async () => {
    for (const target of targets) {
      try {
        const data = await getProductData(target.url, target.selectors);

        const reportText = `🔔 *Price Update*\n\n` +
          `📦 *Product:* ${data.name}\n` +
          `💰 *Price:* ${data.price}\n` +
          `🚚 *Stock:* ${data.stockStatus}`;

        bot.sendMessage(chatId, reportText, { parse_mode: 'Markdown' });
      } catch (error: any) {
        console.error(`Error scraping ${target.url}:`, error.message);
      }
    }
  }, 1000 * 60 * minutes);
});

// --- Command: /stop ---
bot.onText(/\/stop/, (msg: Message) => {
  const chatId = msg.chat.id;

  if (trackingInterval) {
    clearInterval(trackingInterval);
    trackingInterval = null;
    bot.sendMessage(chatId, "🛑 Tracker stopped successfully.");
  } else {
    bot.sendMessage(chatId, "❓ No active tracker found to stop.");
  }
});

// Help message for plain /start
bot.onText(/^\/start$/, (msg) => {
  bot.sendMessage(msg.chat.id, "Usage: `/start <minutes>`\nExample: `/start 5` to check every 5 minutes.", { parse_mode: 'Markdown' });
});