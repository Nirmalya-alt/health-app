import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import fs from "fs/promises";
import { fileURLToPath } from "url";
import { predictRisk, trainModels, evaluateModels } from "./src/lib/ml";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Routes
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
  });

  app.post("/api/predict", (req, res) => {
    try {
      const data = req.body;
      const result = predictRisk(data);
      res.json(result);
    } catch (error) {
      console.error('Prediction error:', error);
      res.status(500).json({ error: "Prediction failed" });
    }
  });

  app.get("/api/evaluate", (req, res) => {
    try {
      const evaluation = evaluateModels();
      res.json(evaluation);
    } catch (error) {
      console.error('Evaluation error:', error);
      res.status(500).json({ error: "Evaluation failed" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    console.log('Starting Vite in middleware mode (HMR disabled)...');
    const vite = await createViteServer({
      server: { 
        middlewareMode: true,
        hmr: false
      },
      appType: "spa",
    });
    app.use(vite.middlewares);

    app.get('*', async (req, res, next) => {
      const url = req.originalUrl;
      try {
        // 1. Read index.html
        let template = await fs.readFile(path.resolve(__dirname, 'index.html'), 'utf-8');

        // 2. Apply Vite HTML transforms
        template = await vite.transformIndexHtml(url, template);

        // 3. Send the rendered HTML
        res.status(200).set({ 'Content-Type': 'text/html' }).end(template);
      } catch (e) {
        vite.ssrFixStacktrace(e as Error);
        next(e);
      }
    });
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`>>> HeartPulse AI Server running on http://0.0.0.0:${PORT}`);
    // Train models after server starts
    try {
      console.log('Training models...');
      trainModels();
      console.log('Models trained successfully');
    } catch (error) {
      console.error('Failed to train models:', error);
    }
  });
}

startServer();
