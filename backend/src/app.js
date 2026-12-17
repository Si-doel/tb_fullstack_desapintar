import express from "express";
import cors from "cors";
import "dotenv/config";

import authRoutes from "./routes/authRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import profilRoutes from "./routes/profilRoutes.js";

const app = express();

app.use(cors());
app.use(express.json());

// API utama
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "BaleDesa Mekarwangi API is running",
  });
});

// Auth API
app.use("/api/auth", authRoutes);

// Admin API
app.use("/api/admin", adminRoutes);

// Profil API
app.use("/api/profil", profilRoutes);

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`BaleDesa API running on port ${PORT}`);
});
