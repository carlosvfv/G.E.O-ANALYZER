
import express from 'express';
import cors from 'cors';
import axios from 'axios';
import { JSDOM } from 'jsdom';
import dotenv from 'dotenv';

// Config
dotenv.config();
const app = express();
app.use(cors());
app.use(express.json());

const PORT = 3000;
const DEEPSEEK_API_KEY = process.env.DEEPSEEK_API_KEY;

// DeepSeek API Helper
async function callDeepSeek(messages) {
  if (!DEEPSEEK_API_KEY) throw new Error("Missing DEEPSEEK_API_KEY");

  const response = await axios.post(
    'https://api.deepseek.com/chat/completions',
    {
      model: "deepseek-chat",
      messages: messages,
      temperature: 0.7
    },
    {
      headers: {
        'Authorization': `Bearer ${DEEPSEEK_API_KEY}`,
        'Content-Type': 'application/json'
      },
      timeout: 60000 // 60s timeout for analysis
    }
  );
  return response.data.choices[0].message.content;
}


// Helper to validate URL
function isValidUrl(string) {
  try {
    const url = new URL(string);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch (_) {
    return false;
  }
}

app.post('/analyze', async (req, res) => {
  try {
    const { url } = req.body;
    if (!url) return res.status(400).json({ error: 'URL required' });

    if (!isValidUrl(url)) {
      return res.status(400).json({ error: 'Invalid URL. Please provide a full URL (e.g., https://example.com)' });
    }

    console.log(`🔍 Analyzing: ${url}`);

    // 1. Get real content
    let title = 'Analyzed Site';
    let pageContent = '';
    try {
      const response = await axios.get(url, {
        headers: { 'User-Agent': 'Mozilla/5.0 (compatible; GEO-Ranker-Bot/1.0)' },
        timeout: 8000
      });
      const dom = new JSDOM(response.data);
      title = dom.window.document.title;

      // Extract text content and clean it up
      pageContent = dom.window.document.body.textContent
        .replace(/\s+/g, ' ')
        .replace(/<script\b[^>]*>([\s\S]*?)<\/script>/gim, "")
        .replace(/<style\b[^>]*>([\s\S]*?)<\/style>/gim, "")
        .trim()
        .substring(0, 4000); // Send up to 4000 chars to DeepSeek

    } catch (e) {
      console.log('Scraping failed:', e.message);
      return res.status(500).json({ error: 'Could not access the website. Make sure the URL is correct and public.' });
    }

    // 2. DeepSeek Analysis
    try {
      console.log('🤖 Asking DeepSeek to analyze content...');

      if (!DEEPSEEK_API_KEY) {
        throw new Error("No DeepSeek Key Configured");
      }

      const prompt = `
        Act as a Senior SEO and Generative Engine Optimization (GEO) Specialist.
        Analyze the following website content for its visibility in AI Search Engines (Gemini, ChatGPT, Perplexity).

        Website URL: ${url}
        Page Title: ${title}
        Page Content: "${pageContent}"

        Return a valid JSON object (NO markdown formatting, just the raw JSON) with this exact structure:
        {
          "score": number (0-100),
          "metrics": {
            "aiReadability": number (0-100),
            "semanticClarity": number (0-100),
            "schemaPresence": number (0-100),
            "citationAuthority": number (0-100)
          },
          "platforms": {
            "gemini": number (0-100),
            "chatgpt": number (0-100),
            "perplexity": number (0-100)
          },
          "tips": [
            { "status": "success", "text": "Something the site does well" },
            { "status": "warning", "text": "Something to improve" },
            { "status": "error", "text": "A critical issue for AI visibility" }
          ]
        }
      `;

      const content = await callDeepSeek([
        { role: "system", content: "You are a specialized GEO/SEO analysis bot. You only respond with valid JSON." },
        { role: "user", content: prompt }
      ]);

      const jsonStr = content.replace(/```json/g, '').replace(/```/g, '').trim();
      const analysis = JSON.parse(jsonStr);
      return res.json({ ...analysis, url });

    } catch (apiError) {
      console.warn('⚠️ DeepSeek API Failed:', apiError.message);
      return res.status(500).json({ error: 'AI Analysis failed. Please try again later.' });
    }

  } catch (error) {
    console.error('Critical Error:', error.message);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

app.post('/fix', async (req, res) => {
  try {
    const { issue, context } = req.body;

    console.log(`🔧 Generating fix for: ${issue}`);

    const prompt = `
      Act as a Senior Web Developer.
      Generate a specific code solution for this issue found on a website:
      
      Issue: "${issue}"
      Context: "${context}"

      Provide ONLY the code block (HTML, CSS, JS, or JSON-LD) required to fix this. 
      Do not include explanations, just the code. 
      If it's a schema issue, provide the specific JSON-LD markup.
    `;

    const code = await callDeepSeek([
      { role: "system", content: "You are a Senior Web Developer." },
      { role: "user", content: prompt }
    ]);

    const cleanCode = code.replace(/```(html|json|css|javascript)?/g, '').replace(/```/g, '').trim();
    res.json({ code: cleanCode });

  } catch (error) {
    console.error('Fix Generation Error:', error.message);
    res.status(500).json({ error: 'Failed to generate fix.' });
  }
});

app.listen(PORT, () => {
  console.log(`🚀 GEO Ranker Server running on http://localhost:${PORT}`);
});
