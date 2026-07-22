import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";
import { createServer as createViteServer } from "vite";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

// Local JSON File sharing persistence registry with ultra-robust in-memory cache and /tmp fallback
import fs from "fs";
import os from "os";

const SHARES_FILE = path.join(os.tmpdir(), "preciouswishes_shares.json");

// In-memory cache to guarantee 100% availability even on stateless/read-only systems
const sharesCache: Record<string, any> = {};

// Seed the cache from the file on startup if available
try {
  if (fs.existsSync(SHARES_FILE)) {
    const data = fs.readFileSync(SHARES_FILE, "utf8");
    const parsed = JSON.parse(data || "{}");
    Object.assign(sharesCache, parsed);
    console.log(`Successfully loaded ${Object.keys(sharesCache).length} active shared cards on startup.`);
  }
} catch (err) {
  console.warn("Failed to load initial shares from file, starting with fresh memory cache:", err);
}

// Helpers to read/write shares
function readShares(): Record<string, any> {
  return { ...sharesCache };
}

function writeShares(shares: Record<string, any>) {
  Object.assign(sharesCache, shares);
  try {
    fs.writeFileSync(SHARES_FILE, JSON.stringify(sharesCache, null, 2), "utf8");
  } catch (err) {
    console.error("Non-fatal: Failed to persist shares file to disk:", err);
  }
}

// API: Save shared card layout and get short sharing ID
app.post("/api/share", (req, res) => {
  const { design } = req.body;
  if (!design) {
    return res.status(400).json({ error: "Card design data is required." });
  }

  const shares = readShares();
  
  // Generate unique 6-character code
  let shortId = "";
  const chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  for (let i = 0; i < 6; i++) {
    shortId += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  // Guarantee uniqueness
  while (shares[shortId]) {
    shortId = "";
    for (let i = 0; i < 6; i++) {
      shortId += chars.charAt(Math.floor(Math.random() * chars.length));
    }
  }

  shares[shortId] = design;
  writeShares(shares);

  return res.json({ id: shortId });
});

// API: Retrieve shared card layout by short ID
app.get("/api/share/:id", (req, res) => {
  const { id } = req.params;
  const shares = readShares();
  const design = shares[id];

  if (!design) {
    return res.status(404).json({ error: "Shared card layout not found." });
  }

  return res.json({ design });
});

// Initialize Gemini API Client
let ai: GoogleGenAI | null = null;
const apiKey = process.env.GEMINI_API_KEY;

if (apiKey) {
  try {
    ai = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
    console.log("Gemini API Client initialized successfully.");
  } catch (err) {
    console.error("Failed to initialize Gemini API Client:", err);
  }
} else {
  console.log("No GEMINI_API_KEY environment variable found. Falling back to local offline wish assistant.");
}

// API: Generate AI Wish (Secure, server-side Proxy)
app.post("/api/generate-wish", async (req, res) => {
  const { occasion, recipient, senderName, vibe, extraDetails } = req.body;

  if (!occasion || !recipient) {
    return res.status(400).json({ error: "Occasion and recipient are required parameters." });
  }

  // Pre-configured offline templates in case Gemini is not available
  const offlineTemplates: Record<string, Record<string, string[]>> = {
    birthday: {
      warm: [
        `Dear ${recipient}, Wishing you a day filled with laughter, love, and endless joy. Happy Birthday! - ${senderName || "Warmly"}`,
        `Happy Birthday ${recipient}! May this next year of life be even more beautiful and rewarding than the last.`
      ],
      funny: [
        `Happy Birthday, ${recipient}! Statistics show that people who have more birthdays live the longest. So hang in there! - ${senderName || "Your friend"}`,
        `Dear ${recipient}, another year older, but definitely not wiser! Have an amazing birthday bash!`
      ],
      poetic: [
        `To ${recipient}, as the sun rounds another year of your light, may your skies be soft, your path be bright, and your heart be ever-renewed. Happy Birthday.`,
      ],
      cute: [
        `Happy Birthday to my favorite person, ${recipient}! Sending you the biggest hugs and wishes! 🎂🎈`
      ],
      professional: [
        `Dear ${recipient}, Wishing you a wonderful birthday and a prosperous year ahead. Best regards, ${senderName || "Sincerely"}`
      ]
    },
    wedding: {
      warm: [`Congratulations ${recipient}! Wishing you both a lifetime of love, laughter, and beautiful memories.`],
      poetic: [`May your love grow deeper with each passing season. Warmest congratulations on your wedding!`],
      funny: [`Congrats ${recipient}! Thanks for inviting us to eat free cake while celebrating your love!`],
      cute: [`So happy to celebrate your love story! Congratulations! 💕`],
      professional: [`Warmest congratulations to you both on your marriage. Wishing you all the best in your journey together.`]
    }
  };

  // Safe fallback retriever
  const getOfflineWishes = (occ: string, vb: string) => {
    const defaultOccasion = offlineTemplates[occ] || offlineTemplates.birthday;
    return defaultOccasion[vb] || defaultOccasion.warm || [`Wishing you the very best on this special day!`];
  };

  if (!ai) {
    return res.json({
      wishes: getOfflineWishes(occasion, vibe || "warm"),
      info: "Offline wish database loaded."
    });
  }

  try {
    const prompt = `Write 3 distinct greeting card wish alternative messages.
Occasion: ${occasion}
Recipient: ${recipient}
Sender: ${senderName || "Anonymous"}
Desired Vibe: ${vibe || "warm, deep and affectionate"}
Specific Context/Details to include: ${extraDetails || "None provided"}

Requirements:
- Keep them compact, ready to fit on a printable greeting card (approx 20-60 words each).
- Make them sound beautiful, natural, and emotionally evocative corresponding to the requested vibe.
- List distinct choices. Output exclusively in a JSON format matching the schema requested. Do not include markdown wraps or anything else than legal JSON.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            wishes: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Array of exactly 3 different greeting card wish options"
            }
          },
          required: ["wishes"]
        }
      }
    });

    const jsonText = response.text || "";
    const result = JSON.parse(jsonText.trim());
    return res.json({
      wishes: result.wishes,
      info: "AI content generated securely server-side."
    });
  } catch (err: any) {
    console.error("Gemini invocation failed:", err);
    return res.json({
      wishes: getOfflineWishes(occasion, vibe || "warm"),
      info: `Fallback wishes activated (AI service encountered an issue: ${err.message})`
    });
  }
});

// Vite integration & Startup Command
async function run() {
  if (process.env.NODE_ENV !== "production" && !process.env.VERCEL) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  if (!process.env.VERCEL) {
    app.listen(PORT, "0.0.0.0", () => {
      console.log(`PreciousWishes express server active on http://0.0.0.0:${PORT}`);
    });
  } else {
    console.log("[Server Starter] Serverless execution environment detected. Exporting app handler.");
  }
}

run();

export default app;
