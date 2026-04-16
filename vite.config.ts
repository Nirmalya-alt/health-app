import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig, loadEnv} from 'vite';
import { predictRisk, trainModels, evaluateModels } from './src/lib/ml';
import express from 'express';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export default defineConfig(({mode}) => {
  const env = loadEnv(mode, '.', '');
  const GEMINI_API_KEY = env.GEMINI_API_KEY || process.env.GEMINI_API_KEY || '';
  
  if (!GEMINI_API_KEY) {
    console.warn('WARNING: GEMINI_API_KEY is not set in environment or .env file');
  }
  
  // Train models on startup
  trainModels();

  return {
    plugins: [
      react(), 
      tailwindcss(),
      {
        name: 'api-middleware',
        configureServer(server) {
          server.middlewares.use(express.json());
          
          server.middlewares.use((req, res, next) => {
            if (req.url === '/api/health') {
              res.end(JSON.stringify({ status: 'ok', timestamp: new Date().toISOString() }));
            } else if (req.url === '/api/predict' && req.method === 'POST') {
              let body = '';
              req.on('data', chunk => { body += chunk; });
              req.on('end', () => {
                try {
                  const data = JSON.parse(body);
                  const result = predictRisk(data);
                  res.end(JSON.stringify(result));
                } catch (e) {
                  console.error('Prediction API Error:', e);
                  res.statusCode = 500;
                  res.end(JSON.stringify({ error: 'Prediction failed', details: e instanceof Error ? e.message : String(e) }));
                }
              });
            } else if (req.url === '/api/evaluate') {
              try {
                const evaluation = evaluateModels();
                res.end(JSON.stringify(evaluation));
              } catch (e) {
                res.statusCode = 500;
                res.end(JSON.stringify({ error: 'Evaluation failed' }));
              }
            } else {
              next();
            }
          });
        }
      }
    ],
    define: {
      'process.env.GEMINI_API_KEY': JSON.stringify(env.GEMINI_API_KEY),
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      hmr: process.env.DISABLE_HMR !== 'true',
      host: '0.0.0.0',
      port: 3000
    },
  };
});
