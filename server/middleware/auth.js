// ============================================================
// middleware/auth.js
// Ce fichier est le "gardien" de l'API
// Il vérifie le JWT token avant chaque requête protégée
// ============================================================

const jwt = require('jsonwebtoken');

// Un middleware c'est une fonction qui s'exécute
// ENTRE la réception de la requête et l'exécution du controller
// C'est comme un vigile à l'entrée d'une boîte de nuit :
// il vérifie ton bracelet (token) avant de te laisser entrer

const verifierToken = (req, res, next) => {

    // 1. On récupère le token dans le header de la requête
    // Le header Authorization ressemble à : "Bearer eyJhbGci..."
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // on prend la partie après "Bearer "

    // 2. Si pas de token → accès refusé
    if (!token) {
        return res.status(401).json({
            message: '❌ Accès refusé : token manquant'
        });
    }

    // 3. On vérifie que le token est valide et pas expiré
    try {
        const utilisateurDecode = jwt.verify(token, process.env.JWT_SECRET);

        // 4. On ajoute les infos de l'utilisateur à la requête
        // pour que le controller puisse les utiliser
        req.utilisateur = utilisateurDecode;

        // 5. next() = "c'est bon, tu peux passer"
        next();

    } catch (erreur) {
        return res.status(403).json({
            message: '❌ Token invalide ou expiré'
        });
    }
};

module.exports = verifierToken;
