// ============================================================
// routes/tacheRoutes.js
// ============================================================

const express       = require('express');
const router        = express.Router();
const verifierToken = require('../middleware/auth');
const {
    listerTaches,
    creerTache,
    changerStatut,
    supprimerTache
} = require('../controllers/tacheController');

// GET    /api/projets/:projetId/taches         → liste les tâches
router.get('/projets/:projetId/taches',    verifierToken, listerTaches);

// POST   /api/projets/:projetId/taches         → créer une tâche
router.post('/projets/:projetId/taches',   verifierToken, creerTache);

// PATCH  /api/taches/:id/statut               → changer le statut
router.patch('/taches/:id/statut',         verifierToken, changerStatut);

// DELETE /api/taches/:id                      → supprimer une tâche
router.delete('/taches/:id',               verifierToken, supprimerTache);

module.exports = router;
