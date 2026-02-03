import express from "express";
import multer from "multer";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

/* ================== MIDDLEWARE ================== */
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

/* ================== DIRECTORIES ================== */
const dataDir = path.join(__dirname, "data");
const uploadsDir = path.join(__dirname, "public", "uploads");

if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });

/* ================== FILE PATHS ================== */
const GALLERY_FILE = path.join(dataDir, "gallery.json");
const CHAT_FILE = path.join(dataDir, "chat.json");

if (!fs.existsSync(GALLERY_FILE)) fs.writeFileSync(GALLERY_FILE, "[]");
if (!fs.existsSync(CHAT_FILE)) fs.writeFileSync(CHAT_FILE, "[]");

/* ================== HELPERS ================== */
const readJSON = file =>
  JSON.parse(fs.readFileSync(file, "utf8"));

const writeJSON = (file, data) =>
  fs.writeFileSync(file, JSON.stringify(data, null, 2));

/* ================== MULTER ================== */
const storage = multer.diskStorage({
  destination: uploadsDir,
  filename: (_, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname);
  }
});

const upload = multer({ storage });

/* =================================================
   ================= GALLERY API ==================
   ================================================= */

app.get("/api/gallery", (req, res) => {
  res.json(readJSON(GALLERY_FILE));
});

app.post("/api/upload", upload.single("image"), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: "No image uploaded" });
  }

  const gallery = readJSON(GALLERY_FILE);

  const newItem = {
    id: Date.now(),
    name: req.body.name || "Anonymous",
    description: req.body.description || "",
    filename: req.file.filename
  };

  gallery.push(newItem);
  writeJSON(GALLERY_FILE, gallery);

  res.json(newItem);
});

app.put("/api/edit/:id", (req, res) => {
  const gallery = readJSON(GALLERY_FILE);
  const item = gallery.find(i => i.id == req.params.id);

  if (!item) return res.sendStatus(404);

  item.name = req.body.name;
  item.description = req.body.description;

  writeJSON(GALLERY_FILE, gallery);
  res.json(item);
});

app.delete("/api/delete/:id", (req, res) => {
  let gallery = readJSON(GALLERY_FILE);
  const index = gallery.findIndex(i => i.id == req.params.id);

  if (index === -1) return res.sendStatus(404);

  const filePath = path.join(uploadsDir, gallery[index].filename);
  if (fs.existsSync(filePath)) fs.unlinkSync(filePath);

  gallery.splice(index, 1);
  writeJSON(GALLERY_FILE, gallery);

  res.json({ success: true });
});

/* =================================================
   ================== CHAT API ====================
   ================================================= */

app.get("/api/chat", (req, res) => {
  res.json(readJSON(CHAT_FILE));
});

app.post("/api/chat", (req, res) => {
  const posts = readJSON(CHAT_FILE);

  posts.unshift({
    id: Date.now(),
    author: req.body.author,
    text: req.body.text,
    replies: []
  });

  writeJSON(CHAT_FILE, posts);
  res.json({ success: true });
});

app.put("/api/chat/:id", (req, res) => {
  const posts = readJSON(CHAT_FILE);
  const post = posts.find(p => p.id == req.params.id);

  if (!post) return res.sendStatus(404);

  post.text = req.body.text;
  writeJSON(CHAT_FILE, posts);

  res.json({ success: true });
});

app.delete("/api/chat/:id", (req, res) => {
  const posts = readJSON(CHAT_FILE).filter(p => p.id != req.params.id);
  writeJSON(CHAT_FILE, posts);

  res.json({ success: true });
});

/* ================== CHAT REPLIES ================== */

app.post("/api/chat/:id/reply", (req, res) => {
  const posts = readJSON(CHAT_FILE);
  const post = posts.find(p => p.id == req.params.id);

  if (!post) return res.sendStatus(404);

  post.replies.push({
    id: Date.now(),
    author: req.body.author,
    text: req.body.text
  });

  writeJSON(CHAT_FILE, posts);
  res.json({ success: true });
});

app.put("/api/chat/:postId/reply/:replyId", (req, res) => {
  const posts = readJSON(CHAT_FILE);
  const post = posts.find(p => p.id == req.params.postId);
  if (!post) return res.sendStatus(404);

  const reply = post.replies.find(r => r.id == req.params.replyId);
  if (!reply) return res.sendStatus(404);

  reply.text = req.body.text;
  writeJSON(CHAT_FILE, posts);

  res.json({ success: true });
});

app.delete("/api/chat/:postId/reply/:replyId", (req, res) => {
  const posts = readJSON(CHAT_FILE);
  const post = posts.find(p => p.id == req.params.postId);
  if (!post) return res.sendStatus(404);

  post.replies = post.replies.filter(r => r.id != req.params.replyId);
  writeJSON(CHAT_FILE, posts);

  res.json({ success: true });
});

/* ================== START SERVER ================== */
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});