
import express from "express";
import admin from "firebase-admin";

const app = express();

app.use(express.json());

const serviceAccountJson = process.env.FIREBASE_SERVICE_ACCOUNT;

if (!serviceAccountJson) {
  throw new Error("FIREBASE_SERVICE_ACCOUNT is missing");
}

const serviceAccount = JSON.parse(serviceAccountJson);

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

const db = admin.firestore();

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

app.listen(process.env.PORT || 3000, "0.0.0.0", () => {
  console.log("BD REWARD Backend is running");
});
