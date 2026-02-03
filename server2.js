import express from "express";
import multer from "multer";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";



const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

const dataPath = path.join(__dirname, "data", "gallery.json");
const uploadsDir = path.join(__dirname, "public", "uploads");

if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });

// Multer upload
const storage = multer.diskStorage({
    destination: uploadsDir,
    filename: (_, file, cb) => {
        const unique = Date.now() + "-" + file.originalname;
        cb(null, unique);
    }
});
const upload = multer({ storage });

// Load existing database
let gallery = [];
if (fs.existsSync(dataPath)) {
    gallery = JSON.parse(fs.readFileSync(dataPath, "utf-8"));
}

// Save helper
function saveDB() {
    fs.writeFileSync(dataPath, JSON.stringify(gallery, null, 2));
}

// ------- API ROUTES -------

// Get all items
app.get("/api/gallery", (_, res) => {
    res.json(gallery);
});

// Upload new item
app.post("/api/upload", upload.single("image"), (req, res) => {
    const { name, description } = req.body;

    const newItem = {
        id: Date.now(),
        name,
        description,
        filename: req.file.filename
    };

    gallery.push(newItem);
    saveDB();

    res.json(newItem);
});

// Edit item
app.put("/api/edit/:id", (req, res) => {
    const id = Number(req.params.id);
    const item = gallery.find(i => i.id === id);

    if (!item) return res.status(404).json({ error: "Not found" });

    item.name = req.body.name;
    item.description = req.body.description;

    saveDB();

    res.json(item);
});

// Delete item
app.delete("/api/delete/:id", (req, res) => {
    const id = Number(req.params.id);

    const itemIndex = gallery.findIndex(item => item.id === id);
    if (itemIndex === -1) return res.status(404).json({ error: "Not found" });

    const filename = gallery[itemIndex].filename;
    const filePath = path.join(uploadsDir, filename);

    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);

    gallery.splice(itemIndex, 1);
    saveDB();

    res.json({ success: true });
});





//chat


// ---------------- DATA ----------------
const dataDir = path.join(__dirname, "data");
const CHAT_FILE = path.join(dataDir, "chat.json");

if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir);
if (!fs.existsSync(CHAT_FILE)) fs.writeFileSync(CHAT_FILE, "[]");

const readChat = () =>
  JSON.parse(fs.readFileSync(CHAT_FILE, "utf8"));

const writeChat = data =>
  fs.writeFileSync(CHAT_FILE, JSON.stringify(data, null, 2));

// ---------------- ROUTES ----------------
app.get("/api/chat", (req, res) => {
  res.json(readChat());
});

app.post("/api/chat", (req, res) => {
  const posts = readChat();
  posts.unshift({
    id: Date.now(),
    author: req.body.author,
    text: req.body.text,
    replies: []
  });
  writeChat(posts);
  res.json({ success: true });
});

app.put("/api/chat/:id", (req, res) => {
  const posts = readChat();
  const post = posts.find(p => p.id == req.params.id);
  if (!post) return res.sendStatus(404);

  post.text = req.body.text;
  writeChat(posts);
  res.json({ success: true });
});

app.delete("/api/chat/:id", (req, res) => {
  const posts = readChat().filter(p => p.id != req.params.id);
  writeChat(posts);
  res.json({ success: true });
});

// -------- REPLIES --------
app.post("/api/chat/:id/reply", (req, res) => {
  const posts = readChat();
  const post = posts.find(p => p.id == req.params.id);
  if (!post) return res.sendStatus(404);

  post.replies.push({
    id: Date.now(),
    author: req.body.author,
    text: req.body.text
  });

  writeChat(posts);
  res.json({ success: true });
});

app.put("/api/chat/:postId/reply/:replyId", (req, res) => {
  const posts = readChat();
  const post = posts.find(p => p.id == req.params.postId);
  if (!post) return res.sendStatus(404);

  const reply = post.replies.find(r => r.id == req.params.replyId);
  if (!reply) return res.sendStatus(404);

  reply.text = req.body.text;
  writeChat(posts);
  res.json({ success: true });
});

app.delete("/api/chat/:postId/reply/:replyId", (req, res) => {
  const posts = readChat();
  const post = posts.find(p => p.id == req.params.postId);
  if (!post) return res.sendStatus(404);

  post.replies = post.replies.filter(r => r.id != req.params.replyId);
  writeChat(posts);
  res.json({ success: true });
});

// ---------------- START ----------------
app.listen(PORT, () =>
  console.log(`Server running at http://localhost:${PORT}`)
);