import express from "express";
import "dotenv/config";
import { connectDB, disconnectDB } from "./config/db.js";

// Route Imports
import movieRouter from "./routes/movieRoutes.js";
import authRouter from "./routes/authRoutes.js";
import watchlistRouter from "./routes/watchlistRoutes.js";

connectDB();

const app = express();

// Body parsing middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/movies", movieRouter);
app.use("/auth", authRouter);
app.use("/watchlist", watchlistRouter);

const PORT = 5001;
const server = app.listen(PORT, () => {
  console.log(`Server running on PORT ${PORT}`);
});

// Handle unhandled promise rejections (e.g., database connection errors)
process.on("unhandledRejection", (err) => {
  console.error("Unhandled Rejection:", err);
  server.close(async () => {
    await disconnectDB();
    process.exit(1);
  });
});

// Handle uncaught exceptions
process.on("uncaughtException", async (err) => {
  console.error("Uncaught Exception:", err);
  await disconnectDB();
  process.exit(1);
});

// Graceful shutdown
process.on("SIGTERM", async () => {
  console.log("SIGTERM received, shutting down gracefully");
  server.close(async () => {
    await disconnectDB();
    process.exit(0);
  });
});
