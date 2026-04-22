const express       = require('express');
const router        = express.Router();
const verifierToken = require('../middleware/auth');
const db            = require('../config/db');
const bcrypt        = require('bcryptjs');

// Cette route DOIT être en premier car /:id intercepterait sinon
// Récupérer les membres d'un projet
router.get('/projet/:projetId/membres', verifierToken, async (req, res) => {
    try {
        const [membres] = await db.execute(`
            SELECT u.id, u.nom, u.email
            FROM utilisateurs u
            JOIN projet_membres pm ON u.id = pm.utilisateur_id
            WHERE pm.projet_id = ?
        `, [req.params.projetId]);

        res.json(membres);
    } catch (err) {
        res.status(500).json({ message: 'Erreur serveur' });
    }
});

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
        const valide = await bcrypt.compare(
            ancien_mot_de_passe,
            users[0].mot_de_passe
        );
        if (!valide) return res.status(401).json({
            message: 'Ancien mot de passe incorrect'
        });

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

// Récupérer tous les utilisateurs (pour pouvoir les inviter)
router.get('/', verifierToken, async (req, res) => {
    try {
        const [utilisateurs] = await db.execute(
            'SELECT id, nom, email, role FROM utilisateurs'
        );
        res.json(utilisateurs);
    } catch (err) {
        res.status(500).json({ message: 'Erreur serveur' });
    }
});

// Ajouter un membre à un projet
router.post('/projet/:projetId/membres', verifierToken, async (req, res) => {
    try {
        const { utilisateur_id } = req.body;

        // Vérifier si le membre est déjà dans le projet
        const [existant] = await db.execute(
            'SELECT * FROM projet_membres WHERE projet_id = ? AND utilisateur_id = ?',
            [req.params.projetId, utilisateur_id]
        );

        if (existant.length > 0) {
            return res.status(409).json({
                message: 'Cet utilisateur est déjà membre du projet'
            });
        }

        await db.execute(
            'INSERT INTO projet_membres (projet_id, utilisateur_id) VALUES (?, ?)',
            [req.params.projetId, utilisateur_id]
        );

        res.json({ message: '✅ Membre ajouté avec succès !' });
    } catch (err) {
        res.status(500).json({ message: 'Erreur serveur' });
    }
});

module.exports = router;