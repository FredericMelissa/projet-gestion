// ============================================================
// config/db.js
// Ce fichier crée la connexion entre Node.js et MySQL
// On l'appelle "pool" car il gère plusieurs connexions
// simultanées automatiquement
// ============================================================

// On charge les variables du fichier .env
require('dotenv').config();

// On importe la bibliothèque mysql2
const mysql = require('mysql2');

// On crée un "pool" de connexions
// Un pool c'est comme un groupe de taxis en attente :
// quand une requête arrive, un taxi (connexion) est disponible
// quand elle est terminée, le taxi retourne dans le groupe
const pool = mysql.createPool({
    host     : process.env.DB_HOST,      // localhost
    user     : process.env.DB_USER,      // root
    password : process.env.DB_PASSWORD,  // ton mot de passe
    database : process.env.DB_NAME,      // gestion_projets
    waitForConnections: true,
    connectionLimit   : 10,  // max 10 connexions simultanées
    queueLimit        : 0
});

// .promise() permet d'utiliser async/await (on expliquera plus bas)
const promisePool = pool.promise();

// On teste la connexion au démarrage
pool.getConnection((err, connection) => {
    if (err) {
        console.error('❌ Erreur de connexion à MySQL :', err.message);
    } else {
        console.log('✅ Connecté à MySQL avec succès !');
        connection.release(); // on libère la connexion
    }
});

// On exporte le pool pour l'utiliser dans les autres fichiers
module.exports = promisePool;
