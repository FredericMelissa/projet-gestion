const express       = require('express');
const router        = express.Router();
const verifierToken = require('../middleware/auth');
const db            = require('../config/db');
const bcrypt        = require('bcryptjs');

// Modifier les infos
router.put('/:id', verifierToken, async (req, res) => {
    const { nom, email } = req.body;
    try {
        await db.execute(
            'UPDATE utilisateurs SET nom = ?, email = ? WHERE id = ?',
            [nom, email, req.params.id]
        );
        res.json({ message: '✅ Profil mis à jour !' });
    } catch (err) {
        res.status(500).json({ message: 'Erreur serveur' });
    }
});

// Modifier le mot de passe
router.put('/:id/password', verifierToken, async (req, res) => {
    const { ancien_mot_de_passe, nouveau_mot_de_passe } = req.body;
    try {
        const [users] = await db.execute(
            'SELECT * FROM utilisateurs WHERE id = ?',
            [req.params.id]
        );
        const valide = await bcrypt.compare(ancien_mot_de_passe, users[0].mot_de_passe);
        if (!valide) return res.status(401).json({ message: 'Ancien mot de passe incorrect' });

        const hash = await bcrypt.hash(nouveau_mot_de_passe, 10);
        await db.execute(
            'UPDATE utilisateurs SET mot_de_passe = ? WHERE id = ?',
            [hash, req.params.id]
        );
        res.json({ message: '✅ Mot de passe modifié !' });
    } catch (err) {
        res.status(500).json({ message: 'Erreur serveur' });
    }
});

module.exports = router;