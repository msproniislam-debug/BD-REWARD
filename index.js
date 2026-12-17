
import express from "express";
import admin from "firebase-admin";

const app = express();

app.use(express.json());
app.use((req, res, next) => {
  res.header(
    "Access-Control-Allow-Origin",
    "https://msproniislam-debug.github.io"
  );

  res.header(
    "Access-Control-Allow-Methods",
    "GET, POST, OPTIONS"
  );

  res.header(
    "Access-Control-Allow-Headers",
    "Content-Type"
  );

  if (req.method === "OPTIONS") {
    return res.sendStatus(204);
  }

  next();
});
const serviceAccountJson = process.env.FIREBASE_SERVICE_ACCOUNT;

if (!serviceAccountJson) {
  throw new Error("FIREBASE_SERVICE_ACCOUNT is missing");
}

const serviceAccount = JSON.parse(serviceAccountJson);

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

const db = admin.firestore();
import crypto from "crypto";

function verifyTelegramWebAppData(initData) {
  const botToken = process.env.BOT_TOKEN;

  if (!botToken || !initData) {
    return null;
  }

  const params = new URLSearchParams(initData);
  const hash = params.get("hash");

  if (!hash) return null;

  params.delete("hash");

  const dataCheckString = [...params.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([key, value]) => `${key}=${value}`)
    .join("\n");

  const secretKey = crypto
    .createHmac("sha256", "WebAppData")
    .update(botToken)
    .digest();

  const calculatedHash = crypto
    .createHmac("sha256", secretKey)
    .update(dataCheckString)
    .digest("hex");

  const a = Buffer.from(hash, "hex");
  const b = Buffer.from(calculatedHash, "hex");

  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return null;
  }

  return params.get("user") || null;
}
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "BD REWARD Backend is running!"
  });
});

app.get("/health", (req, res) => {
  res.json({
    status: "OK",
    project: "BD REWARD"
  });
});
app.get("/firebase-test", async (req, res) => {
  try {
    await db.collection("connection_test").add({
      message: "BD REWARD Firebase Connected",
      createdAt: admin.firestore.FieldValue.serverTimestamp()
    });

    res.json({
      success: true,
      message: "Firebase Firestore Connected!"
    });
  } catch (error) {
    console.error("Firebase Error:", error);

    res.status(500).json({
      success: false,
      message: "Firebase connection failed"
    });app.post("/auth/telegram", async (req, res) => {
  console.log("Telegram Auth Request Received");
console.log("InitData Exists:", !!req.body?.initData);
      try {
    const initData = req.body?.initData;

    const userData = verifyTelegramWebAppData(initData);

    if (!userData) {
      return res.status(401).json({
        success: false,
        message: "Invalid Telegram authentication"
      });
    }

    const user = JSON.parse(userData);

    if (!user.id) {
      return res.status(401).json({
        success: false,
        message: "Invalid Telegram user"
      });
    }

    res.json({
      success: true,
      message: "Telegram authentication successful",
      user: {
        id: user.id,
        first_name: user.first_name || "",
        username: user.username || ""
      }
    });

  } catch (error) {
    console.error("Telegram Auth Error:", error);

    res.status(400).json({
      success: false,
      message: "Authentication failed"
    });
  }
});
  }
});
app.listen(process.env.PORT || 3000, "0.0.0.0", () => {
  console.log("BD REWARD Backend is running");
});
