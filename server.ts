import express from "express";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";
import { createServer as createViteServer } from "vite";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

// Store scheduled greetings in data folder
const dataDir = path.join(process.cwd(), "data");
const dbPath = path.join(dataDir, "schedules.json");

if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

function loadSchedules() {
  try {
    if (fs.existsSync(dbPath)) {
      const data = fs.readFileSync(dbPath, "utf-8");
      return JSON.parse(data);
    }
  } catch (e) {
    console.error("Failed to load schedules database", e);
  }
  return [];
}

function saveSchedules(schedules: any[]) {
  try {
    fs.writeFileSync(dbPath, JSON.stringify(schedules, null, 2), "utf-8");
  } catch (e) {
    console.error("Failed to save schedules database", e);
  }
}

// Initialize Gemini API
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

// API: Generate AI Wish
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

// GET schedules
app.get("/api/schedules", (req, res) => {
  const db = loadSchedules();
  res.json(db);
});

// POST schedule
app.post("/api/schedule", (req, res) => {
  const { recipientEmail, senderName, senderEmail, subject, scheduledTime, cardDataUrl, cardDesign } = req.body;

  if (!recipientEmail || !scheduledTime) {
    return res.status(400).json({ error: "Recipient email and scheduled execution time are required." });
  }

  const db = loadSchedules();
  const newItem = {
    id: "sc_" + Math.random().toString(36).substring(2, 11),
    recipientEmail,
    senderName: senderName || "Someone Special",
    senderEmail: senderEmail || "preciouswishes@google-aistudio-build.app",
    subject: subject || "A Gorgeous Greeting Card for You! ✨",
    scheduledTime,
    cardDataUrl,
    cardDesign,
    status: "pending",
    createdAt: new Date().toISOString()
  };

  db.push(newItem);
  saveSchedules(db);

  return res.json({ success: true, schedule: newItem });
});

// POST simulate execution
app.post("/api/schedule/:id/simulate-send", (req, res) => {
  const { id } = req.params;
  const db = loadSchedules();
  const itemIndex = db.findIndex((x: any) => x.id === id);

  if (itemIndex === -1) {
    return res.status(404).json({ error: "Scheduled greeting card not found." });
  }

  db[itemIndex].status = "sent";
  saveSchedules(db);

  return res.json({ success: true, updated: db[itemIndex] });
});

// DELETE schedule
app.post("/api/schedule/:id/cancel", (req, res) => {
  const { id } = req.params;
  const db = loadSchedules();
  const filtered = db.filter((x: any) => x.id !== id);

  if (filtered.length === db.length) {
    return res.status(404).json({ error: "Scheduled greeting card not found." });
  }

  saveSchedules(filtered);
  return res.json({ success: true, message: "Schedule cancelled." });
});

// Background simulation ticker to auto-dispatch "sent" is simple:
setInterval(() => {
  try {
    const db = loadSchedules();
    let changed = false;
    const now = new Date();
    
    db.forEach((item: any) => {
      if (item.status === "pending" && new Date(item.scheduledTime) <= now) {
        item.status = "sent";
        changed = true;
        console.log(`[Auto-Dispatcher] Sent scheduled card ${item.id} to ${item.recipientEmail}`);
      }
    });

    if (changed) {
      saveSchedules(db);
    }
  } catch (err) {
    // Slurp quietly
  }
}, 15000); // Check every 15 seconds

// Vite integration
async function run() {
  if (process.env.NODE_ENV !== "production") {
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

    app.listen(PORT, "0.0.0.0", () => {
      console.log(`PreciousWishes express server active on http://0.0.0.0:${PORT}`);
    });
}

run();
