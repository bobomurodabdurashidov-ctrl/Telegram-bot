const TelegramBot = require('node-telegram-bot-api');

const token = '8629082967:AAHZZDX-miAsvXUC-apFzT-YQQSatU0CIA8';
const bot = new TelegramBot(token, { polling: true });

const ADMIN_ID = 866019138;

const userState = {};
const prevState = {};
const orders = {};

function sendMainMenu(chatId) {
  return bot.sendMessage(chatId, "Tanlovingiz uchun raxmat!", {
    reply_markup: {
      keyboard: [
        ["🍔 Burger", "🍕 Pizza"],
        ["🥤 Ichimliklar"]
      ],
      resize_keyboard: true
    }
  });
}

bot.onText(/\/start/, (msg) => {
  const chatId = msg.chat.id;
  userState[chatId] = null;
  return sendMainMenu(chatId);
});

bot.on('message', (msg) => {
  const chatId = msg.chat.id;
  const text = msg.text;

  // 🔙 ORQAGA
  if (text === "⬅️ Orqaga") {
    const last = prevState[chatId];
    userState[chatId] = last;

    if (!last) return sendMainMenu(chatId);

    if (last === "burger") {
      return bot.sendMessage(chatId, "Qaysi burger?", {
        reply_markup: {
          keyboard: [["Cheeseburger", "Double burger"], ["⬅️ Orqaga"]],
          resize_keyboard: true
        }
      });
    }

    if (last === "pizza") {
      return bot.sendMessage(chatId, "Pizzani tanlang:", {
        reply_markup: {
          keyboard: [["Pepperoni", "Margarita", "BBQ"], ["⬅️ Orqaga"]],
          resize_keyboard: true
        }
      });
    }

    if (last === "drink") {
      return bot.sendMessage(chatId, "Ichimlikni tanlang:", {
        reply_markup: {
          keyboard: [
            ["Coca-Cola", "Fanta"],
            ["Suv", "Pepsi"],
            ["⬅️ Orqaga"]
          ],
          resize_keyboard: true
        }
      });
    }
  }

  // 🍔 BURGER
  if (text === "🍔 Burger") {
    prevState[chatId] = userState[chatId];
    userState[chatId] = "burger";

    return bot.sendMessage(chatId, "Qaysi burger?", {
      reply_markup: {
        keyboard: [["Cheeseburger", "Double burger"], ["⬅️ Orqaga"]],
        resize_keyboard: true
      }
    });
  }

  if (
    userState[chatId] === "burger" &&
    (text === "Cheeseburger" || text === "Double burger")
  ) {
    prevState[chatId] = "burger";
    orders[chatId] = { product: text };
    userState[chatId] = "count";

    return bot.sendMessage(chatId, `🍔 ${text} tanlandi\nNechta olasiz?`, {
      reply_markup: {
        keyboard: [
          ["1", "2", "3"],
          ["4", "5", "6"],
          ["7", "8", "9"],
          ["10"],
          ["⬅️ Orqaga"]
        ],
        resize_keyboard: true
      }
    });
  }

  // 🍕 PIZZA (3 ta variant)
  if (text === "🍕 Pizza") {
    prevState[chatId] = userState[chatId];
    userState[chatId] = "pizza";

    return bot.sendMessage(chatId, "Pizzani tanlang:", {
      reply_markup: {
        keyboard: [["Pepperoni", "Margarita", "BBQ"], ["⬅️ Orqaga"]],
        resize_keyboard: true
      }
    });
  }

  if (
    userState[chatId] === "pizza" &&
    (text === "Pepperoni" || text === "Margarita" || text === "BBQ")
  ) {
    prevState[chatId] = "pizza";
    orders[chatId] = { product: text };
    userState[chatId] = "count";

    return bot.sendMessage(chatId, `🍕 ${text} tanlandi\nNechta olasiz?`, {
      reply_markup: {
        keyboard: [
          ["1", "2", "3"],
          ["4", "5", "6"],
          ["7", "8", "9"],
          ["10"],
          ["⬅️ Orqaga"]
        ],
        resize_keyboard: true
      }
    });
  }

  // 🥤 ICHIMLIK (4 ta variant)
  if (text === "🥤 Ichimliklar") {
    prevState[chatId] = userState[chatId];
    userState[chatId] = "drink";

    return bot.sendMessage(chatId, "Ichimlikni tanlang:", {
      reply_markup: {
        keyboard: [
          ["Coca-Cola", "Fanta"],
          ["Suv", "Pepsi"],
          ["⬅️ Orqaga"]
        ],
        resize_keyboard: true
      }
    });
  }

  if (
    userState[chatId] === "drink" &&
    (text === "Coca-Cola" || text === "Fanta" || text === "Suv" || text === "Pepsi")
  ) {
    prevState[chatId] = "drink";
    orders[chatId] = { product: text };
    userState[chatId] = "count";

    return bot.sendMessage(chatId, `🥤 ${text} tanlandi\nNechta olasiz?`, {
      reply_markup: {
        keyboard: [
          ["1", "2", "3"],
          ["4", "5", "6"],
          ["7", "8", "9"],
          ["10"],
          ["⬅️ Orqaga"]
        ],
        resize_keyboard: true
      }
    });
  }

  // 🔢 COUNT
  if (userState[chatId] === "count") {
    const count = parseInt(text);

    if (isNaN(count)) {
      return bot.sendMessage(chatId, "Iltimos, 1–10 tugmalardan tanlang");
    }

    orders[chatId].count = count;
    userState[chatId] = "location";

    return bot.sendMessage(chatId, `
✅ Buyurtma:

${orders[chatId].product}
🔢 ${count} ta

📍 Lokatsiyani yuboring:
    `, {
      reply_markup: {
        keyboard: [[{ text: "📍 Lokatsiya", request_location: true }]],
        resize_keyboard: true
      }
    });
  }

  // 📍 LOCATION
  if (msg.location) {
    userState[chatId] = "phone";
    if (msg.location) {
        orders[chatId].location = msg.location;
      }

    return bot.sendMessage(chatId, "📞 Telefon yuboring:", {
      reply_markup: {
        keyboard: [[{ text: "📞 Raqam", request_contact: true }]],
        resize_keyboard: true
      }
    });
  }

  // 📞 PHONE
  if (msg.contact) {
    const order = orders[chatId];
  
    // 📩 TEXT
    bot.sendMessage(ADMIN_ID, `
  🆕 Yangi buyurtma!
  
  🍔 ${order.product}
  🔢 ${order.count} ta
  📞 ${msg.contact.phone_number}
    `);
  
    // 🔥 LOKATSIYA (ENG MUHIM)
    bot.sendLocation(
      ADMIN_ID,
      order.location.latitude,
      order.location.longitude
    );
    
  
    userState[chatId] = null;
  
    bot.sendMessage(chatId, "✅ Buyurtma qabul qilindi!");
    console.log("LOCATION:", orders[chatId].location);
    return sendMainMenu(chatId);
  }
});