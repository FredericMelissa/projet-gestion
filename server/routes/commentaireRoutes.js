const express       = require('express');
const router        = express.Router();
const verifierToken = require('../middleware/auth');
const db            = require('../config/db');

// Récupérer les commentaires d'une tâche
router.get('/:tacheId/commentaires', verifierToken, async (req, res) => {
    try {
        const [commentaires] = await db.execute(`
            SELECT 
                c.*,
                u.nom AS auteur_nom
            FROM commentaires c
            JOIN utilisateurs u ON c.auteur_id = u.id
            WHERE c.tache_id = ?
            ORDER BY c.date_creation ASC
        `, [req.params.tacheId]);

        res.json(commentaires);
    } catch (err) {
        res.status(500).json({ message: 'Erreur serveur' });
    }
});

// Ajouter un commentaire à une tâche
router.post('/:tacheId/commentaires', verifierToken, async (req, res) => {
    try {
        const { contenu } = req.body;

        if (!contenu || !contenu.trim()) {
            return res.status(400).json({
                message: 'Le commentaire ne peut pas être vide'
            });
        }

        const [resultat] = await db.execute(
            'INSERT INTO commentaires (contenu, tache_id, auteur_id) VALUES (?, ?, ?)',
            [contenu, req.params.tacheId, req.utilisateur.id]
        );

        res.status(201).json({
            message       : '✅ Commentaire ajouté !',
            commentaireId : resultat.insertId
        });
    } catch (err) {
        res.status(500).json({ message: 'Erreur serveur' });
    }
});

// Supprimer un commentaire
router.delete('/commentaires/:id', verifierToken, async (req, res) => {
    try {
        const [commentaires] = await db.execute(
            'SELECT * FROM commentaires WHERE id = ?',
            [req.params.id]
        );

        if (commentaires.length === 0) {
            return res.status(404).json({ message: 'Commentaire non trouvé' });
        }

        // Seul l'auteur peut supprimer son commentaire
        if (commentaires[0].auteur_id !== req.utilisateur.id) {
            return res.status(403).json({
                message: '❌ Seul l\'auteur peut supprimer ce commentaire'
            });
        }

        await db.execute('DELETE FROM commentaires WHERE id = ?', [req.params.id]);
        res.json({ message: '✅ Commentaire supprimé !' });
    } catch (err) {
        res.status(500).json({ message: 'Erreur serveur' });
    }
});

module.exports = router;