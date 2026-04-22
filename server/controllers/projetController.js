// ============================================================
// controllers/projetController.js
// Gère toutes les opérations sur les projets (CRUD)
// CRUD = Create, Read, Update, Delete
// ============================================================

const db = require('../config/db');

// ────────────────────────────────────────────────────────────
// LISTER tous les projets : GET /api/projets
// ────────────────────────────────────────────────────────────
const listerProjets = async (req, res) => {
    try {
        // On récupère l'id de l'utilisateur connecté
        const utilisateurId = req.utilisateur.id;

        const [projets] = await db.execute(`
            SELECT DISTINCT
                p.id,
                p.titre,
                p.description,
                p.statut,
                p.date_creation,
                u.nom AS createur_nom
            FROM projets p
            JOIN utilisateurs u ON p.createur_id = u.id
            LEFT JOIN projet_membres pm ON p.id = pm.projet_id
            WHERE 
                p.createur_id = ?        -- projets qu'il a créés
                OR pm.utilisateur_id = ? -- projets où il est membre
            ORDER BY p.date_creation DESC
        `, [utilisateurId, utilisateurId]);

        res.status(200).json(projets);

    } catch (erreur) {
        console.error('Erreur listerProjets :', erreur);
        res.status(500).json({ message: 'Erreur serveur' });
    }
};

// ────────────────────────────────────────────────────────────
// VOIR un projet : GET /api/projets/:id
// ────────────────────────────────────────────────────────────
const voirProjet = async (req, res) => {
    try {
        // req.params.id = l'id dans l'URL (/api/projets/3 → id = 3)
        const { id } = req.params;

        const [projets] = await db.execute(`
            SELECT 
                p.*,
                u.nom AS createur_nom
            FROM projets p
            JOIN utilisateurs u ON p.createur_id = u.id
            WHERE p.id = ?
        `, [id]);

        if (projets.length === 0) {
            return res.status(404).json({ message: 'Projet non trouvé' });
        }

        // On récupère aussi les membres du projet
        const [membres] = await db.execute(`
            SELECT u.id, u.nom, u.email, u.role
            FROM utilisateurs u
            JOIN projet_membres pm ON u.id = pm.utilisateur_id
            WHERE pm.projet_id = ?
        `, [id]);

        res.status(200).json({
            ...projets[0],  // toutes les infos du projet
            membres         // + la liste des membres
        });

    } catch (erreur) {
        console.error('Erreur voirProjet :', erreur);
        res.status(500).json({ message: 'Erreur serveur' });
    }
};

// ────────────────────────────────────────────────────────────
// CRÉER un projet : POST /api/projets
// ────────────────────────────────────────────────────────────
const creerProjet = async (req, res) => {
    try {
        const { titre, description } = req.body;

        // req.utilisateur.id vient du middleware auth.js
        const createurId = req.utilisateur.id;

        if (!titre) {
            return res.status(400).json({ message: 'Le titre est obligatoire' });
        }

        const [resultat] = await db.execute(
            'INSERT INTO projets (titre, description, createur_id) VALUES (?, ?, ?)',
            [titre, description || null, createurId]
        );

        // On ajoute automatiquement le créateur comme membre du projet
        await db.execute(
            'INSERT INTO projet_membres (utilisateur_id, projet_id) VALUES (?, ?)',
            [createurId, resultat.insertId]
        );

        res.status(201).json({
            message   : '✅ Projet créé avec succès !',
            projetId  : resultat.insertId
        });

    } catch (erreur) {
        console.error('Erreur creerProjet :', erreur);
        res.status(500).json({ message: 'Erreur serveur' });
    }
};

// ────────────────────────────────────────────────────────────
// MODIFIER un projet : PUT /api/projets/:id
// ────────────────────────────────────────────────────────────
const modifierProjet = async (req, res) => {
    try {
        const { id } = req.params;
        const { titre, description, statut } = req.body;
        const utilisateurId = req.utilisateur.id;

        // On vérifie que le projet existe et appartient à cet utilisateur
        const [projets] = await db.execute(
            'SELECT * FROM projets WHERE id = ?',
            [id]
        );

        if (projets.length === 0) {
            return res.status(404).json({ message: 'Projet non trouvé' });
        }

        // Seul le créateur ou un admin peut modifier
        const estAdmin = req.utilisateur.role === 'admin';
        const estCreateur = projets[0].createur_id === utilisateurId;

        if (!estCreateur && !estAdmin) {
            return res.status(403).json({
                message: '❌ Seul le créateur peut modifier ce projet'
            });
        }

        await db.execute(
            'UPDATE projets SET titre = ?, description = ?, statut = ? WHERE id = ?',
            [
                titre       || projets[0].titre,
                description || projets[0].description,
                statut      || projets[0].statut,
                id
            ]
        );

        res.status(200).json({ message: '✅ Projet modifié avec succès !' });

    } catch (erreur) {
        console.error('Erreur modifierProjet :', erreur);
        res.status(500).json({ message: 'Erreur serveur' });
    }
};

// ────────────────────────────────────────────────────────────
// SUPPRIMER un projet : DELETE /api/projets/:id
// ────────────────────────────────────────────────────────────
const supprimerProjet = async (req, res) => {
    try {
        const { id } = req.params;
        const utilisateurId = req.utilisateur.id;

        const [projets] = await db.execute(
            'SELECT * FROM projets WHERE id = ?', [id]
        );

        if (projets.length === 0) {
            return res.status(404).json({ message: 'Projet non trouvé' });
        }

        const estAdmin   = req.utilisateur.role === 'admin';
        const estCreateur = projets[0].createur_id === utilisateurId;

        if (!estCreateur && !estAdmin) {
            return res.status(403).json({
                message: '❌ Seul le créateur peut supprimer ce projet'
            });
        }

        await db.execute('DELETE FROM projets WHERE id = ?', [id]);

        res.status(200).json({ message: '✅ Projet supprimé avec succès !' });

    } catch (erreur) {
        console.error('Erreur supprimerProjet :', erreur);
        res.status(500).json({ message: 'Erreur serveur' });
    }
};

module.exports = {
    listerProjets,
    voirProjet,
    creerProjet,
    modifierProjet,
    supprimerProjet
};
