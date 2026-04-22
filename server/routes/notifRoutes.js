const express       = require('express');
const router        = express.Router();
const verifierToken = require('../middleware/auth');
const db            = require('../config/db');

// Récupérer les notifications de l'utilisateur connecté
router.get('/', verifierToken, async (req, res) => {
    try {
        const [notifs] = await db.execute(
            'SELECT * FROM notifications WHERE utilisateur_id = ? ORDER BY date_envoi DESC',
            [req.utilisateur.id]
        );
        res.json(notifs);
    } catch (err) {
        res.status(500).json({ message: 'Erreur serveur' });
    }
});

module.exports = router;