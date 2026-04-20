// ============================================================
// services/api.js
// Configuration centrale d'Axios pour parler au Backend
// ============================================================

import axios from 'axios';

// On crée une instance Axios avec l'adresse de base de notre API
const api = axios.create({
    baseURL: 'http://localhost:5000/api',
});

// ────────────────────────────────────────────────────────────
// INTERCEPTEUR DE REQUÊTE
// C'est une fonction qui s'exécute automatiquement
// AVANT chaque requête envoyée au Backend
// Elle ajoute le token JWT dans le header Authorization
// ────────────────────────────────────────────────────────────
api.interceptors.request.use(
    (config) => {
        // On récupère le token stocké dans le navigateur
        const token = localStorage.getItem('token');

        // Si le token existe, on l'ajoute automatiquement
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }

        return config;
    },
    (erreur) => {
        return Promise.reject(erreur);
    }
);

// ────────────────────────────────────────────────────────────
// INTERCEPTEUR DE RÉPONSE
// S'exécute automatiquement après chaque réponse du Backend
// Si le token est expiré (erreur 401), on déconnecte
// l'utilisateur automatiquement
// ────────────────────────────────────────────────────────────
api.interceptors.response.use(
    (response) => response,
    (erreur) => {
        if (erreur.response?.status === 401) {
            // Token expiré → on supprime tout et on redirige
            localStorage.removeItem('token');
            localStorage.removeItem('utilisateur');
            window.location.href = '/login';
        }
        return Promise.reject(erreur);
    }
);

export default api;