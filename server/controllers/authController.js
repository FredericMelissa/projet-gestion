// ============================================================
// controllers/authController.js
// Gère l'inscription et la connexion des utilisateurs
// ============================================================

const bcrypt   = require('bcryptjs');
const jwt      = require('jsonwebtoken');
const db       = require('../config/db');

// ────────────────────────────────────────────────────────────
// INSCRIPTION : POST /api/auth/inscription
// ────────────────────────────────────────────────────────────
const inscription = async (req, res) => {
    try {
        // 1. On récupère les données envoyées par le formulaire React
        const { nom, email, mot_de_passe } = req.body;

        // 2. Vérification : tous les champs sont-ils remplis ?
        if (!nom || !email || !mot_de_passe) {
            return res.status(400).json({
                message: 'Tous les champs sont obligatoires'
            });
        }

        // 3. Vérification : cet email existe-t-il déjà ?
        const [utilisateurExistant] = await db.execute(
            'SELECT id FROM utilisateurs WHERE email = ?',
            [email]
        );

        if (utilisateurExistant.length > 0) {
            return res.status(409).json({
                message: 'Cet email est déjà utilisé'
            });
        }

        // 4. On chiffre le mot de passe avec bcrypt
        // Le "10" c'est le nombre de rounds de chiffrement
        // Plus c'est élevé, plus c'est sécurisé (mais plus lent)
        const motDePasseChiffre = await bcrypt.hash(mot_de_passe, 10);

        // 5. On insère l'utilisateur dans la base de données
        const [resultat] = await db.execute(
            'INSERT INTO utilisateurs (nom, email, mot_de_passe) VALUES (?, ?, ?)',
            [nom, email, motDePasseChiffre]
        );

        // 6. On retourne une réponse de succès
        res.status(201).json({
            message: '✅ Inscription réussie !',
            utilisateurId: resultat.insertId
        });

    } catch (erreur) {
        console.error('Erreur inscription :', erreur);
        res.status(500).json({ message: 'Erreur serveur' });
    }
};

// ────────────────────────────────────────────────────────────
// CONNEXION : POST /api/auth/connexion
// ────────────────────────────────────────────────────────────
const connexion = async (req, res) => {
    try {
        // 1. On récupère email et mot de passe
        const { email, mot_de_passe } = req.body;

        if (!email || !mot_de_passe) {
            return res.status(400).json({
                message: 'Email et mot de passe requis'
            });
        }

        // 2. On cherche l'utilisateur par son email
        const [utilisateurs] = await db.execute(
            'SELECT * FROM utilisateurs WHERE email = ?',
            [email]
        );

        if (utilisateurs.length === 0) {
            return res.status(401).json({
                message: 'Email ou mot de passe incorrect'
            });
        }

        const utilisateur = utilisateurs[0];

        // 3. On compare le mot de passe tapé avec le hash stocké
        // bcrypt.compare fait la comparaison intelligemment
        const motDePasseValide = await bcrypt.compare(
            mot_de_passe,
            utilisateur.mot_de_passe
        );

        if (!motDePasseValide) {
            return res.status(401).json({
                message: 'Email ou mot de passe incorrect'
            });
        }

        // 4. On crée le JWT token
        // Il contient l'id et le rôle de l'utilisateur
        // Il expire dans 24 heures
        const token = jwt.sign(
            {
                id   : utilisateur.id,
                role : utilisateur.role
            },
            process.env.JWT_SECRET,
            { expiresIn: '24h' }
        );

        // 5. On retourne le token et les infos de l'utilisateur
        // (sans le mot de passe !)
        res.status(200).json({
            message : '✅ Connexion réussie !',
            token   : token,
            utilisateur: {
                id    : utilisateur.id,
                nom   : utilisateur.nom,
                email : utilisateur.email,
                role  : utilisateur.role
            }
        });

    } catch (erreur) {
        console.error('Erreur connexion :', erreur);
        res.status(500).json({ message: 'Erreur serveur' });
    }
};

module.exports = { inscription, connexion };
