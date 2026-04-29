const express = require("express");
const cors = require("cors");
const optimizeRoutes = require("./src/routes/optimize");

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({ origin: "http://localhost:5173" }));
app.use(express.json());

// Health check
app.get("/", (req, res) => {
  res.json({
    message: "🚚 Smart Delivery Route Optimizer API",
    version: "1.0.0",
    endpoints: [
      "POST /api/optimize",
      "GET  /api/sample-locations",
    ],
  });
});

// Routes
app.use("/api", optimizeRoutes);

// Global error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: "Something went wrong!" });
});

app.listen(PORT, () => {
  console.log(`\n🚀 Server running at http://localhost:${PORT}`);
  console.log(`📦 Route optimizer ready — Greedy + DP algorithms loaded\n`);
});
