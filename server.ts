import express from "express";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";
import { createServer as createViteServer } from "vite";
import nodemailer from "nodemailer";
import pg from "pg";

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

// Supabase / Postgres Database Connection Pool Setup
let pool: pg.Pool | null = null;
const dbUrl = process.env.DATABASE_URL || process.env.POSTGRES_URL || process.env.SUPABASE_DATABASE_URL;

if (dbUrl) {
  try {
    pool = new pg.Pool({
      connectionString: dbUrl,
      ssl: {
        rejectUnauthorized: false
      }
    });
    console.log("[DB Client] Dedicated database URL detected. Initializing Postgres pool...");
    
    // Automatically create database table if it doesn't exist
    pool.query(`
      CREATE TABLE IF NOT EXISTS schedules (
        id VARCHAR(100) PRIMARY KEY,
        recipient_email TEXT NOT NULL,
        sender_name TEXT,
        sender_email TEXT,
        subject TEXT,
        scheduled_time VARCHAR(100) NOT NULL,
        card_data_url TEXT,
        card_design TEXT,
        status VARCHAR(50) DEFAULT 'pending',
        created_at VARCHAR(100)
      );
    `).then(() => {
      console.log("[DB Client] Verification success: 'schedules' table is ready in Postgres/Supabase!");
    }).catch(err => {
      console.error("[DB Client] Error verifying database tables on start:", err);
    });
  } catch (err) {
    console.error("[DB Client] Failed to create Postgres pool connection:", err);
  }
} else {
  console.log("[DB Client] No Postgres database URL detected. Defaulting to local file JSON storage ('data/schedules.json').");
}

// Unified Database Helpers
async function fetchAllSchedules(): Promise<any[]> {
  if (pool) {
    try {
      const result = await pool.query("SELECT * FROM schedules ORDER BY created_at DESC");
      return result.rows.map(row => ({
        id: row.id,
        recipientEmail: row.recipient_email,
        senderName: row.sender_name,
        senderEmail: row.sender_email,
        subject: row.subject,
        scheduledTime: row.scheduled_time,
        cardDataUrl: row.card_data_url,
        cardDesign: row.card_design ? JSON.parse(row.card_design) : null,
        status: row.status,
        createdAt: row.created_at
      }));
    } catch (err) {
      console.error("[DB Client] Error loading schedules from Postgres:", err);
      return [];
    }
  } else {
    return loadSchedules();
  }
}

async function createNewSchedule(item: any): Promise<boolean> {
  if (pool) {
    try {
      await pool.query(
        `INSERT INTO schedules 
         (id, recipient_email, sender_name, sender_email, subject, scheduled_time, card_data_url, card_design, status, created_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
        [
          item.id,
          item.recipientEmail,
          item.senderName,
          item.senderEmail,
          item.subject,
          item.scheduledTime,
          item.cardDataUrl,
          item.cardDesign ? JSON.stringify(item.cardDesign) : null,
          item.status,
          item.createdAt
        ]
      );
      return true;
    } catch (err) {
      console.error("[DB Client] Error inserting schedule in Postgres:", err);
      return false;
    }
  } else {
    const db = loadSchedules();
    db.push(item);
    saveSchedules(db);
    return true;
  }
}

async function updateScheduleStatus(id: string, status: string): Promise<any | null> {
  if (pool) {
    try {
      const result = await pool.query(
        "UPDATE schedules SET status = $1 WHERE id = $2 RETURNING *",
        [status, id]
      );
      if (result.rows.length === 0) return null;
      const row = result.rows[0];
      return {
        id: row.id,
        recipientEmail: row.recipient_email,
        senderName: row.sender_name,
        senderEmail: row.sender_email,
        subject: row.subject,
        scheduledTime: row.scheduled_time,
        cardDataUrl: row.card_data_url,
        cardDesign: row.card_design ? JSON.parse(row.card_design) : null,
        status: row.status,
        createdAt: row.created_at
      };
    } catch (err) {
      console.error("[DB Client] Error updating status in Postgres:", err);
      return null;
    }
  } else {
    const db = loadSchedules();
    const itemIndex = db.findIndex((x: any) => x.id === id);
    if (itemIndex === -1) return null;
    db[itemIndex].status = status;
    saveSchedules(db);
    return db[itemIndex];
  }
}

async function deleteSchedule(id: string): Promise<boolean> {
  if (pool) {
    try {
      const result = await pool.query("DELETE FROM schedules WHERE id = $1 RETURNING *", [id]);
      return result.rows.length > 0;
    } catch (err) {
      console.error("[DB Client] Error deleting from Postgres:", err);
      return false;
    }
  } else {
    const db = loadSchedules();
    const filtered = db.filter((x: any) => x.id !== id);
    if (filtered.length === db.length) return false;
    saveSchedules(filtered);
    return true;
  }
}

async function sendGreetingEmail(item: any) {
  console.log(`[Mail Dispatcher] Automated server dispatch is disabled. E-card schedule tracking entry updated: ${item.id} -> recipient: ${item.recipientEmail}`);
  return true;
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
app.get("/api/schedules", async (req, res) => {
  const db = await fetchAllSchedules();
  res.json(db);
});

// POST schedule
app.post("/api/schedule", async (req, res) => {
  const { recipientEmail, senderName, senderEmail, subject, scheduledTime, cardDataUrl, cardDesign } = req.body;

  if (!recipientEmail || !scheduledTime) {
    return res.status(400).json({ error: "Recipient email and scheduled execution time are required." });
  }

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

  const success = await createNewSchedule(newItem);
  if (success) {
    return res.json({ success: true, schedule: newItem });
  } else {
    return res.status(500).json({ error: "Failed to create scheduled card." });
  }
});

// POST simulate execution
app.post("/api/schedule/:id/simulate-send", async (req, res) => {
  const { id } = req.params;
  const updatedItem = await updateScheduleStatus(id, "sent");

  if (!updatedItem) {
    return res.status(404).json({ error: "Scheduled greeting card not found." });
  }

  // Trigger real email dispatch asynchronously in background
  sendGreetingEmail(updatedItem);

  return res.json({ success: true, updated: updatedItem });
});

// DELETE schedule (cancel)
app.post("/api/schedule/:id/cancel", async (req, res) => {
  const { id } = req.params;
  const deleted = await deleteSchedule(id);

  if (!deleted) {
    return res.status(404).json({ error: "Scheduled greeting card not found." });
  }

  return res.json({ success: true, message: "Schedule cancelled." });
});

// GET automated Dispatch Info (Server dispatch is disabled)
app.get("/api/cron/dispatch", async (req, res) => {
  return res.json({
    success: true,
    message: "Automated server-side email dispatch is disabled. Emails are composed and sent locally using the user mail client or calendar reminder system."
  });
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
