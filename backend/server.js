
const path = require("path");

require("dotenv").config({
  path: path.join(
    process.env.USERPROFILE || process.env.HOME,
    ".stackguide-secrets",
    ".env"
  ),
});

const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");

const app = express();

app.use(cors());
app.use(express.json({ limit: "1mb" }));

app.get("/", (req, res) => {
  res.json({
    message: "StackGuide API is running!",
  });
});

// Authentication routes
app.use("/api/auth", require("./routes/authRoutes"));

// Protected application routes
app.use("/api/projects", require("./routes/projectRoutes"));
app.use("/api/documents", require("./routes/documentRoutes"));

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET is missing from the environment file.");
    }

    await connectDB();

    app.listen(PORT, () => {
      console.log(`StackGuide server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();
