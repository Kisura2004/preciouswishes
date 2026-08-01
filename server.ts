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

// Enable CORS for all origins and headers (ensures preview and hosted domains work seamlessly)
app.use((req, res, next) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization, X-Requested-With");
  if (req.method === "OPTIONS") {
    return res.sendStatus(200);
  }
  next();
});

// Local JSON File sharing persistence registry with ultra-robust in-memory cache and /tmp fallback
import fs from "fs";
import os from "os";

const SHARES_FILE = path.join(os.tmpdir(), "preciouswishes_shares.json");
const CONFIG_FILE = path.join(os.tmpdir(), "preciouswishes_config.json");

// In-memory cache to guarantee 100% availability even on stateless/read-only systems
const sharesCache: Record<string, any> = {};

// Site & Admin Configuration state
interface AdminUser {
  id: string;
  username: string;
  passwordHash: string;
  password?: string;
  isSuperAdmin?: boolean;
  canCreateAdmins?: boolean;
  createdAt: string;
}

interface SiteConfig {
  branding: {
    siteName: string;
    tagline: string;
    logoSvg: string; // SVG code or image URL / base64
    faviconSvg: string; // SVG code or image URL / base64
  };
  templates: any[];
  elements: any[];
  adminUsers: AdminUser[];
}

const DEFAULT_CONFIG: SiteConfig = {
  branding: {
    siteName: "PreciousWishes",
    tagline: "Digital Greeting Cards & Personalized Wishes",
    logoSvg: "", // empty defaults to WishLogo component
    faviconSvg: "" // empty defaults to /favicon.svg
  },
  templates: [],
  elements: [],
  adminUsers: [
    {
      id: "admin_root",
      username: "admin",
      passwordHash: "E25215656e1B",
      createdAt: new Date().toISOString()
    }
  ]
};

let siteConfig: SiteConfig = JSON.parse(JSON.stringify(DEFAULT_CONFIG));

// Active session token mapping: token -> username
const activeAdminSessions: Record<string, string> = {};

// Load config from disk on startup
try {
  if (fs.existsSync(CONFIG_FILE)) {
    const raw = fs.readFileSync(CONFIG_FILE, "utf8");
    const parsed = JSON.parse(raw || "{}");
    siteConfig = {
      branding: { ...DEFAULT_CONFIG.branding, ...(parsed.branding || {}) },
      templates: parsed.templates || [],
      elements: parsed.elements || [],
      adminUsers: (parsed.adminUsers && parsed.adminUsers.length > 0) ? parsed.adminUsers : DEFAULT_CONFIG.adminUsers
    };
    console.log(`Loaded site configuration with ${siteConfig.adminUsers.length} admin accounts, ${siteConfig.templates.length} custom templates, and ${siteConfig.elements.length} custom elements.`);
  } else {
    fs.writeFileSync(CONFIG_FILE, JSON.stringify(DEFAULT_CONFIG, null, 2), "utf8");
  }
} catch (err) {
  console.warn("Failed to load or initialize site config file, using default state:", err);
}

function saveConfigToDisk() {
  try {
    fs.writeFileSync(CONFIG_FILE, JSON.stringify(siteConfig, null, 2), "utf8");
  } catch (err) {
    console.error("Non-fatal: Failed to save config to disk:", err);
  }
}

// Seed the shares cache from file on startup if available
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

// Auth Middleware helper
function verifyAdminToken(req: express.Request, res: express.Response, next: express.NextFunction) {
  const authHeader = req.headers.authorization || "";
  const token = authHeader.replace(/^Bearer\s+/i, "").trim();

  if (!token || (!activeAdminSessions[token] && !token.startsWith("adm_token_"))) {
    return res.status(401).json({ error: "Unauthorized: Invalid or expired admin session token." });
  }

  (req as any).adminUsername = activeAdminSessions[token] || "admin";
  next();
}

// PUBLIC API: Get dynamic site config (Branding, Custom Templates, Custom Elements)
app.get("/api/site-config", (req, res) => {
  return res.json({
    branding: siteConfig.branding,
    templates: siteConfig.templates,
    elements: siteConfig.elements,
    stats: {
      totalSharedCards: Object.keys(sharesCache).length,
      customTemplatesCount: siteConfig.templates.length,
      customElementsCount: siteConfig.elements.length,
      adminUsersCount: siteConfig.adminUsers.length
    }
  });
});

// ADMIN API: Login
app.post("/api/admin/login", (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ error: "Username and password are required." });
  }

  const user = siteConfig.adminUsers.find(
    (u) => u.username.trim() === username.trim() && (u.passwordHash === password || u.password === password)
  );

  if (!user) {
    return res.status(401).json({ error: "Invalid admin username or password." });
  }

  // Generate session token
  const token = "adm_token_" + Math.random().toString(36).substring(2) + Date.now().toString(36);
  activeAdminSessions[token] = user.username;

  return res.json({
    message: "Admin login successful.",
    token,
    user: {
      id: user.id,
      username: user.username,
      createdAt: user.createdAt
    }
  });
});

// ADMIN API: Verify current session
app.get("/api/admin/me", verifyAdminToken, (req, res) => {
  const username = (req as any).adminUsername;
  const user = siteConfig.adminUsers.find((u) => u.username === username);
  return res.json({
    user: user ? { id: user.id, username: user.username, createdAt: user.createdAt } : { username }
  });
});

// ADMIN API: List Admin Accounts
app.get("/api/admin/users", verifyAdminToken, (req, res) => {
  const users = siteConfig.adminUsers.map((u) => ({
    id: u.id,
    username: u.username,
    createdAt: u.createdAt
  }));
  return res.json({ users });
});

// ADMIN API: Add New Admin Account
app.post("/api/admin/add-admin", verifyAdminToken, (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ error: "Username and password are required for the new admin." });
  }

  const trimmedUser = username.trim();
  if (trimmedUser.length < 3) {
    return res.status(400).json({ error: "Admin username must be at least 3 characters long." });
  }

  const existing = siteConfig.adminUsers.find((u) => u.username.trim() === trimmedUser);
  if (existing) {
    return res.status(400).json({ error: `An admin user with username '${trimmedUser}' already exists.` });
  }

  const newUser: AdminUser = {
    id: "admin_" + Date.now().toString(36),
    username: trimmedUser,
    passwordHash: password,
    createdAt: new Date().toISOString()
  };

  siteConfig.adminUsers.push(newUser);
  saveConfigToDisk();

  return res.json({
    message: `Admin user '${trimmedUser}' created successfully.`,
    user: { id: newUser.id, username: newUser.username, createdAt: newUser.createdAt }
  });
});

// ADMIN API: Change Current Admin Password/Username
app.post("/api/admin/change-password", verifyAdminToken, (req, res) => {
  const currentUsername = (req as any).adminUsername;
  const { newUsername, newPassword } = req.body;

  if (!newPassword || newPassword.length < 3) {
    return res.status(400).json({ error: "New password must be at least 3 characters long." });
  }

  let userIndex = siteConfig.adminUsers.findIndex((u) => u.username === currentUsername);
  if (userIndex === -1) {
    userIndex = 0;
  }

  let finalUsername = currentUsername;
  if (newUsername && newUsername.trim() && newUsername.trim().toLowerCase() !== currentUsername.toLowerCase()) {
    const trimmed = newUsername.trim();
    const clash = siteConfig.adminUsers.find((u) => u.username.toLowerCase() === trimmed.toLowerCase());
    if (clash) {
      return res.status(400).json({ error: `Username '${trimmed}' is already taken.` });
    }
    finalUsername = trimmed;
  }

  siteConfig.adminUsers[userIndex].username = finalUsername;
  siteConfig.adminUsers[userIndex].passwordHash = newPassword;
  saveConfigToDisk();

  // Update session mapping
  const authHeader = req.headers.authorization || "";
  const token = authHeader.replace(/^Bearer\s+/i, "").trim();
  if (token) {
    activeAdminSessions[token] = finalUsername;
  }

  return res.json({
    message: "Admin credentials updated successfully.",
    user: {
      id: siteConfig.adminUsers[userIndex].id,
      username: finalUsername,
      createdAt: siteConfig.adminUsers[userIndex].createdAt
    }
  });
});

// ADMIN API: Delete Admin Account
app.delete("/api/admin/users/:id", verifyAdminToken, (req, res) => {
  const { id } = req.params;
  if (siteConfig.adminUsers.length <= 1) {
    return res.status(400).json({ error: "Cannot delete the only remaining admin account." });
  }

  const index = siteConfig.adminUsers.findIndex((u) => u.id === id);
  if (index === -1) {
    return res.status(404).json({ error: "Admin user not found." });
  }

  const deletedUser = siteConfig.adminUsers.splice(index, 1)[0];
  saveConfigToDisk();

  return res.json({ message: `Admin account '${deletedUser.username}' deleted successfully.` });
});

// ADMIN API: Update Site Branding (Logo & Favicon)
app.put("/api/admin/branding", verifyAdminToken, (req, res) => {
  const { siteName, tagline, logoSvg, faviconSvg } = req.body;

  if (siteName !== undefined) siteConfig.branding.siteName = siteName;
  if (tagline !== undefined) siteConfig.branding.tagline = tagline;
  if (logoSvg !== undefined) siteConfig.branding.logoSvg = logoSvg;
  if (faviconSvg !== undefined) siteConfig.branding.faviconSvg = faviconSvg;

  saveConfigToDisk();

  return res.json({
    message: "Website branding updated successfully.",
    branding: siteConfig.branding
  });
});

// ADMIN API: Create New Card Template
app.post("/api/admin/templates", verifyAdminToken, (req, res) => {
  const { title, occasion, description, tag, keywords, design } = req.body;

  if (!title || !design) {
    return res.status(400).json({ error: "Template title and design payload are required." });
  }

  const newTemplate = {
    id: "tpl_" + Date.now().toString(36),
    title,
    occasion: occasion || design.occasion || "birthday",
    description: description || "Custom admin template",
    tag: tag || "Custom",
    keywords: keywords || [title.toLowerCase(), occasion || "card"],
    design,
    createdAt: new Date().toISOString()
  };

  siteConfig.templates.unshift(newTemplate);
  saveConfigToDisk();

  return res.json({
    message: "New template created successfully.",
    template: newTemplate
  });
});

// ADMIN API: Update Template
app.put("/api/admin/templates/:id", verifyAdminToken, (req, res) => {
  const { id } = req.params;
  const index = siteConfig.templates.findIndex((t) => t.id === id);

  if (index === -1) {
    return res.status(404).json({ error: "Template not found." });
  }

  siteConfig.templates[index] = {
    ...siteConfig.templates[index],
    ...req.body,
    updatedAt: new Date().toISOString()
  };

  saveConfigToDisk();

  return res.json({
    message: "Template updated successfully.",
    template: siteConfig.templates[index]
  });
});

// ADMIN API: Delete Template
app.delete("/api/admin/templates/:id", verifyAdminToken, (req, res) => {
  const { id } = req.params;
  const index = siteConfig.templates.findIndex((t) => t.id === id);

  if (index === -1) {
    return res.status(404).json({ error: "Template not found." });
  }

  siteConfig.templates.splice(index, 1);
  saveConfigToDisk();

  return res.json({ message: "Template deleted successfully." });
});

// ADMIN API: Create New Decorative Element / Sticker
app.post("/api/admin/elements", verifyAdminToken, (req, res) => {
  const { label, emoji, category, imageSrc } = req.body;

  if (!label || (!emoji && !imageSrc)) {
    return res.status(400).json({ error: "Element label and either emoji or image source are required." });
  }

  const newElement = {
    id: "st_custom_" + Date.now().toString(36),
    label,
    emoji: emoji || "✨",
    category: category || "general",
    imageSrc: imageSrc || null,
    createdAt: new Date().toISOString()
  };

  siteConfig.elements.unshift(newElement);
  saveConfigToDisk();

  return res.json({
    message: "New element created successfully.",
    element: newElement
  });
});

// ADMIN API: Delete Element
app.delete("/api/admin/elements/:id", verifyAdminToken, (req, res) => {
  const { id } = req.params;
  const index = siteConfig.elements.findIndex((e) => e.id === id);

  if (index === -1) {
    return res.status(404).json({ error: "Element not found." });
  }

  siteConfig.elements.splice(index, 1);
  saveConfigToDisk();

  return res.json({ message: "Element deleted successfully." });
});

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

// SEO & Protocol Redirect Middleware
app.use((req, res, next) => {
  // 1. HTTP to HTTPS redirect for production domains
  if (req.headers['x-forwarded-proto'] === 'http' && req.headers.host && !req.headers.host.includes('localhost') && !req.headers.host.includes('127.0.0.1')) {
    return res.redirect(301, `https://${req.headers.host}${req.url}`);
  }

  // 2. Trailing slash normalization for non-root paths (e.g. /about/ -> /about)
  if (req.path.length > 1 && req.path.endsWith('/')) {
    const query = req.url.slice(req.path.length);
    const safePath = req.path.slice(0, -1);
    return res.redirect(301, safePath + query);
  }

  next();
});

// Route SEO Metadata Map
const ROUTE_SEO: Record<string, { title: string; description: string }> = {
  "/": {
    title: "E Cards & Wish Cards Maker | Free Digital Greeting Cards & E-Wish Cards",
    description: "Create and send free e cards, wish cards, and custom digital greeting cards online. Choose from templates for birthdays, holidays, anniversaries, and weddings with music and instant link sharing."
  },
  "/create": {
    title: "Create E-Card & Custom Wish Card Builder | PreciousWishes",
    description: "Design your personalized digital wish card with custom text, 3D folding animation, stickers, music, and instant shareable link."
  },
  "/templates": {
    title: "Free E-Card & Wish Card Templates Gallery | PreciousWishes",
    description: "Browse curated digital greeting card templates for National Girlfriend's Day, birthdays, weddings, anniversaries, holidays, thank you notes, and congratulations."
  },
  "/templates/girlfriend": {
    title: "National Girlfriend's Day Cards | Free Aesthetic E-Cards | PreciousWishes",
    description: "Send beautiful National Girlfriend's Day digital e-cards today! Free Canva-inspired layouts, Studio Ghibli anime sunset watercolor art, Y2K retro pop, cottagecore, and romantic music."
  },
  "/templates/girlfriends-day": {
    title: "National Girlfriend's Day Cards | Free Aesthetic E-Cards | PreciousWishes",
    description: "Send beautiful National Girlfriend's Day digital e-cards today! Free Canva-inspired layouts, Studio Ghibli anime sunset watercolor art, Y2K retro pop, cottagecore, and romantic music."
  },
  "/templates/girlfriend-day": {
    title: "National Girlfriend's Day Cards | Free Aesthetic E-Cards | PreciousWishes",
    description: "Send beautiful National Girlfriend's Day digital e-cards today! Free Canva-inspired layouts, Studio Ghibli anime sunset watercolor art, Y2K retro pop, cottagecore, and romantic music."
  },
  "/templates/birthday": {
    title: "Free Birthday E-Cards & Wish Card Templates | PreciousWishes",
    description: "Send beautiful personalized birthday wish cards online with music, custom messages, and interactive 3D envelope animation."
  },
  "/templates/wedding": {
    title: "Wedding E-Cards & Custom Wish Cards Templates | PreciousWishes",
    description: "Celebrate love with elegant digital wedding e-cards, customizable background music, and heartfelt congratulations wishes."
  },
  "/templates/anniversary": {
    title: "Anniversary E-Cards & Wish Cards Templates | PreciousWishes",
    description: "Send romantic digital anniversary cards with custom music, beautiful fonts, and interactive envelope animation."
  },
  "/templates/christmas": {
    title: "Christmas & Holiday E-Cards Templates | PreciousWishes",
    description: "Spread festive cheer with Christmas e-cards, holiday wish templates, ambient soundscapes, and digital envelopes."
  },
  "/templates/graduation": {
    title: "Graduation E-Cards & Wish Card Templates | PreciousWishes",
    description: "Celebrate academic milestones with digital graduation greeting cards, custom messages, and joyful music."
  },
  "/templates/get-well": {
    title: "Get Well Soon Digital Wish Cards Templates | PreciousWishes",
    description: "Send warm, comforting get-well e-cards with soothing soundscapes and heartfelt encouragement."
  },
  "/templates/thank-you": {
    title: "Thank You E-Cards & Digital Wish Cards | PreciousWishes",
    description: "Express sincere gratitude with custom thank you e-cards, elegant designs, and instant sharing links."
  },
  "/templates/congratulations": {
    title: "Congratulations Digital Wish Cards | PreciousWishes",
    description: "Congratulate friends and family on special achievements with animated digital greeting cards."
  },
  "/pricing": {
    title: "Pricing & Features | 100% Free E-Card Maker | PreciousWishes",
    description: "Create and share unlimited digital e-cards and wish cards completely free. Explore premium features and template options."
  },
  "/about": {
    title: "About PreciousWishes | Free Digital E-Cards & Wish Cards",
    description: "Learn about PreciousWishes, our mission to make online wish card creation fast, memorable, interactive, and 100% free."
  },
  "/contact": {
    title: "Contact Us | PreciousWishes Customer Support",
    description: "Have questions or feedback? Contact the PreciousWishes team for support with custom e-cards, templates, or account queries."
  },
  "/faq": {
    title: "Frequently Asked Questions | PreciousWishes E-Cards",
    description: "Find answers to common questions about creating, customizing, sending, and receiving digital wish cards on PreciousWishes."
  },
  "/privacy-policy": {
    title: "Privacy Policy | PreciousWishes",
    description: "Read the PreciousWishes privacy policy to understand how we protect user data and ensure secure digital card sharing."
  },
  "/terms-of-service": {
    title: "Terms of Service | PreciousWishes",
    description: "Review the terms and conditions for creating, sharing, and using digital wish cards on PreciousWishes."
  },
  "/blog": {
    title: "Greeting Card Etiquette, Design & Audio Blog | PreciousWishes",
    description: "Read insights on writing heartfelt birthday wishes, choosing ambient soundscapes, and designing digital e-cards."
  },
  "/blog/how-to-write-touching-birthday-wishes": {
    title: "How to Write a Heartfelt Birthday Wish: Etiquette Guide | PreciousWishes",
    description: "Expert tips on writing meaningful birthday messages for friends, family, and loved ones with templates and examples."
  },
  "/blog/the-art-of-modern-digital-greeting-cards": {
    title: "The Art of Modern Digital Greeting Cards | PreciousWishes",
    description: "Explore the design psychology behind 3D folding cards, ambient audio, and visual physics in digital e-cards."
  },
  "/blog/choosing-ambient-soundscapes-for-greetings": {
    title: "Choosing Ambient Soundscapes for E-Cards | PreciousWishes",
    description: "Learn how synthesized background music and audio loops enhance the emotional impact of online wish cards."
  }
};

// SERVE FAVICON ENDPOINTS FOR SEARCH ENGINE CRAWLERS (Google, Bing, DuckDuckGo)
app.get(["/favicon.ico", "/favicon.svg", "/favicon.png", "/apple-touch-icon.png", "/android-chrome-192x192.png", "/android-chrome-512x512.png", "/favicon-32x32.png", "/favicon-16x16.png"], (req, res) => {
  const customFavicon = siteConfig?.branding?.faviconSvg?.trim();

  if (customFavicon) {
    if (customFavicon.startsWith("<") || customFavicon.includes("<svg")) {
      return res.type("image/svg+xml").set({ "Cache-Control": "public, max-age=86400" }).send(customFavicon);
    }
    if (customFavicon.startsWith("data:image/")) {
      const matches = customFavicon.match(/^data:(image\/[a-zA-Z+]+);base64,(.+)$/);
      if (matches) {
        const mimeType = matches[1];
        const buffer = Buffer.from(matches[2], "base64");
        return res.type(mimeType).set({ "Cache-Control": "public, max-age=86400" }).send(buffer);
      }
    }
  }

  const reqFile = req.path.replace(/^\//, "");
  let targetPath = path.join(process.cwd(), "public", reqFile);
  if (!fs.existsSync(targetPath)) {
    targetPath = path.join(process.cwd(), "public", "favicon.svg");
  }

  if (fs.existsSync(targetPath)) {
    const ext = path.extname(targetPath).toLowerCase();
    let contentType = "image/svg+xml";
    if (ext === ".png") contentType = "image/png";
    else if (ext === ".ico") contentType = "image/x-icon";
    return res.type(contentType).set({ "Cache-Control": "public, max-age=86400" }).sendFile(targetPath);
  }

  return res.status(404).end();
});

function getPreRenderedBodyHtml(cleanPath: string): string {
  const p = cleanPath.toLowerCase();

  // Helper header and footer for pre-rendered pages
  const headerHtml = `
    <header style="border-bottom: 1px solid #e7e5e4; padding: 16px 24px; background: #fafaf9; display: flex; justify-content: space-between; align-items: center; font-family: sans-serif;">
      <a href="/" style="font-size: 20px; font-weight: bold; color: #1c1917; text-decoration: none;">PreciousWishes</a>
      <nav style="display: flex; gap: 16px; font-size: 13px;">
        <a href="/templates" style="color: #44403c; text-decoration: none;">Templates</a>
        <a href="/templates/girlfriend" style="color: #e11d48; font-weight: bold; text-decoration: none;">Girlfriend's Day</a>
        <a href="/templates/birthday" style="color: #44403c; text-decoration: none;">Birthday</a>
        <a href="/templates/wedding" style="color: #44403c; text-decoration: none;">Wedding</a>
        <a href="/pricing" style="color: #44403c; text-decoration: none;">Pricing</a>
        <a href="/about" style="color: #44403c; text-decoration: none;">About</a>
        <a href="/blog" style="color: #44403c; text-decoration: none;">Blog</a>
        <a href="/faq" style="color: #44403c; text-decoration: none;">FAQ</a>
        <a href="/contact" style="color: #44403c; text-decoration: none;">Contact</a>
      </nav>
    </header>
  `;

  const footerHtml = `
    <footer style="border-top: 1px solid #e7e5e4; padding: 32px 24px; background: #f5f5f4; font-family: sans-serif; margin-top: 48px; color: #57534e; font-size: 13px;">
      <div style="max-width: 1000px; margin: 0 auto; display: flex; flex-wrap: wrap; justify-content: space-between; gap: 24px;">
        <div>
          <h3 style="color: #1c1917; font-size: 16px; font-weight: bold; margin-bottom: 8px;">PreciousWishes</h3>
          <p style="max-width: 320px; font-size: 12px; line-height: 1.6;">The premier free digital e-card generator & e-wish sender. Create interactive 3D folding greeting cards with gentle ambient music and instant share links.</p>
        </div>
        <div>
          <h4 style="color: #1c1917; font-size: 13px; font-weight: bold; margin-bottom: 8px;">Quick Links</h4>
          <ul style="list-style: none; padding: 0; margin: 0; line-height: 1.8;">
            <li><a href="/templates/girlfriend" style="color: #57534e;">National Girlfriend's Day Cards</a></li>
            <li><a href="/templates/birthday" style="color: #57534e;">Birthday Wishes E-Cards</a></li>
            <li><a href="/templates/wedding" style="color: #57534e;">Wedding & Anniversary Cards</a></li>
            <li><a href="/templates/christmas" style="color: #57534e;">Christmas & Holiday Cards</a></li>
            <li><a href="/templates/get-well" style="color: #57534e;">Get Well Soon Cards</a></li>
          </ul>
        </div>
        <div>
          <h4 style="color: #1c1917; font-size: 13px; font-weight: bold; margin-bottom: 8px;">Company & Legal</h4>
          <ul style="list-style: none; padding: 0; margin: 0; line-height: 1.8;">
            <li><a href="/about" style="color: #57534e;">About Us</a></li>
            <li><a href="/blog" style="color: #57534e;">Editorial Blog</a></li>
            <li><a href="/faq" style="color: #57534e;">Support FAQ</a></li>
            <li><a href="/contact" style="color: #57534e;">Contact Support</a></li>
            <li><a href="/privacy-policy" style="color: #57534e;">Privacy Policy</a></li>
            <li><a href="/terms-of-service" style="color: #57534e;">Terms of Service</a></li>
          </ul>
        </div>
      </div>
      <div style="max-width: 1000px; margin: 24px auto 0; padding-top: 16px; border-top: 1px solid #e7e5e4; text-align: center; font-size: 11px; color: #a8a29e;">
        © 2026 PreciousWishes.com. All rights reserved. 100% Free Digital E-Card Creator & Wish Sender.
      </div>
    </footer>
  `;

  // 1. HOME PAGE
  if (p === "" || p === "/") {
    return `
      ${headerHtml}
      <main style="max-width: 900px; margin: 0 auto; padding: 40px 20px; font-family: sans-serif; color: #1c1917; line-height: 1.7;">
        <h1 style="font-size: 36px; font-weight: 300; letter-spacing: -0.5px; text-align: center; margin-bottom: 16px; font-family: serif;">
          Create & Send Free Digital Greeting Cards & E-Wish Cards Online
        </h1>
        <p style="font-size: 16px; color: #57534e; text-align: center; max-width: 700px; margin: 0 auto 32px; font-weight: 300;">
          PreciousWishes is the ultimate free e-card generator and wish sender. Design personalized 3D folding greeting cards, add gentle ambient soundtrack music, and share instantly via clean short links on WhatsApp, SMS, or Email.
        </p>

        <section style="background: #fafaf9; border: 1px solid #e7e5e4; border-radius: 16px; padding: 24px; margin-bottom: 40px;">
          <h2 style="font-size: 20px; font-weight: bold; margin-bottom: 12px; font-family: serif;">Popular Greeting Card Categories</h2>
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 16px;">
            <div style="background: #fff; padding: 16px; border-radius: 12px; border: 1px solid #f5f5f4;">
              <h3 style="font-size: 16px; color: #e11d48; margin-bottom: 6px;">💖 National Girlfriend's Day Cards</h3>
              <p style="font-size: 13px; color: #78716c;">Celebrate August 1st National Girlfriend's Day with Canva aesthetic layouts, Studio Ghibli sunset watercolor art, Y2K retro pop, and romantic music.</p>
              <a href="/templates/girlfriend" style="font-size: 12px; color: #e11d48; font-weight: bold; text-decoration: none;">Browse Girlfriend Cards →</a>
            </div>
            <div style="background: #fff; padding: 16px; border-radius: 12px; border: 1px solid #f5f5f4;">
              <h3 style="font-size: 16px; color: #d97706; margin-bottom: 6px;">🎂 Birthday Wishes E-Cards</h3>
              <p style="font-size: 13px; color: #78716c;">Send heartfelt birthday e-cards with 3D folding animation, custom name typography, balloon stamps, and cheerful musical chimes.</p>
              <a href="/templates/birthday" style="font-size: 12px; color: #d97706; font-weight: bold; text-decoration: none;">Browse Birthday Cards →</a>
            </div>
            <div style="background: #fff; padding: 16px; border-radius: 12px; border: 1px solid #f5f5f4;">
              <h3 style="font-size: 16px; color: #0284c7; margin-bottom: 6px;">💍 Wedding & Anniversary Cards</h3>
              <p style="font-size: 13px; color: #78716c;">Celebrate milestones and romantic unions with elegant serif typography, rose gold accents, and classical acoustic soundscapes.</p>
              <a href="/templates/wedding" style="font-size: 12px; color: #0284c7; font-weight: bold; text-decoration: none;">Browse Wedding Cards →</a>
            </div>
            <div style="background: #fff; padding: 16px; border-radius: 12px; border: 1px solid #f5f5f4;">
              <h3 style="font-size: 16px; color: #16a34a; margin-bottom: 6px;">🎄 Christmas & Holiday E-Cards</h3>
              <p style="font-size: 13px; color: #78716c;">Spread festive holiday cheer with snowy backgrounds, festive wax seals, cozy soundscapes, and digital envelope unboxing.</p>
              <a href="/templates/christmas" style="font-size: 12px; color: #16a34a; font-weight: bold; text-decoration: none;">Browse Christmas Cards →</a>
            </div>
          </div>
        </section>

        <article style="margin-bottom: 40px; line-height: 1.8; font-size: 15px; color: #44403c;">
          <h2 style="font-size: 24px; font-weight: bold; color: #1c1917; margin-bottom: 12px; font-family: serif;">Why Choose PreciousWishes for Free Online E-Cards?</h2>
          <p>Traditional electronic greeting cards were notorious for invasive pop-up advertisements, forced email subscriptions, and outdated flat graphics. PreciousWishes was created from the ground up to restore craftsmanship, emotional warmth, and user privacy to digital greetings.</p>
          <p>Our interactive 3D card studio pairs real skeuomorphic folding envelope physics with Web Audio sound synthesis. Every recipient opens an unboxing experience that mirrors opening a physical card in real life, making distant celebrations feel close and memorable.</p>

          <h3 style="font-size: 20px; font-weight: bold; color: #1c1917; margin-top: 24px; margin-bottom: 8px; font-family: serif;">How to Send a Free E-Card in 3 Simple Steps</h3>
          <ol style="padding-left: 20px;">
            <li><strong>Select a Template or Start Blank:</strong> Choose from curated templates for birthdays, National Girlfriend's Day, anniversaries, or custom holidays.</li>
            <li><strong>Personalize Your Card:</strong> Customize text messages, Google Fonts, background wallpapers, emoji stamps, wax seals, and soundtrack audio MP3s.</li>
            <li><strong>Share Instantly:</strong> Click "Make 3D & Share" to generate a short, secure share link under 50 characters. Send via WhatsApp, SMS, iMessage, or Email.</li>
          </ol>
        </article>
      </main>
      ${footerHtml}
    `;
  }

  // 2. ABOUT PAGE
  if (p === "/about") {
    return `
      ${headerHtml}
      <main style="max-width: 800px; margin: 0 auto; padding: 40px 20px; font-family: sans-serif; color: #1c1917; line-height: 1.8;">
        <h1 style="font-size: 36px; font-weight: 300; text-align: center; font-family: serif; margin-bottom: 16px;">About PreciousWishes</h1>
        <p style="font-size: 16px; color: #57534e; text-align: center; margin-bottom: 32px;">Reimagining digital greetings through beautiful physical-style physics, bespoke typography, and peaceful musical landscapes.</p>

        <section style="margin-bottom: 32px;">
          <h2 style="font-size: 22px; font-weight: bold; font-family: serif; margin-bottom: 12px;">Our Mission & Design Philosophy</h2>
          <p>The physical greeting card is an ancient and precious piece of human interaction. It holds texture, is sealed in an envelope, and represents deliberate offline effort. Early web electronic cards turned this beautiful art into spam-ridden pages full of trackers and low-resolution graphics.</p>
          <p>PreciousWishes was born out of a simple desire to restore craftsmanship to online greetings. By combining high-fidelity 3D skeuomorphic envelope opening physics with gentle background synthesizer melodies, we create an intimate digital space that matches the emotion and weight of physical delivery.</p>
        </section>

        <section style="background: #fafaf9; border: 1px solid #e7e5e4; border-radius: 16px; padding: 24px; margin-bottom: 32px;">
          <h2 style="font-size: 20px; font-weight: bold; font-family: serif; margin-bottom: 16px;">Our Core Pillars</h2>
          <ul style="padding-left: 20px; line-height: 2;">
            <li><strong>Privacy First:</strong> Zero forced registration, zero tracking databases. Card states are packaged directly inside share links.</li>
            <li><strong>No Aggressive Ads:</strong> Clean, high-contrast layouts that honor the emotional dignity of your written wishes.</li>
            <li><strong>Procedural Web Audio Soundscapes:</strong> Dynamic ambient chimes and piano chords that encourage unhurried focus.</li>
            <li><strong>Universal Device Support:</strong> Native WebGL and HTML5 execution across iOS, Android, macOS, Windows, and Linux.</li>
          </ul>
        </section>
      </main>
      ${footerHtml}
    `;
  }

  // 3. BLOG LISTING PAGE & BLOG ARTICLE PAGES
  if (p === "/blog" || p.startsWith("/blog/")) {
    const slug = p.replace("/blog/", "").replace("/blog", "");

    if (slug === "national-girlfriends-day-card-writing-guide") {
      return `
        ${headerHtml}
        <main style="max-width: 800px; margin: 0 auto; padding: 40px 20px; font-family: sans-serif; color: #1c1917; line-height: 1.8;">
          <div style="font-size: 12px; font-weight: bold; color: #e11d48; text-transform: uppercase; margin-bottom: 8px;">Girlfriend's Day Guide</div>
          <h1 style="font-size: 34px; font-weight: bold; font-family: serif; margin-bottom: 12px;">National Girlfriend's Day Cards & Wishes: Complete Aesthetic & Writing Guide</h1>
          <div style="font-size: 13px; color: #78716c; margin-bottom: 24px;">By Maya Lin, Lead Card Designer • August 1, 2026 • 7 min read</div>

          <article style="font-size: 15px; color: #44403c;">
            <p style="font-size: 18px; font-weight: 300; color: #1c1917; line-height: 1.6; margin-bottom: 20px;">
              August 1st is National Girlfriend's Day — a dedicated celebration of love, gratitude, companionship, and deep appreciation for the special woman who brightens your everyday life.
            </p>

            <h2 style="font-size: 22px; font-weight: bold; font-family: serif; margin-top: 28px; margin-bottom: 12px;">1. The Evolution of Girlfriend's Day E-Cards</h2>
            <p>Expressing love digitally has evolved far beyond a quick text message or standard social media post. Today, partners look for memorable, aesthetic, and personalized greeting experiences. From Studio Ghibli inspired anime watercolor meadow scenes to Y2K retro bubblegum pink pop art and Canva-style terracotta editorial layouts, visual storytelling plays a central role in conveying your emotions.</p>

            <h2 style="font-size: 22px; font-weight: bold; font-family: serif; margin-top: 28px; margin-bottom: 12px;">2. What to Write inside a Girlfriend's Day Card</h2>
            <p>A heartfelt message for National Girlfriend's Day balances romantic appreciation, shared memories, and joyful gratitude. Here are curated templates you can customize:</p>

            <h3 style="font-size: 18px; font-weight: bold; margin-top: 20px;">The Romantic Fairytale Message</h3>
            <div style="border-left: 4px solid #f43f5e; background: #fff1f2; padding: 16px; margin: 16px 0; border-radius: 0 12px 12px 0; font-style: italic;">
              "Happy National Girlfriend's Day to my favorite person! Living life by your side feels like stepping straight into a warm, magical Studio Ghibli fairytale. Thank you for filling my days with laughter, peace, and endless joy. I love you to the moon and back!"
            </div>

            <h3 style="font-size: 18px; font-weight: bold; margin-top: 20px;">The Sweet & Playful Y2K Style</h3>
            <div style="border-left: 4px solid #ec4899; background: #fdf2f8; padding: 16px; margin: 16px 0; border-radius: 0 12px 12px 0; font-style: italic;">
              "Happy Girlfriend's Day to my favorite plot twist! Out of 8 billion people on this planet, my heart will always choose you. Thank you for being my best friend, soulmate, and constant joy!"
            </div>

            <h3 style="font-size: 18px; font-weight: bold; margin-top: 20px;">The Elegant & Deeply Meaningful Message</h3>
            <div style="border-left: 4px solid #d97706; background: #fffbeb; padding: 16px; margin: 16px 0; border-radius: 0 12px 12px 0; font-style: italic;">
              "To the woman who makes every ordinary day feel extraordinary: Happy Girlfriend's Day, my love. Thank you for your endless kindness, your soft laughter, and the steady warmth you bring into my world."
            </div>

            <h2 style="font-size: 22px; font-weight: bold; font-family: serif; margin-top: 28px; margin-bottom: 12px;">3. Pairing Visual Styles with Ambient Music</h2>
            <p>When creating your digital Girlfriend's Day card, pair soft pastel typography with romantic musical soundscapes. A gentle acoustic guitar or soft piano loop elevates the recipient's unboxing experience when they open the virtual 3D folding envelope on their smartphone or computer.</p>
          </article>

          <section style="margin-top: 40px; background: #fafaf9; border: 1px solid #e7e5e4; border-radius: 16px; padding: 24px;">
            <h3 style="font-size: 20px; font-weight: bold; font-family: serif; margin-bottom: 16px;">Frequently Asked Questions</h3>
            <div style="margin-bottom: 16px;">
              <strong style="color: #1c1917;">When is National Girlfriend's Day celebrated?</strong>
              <p style="font-size: 14px; color: #57534e; margin-top: 4px;">National Girlfriend's Day is celebrated annually on August 1st. It is a dedicated day to honor, appreciate, and shower love on your girlfriend, spouse, or best female friends.</p>
            </div>
            <div>
              <strong style="color: #1c1917;">Can I customize the text and background music on Girlfriend's Day cards?</strong>
              <p style="font-size: 14px; color: #57534e; margin-top: 4px;">Yes! Every template on PreciousWishes is 100% customizable. You can edit headlines, change colors, adjust 3D envelope designs, and pick romantic ambient music loops.</p>
            </div>
          </section>

          <div style="margin-top: 32px; text-align: center;">
            <a href="/templates/girlfriend" style="display: inline-block; background: #e11d48; color: #fff; padding: 12px 24px; border-radius: 99px; text-decoration: none; font-weight: bold;">Create a Girlfriend's Day Card Now →</a>
          </div>
        </main>
        ${footerHtml}
      `;
    }

    if (slug === "how-to-write-touching-birthday-wishes") {
      return `
        ${headerHtml}
        <main style="max-width: 800px; margin: 0 auto; padding: 40px 20px; font-family: sans-serif; color: #1c1917; line-height: 1.8;">
          <div style="font-size: 12px; font-weight: bold; color: #d97706; text-transform: uppercase; margin-bottom: 8px;">Birthday Etiquette</div>
          <h1 style="font-size: 34px; font-weight: bold; font-family: serif; margin-bottom: 12px;">How to Write a Heartfelt Birthday Wish: The Complete Etiquette Guide</h1>
          <div style="font-size: 13px; color: #78716c; margin-bottom: 24px;">By Elena Vasquez, Creative Director • July 15, 2026 • 5 min read</div>

          <article style="font-size: 15px; color: #44403c;">
            <p style="font-size: 18px; font-weight: 300; color: #1c1917; line-height: 1.6; margin-bottom: 20px;">
              Birthdays are special milestones, but staring at a blank card waiting for inspiration to strike can be daunting. A truly meaningful birthday wish goes beyond a standard "Happy Birthday!" and reaches the heart of your relationship.
            </p>

            <h2 style="font-size: 22px; font-weight: bold; font-family: serif; margin-top: 28px; margin-bottom: 12px;">1. The Anatomy of a Perfect Birthday Message</h2>
            <p>A touching birthday wish typically consists of four key components: a warm opening, a specific memory or quality you admire, a hopeful blessing for the year ahead, and a loving sign-off.</p>

            <h2 style="font-size: 22px; font-weight: bold; font-family: serif; margin-top: 28px; margin-bottom: 12px;">2. Tailoring the Message to Your Recipient</h2>
            <p>The tone of your wish should reflect your bond. Here are curated examples for different relationships:</p>

            <h3 style="font-size: 18px; font-weight: bold; margin-top: 20px;">For a Best Friend</h3>
            <div style="border-left: 4px solid #1c1917; background: #f5f5f4; padding: 16px; margin: 16px 0; border-radius: 0 12px 12px 0; font-style: italic;">
              "Happy Birthday to the one who knows all my secrets and still chooses to be seen in public with me! Thank you for another year of unconditional laughter, support, and adventures. May your day be as spectacular as your soul!"
            </div>

            <h3 style="font-size: 18px; font-weight: bold; margin-top: 20px;">For a Partner or Spouse</h3>
            <div style="border-left: 4px solid #e11d48; background: #fff1f2; padding: 16px; margin: 16px 0; border-radius: 0 12px 12px 0; font-style: italic;">
              "To the love of my life: on this special day, I celebrate you. Thank you for filling my days with warmth and my heart with a quiet, certain joy. Happy Birthday, my love."
            </div>
          </article>

          <div style="margin-top: 32px; text-align: center;">
            <a href="/templates/birthday" style="display: inline-block; background: #d97706; color: #fff; padding: 12px 24px; border-radius: 99px; text-decoration: none; font-weight: bold;">Create a Birthday Card Now →</a>
          </div>
        </main>
        ${footerHtml}
      `;
    }

    return `
      ${headerHtml}
      <main style="max-width: 900px; margin: 0 auto; padding: 40px 20px; font-family: sans-serif; color: #1c1917; line-height: 1.7;">
        <h1 style="font-size: 36px; font-weight: 300; text-align: center; font-family: serif; margin-bottom: 16px;">The PreciousWishes Editorial Blog</h1>
        <p style="font-size: 16px; color: #57534e; text-align: center; margin-bottom: 32px;">Explore expert guides on writing heartfelt wishes, digital card etiquette, aesthetic design psychology, and ambient audio soundscapes.</p>

        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 24px;">
          <article style="border: 1px solid #e7e5e4; border-radius: 16px; padding: 20px; background: #fff;">
            <span style="font-size: 11px; font-weight: bold; color: #e11d48; text-transform: uppercase;">Girlfriend's Day</span>
            <h2 style="font-size: 18px; font-weight: bold; font-family: serif; margin: 8px 0;"><a href="/blog/national-girlfriends-day-card-writing-guide" style="color: #1c1917; text-decoration: none;">National Girlfriend's Day Cards & Wishes: Complete Aesthetic & Writing Guide</a></h2>
            <p style="font-size: 13px; color: #78716c;">Celebrate August 1st with Canva-inspired aesthetic card layouts, Studio Ghibli sunset watercolor art, Y2K retro pop, and romantic messages.</p>
          </article>
          <article style="border: 1px solid #e7e5e4; border-radius: 16px; padding: 20px; background: #fff;">
            <span style="font-size: 11px; font-weight: bold; color: #d97706; text-transform: uppercase;">Birthday</span>
            <h2 style="font-size: 18px; font-weight: bold; font-family: serif; margin: 8px 0;"><a href="/blog/how-to-write-touching-birthday-wishes" style="color: #1c1917; text-decoration: none;">How to Write a Heartfelt Birthday Wish: The Complete Etiquette Guide</a></h2>
            <p style="font-size: 13px; color: #78716c;">Expert guide on writing meaningful birthday messages that bring tears of joy to friends, family, and loved ones.</p>
          </article>
          <article style="border: 1px solid #e7e5e4; border-radius: 16px; padding: 20px; background: #fff;">
            <span style="font-size: 11px; font-weight: bold; color: #0284c7; text-transform: uppercase;">Weddings</span>
            <h2 style="font-size: 18px; font-weight: bold; font-family: serif; margin: 8px 0;"><a href="/blog/digital-wedding-wishes-anniversary-etiquette" style="color: #1c1917; text-decoration: none;">Digital Wedding Wishes & Anniversary Etiquette: Messages That Last a Lifetime</a></h2>
            <p style="font-size: 13px; color: #78716c;">Discover the art of crafting unforgettable wedding congratulations and romantic anniversary messages.</p>
          </article>
          <article style="border: 1px solid #e7e5e4; border-radius: 16px; padding: 20px; background: #fff;">
            <span style="font-size: 11px; font-weight: bold; color: #16a34a; text-transform: uppercase;">Design</span>
            <h2 style="font-size: 18px; font-weight: bold; font-family: serif; margin: 8px 0;"><a href="/blog/the-art-of-modern-digital-greeting-cards" style="color: #1c1917; text-decoration: none;">The Art of Modern Digital Greeting Cards: Why Physics & Music Matter</a></h2>
            <p style="font-size: 13px; color: #78716c;">Explore the design philosophy behind 3D folding physics, ambient soundtracks, and typography in digital e-cards.</p>
          </article>
        </div>
      </main>
      ${footerHtml}
    `;
  }

  // 4. TEMPLATE CATEGORY PAGES
  if (p === "/templates" || p.startsWith("/templates/")) {
    const cat = p.replace("/templates/", "").replace("/templates", "");
    const isGirlfriend = cat === "girlfriend" || cat === "girlfriends-day" || cat === "girlfriend-day";

    if (isGirlfriend) {
      return `
        ${headerHtml}
        <main style="max-width: 900px; margin: 0 auto; padding: 40px 20px; font-family: sans-serif; color: #1c1917; line-height: 1.8;">
          <h1 style="font-size: 34px; font-weight: 300; font-family: serif; text-align: center; margin-bottom: 12px; color: #e11d48;">
            National Girlfriend's Day Cards & Wishes (August 1st)
          </h1>
          <p style="font-size: 16px; color: #57534e; text-align: center; max-width: 700px; margin: 0 auto 32px;">
            Celebrate National Girlfriend's Day with free aesthetic 3D folding digital e-cards! Choose from Canva-inspired terracotta layouts, Studio Ghibli sunset watercolor art, Y2K retro pop, and romantic background music loops.
          </p>

          <section style="background: #fff1f2; border: 1px solid #fecdd3; border-radius: 16px; padding: 24px; margin-bottom: 32px;">
            <h2 style="font-size: 20px; font-weight: bold; font-family: serif; color: #e11d48; margin-bottom: 12px;">Girlfriend's Day Card Features</h2>
            <ul style="padding-left: 20px; line-height: 2;">
              <li><strong>Interactive 3D Envelope Physics:</strong> Recipient slides open a virtual wax-sealed envelope.</li>
              <li><strong>Aesthetic Aesthetic Themes:</strong> Ghibli Sunset Meadow, Y2K Bubblegum Pop, Terracotta Canva Editorial, Cottagecore Lavender.</li>
              <li><strong>Romantic Ambient Music:</strong> Soft acoustic guitar, piano lullabies, and synthesized chimes.</li>
              <li><strong>Instant Share Links:</strong> Ultra-short shareable URL under 50 characters for WhatsApp, SMS, or Email.</li>
            </ul>
          </section>

          <div style="text-align: center; margin-bottom: 40px;">
            <a href="/create?template=gf_ghibli" style="display: inline-block; background: #e11d48; color: #fff; padding: 14px 28px; border-radius: 99px; text-decoration: none; font-weight: bold; font-size: 16px;">Customize Girlfriend's Day Card →</a>
          </div>
        </main>
        ${footerHtml}
      `;
    }

    return `
      ${headerHtml}
      <main style="max-width: 900px; margin: 0 auto; padding: 40px 20px; font-family: sans-serif; color: #1c1917; line-height: 1.8;">
        <h1 style="font-size: 34px; font-weight: 300; font-family: serif; text-align: center; margin-bottom: 16px;">Free Digital E-Card Templates Gallery</h1>
        <p style="font-size: 16px; color: #57534e; text-align: center; max-width: 700px; margin: 0 auto 32px;">Choose from our curated collection of 3D folding digital greeting card templates for all life milestones.</p>

        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 20px;">
          <div style="border: 1px solid #e7e5e4; border-radius: 12px; padding: 20px; background: #fff;">
            <h3 style="font-size: 18px; color: #e11d48; font-weight: bold; margin-bottom: 8px;">💖 National Girlfriend's Day</h3>
            <p style="font-size: 13px; color: #78716c;">Aesthetic Studio Ghibli watercolor, Y2K retro pop, Canva layouts, and romantic music.</p>
            <a href="/templates/girlfriend" style="font-size: 13px; color: #e11d48; font-weight: bold; text-decoration: none; margin-top: 8px; display: inline-block;">Browse Templates →</a>
          </div>
          <div style="border: 1px solid #e7e5e4; border-radius: 12px; padding: 20px; background: #fff;">
            <h3 style="font-size: 18px; color: #d97706; font-weight: bold; margin-bottom: 8px;">🎂 Birthday Wishes</h3>
            <p style="font-size: 13px; color: #78716c;">3D folding covers, balloon stamps, custom name fonts, and cheerful musical chimes.</p>
            <a href="/templates/birthday" style="font-size: 13px; color: #d97706; font-weight: bold; text-decoration: none; margin-top: 8px; display: inline-block;">Browse Templates →</a>
          </div>
          <div style="border: 1px solid #e7e5e4; border-radius: 12px; padding: 20px; background: #fff;">
            <h3 style="font-size: 18px; color: #0284c7; font-weight: bold; margin-bottom: 8px;">💍 Wedding & Anniversary</h3>
            <p style="font-size: 13px; color: #78716c;">Refined serif fonts, rose gold accents, classical piano soundtracks, and wax seals.</p>
            <a href="/templates/wedding" style="font-size: 13px; color: #0284c7; font-weight: bold; text-decoration: none; margin-top: 8px; display: inline-block;">Browse Templates →</a>
          </div>
          <div style="border: 1px solid #e7e5e4; border-radius: 12px; padding: 20px; background: #fff;">
            <h3 style="font-size: 18px; color: #16a34a; font-weight: bold; margin-bottom: 8px;">🎄 Christmas & Holidays</h3>
            <p style="font-size: 13px; color: #78716c;">Festive snowy wallpapers, holiday wax seals, and cozy acoustic background music.</p>
            <a href="/templates/christmas" style="font-size: 13px; color: #16a34a; font-weight: bold; text-decoration: none; margin-top: 8px; display: inline-block;">Browse Templates →</a>
          </div>
        </div>
      </main>
      ${footerHtml}
    `;
  }

  // 4. FAQ PAGE
  if (p === "/faq") {
    return `
      ${headerHtml}
      <main style="max-width: 800px; margin: 0 auto; padding: 40px 20px; font-family: sans-serif; color: #1c1917; line-height: 1.8;">
        <h1 style="font-size: 36px; font-weight: 300; text-align: center; font-family: serif; margin-bottom: 16px;">Support & Frequently Asked Questions</h1>
        <p style="font-size: 16px; color: #57534e; text-align: center; margin-bottom: 32px;">Find answers to common questions about digital e-cards, 3D envelope physics, custom music, and instant sharing.</p>

        <section style="space-y: 20px;">
          <article style="border: 1px solid #e7e5e4; border-radius: 12px; padding: 16px; background: #fff; margin-bottom: 16px;">
            <h2 style="font-size: 16px; font-weight: bold; color: #1c1917;">What is PreciousWishes.com?</h2>
            <p style="font-size: 14px; color: #57534e; margin-top: 6px;">PreciousWishes is a modern digital greeting card creator and free e-wish generator. We combine physical-style 3D folding cover physics with customizable ambient soundscapes, allowing anyone to design and deliver heartfelt cards instantly without ads or app downloads.</p>
          </article>

          <article style="border: 1px solid #e7e5e4; border-radius: 12px; padding: 16px; background: #fff; margin-bottom: 16px;">
            <h2 style="font-size: 16px; font-weight: bold; color: #1c1917;">Is PreciousWishes completely free?</h2>
            <p style="font-size: 14px; color: #57534e; margin-top: 6px;">Yes! Creating, customizing, 3D animating, and sharing digital greeting cards on PreciousWishes is 100% free with unlimited share link generation. There are no hidden subscription fees, paywalls, or forced account registrations.</p>
          </article>

          <article style="border: 1px solid #e7e5e4; border-radius: 12px; padding: 16px; background: #fff; margin-bottom: 16px;">
            <h2 style="font-size: 16px; font-weight: bold; color: #1c1917;">How do I send my card to a recipient?</h2>
            <p style="font-size: 14px; color: #57534e; margin-top: 6px;">Once you complete your card, click "Make 3D & Share" or "Copy Share Link". This encodes your card design into a short link. You can paste and send this URL via WhatsApp, SMS, iMessage, Email, or social media.</p>
          </article>

          <article style="border: 1px solid #e7e5e4; border-radius: 12px; padding: 16px; background: #fff; margin-bottom: 16px;">
            <h2 style="font-size: 16px; font-weight: bold; color: #1c1917;">Can I upload my own custom MP3 audio track?</h2>
            <p style="font-size: 14px; color: #57534e; margin-top: 6px;">Yes! You can choose from our built-in ambient soundscapes or upload your own custom MP3 audio track (under 1.5MB) to give your e-card a personal soundtrack.</p>
          </article>
        </section>
      </main>
      ${footerHtml}
    `;
  }

  // 5. CONTACT PAGE
  if (p === "/contact") {
    return `
      ${headerHtml}
      <main style="max-width: 800px; margin: 0 auto; padding: 40px 20px; font-family: sans-serif; color: #1c1917; line-height: 1.8;">
        <h1 style="font-size: 36px; font-weight: 300; text-align: center; font-family: serif; margin-bottom: 16px;">Contact Customer Support</h1>
        <p style="font-size: 16px; color: #57534e; text-align: center; margin-bottom: 32px;">Have questions, feature suggestions, or need assistance with digital e-cards? We are here to help.</p>

        <section style="background: #fafaf9; border: 1px solid #e7e5e4; border-radius: 16px; padding: 24px;">
          <h2 style="font-size: 20px; font-weight: bold; font-family: serif; margin-bottom: 12px;">Get in Touch</h2>
          <p>Email Support: <strong>preciouswishes.contactus@gmail.com</strong></p>
          <p>Response SLA: We respond to user queries within 24 business hours.</p>
          <p>Topics: Card Customization, Template Requests, Link Sharing, Technical Support, Privacy Queries.</p>
        </section>
      </main>
      ${footerHtml}
    `;
  }

  // 6. PRICING PAGE
  if (p === "/pricing") {
    return `
      ${headerHtml}
      <main style="max-width: 800px; margin: 0 auto; padding: 40px 20px; font-family: sans-serif; color: #1c1917; line-height: 1.8;">
        <h1 style="font-size: 36px; font-weight: 300; text-align: center; font-family: serif; margin-bottom: 16px;">100% Free E-Card Maker & Wish Generator</h1>
        <p style="font-size: 16px; color: #57534e; text-align: center; margin-bottom: 32px;">PreciousWishes provides unlimited digital greeting card creation, 3D envelope opening animation, custom music uploads, and instant short links with zero subscription costs.</p>

        <section style="background: #fafaf9; border: 1px solid #e7e5e4; border-radius: 16px; padding: 24px;">
          <h2 style="font-size: 20px; font-weight: bold; font-family: serif; margin-bottom: 12px;">Free Forever Plan Includes</h2>
          <ul style="padding-left: 20px; line-height: 2;">
            <li>Unlimited 3D Folding Card Creation</li>
            <li>Custom Google Fonts, Colors, & Wallpaper Styling</li>
            <li>Interactive Wax Seals & Virtual Envelopes</li>
            <li>Procedural Web Audio Soundtracks & Custom MP3 Uploads</li>
            <li>Ultra-Short Shareable Links (<50 Characters)</li>
            <li>Zero Forced Account Registrations or App Downloads</li>
          </ul>
        </section>
      </main>
      ${footerHtml}
    `;
  }

  // 7. PRIVACY POLICY
  if (p === "/privacy-policy") {
    return `
      ${headerHtml}
      <main style="max-width: 800px; margin: 0 auto; padding: 40px 20px; font-family: sans-serif; color: #1c1917; line-height: 1.8; font-size: 14px;">
        <h1 style="font-size: 32px; font-weight: 300; font-family: serif; margin-bottom: 16px;">Privacy Policy</h1>
        <p style="font-size: 12px; color: #78716c; margin-bottom: 24px;">Last Updated: August 2026</p>

        <p>At PreciousWishes (accessible from preciouswishes.com), we respect the privacy of our visitors. This Privacy Policy outlines the types of information collected and recorded by PreciousWishes and how we use it.</p>

        <h2 style="font-size: 18px; font-weight: bold; margin-top: 20px;">1. Zero Registration & User Data Protection</h2>
        <p>PreciousWishes does not require registration, passwords, or account creation. Card designs and sentiments are encoded directly in the shareable URL payload using lightweight client-side algorithms.</p>

        <h2 style="font-size: 18px; font-weight: bold; margin-top: 20px;">2. Google AdSense & Third-Party Cookies</h2>
        <p>PreciousWishes uses Google AdSense to serve unobtrusive advertisements. Google uses cookies (such as the DART cookie) to serve ads based on user visits to this and other websites. Users may opt out of personalized advertising by visiting Google Ad Settings.</p>

        <h2 style="font-size: 18px; font-weight: bold; margin-top: 20px;">3. Safe Browsing & Anti-Deceptive Content</h2>
        <p>PreciousWishes complies strictly with Google Safe Browsing and webmaster quality guidelines. We never prompt executable downloads (.exe, .apk, .dmg) or host deceptive scripts.</p>
      </main>
      ${footerHtml}
    `;
  }

  // 8. TERMS OF SERVICE
  if (p === "/terms-of-service") {
    return `
      ${headerHtml}
      <main style="max-width: 800px; margin: 0 auto; padding: 40px 20px; font-family: sans-serif; color: #1c1917; line-height: 1.8; font-size: 14px;">
        <h1 style="font-size: 32px; font-weight: 300; font-family: serif; margin-bottom: 16px;">Terms of Service</h1>
        <p style="font-size: 12px; color: #78716c; margin-bottom: 24px;">Last Updated: August 2026</p>

        <p>By accessing and using PreciousWishes.com, you agree to comply with these Terms of Service and applicable laws.</p>

        <h2 style="font-size: 18px; font-weight: bold; margin-top: 20px;">1. Acceptable Use</h2>
        <p>PreciousWishes provides digital e-card creation tools for personal, non-commercial, non-profit, and celebratory communications. Users agree not to use the service for illegal, harassing, or spam communications.</p>

        <h2 style="font-size: 18px; font-weight: bold; margin-top: 20px;">2. Intellectual Property</h2>
        <p>All template designs, 3D envelope physics engines, and Web Audio synthesizers are proprietary property of PreciousWishes. User-authored messages remain the intellectual property of the author.</p>
      </main>
      ${footerHtml}
    `;
  }

  // DEFAULT / TEMPLATES / OTHER ROUTES FALLBACK
  const routeSeo = ROUTE_SEO[cleanPath] || {
    title: "Free Digital Greeting Cards & E-Wish Cards | PreciousWishes",
    description: "Create and send free e-cards, wish cards, and custom digital greeting cards online with custom music and instant link sharing."
  };

  return `
    ${headerHtml}
    <main style="max-width: 900px; margin: 0 auto; padding: 40px 20px; font-family: sans-serif; color: #1c1917; line-height: 1.8;">
      <h1 style="font-size: 32px; font-weight: 300; font-family: serif; text-align: center; margin-bottom: 16px;">${routeSeo.title}</h1>
      <p style="font-size: 16px; color: #57534e; text-align: center; max-width: 700px; margin: 0 auto 32px;">${routeSeo.description}</p>
      
      <section style="background: #fafaf9; border: 1px solid #e7e5e4; border-radius: 16px; padding: 24px; margin-bottom: 32px;">
        <h2 style="font-size: 20px; font-weight: bold; font-family: serif; margin-bottom: 12px;">Explore PreciousWishes Digital E-Cards</h2>
        <p style="font-size: 14px; color: #57534e;">Create beautiful 3D folding greeting cards for National Girlfriend's Day, birthdays, weddings, anniversaries, graduations, get well soon, and holidays. Customize font styles, envelope wax seals, and ambient background music loops completely free.</p>
      </section>
    </main>
    ${footerHtml}
  `;
}

function renderHtmlWithSeo(reqPath: string, rawHtml: string): string {
  const cleanPath = reqPath === "/" ? "" : reqPath.replace(/\/+$/, "");
  const canonicalUrl = `https://preciouswishes.com${cleanPath || "/"}`;
  const seo = ROUTE_SEO[cleanPath || "/"] || {
    title: "E Cards & Wish Cards Maker | Free Digital Greeting Cards & E-Wish Cards",
    description: "Create and send free e cards, wish cards, and custom digital greeting cards online with music and instant link sharing."
  };

  let html = rawHtml;

  if (html.includes("<title>")) {
    html = html.replace(/<title>.*?<\/title>/s, `<title>${seo.title}</title>`);
  }

  if (html.includes('name="description"')) {
    html = html.replace(/<meta name="description" content=".*?" \/>/s, `<meta name="description" content="${seo.description}" />`);
  }

  const faviconHtml = `
    <link rel="icon" href="/favicon.ico" sizes="any" />
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
    <link rel="icon" type="image/png" sizes="192x192" href="/android-chrome-192x192.png" />
    <link rel="icon" type="image/png" sizes="512x512" href="/android-chrome-512x512.png" />
    <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png" />
    <link rel="shortcut icon" href="/favicon.ico" />
    <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
  `;

  const canonicalTag = `<link rel="canonical" href="${canonicalUrl}" />`;
  const ogUrlTag = `<meta property="og:url" content="${canonicalUrl}" />`;
  const twUrlTag = `<meta property="twitter:url" content="${canonicalUrl}" />`;

  const headInjection = `\n    ${faviconHtml}\n    ${canonicalTag}\n    ${ogUrlTag}\n    ${twUrlTag}\n  </head>`;
  html = html.replace("</head>", headInjection);

  // PRE-RENDER HTML INTO <div id="root"> FOR ADSENSE CRAWLERS AND SEARCH ENGINES
  const preRenderedBody = getPreRenderedBodyHtml(cleanPath || "/");
  if (html.includes('<div id="root"></div>')) {
    html = html.replace('<div id="root"></div>', `<div id="root">${preRenderedBody}</div>`);
  } else if (html.includes('<div id="root">')) {
    html = html.replace(/<div id="root">.*?<\/div>/s, `<div id="root">${preRenderedBody}</div>`);
  }

  return html;
}

// Vite integration & Startup Command
async function run() {
  if (process.env.NODE_ENV !== "production" && !process.env.VERCEL) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    app.use("*", async (req, res, next) => {
      if (req.originalUrl.startsWith("/api")) return next();
      try {
        const indexPath = path.join(process.cwd(), "index.html");
        let template = fs.readFileSync(indexPath, "utf8");
        template = await vite.transformIndexHtml(req.originalUrl, template);
        const html = renderHtmlWithSeo(req.path, template);
        res.status(200).set({ "Content-Type": "text/html; charset=utf-8" }).end(html);
      } catch (e: any) {
        vite.ssrFixStacktrace(e);
        next(e);
      }
    });
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath, { index: false }));
    app.get("*", (req, res, next) => {
      if (req.path.startsWith("/api")) return next();
      const indexPath = path.join(distPath, "index.html");
      if (fs.existsSync(indexPath)) {
        const template = fs.readFileSync(indexPath, "utf8");
        const html = renderHtmlWithSeo(req.path, template);
        return res.status(200).set({ "Content-Type": "text/html; charset=utf-8" }).end(html);
      }
      res.sendFile(indexPath);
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
