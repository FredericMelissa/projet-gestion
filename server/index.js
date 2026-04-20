// ============================================================
// index.js
// Point d'entrée du serveur — c'est ce fichier qu'on démarre
// ============================================================

require('dotenv').config(); // charge les variables .env en premier

const express    = require('express');
const cors       = require('cors');

// On importe nos routes
const authRoutes  = require('./routes/authRoutes');
const projetRoutes = require('./routes/projetRoutes');
const tacheRoutes  = require('./routes/tacheRoutes');

// On crée l'application Express
const app  = express();
const PORT = process.env.PORT || 5000;

// ────────────────────────────────────────────────────────────
// MIDDLEWARES GLOBAUX
// Ce sont des fonctions qui s'appliquent à TOUTES les requêtes
// ────────────────────────────────────────────────────────────

// CORS : autorise React (port 3000) à parler à notre API (port 5000)
// Sans ça, le navigateur bloquerait les requêtes
app.use(cors({
    origin: 'http://localhost:3000',
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));

// Permet à Express de lire le JSON envoyé par React
app.use(express.json());

// ────────────────────────────────────────────────────────────
// ROUTES
// On branche chaque fichier de routes sur un préfixe d'URL
// ────────────────────────────────────────────────────────────
app.use('/api/auth',    authRoutes);    // /api/auth/connexion, etc.
app.use('/api/projets', projetRoutes);  // /api/projets, /api/projets/:id, etc.
app.use('/api',         tacheRoutes);   // /api/projets/:id/taches, etc.

// ────────────────────────────────────────────────────────────
// ROUTE DE TEST
// Pour vérifier que le serveur tourne bien
// ────────────────────────────────────────────────────────────
app.get('/', (req, res) => {
    res.json({
        message : '🚀 Serveur en ligne !',
        version : '1.0.0'
    });
});

// Gestion des routes inexistantes
app.use((req, res) => {
    res.status(404).json({ message: '❌ Route introuvable' });
});

// ────────────────────────────────────────────────────────────
// DÉMARRAGE DU SERVEUR
// ────────────────────────────────────────────────────────────
app.listen(PORT, () => {
    console.log(`🚀 Serveur démarré sur http://localhost:${PORT}`);
});

const utilisateurRoutes = require('./routes/utilisateurRoutes');
app.use('/api/utilisateurs', utilisateurRoutes);
