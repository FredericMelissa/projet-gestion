// ============================================================
// index.js
// Point d'entrée du serveur
// ============================================================

require('dotenv').config();

const express = require('express');
const cors    = require('cors');

// ── IMPORTS DES ROUTES ──
const authRoutes        = require('./routes/authRoutes');
const projetRoutes      = require('./routes/projetRoutes');
const tacheRoutes       = require('./routes/tacheRoutes');
const utilisateurRoutes = require('./routes/utilisateurRoutes');
const notifRoutes       = require('./routes/notifRoutes');
const commentaireRoutes = require('./routes/commentaireRoutes');

// ── CRÉATION DE L'APPLICATION ──
const app  = express();
const PORT = process.env.PORT || 5000;

// ── MIDDLEWARES GLOBAUX ──
app.use(cors({
    origin         : 'http://localhost:3000',
    methods        : ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
    allowedHeaders : ['Content-Type', 'Authorization']
}));
app.use(express.json());

// ── ROUTES ──
app.use('/api/auth',          authRoutes);
app.use('/api/projets',       projetRoutes);
app.use('/api',               tacheRoutes);
app.use('/api/utilisateurs',  utilisateurRoutes);
app.use('/api/notifications', notifRoutes);
app.use('/api/taches', commentaireRoutes);

// ── ROUTE DE TEST ──
app.get('/', (req, res) => {
    res.json({ message: '🚀 Serveur en ligne !', version: '1.0.0' });
});

// ── ROUTES INEXISTANTES ──
app.use((req, res) => {
    res.status(404).json({ message: '❌ Route introuvable' });
});

// ── DÉMARRAGE ──
app.listen(PORT, () => {
    console.log(`🚀 Serveur démarré sur http://localhost:${PORT}`);
});