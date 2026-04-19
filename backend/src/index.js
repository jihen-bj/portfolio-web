require('dotenv').config();
const express    = require('express');
const http       = require('http');
const { Server } = require('socket.io');
const cors       = require('cors');
const path       = require('path');
const { initDB } = require('./config/database');

const app    = express();
const server = http.createServer(app);

const FRONTEND = process.env.FRONTEND_URL || 'http://localhost:5173';

const io = new Server(server, {
  cors: { origin: FRONTEND, methods: ['GET','POST'] }
});
app.set('io', io);

// ── Middleware ────────────────────────────────────────────────────────────────
app.use(cors({ origin: FRONTEND, credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ── Gestion des fichiers statiques (Images) ───────────────────────────────────
// Cette ligne permet d'accéder aux images des projets
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// AJOUT : Cette ligne permet d'accéder spécifiquement aux photos de profil
app.use('/uploads/profile', express.static(path.join(__dirname, 'uploads/profile')));

// ── Routes ────────────────────────────────────────────────────────────────────

app.get('/', (req, res) => {
  res.status(200).json({
    message: "Bienvenue sur l'API du Portfolio !",
    status: "En ligne",
    documentation: "/api/health"
  });
});

app.use('/api/auth',           require('./routes/auth'));
app.use('/api/projects',       require('./routes/projects'));
app.use('/api/messages',       require('./routes/messages'));
app.use('/api/cv',             require('./routes/cv'));
app.use('/api/skills',         require('./routes/skills'));
app.use('/api/settings',       require('./routes/settings'));
app.use('/api/notifications',  require('./routes/notifications'));

app.get('/api/health', (_, res) => res.json({ status: 'ok', time: new Date() }));

// ── Socket.io ─────────────────────────────────────────────────────────────────
io.on('connection', socket => {
  socket.on('join_conversation', id  => socket.join(`conv_${id}`));
  socket.on('join_admin',        ()  => socket.join('admin_room'));
  socket.on('disconnect',        ()  => {});
});

// ── Start ─────────────────────────────────────────────────────────────────────
const PORT = parseInt(process.env.PORT) || 5000;
initDB().then(() => {
  server.listen(PORT, () => {
    console.log(`\n🚀 Backend ready → http://localhost:${PORT}`);
    console.log(`🖥  Frontend URL  → ${FRONTEND}`);
    console.log(`\n  Admin login → ${FRONTEND}/admin/login\n`);
  });
}).catch(err => {
  console.error("Erreur lors de l'initialisation de la base de données :", err);
});