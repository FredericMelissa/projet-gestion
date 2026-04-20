// ============================================================
// controllers/tacheController.js
// Gère toutes les opérations sur les tâches
// ============================================================

const db = require('../config/db');

// ────────────────────────────────────────────────────────────
// LISTER les tâches d'un projet : GET /api/projets/:id/taches
// ────────────────────────────────────────────────────────────
const listerTaches = async (req, res) => {
    try {
        const { projetId } = req.params;

        // On peut filtrer par statut : /api/projets/1/taches?statut=en_cours
        const { statut } = req.query;

        let requete = `
            SELECT 
                t.*,
                u.nom AS assigne_a_nom
            FROM taches t
            LEFT JOIN utilisateurs u ON t.assigne_a_id = u.id
            WHERE t.projet_id = ?
        `;

        const parametres = [projetId];

        // Si un filtre de statut est passé, on l'ajoute
        if (statut) {
            requete += ' AND t.statut = ?';
            parametres.push(statut);
        }

        requete += ' ORDER BY t.date_creation DESC';

        const [taches] = await db.execute(requete, parametres);
        res.status(200).json(taches);

    } catch (erreur) {
        console.error('Erreur listerTaches :', erreur);
        res.status(500).json({ message: 'Erreur serveur' });
    }
};

// ────────────────────────────────────────────────────────────
// CRÉER une tâche : POST /api/projets/:projetId/taches
// ────────────────────────────────────────────────────────────
const creerTache = async (req, res) => {
    try {
        const { projetId } = req.params;
        const { titre, description, echeance, assigne_a_id } = req.body;

        if (!titre) {
            return res.status(400).json({ message: 'Le titre est obligatoire' });
        }

        const [resultat] = await db.execute(
            `INSERT INTO taches 
             (titre, description, echeance, projet_id, assigne_a_id) 
             VALUES (?, ?, ?, ?, ?)`,
            [titre, description || null, echeance || null, projetId, assigne_a_id || null]
        );

        res.status(201).json({
            message  : '✅ Tâche créée avec succès !',
            tacheId  : resultat.insertId
        });

    } catch (erreur) {
        console.error('Erreur creerTache :', erreur);
        res.status(500).json({ message: 'Erreur serveur' });
    }
};

// ────────────────────────────────────────────────────────────
// CHANGER LE STATUT : PATCH /api/taches/:id/statut
// ────────────────────────────────────────────────────────────
const changerStatut = async (req, res) => {
    try {
        const { id } = req.params;
        const { statut } = req.body;

        const statutsValides = ['a_faire', 'en_cours', 'termine'];
        if (!statutsValides.includes(statut)) {
            return res.status(400).json({
                message: 'Statut invalide. Valeurs acceptées : a_faire, en_cours, termine'
            });
        }

        const [resultat] = await db.execute(
            'UPDATE taches SET statut = ? WHERE id = ?',
            [statut, id]
        );

        if (resultat.affectedRows === 0) {
            return res.status(404).json({ message: 'Tâche non trouvée' });
        }

        res.status(200).json({ message: '✅ Statut mis à jour !' });

    } catch (erreur) {
        console.error('Erreur changerStatut :', erreur);
        res.status(500).json({ message: 'Erreur serveur' });
    }
};

// ────────────────────────────────────────────────────────────
// SUPPRIMER une tâche : DELETE /api/taches/:id
// ────────────────────────────────────────────────────────────
const supprimerTache = async (req, res) => {
    try {
        const { id } = req.params;

        const [resultat] = await db.execute(
            'DELETE FROM taches WHERE id = ?', [id]
        );

        if (resultat.affectedRows === 0) {
            return res.status(404).json({ message: 'Tâche non trouvée' });
        }

        res.status(200).json({ message: '✅ Tâche supprimée !' });

    } catch (erreur) {
        console.error('Erreur supprimerTache :', erreur);
        res.status(500).json({ message: 'Erreur serveur' });
    }
};

module.exports = {
    listerTaches,
    creerTache,
    changerStatut,
    supprimerTache
};
