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
  const host = process.env.SMTP_HOST;
  const port = parseInt(process.env.SMTP_PORT || "465", 10);
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  const secure = process.env.SMTP_SECURE === "true" || port === 465;
  const fromEmail = process.env.SMTP_FROM_EMAIL || user || "preciouswishes@google-aistudio-build.app";
  const resendApiKey = process.env.RESEND_API_KEY;

  // Prefer Resend API if key is present
  if (resendApiKey) {
    console.log(`[Resend Engine] Dispatching scheduled e-card email for ${item.id} to ${item.recipientEmail}`);
    try {
      const cardDataUrl = item.cardDataUrl;
      let resendAttachments: any[] = [];
      let imageHtml = "";

      if (cardDataUrl && cardDataUrl.startsWith("data:image/")) {
        const base64Data = cardDataUrl.split(",")[1];
        resendAttachments.push({
          filename: "greeting-card.png",
          content: base64Data,
        });
        imageHtml = `
          <div style="margin: 25px 0; text-align: center; padding: 24px; border: 1px dashed #f472b6; background: #fffafb; border-radius: 12px;">
            <p style="margin: 0; font-size: 15px; font-weight: bold; color: #881337;">✨ Your custom-designed digital greeting card is attached!</p>
            <p style="margin: 6px 0 0; font-size: 13px; color: #9f1239; line-height: 1.4;">We have attached a high-resolution file (<strong>greeting-card.png</strong>) to this message so you can experience its beautiful design in pristine original quality.</p>
          </div>
        `;
      } else {
        imageHtml = `
          <div style="margin: 25px 0; padding: 25px; background: #fffcfc; border-radius: 12px; border: 1px dashed #ffd1dc; text-align: center; color: #b86b7c;">
            (Greeting card attachment ready below)
          </div>
        `;
      }

      // If domain isn't verified, Resend requires sender to be onboarding@resend.dev,
      // but if the user has a production verified domain, they can customize it in SMTP_FROM_EMAIL
      const resendFrom = process.env.SMTP_FROM_EMAIL || "onboarding@resend.dev";
      const senderDisplayName = item.senderName || "PreciousWishes";

      const requestBody: any = {
        from: `PreciousWishes <${resendFrom}>`,
        to: [item.recipientEmail],
        reply_to: item.senderEmail || undefined,
        subject: item.subject || "A Gorgeous Greeting Card is waiting for you! ✨",
        html: `
          <!DOCTYPE html>
          <html>
          <head>
            <meta charset="utf-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <style>
              body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; background-color: #fffdfa; color: #4b2a33; margin: 0; padding: 20px; }
              .container { max-width: 600px; margin: 0 auto; background: #ffffff; border-radius: 20px; border: 1px solid #fce8ec; overflow: hidden; box-shadow: 0 6px 18px rgba(228,113,113,0.06); }
              .header { background: linear-gradient(135deg, #f472b6, #fb7185); padding: 35px 20px; text-align: center; color: #ffffff; }
              .content { padding: 35px 25px; }
              .footer { padding: 20px; text-align: center; font-size: 11px; color: #aa8891; background-color: #fffafb; border-top: 1px solid #fce8ec; }
            </style>
          </head>
          <body>
            <div class="container">
              <div class="header">
                <h1 style="margin: 0; font-size: 26px; font-weight: bold; letter-spacing: 0.5px;">PreciousWishes</h1>
                <p style="margin: 6px 0 0; font-size: 13px; opacity: 0.95; font-style: italic;">Delightfully Simple Digital Card Designer</p>
              </div>
              
              <div class="content">
                <h2 style="font-size: 19px; color: #3e1b24; margin-top: 0; font-weight: bold;">Hello There! ✨</h2>
                <p style="font-size: 15px; line-height: 1.6; color: #5c3b44;">
                  <strong>${senderDisplayName}</strong> has created and designed a custom digital greeting card especially for you.
                </p>
                
                ${imageHtml}
                
                <div style="text-align: center; margin-top: 25px;">
                  <p style="color: #8a6771; font-size: 13px; font-style: italic;">
                    "May this card fill your heart with joy and sweet memories!"
                  </p>
                </div>
              </div>
              
              <div class="footer">
                <p style="margin: 0 0 5px;">This email was securely delivered programmatically on behalf of ${senderDisplayName}.</p>
                <p style="margin: 0;">Powered by <strong>PreciousWishes</strong> • The Ultimate Digital Card Studio</p>
              </div>
            </div>
          </body>
          </html>
        `
      };

      if (resendAttachments.length > 0) {
        requestBody.attachments = resendAttachments;
      }

      const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${resendApiKey}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify(requestBody)
      });

      const resText = await response.text();
      if (response.ok) {
        console.log(`[Resend Engine] Dispatched email for card ${item.id} successfully to ${item.recipientEmail}`);
        return true;
      } else {
        console.error(`[Resend Engine] Error sending email via Resend API: ${resText}`);
      }
    } catch (err) {
      console.error(`[Resend Engine] Resend request caught exception:`, err);
    }
  }

  // Fallback to traditional SMTP Transporter:
  if (!host || !user || !pass) {
    console.warn(`[Mail Dispatcher] Real email not sent for card ${item.id}. SMTP credentials missing in environment variables.`);
    return false;
  }

  try {
    const transporter = nodemailer.createTransport({
      host,
      port,
      secure,
      auth: {
        user,
        pass,
      },
      tls: {
        rejectUnauthorized: false
      }
    });

    const cardDataUrl = item.cardDataUrl;
    let attachments: any[] = [];
    let imageHtml = "";

    if (cardDataUrl && cardDataUrl.startsWith("data:image/")) {
      attachments.push({
        filename: "greeting-card.png",
        path: cardDataUrl,
        cid: "greeting_card",
      });
      imageHtml = `
        <div style="margin: 25px 0; text-align: center;">
          <img src="cid:greeting_card" alt="Your Custom Greeting Card" style="max-width: 100%; border-radius: 12px; box-shadow: 0 4px 20px rgba(0,0,0,0.15); border: 2px solid #fdf2f4;" />
        </div>
      `;
    } else {
      imageHtml = `
        <div style="margin: 25px 0; padding: 25px; background: #fffcfc; border-radius: 12px; border: 1px dashed #ffd1dc; text-align: center; color: #b86b7c;">
          (Your greeting card has been dispatched in the attachments)
        </div>
      `;
    }

    const mailOptions = {
      from: `"${item.senderName || "PreciousWishes"}" <${fromEmail}>`,
      to: item.recipientEmail,
      replyTo: item.senderEmail || undefined,
      subject: item.subject || "A Gorgeous Greeting Card is waiting for you! ✨",
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <style>
            body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; background-color: #fffdfa; color: #4b2a33; margin: 0; padding: 20px; }
            .container { max-width: 600px; margin: 0 auto; background: #ffffff; border-radius: 20px; border: 1px solid #fce8ec; overflow: hidden; box-shadow: 0 6px 18px rgba(228,113,113,0.06); }
            .header { background: linear-gradient(135deg, #f472b6, #fb7185); padding: 35px 20px; text-align: center; color: #ffffff; }
            .content { padding: 35px 25px; }
            .footer { padding: 20px; text-align: center; font-size: 11px; color: #aa8891; background-color: #fffafb; border-top: 1px solid #fce8ec; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1 style="margin: 0; font-size: 26px; font-weight: bold; letter-spacing: 0.5px;">PreciousWishes</h1>
              <p style="margin: 6px 0 0; font-size: 13px; opacity: 0.95; font-style: italic;">Delightfully Simple Digital Card Designer</p>
            </div>
            
            <div class="content">
              <h2 style="font-size: 19px; color: #3e1b24; margin-top: 0; font-weight: bold;">Hello There! ✨</h2>
              <p style="font-size: 15px; line-height: 1.6; color: #5c3b44;">
                <strong>${item.senderName}</strong> has created and designed a custom digital greeting card especially for you.
              </p>
              
              ${imageHtml}
              
              <div style="text-align: center; margin-top: 25px;">
                <p style="color: #8a6771; font-size: 13px; font-style: italic;">
                  "May this card fill your heart with joy and sweet memories!"
                </p>
              </div>
            </div>
            
            <div class="footer">
              <p style="margin: 0 0 5px;">This email was securely delivered programmatically on behalf of ${item.senderName}.</p>
              <p style="margin: 0;">Powered by <strong>PreciousWishes</strong> • The Ultimate Digital Card Studio</p>
            </div>
          </div>
        </body>
        </html>
      `,
      attachments,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log(`[SMTP Mailer] Email dispatched successfully for card ${item.id}: Message ID ${info.messageId}`);
    return true;
  } catch (err) {
    console.error(`[SMTP Mailer] Error sending email for ${item.id}:`, err);
    return false;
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

// GET automated Vercel Cron Job Dispatcher Endpoint
app.get("/api/cron/dispatch", async (req, res) => {
  const authHeader = req.headers.authorization;
  const cronSecret = process.env.CRON_SECRET;

  // Verify secret header if configured on Vercel to secure from random web triggers
  if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
    console.warn("[Cron Dispatcher] Blocked unauthorised cron trigger attempt.");
    return res.status(401).json({ error: "Unauthorized" });
  }

  console.log("[Cron Dispatcher] Checking schedules for dispatch...");
  try {
    const list = await fetchAllSchedules();
    const now = new Date();
    const pendingToDispatch = list.filter(item => item.status === "pending" && new Date(item.scheduledTime) <= now);

    console.log(`[Cron Dispatcher] Found ${pendingToDispatch.length} pending greeting cards to email.`);
    
    let successCount = 0;
    for (const item of pendingToDispatch) {
      await updateScheduleStatus(item.id, "sent");
      const sent = await sendGreetingEmail(item);
      if (sent) successCount++;
    }

    return res.json({
      success: true,
      found: pendingToDispatch.length,
      dispatched: successCount
    });
  } catch (err: any) {
    console.error("[Cron Dispatcher] Global execution error:", err);
    return res.status(500).json({ error: err.message });
  }
});

// Background simulation ticker to auto-dispatch "sent" - active ONLY on standard container runtime
if (!process.env.VERCEL) {
  setInterval(async () => {
    try {
      const db = loadSchedules();
      let changed = false;
      const now = new Date();
      
      for (const item of db) {
        if (item.status === "pending" && new Date(item.scheduledTime) <= now) {
          item.status = "sent";
          changed = true;
          console.log(`[Auto-Dispatcher] Sent scheduled card ${item.id} to ${item.recipientEmail}`);
          // Dispatch real email
          await sendGreetingEmail(item);
        }
      }

      if (changed) {
        saveSchedules(db);
      }
    } catch (err) {
      // Slurp quietly
    }
  }, 15000); // Check every 15 seconds
}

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
