import express, { Request, Response } from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import "dotenv/config";
import mongoose from "mongoose";
import { v2 as cloudinary } from "cloudinary";

import myUserRoute from "./routes/MyUserRoute";
import authRoute from "./routes/auth";
import myRestaurantRoute from "./routes/MyRestaurantRoute";
import restaurantRoute from "./routes/RestaurantRoute";
import orderRoute from "./routes/OrderRoute";
import analyticsRoute from "./routes/AnalyticsRoute";

const MONGODB_URI =
  process.env.MONGODB_URI || process.env.MONGODB_CONNECTION_STRING;

if (!MONGODB_URI) {
  throw new Error("Missing MONGODB_URI in the environment settings.");
}

mongoose
  .connect(MONGODB_URI)
  .then(() => console.log("Connected to database!"))
  .catch((error: unknown) => {
    console.error("Database connection failed:", error);
  });

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const app = express();
const serverStartTime = Date.now();

app.use(
  cors({
    origin: [
      process.env.FRONTEND_URL,
      "http://localhost:5173",
      "http://localhost:3000",
      "https://mern-food-ordering.netlify.app",
      "https://mern-food-ordering-hnql.onrender.com",
    ].filter((origin): origin is string => Boolean(origin)),
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
    allowedHeaders: [
      "Content-Type",
      "Authorization",
      "Cookie",
      "X-Requested-With",
    ],
  })
);

app.use(cookieParser());

// Keep this before express.json() for the payment webhook.
app.use("/api/order/checkout/webhook", express.raw({ type: "*/*" }));
app.use(express.json());

app.get("/", (_req: Request, res: Response) => {
  res.send(
    "<h1>🍔aB FooDs Food Ordering Backend is Running!</h1>" +
      "<p>Welcome to the API server. See " +
      "<a href='https://github.com/arnobt78/MERN-Food-Ordering--React-FullStack'>" +
      "project docs</a> for usage.</p>"
  );
});

const healthHandler = (_req: Request, res: Response) => {
  const uptime = Math.floor((Date.now() - serverStartTime) / 1000);

  res.json({
    message: "health OK!",
    uptime,
    timestamp: new Date().toISOString(),
    serverStartTime: new Date(serverStartTime).toISOString(),
  });
};

app.get("/health", healthHandler);
app.get("/api/health", healthHandler);

app.use("/api/auth", authRoute);
app.use("/api/my/user", myUserRoute);
app.use("/api/my/restaurant", myRestaurantRoute);
app.use("/api/restaurant", restaurantRoute);
app.use("/api/order", orderRoute);
app.use("/api/business-insights", analyticsRoute);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server started on port ${PORT}`);
});