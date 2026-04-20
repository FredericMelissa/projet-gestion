// ============================================================
// context/AuthContext.jsx
// Gestionnaire global de l'authentification
// Toute l'application peut savoir qui est connecté
// ============================================================

import React, { createContext, useState, useContext, useEffect } from 'react';
import api from '../services/api';

// 1. On crée le (le contexte)
const AuthContext = createContext();

// 2. On crée le (le Provider)
// C'est lui qui entoure toute l'application
export const AuthProvider = ({ children }) => {

    // L'utilisateur connecté (null = personne n'est connecté)
    const [utilisateur, setUtilisateur] = useState(null);

    // true pendant qu'on vérifie si quelqu'un est déjà connecté
    const [chargement, setChargement] = useState(true);

    // ────────────────────────────────────────────────────────
    // Au démarrage : on vérifie si un token existe déjà
    // (cas où l'utilisateur a déjà été connecté avant)
    // ────────────────────────────────────────────────────────
    useEffect(() => {
        const token = localStorage.getItem('token');
        const utilisateurStocke = localStorage.getItem('utilisateur');

        if (token && utilisateurStocke) {
            // On remet l'utilisateur en mémoire
            setUtilisateur(JSON.parse(utilisateurStocke));
        }

        setChargement(false);
    }, []);

    // ────────────────────────────────────────────────────────
    // Fonction CONNEXION
    // Appelée quand l'utilisateur soumet le formulaire login
    // ────────────────────────────────────────────────────────
    const connexion = async (email, motDePasse) => {
        try {
            const reponse = await api.post('/auth/connexion', {
                email        : email,
                mot_de_passe : motDePasse
            });

            const { token, utilisateur } = reponse.data;

            // On sauvegarde dans localStorage (le post-it du navigateur)
            localStorage.setItem('token', token);
            localStorage.setItem('utilisateur', JSON.stringify(utilisateur));

            // On met à jour l'état React
            setUtilisateur(utilisateur);

            return { succes: true };

        } catch (erreur) {
            return {
                succes  : false,
                message : erreur.response?.data?.message || 'Erreur de connexion'
            };
        }
    };

    // ────────────────────────────────────────────────────────
    // Fonction DÉCONNEXION
    // ────────────────────────────────────────────────────────
    const deconnexion = () => {
        // On efface le post-it
        localStorage.removeItem('token');
        localStorage.removeItem('utilisateur');

        // On efface l'utilisateur de la mémoire React
        setUtilisateur(null);
    };

    // ────────────────────────────────────────────────────────
    // Fonction INSCRIPTION
    // ────────────────────────────────────────────────────────
    const inscription = async (nom, email, motDePasse) => {
        try {
            await api.post('/auth/inscription', {
                nom          : nom,
                email        : email,
                mot_de_passe : motDePasse
            });

            // Après inscription, on connecte automatiquement
            return await connexion(email, motDePasse);

        } catch (erreur) {
            return {
                succes  : false,
                message : erreur.response?.data?.message || 'Erreur inscription'
            };
        }
    };

    // Ce qu'on partage avec toute l'application
    const valeur = {
        utilisateur,
        chargement,
        connexion,
        deconnexion,
        inscription,
        estConnecte : !!utilisateur,        // true si connecté
        estAdmin    : utilisateur?.role === 'admin'  // true si admin
    };

    return (
        <AuthContext.Provider value={valeur}>
            {/* On n'affiche rien pendant la vérification initiale */}
            {!chargement && children}
        </AuthContext.Provider>
    );
};

// 3. Hook personnalisé pour utiliser le contexte facilement
// Au lieu d'écrire useContext(AuthContext) partout,
// on écrit juste useAuth()
export const useAuth = () => {
    return useContext(AuthContext);
};

export default AuthContext;