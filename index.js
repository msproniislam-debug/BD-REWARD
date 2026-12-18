import express from "express";
import admin from "firebase-admin";
import crypto from "node:crypto";

const app = express();

app.use(express.json({ limit: "20kb" }));

// =====================================
// CORS CONFIGURATION
// =====================================

const allowedOrigins = [
  "https://msproniislam-debug.github.io"
];

app.use((req, res, next) => {

  const origin = req.headers.origin;

  if (allowedOrigins.includes(origin)) {
    res.setHeader("Access-Control-Allow-Origin", origin);
  }

  res.setHeader(
    "Access-Control-Allow-Methods",
    "GET, POST, OPTIONS"
  );

  res.setHeader(
    "Access-Control-Allow-Headers",
    "Content-Type"
  );

  res.setHeader("Vary", "Origin");

  if (req.method === "OPTIONS") {
    return res.sendStatus(204);
  }

  next();

});


// =====================================
// FIREBASE ADMIN CONFIGURATION
// =====================================

try {

  const serviceAccountJson =
    process.env.FIREBASE_SERVICE_ACCOUNT;

  if (!serviceAccountJson) {
    throw new Error(
      "FIREBASE_SERVICE_ACCOUNT is missing"
    );
  }

  const serviceAccount =
    JSON.parse(serviceAccountJson);

  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount)
  });

} catch (error) {

  console.error(
    "Firebase Initialization Error:",
    error.message
  );

  throw error;

}

const db = admin.firestore();


// =====================================
// TELEGRAM VERIFICATION
// =====================================

function verifyTelegramWebAppData(initData) {

  const botToken = process.env.BOT_TOKEN;

  if (!botToken || !initData) {
    return null;
  }

  try {

    const params = new URLSearchParams(initData);

    const hash = params.get("hash");

    if (!hash || !/^[a-f0-9]{64}$/i.test(hash)) {
      return null;
    }

    params.delete("hash");

    const authDate = Number(
      params.get("auth_date")
    );

    if (!Number.isFinite(authDate)) {
      return null;
    }

    // Reject data older than 24 hours
    const currentTime = Math.floor(
      Date.now() / 1000
    );

    if (
      authDate > currentTime + 60 ||
      currentTime - authDate > 86400
    ) {
      return null;
    }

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

    const originalBuffer = Buffer.from(
      hash,
      "hex"
    );

    const calculatedBuffer = Buffer.from(
      calculatedHash,
      "hex"
    );

    if (
      originalBuffer.length !== calculatedBuffer.length ||
      !crypto.timingSafeEqual(
        originalBuffer,
        calculatedBuffer
      )
    ) {
      return null;
    }

    const userData = params.get("user");

    if (!userData) {
      return null;
    }

    return JSON.parse(userData);

  } catch (error) {

    console.error(
      "Telegram Verification Error:",
      error.message
    );

    return null;

  }

}


// =====================================
// HOME ROUTE
// =====================================

app.get("/", (req, res) => {

  res.json({

    success: true,

    message: "BD REWARD Backend is running!"

  });

});


// =====================================
// HEALTH CHECK
// =====================================

app.get("/health", (req, res) => {

  res.json({

    success: true,

    status: "OK",

    project: "BD REWARD"

  });

});


// =====================================
// FIREBASE CONNECTION TEST
// =====================================

app.get("/firebase-test", async (req, res) => {

  try {

    await db.collection("connection_test").add({

      message: "BD REWARD Firebase Connected",

      createdAt:
        admin.firestore.FieldValue.serverTimestamp()

    });

    res.json({

      success: true,

      message: "Firebase Firestore Connected!"

    });

  } catch (error) {

    console.error(
      "Firebase Error:",
      error
    );

    res.status(500).json({

      success: false,

      message: "Firebase connection failed"

    });

  }

});


// =====================================
// TELEGRAM AUTHENTICATION
// =====================================

app.post("/auth/telegram", async (req, res) => {

  try {

    console.log(
      "Telegram Auth Request Received"
    );

    const initData = req.body?.initData;

    if (!initData) {

      return res.status(400).json({

        success: false,

        message: "Telegram initData is missing"

      });

    }

    const user = verifyTelegramWebAppData(
      initData
    );

    if (!user) {

      return res.status(401).json({

        success: false,

        message: "Invalid or expired Telegram authentication"

      });

    }

    if (!user.id) {

      return res.status(401).json({

        success: false,

        message: "Invalid Telegram user"

      });

    }

    console.log(
      "Telegram User Verified:",
      user.id
    );

    const customToken = await admin.auth().createCustomToken(
  String(user.id)
);

return res.json({
  success: true,
  message: "Telegram authentication successful",
  customToken: customToken,
  user: {
    id: user.id,
    first_name: user.first_name || "",
    username: user.username || ""
  }
});

  } catch (error) {

    console.error(
      "Telegram Auth Error:",
      error
    );

    return res.status(500).json({

      success: false,

      message: "Internal server error"

    });

  }

});


// =====================================
// SERVER START
// =====================================

const PORT = process.env.PORT || 3000;

app.listen(PORT, "0.0.0.0", () => {

  console.log(
    `BD REWARD Backend running on port ${PORT}`
  );

});
