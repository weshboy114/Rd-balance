
const express = require("express");

const app = express();
app.use(express.json());

app.get("/", (req, res) => {
  res.send("RD-Balance server is running.");
});

app.get("/status", (req, res) => {
  res.json({
    online: true,
    telegramConfigured: Boolean(process.env.BOT_TOKEN)
  });
});

app.post("/share-location", async (req, res) => {
  const { latitude, longitude, consent } = req.body;

  if (consent !== true) {
    return res.status(403).json({
      error: "Permission is required."
    });
  }

  if (
    typeof latitude !== "number" ||
    typeof longitude !== "number" ||
    latitude < -90 || latitude > 90 ||
    longitude < -180 || longitude > 180
  ) {
    return res.status(400).json({
      error: "Invalid location."
    });
  }

  const token = process.env.BOT_TOKEN;
  const chatId = process.env.CHAT_ID;

  if (!token || !chatId) {
    return res.status(500).json({
      error: "Telegram is not configured."
    });
  }

  try {
    const response = await fetch(
      `https://api.telegram.org/bot${token}/sendLocation`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: chatId,
          latitude,
          longitude
        })
      }
    );

    const result = await response.json();

    if (!result.ok) {
      return res.status(502).json({
        error: "Telegram could not receive the location."
      });
    }

    res.json({ success: true });
  } catch {
    res.status(500).json({
      error: "Could not contact Telegram."
    });
  }
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`RD-Balance running on port ${PORT}`);
});
