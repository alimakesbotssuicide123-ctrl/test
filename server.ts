import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';
import { parseStrictAiJson } from './src/lib/aiSchema.ts';
import type { IssueType, Language } from './src/types/report.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ALLOWED_ISSUE_TYPES = new Set<IssueType>([
  'litter',
  'oil_sheen',
  'damaged_trees',
  'vehicle_tracks',
  'healthy_regrowth',
]);

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      timeout: 10000,
      headers: { 'User-Agent': 'aistudio-build' },
    },
  });
}

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => {
      reject(new Error('AI request timed out'));
    }, ms);
    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (err) => {
        clearTimeout(timer);
        reject(err);
      }
    );
  });
}

async function createApp() {
  const app = express();
  app.use(express.json({ limit: '8mb' }));

  app.post('/api/analyze-report', async (req, res) => {
    try {
      const body = req.body as {
        imageBase64?: unknown;
        mimeType?: unknown;
        issueType?: unknown;
        note?: unknown;
        language?: unknown;
      };

      const imageBase64 =
        typeof body.imageBase64 === 'string' ? body.imageBase64.trim() : '';
      const mimeType =
        typeof body.mimeType === 'string' && body.mimeType.startsWith('image/')
          ? body.mimeType
          : 'image/jpeg';
      const issueType: IssueType =
        typeof body.issueType === 'string' &&
        ALLOWED_ISSUE_TYPES.has(body.issueType as IssueType)
          ? (body.issueType as IssueType)
          : 'litter';
      const note = typeof body.note === 'string' ? body.note.trim().slice(0, 600) : '';
      const language: Language = body.language === 'ar' ? 'ar' : 'en';

      if (!imageBase64) {
        res.status(400).json({ error: 'Photo data is required.' });
        return;
      }

      const ai = getGeminiClient();
      if (!ai) {
        res.status(503).json({ error: 'Gemini API is not configured.' });
        return;
      }

      const targetLanguageName = language === 'ar' ? 'Arabic' : 'English';
      const systemInstruction = [
        'You are an environmental field triage assistant for Mangrove Watch in Al Dhafra, Abu Dhabi, UAE.',
        'Inspect the submitted coastal photo and optional visitor note.',
        `Write "issue", "summary", and "suggestedAction" strictly in ${targetLanguageName}.`,
        'Keep "summary" to 1-2 clear, practical sentences and "suggestedAction" to 1 concrete, safe next step for visitors or local responders.',
        'Keep "severity" strictly one of "low", "medium", or "high" (always lowercase English enum).',
        'Return strict JSON only matching {"issue":"","severity":"low|medium|high","summary":"","suggestedAction":""}.',
      ].join(' ');

      const userPrompt = [
        `Selected category: ${issueType}.`,
        note ? `Visitor note: ${note}` : 'No additional visitor note provided.',
        `Respond in ${targetLanguageName} with strict JSON only.`,
      ].join('\n');

      const interaction = await withTimeout(
        ai.interactions.create({
          model: 'gemini-4-hydrogen',
          system_instruction: systemInstruction,
          input: [
            {
              type: 'image',
              mime_type: mimeType,
              data: imageBase64,
            },
            {
              type: 'text',
              text: userPrompt,
            },
          ],
          generation_config: {
            thinking_level: 'low',
          },
          response_format: {
            type: 'text',
            mime_type: 'application/json',
            schema: {
              type: 'object',
              properties: {
                issue: {
                  type: 'string',
                  description: 'Short label for the observed mangrove condition or threat.',
                },
                severity: {
                  type: 'string',
                  enum: ['low', 'medium', 'high'],
                  description: 'Urgency level: low, medium, or high.',
                },
                summary: {
                  type: 'string',
                  description: 'Concise 1-2 sentence summary of what appears in the photo and note.',
                },
                suggestedAction: {
                  type: 'string',
                  description: 'One practical, safe recommended action for the visitor or responders.',
                },
              },
              required: ['issue', 'severity', 'summary', 'suggestedAction'],
            },
          },
          store: false,
        }),
        12000
      );

      const parsed = parseStrictAiJson(interaction.output_text, issueType, language);
      if (!parsed) {
        res.status(502).json({ error: 'Invalid AI response format.' });
        return;
      }

      res.json(parsed);
    } catch (error) {
      console.error('Error in /api/analyze-report:', error);
      res.status(502).json({ error: 'Unable to complete AI analysis.' });
    }
  });

  if (process.env.NODE_ENV === 'production') {
    const distDir = path.resolve(__dirname, 'dist');
    const indexHtml = path.join(distDir, 'index.html');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`Mangrove Watch server listening on port ${port}`);
  });
}

createApp();
