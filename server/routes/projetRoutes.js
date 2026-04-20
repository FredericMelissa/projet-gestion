// ============================================================
// routes/projetRoutes.js
// ============================================================

const express        = require('express');
const router         = express.Router();
const verifierToken  = require('../middleware/auth');
const {
    listerProjets,
    voirProjet,
    creerProjet,
    modifierProjet,
    supprimerProjet
} = require('../controllers/projetController');

// verifierToken est ajouté avant chaque controller
// Il joue le rôle de gardien : sans token valide, pas d'accès

// GET    /api/projets       → liste tous les projets
router.get('/',       verifierToken, listerProjets);

// GET    /api/projets/:id   → voir un projet précis
router.get('/:id',    verifierToken, voirProjet);

// POST   /api/projets       → créer un projet
router.post('/',      verifierToken, creerProjet);

// PUT    /api/projets/:id   → modifier un projet
router.put('/:id',    verifierToken, modifierProjet);

// DELETE /api/projets/:id   → supprimer un projet
router.delete('/:id', verifierToken, supprimerProjet);

module.exports = router;
