// ============================================================
// routes/authRoutes.js
// ============================================================

const express = require('express');
const router  = express.Router();
const { inscription, connexion } = require('../controllers/authController');

// POST /api/auth/inscription  → crée un compte
router.post('/inscription', inscription);

// POST /api/auth/connexion    → se connecter, reçoit un token
router.post('/connexion', connexion);

module.exports = router;
