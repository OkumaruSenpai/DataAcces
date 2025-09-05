// index.js
const express = require("express");
const helmet = require("helmet");
const cors = require("cors");
const rateLimit = require("express-rate-limit");

const app = express();
const PORT = process.env.PORT || 3000;
const API_KEY = process.env.API_KEY || "dev123"; // cambia en Railway

// Middlewares
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(rateLimit({ windowMs: 60 * 1000, max: 100 })); // 100 req/min

// Middleware de autenticación por API Key
app.use((req, res, next) => {
  const key = req.header("x-api-key");
  if (!API_KEY || key !== API_KEY) {
    return res.status(401).json({ ok: false, error: "Unauthorized" });
  }
  next();
});

// Almacenamiento en memoria (ejemplo)
const scores = new Map();

// Rutas
app.get("/health", (req, res) => {
  res.json({ ok: true, uptime: process.uptime() });
});

app.post("/score", (req, res) => {
  const { playerId, score } = req.body;
  if (!playerId || typeof score !== "number") {
    return res.status(400).json({ ok: false, error: "Invalid payload" });
  }
  const prev = scores.get(playerId) || 0;
  const best = Math.max(prev, score);
  scores.set(playerId, best);
  res.json({ ok: true, playerId, best });
});

app.get("/leaderboard", (req, res) => {
  const top = [...scores.entries()]
    .map(([playerId, score]) => ({ playerId, score }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 5);
  res.json({ ok: true, data: top });
});

app.listen(PORT, () => console.log(`Servidor en puerto ${PORT}`));
