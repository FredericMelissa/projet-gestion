# 🚀 Digital Projects — Plateforme de Gestion de Projets

![Version](https://img.shields.io/badge/version-1.0.0-6C63FF)
![React](https://img.shields.io/badge/React-18-61DAFB)
![Node](https://img.shields.io/badge/Node.js-Express-339933)
![MySQL](https://img.shields.io/badge/Base%20de%20données-MySQL-4479A1)

> Plateforme collaborative de gestion de projets développée dans le cadre d'un projet académique en génie logiciel.

---

## 📋 Table des matières

- [Aperçu](#aperçu)
- [Fonctionnalités](#fonctionnalités)
- [Technologies utilisées](#technologies-utilisées)
- [Prérequis](#prérequis)
- [Installation](#installation)
- [Lancement](#lancement)
- [Endpoints API](#endpoints-api)
- [Utilisateurs de test](#utilisateurs-de-test)

---

## 🎯 Aperçu

Digital Projects est une application web full-stack permettant aux équipes de gérer leurs projets et tâches de manière collaborative. Elle offre une interface moderne avec tableau Kanban, authentification sécurisée et tableau de bord interactif.

---

## ✨ Fonctionnalités

### Niveau 1 — Fonctionnalités de base
- ✅ **Authentification** — Inscription, connexion, déconnexion sécurisée (JWT)
- ✅ **Gestion des projets** — Créer, lister, voir, modifier, supprimer
- ✅ **Gestion des tâches** — Créer, assigner, changer de statut, supprimer
- ✅ **Tableau Kanban** — 3 colonnes : À faire / En cours / Terminé
- ✅ **Rôles** — Administrateur / Membre
- ✅ **Profil utilisateur** — Voir et modifier ses informations

### Niveau 2 — Fonctionnalités avancées
- ✅ **Drag & Drop** — Glisser-déposer les tâches entre colonnes
- ✅ **Recherche instantanée** — Filtrer les projets en temps réel
- ✅ **Graphiques** — Statistiques visuelles sur le dashboard
- ✅ **Notifications visuelles** — Messages de succès/erreur

---

## 🛠️ Technologies utilisées

### Frontend
| Technologie | Rôle |
|---|---|
| React 18 | Framework JavaScript |
| React Router | Navigation entre pages |
| Axios | Appels API |
| Recharts | Graphiques |
| @hello-pangea/dnd | Drag & Drop |
| React Icons | Icônes |

### Backend
| Technologie | Rôle |
|---|---|
| Node.js | Environnement d'exécution |
| Express | Framework API REST |
| MySQL2 | Connexion base de données |
| bcryptjs | Chiffrement des mots de passe |
| jsonwebtoken | Authentification JWT |
| dotenv | Variables d'environnement |
| cors | Gestion des origines |

### Base de données
| Technologie | Rôle |
|---|---|
| MySQL | Système de gestion de base de données |

---

## 📦 Prérequis

Avant d'installer le projet, assure-toi d'avoir :

- [Node.js](https://nodejs.org) v18 ou supérieur
- [MySQL](https://www.mysql.com) v8 ou supérieur
- [Git](https://git-scm.com)

---

## ⚙️ Installation

### 1. Cloner le projet
```bash
git clone https://github.com/FredericMelissa/projet-gestion.git
cd projet-gestion
```

### 2. Installer les dépendances Backend
```bash
cd server
npm install
```

### 3. Configurer les variables d'environnement
Dans le dossier `server/`, crée un fichier `.env` :
```
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=ton_mot_de_passe_mysql
DB_NAME=gestion_projets
JWT_SECRET=tonSecretJWT
PORT=5000
```

### 4. Créer la base de données
Ouvre MySQL Workbench et exécute dans l'ordre :
```sql
-- Étape 1 : créer les tables
source database/schema.sql

-- Étape 2 : insérer les données de test
source database/seed.sql
```

### 5. Installer les dépendances Frontend
```bash
cd ../client
npm install
```

---

## 🚀 Lancement

### Démarrer le Backend
```bash
cd server
node index.js
```
Le serveur démarre sur `http://localhost:5000`

### Démarrer le Frontend
```bash
cd client
npm start
```
L'application s'ouvre sur `http://localhost:3000`

> ⚠️ **Important :** Le Backend doit être démarré AVANT le Frontend !

---

## 🔌 Endpoints API

### Authentification
| Méthode | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/inscription` | Créer un compte |
| POST | `/api/auth/connexion` | Se connecter |

### Projets (🔒 token requis)
| Méthode | Endpoint | Description |
|---|---|---|
| GET | `/api/projets` | Lister tous les projets |
| GET | `/api/projets/:id` | Voir un projet |
| POST | `/api/projets` | Créer un projet |
| PUT | `/api/projets/:id` | Modifier un projet |
| DELETE | `/api/projets/:id` | Supprimer un projet |

### Tâches (🔒 token requis)
| Méthode | Endpoint | Description |
|---|---|---|
| GET | `/api/projets/:id/taches` | Lister les tâches |
| POST | `/api/projets/:id/taches` | Créer une tâche |
| PATCH | `/api/taches/:id/statut` | Changer le statut |
| DELETE | `/api/taches/:id` | Supprimer une tâche |

### Utilisateurs (🔒 token requis)
| Méthode | Endpoint | Description |
|---|---|---|
| PUT | `/api/utilisateurs/:id` | Modifier le profil |
| PUT | `/api/utilisateurs/:id/password` | Changer le mot de passe |

---

## 👥 Utilisateurs de test

| Nom | Email | Mot de passe | Rôle |
|---|---|---|---|
| Alice Admin | alice@test.com | motdepasse123 | Admin |
| Bob Membre | bob@test.com | motdepasse123 | Membre |
| Clara Membre | clara@test.com | motdepasse123 | Membre |
| Test Utilisateur | test@test.com | motdepasse123 | Membre |

---

## 🗂️ Structure du projet

```
projet-gestion/
├── client/                 # Application React
│   └── src/
│       ├── components/     # Sidebar, Navbar
│       ├── context/        # AuthContext
│       ├── pages/          # Login, Dashboard, Projets, ProjetDetail, Profil
│       ├── services/       # Configuration Axios
│       └── styles/         # CSS global
├── server/                 # API Node.js/Express
│   ├── config/             # Connexion MySQL
│   ├── controllers/        # Logique métier
│   ├── middleware/         # Vérification JWT
│   └── routes/             # Définition des endpoints
├── database/
│   ├── schema.sql          # Création des tables
│   └── seed.sql            # Données de test
└── README.md
```

---

## 👩‍💻 Auteur

Développé par **Frederic** — Étudiante en Génie Logiciel

---

*Projet académique — Digital Solutions Platform*