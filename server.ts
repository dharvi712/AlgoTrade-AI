import express from "express";
import { createServer as createViteServer } from "vite";
import yahooFinance from 'yahoo-finance2';
import dotenv from 'dotenv';

dotenv.config();

const app = express();

async function setupApp() {
  app.use(express.json());

  // API Routes
  app.get("/api/stock/:symbol", async (req, res) => {
    try {
      const { symbol } = req.params;
      const quote = await yahooFinance.quote(symbol);
      res.json(quote);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch stock data" });
    }
  });

  app.get("/api/history/:symbol", async (req, res) => {
    try {
      const { symbol } = req.params;
      const { period1, period2 } = req.query;
      
      const queryOptions = {
        period1: period1 as string || '2023-01-01',
        interval: '1d' as any,
      };
      
      const history = await yahooFinance.historical(symbol, queryOptions);
      res.json(history);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch historical data" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static("dist"));
  }

  return app;
}

// For local development
if (process.env.NODE_ENV !== "production" || !process.env.VERCEL) {
  const PORT = 3000;
  setupApp().then((serverApp) => {
    serverApp.listen(PORT, "0.0.0.0", () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  });
}

export default app;
export { setupApp };
