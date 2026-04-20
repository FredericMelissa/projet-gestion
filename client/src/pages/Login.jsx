// ============================================================
// pages/Login.jsx
// Page de connexion et d'inscription
// ============================================================

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FiMail, FiLock, FiUser, FiLogIn, FiUserPlus } from 'react-icons/fi';

const Login = () => {
    // ── ÉTATS ──
    const [mode, setMode]             = useState('connexion'); // 'connexion' ou 'inscription'
    const [nom, setNom]               = useState('');
    const [email, setEmail]           = useState('');
    const [motDePasse, setMotDePasse] = useState('');
    const [erreur, setErreur]         = useState('');
    const [chargement, setChargement] = useState(false);

    const { connexion, inscription } = useAuth();
    const navigate = useNavigate();

    // ── SOUMISSION DU FORMULAIRE ──
    const handleSubmit = async (e) => {
        e.preventDefault(); // empêche le rechargement de la page
        setErreur('');
        setChargement(true);

        let resultat;

        if (mode === 'connexion') {
            resultat = await connexion(email, motDePasse);
        } else {
            if (!nom) {
                setErreur('Le nom est obligatoire');
                setChargement(false);
                return;
            }
            resultat = await inscription(nom, email, motDePasse);
        }

        if (resultat.succes) {
            navigate('/dashboard'); // redirige vers le dashboard
        } else {
            setErreur(resultat.message);
        }

        setChargement(false);
    };

    return (
        <div style={styles.container}>
            {/* ── PARTIE GAUCHE : décoration ── */}
            <div style={styles.leftPanel}>
                <div style={styles.logoZone}>
                    <div style={styles.logo}>DP</div>
                    <h1 style={styles.appName}>Digital Projects</h1>
                    <p style={styles.appDesc}>
                        Gérez vos projets collaboratifs avec facilité
                    </p>
                </div>

                {/* Cercles décoratifs animés */}
                <div style={{...styles.circle, ...styles.circle1}} />
                <div style={{...styles.circle, ...styles.circle2}} />
                <div style={{...styles.circle, ...styles.circle3}} />
            </div>

            {/* ── PARTIE DROITE : formulaire ── */}
            <div style={styles.rightPanel}>
                <div style={styles.formCard}>

                    {/* Titre */}
                    <h2 style={styles.title}>
                        {mode === 'connexion' ? 'Bon retour ! 👋' : 'Créer un compte'}
                    </h2>
                    <p style={styles.subtitle}>
                        {mode === 'connexion'
                            ? 'Connectez-vous à votre espace de travail'
                            : 'Rejoignez votre équipe sur Digital Projects'}
                    </p>

                    {/* Message d'erreur */}
                    {erreur && (
                        <div style={styles.alertError}>
                            ⚠️ {erreur}
                        </div>
                    )}

                    {/* Formulaire */}
                    <form onSubmit={handleSubmit}>

                        {/* Champ Nom (inscription seulement) */}
                        {mode === 'inscription' && (
                            <div style={styles.formGroup}>
                                <label style={styles.label}>NOM COMPLET</label>
                                <div style={styles.inputWrapper}>
                                    <FiUser style={styles.inputIcon} />
                                    <input
                                        type="text"
                                        placeholder="Votre nom complet"
                                        value={nom}
                                        onChange={(e) => setNom(e.target.value)}
                                        style={styles.input}
                                    />
                                </div>
                            </div>
                        )}

                        {/* Champ Email */}
                        <div style={styles.formGroup}>
                            <label style={styles.label}>EMAIL</label>
                            <div style={styles.inputWrapper}>
                                <FiMail style={styles.inputIcon} />
                                <input
                                    type="email"
                                    placeholder="votre@email.com"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                    style={styles.input}
                                />
                            </div>
                        </div>

                        {/* Champ Mot de passe */}
                        <div style={styles.formGroup}>
                            <label style={styles.label}>MOT DE PASSE</label>
                            <div style={styles.inputWrapper}>
                                <FiLock style={styles.inputIcon} />
                                <input
                                    type="password"
                                    placeholder="••••••••"
                                    value={motDePasse}
                                    onChange={(e) => setMotDePasse(e.target.value)}
                                    required
                                    style={styles.input}
                                />
                            </div>
                        </div>

                        {/* Bouton Submit */}
                        <button
                            type="submit"
                            style={{
                                ...styles.submitBtn,
                                opacity: chargement ? 0.7 : 1
                            }}
                            disabled={chargement}
                        >
                            {chargement ? (
                                '⏳ Chargement...'
                            ) : mode === 'connexion' ? (
                                <><FiLogIn /> Se connecter</>
                            ) : (
                                <><FiUserPlus /> Créer mon compte</>
                            )}
                        </button>
                    </form>

                    {/* Switcher connexion/inscription */}
                    <p style={styles.switchText}>
                        {mode === 'connexion'
                            ? "Pas encore de compte ? "
                            : "Déjà un compte ? "}
                        <span
                            style={styles.switchLink}
                            onClick={() => {
                                setMode(mode === 'connexion' ? 'inscription' : 'connexion');
                                setErreur('');
                            }}
                        >
                            {mode === 'connexion' ? "S'inscrire" : "Se connecter"}
                        </span>
                    </p>
                </div>
            </div>
        </div>
    );
};

// ── STYLES ──
const styles = {
    container: {
        display         : 'flex',
        height          : '100vh',
        backgroundColor : '#0F1117',
        overflow        : 'hidden',
    },
    leftPanel: {
        flex                : 1,
        background          : 'linear-gradient(135deg, #1A1D2E 0%, #0F1117 100%)',
        display             : 'flex',
        alignItems          : 'center',
        justifyContent      : 'center',
        position            : 'relative',
        overflow            : 'hidden',
        borderRight         : '1px solid #2A2D3E',
    },
    logoZone: {
        textAlign   : 'center',
        zIndex      : 2,
        position    : 'relative',
    },
    logo: {
        width           : '80px',
        height          : '80px',
        borderRadius    : '20px',
        background      : 'linear-gradient(135deg, #6C63FF, #00D4AA)',
        display         : 'flex',
        alignItems      : 'center',
        justifyContent  : 'center',
        fontSize        : '1.8rem',
        fontWeight      : '700',
        color           : 'white',
        margin          : '0 auto 24px',
        boxShadow       : '0 8px 32px rgba(108, 99, 255, 0.4)',
    },
    appName: {
        fontSize    : '2rem',
        fontWeight  : '700',
        color       : '#FFFFFF',
        marginBottom: '12px',
    },
    appDesc: {
        color       : '#8892A4',
        fontSize    : '1rem',
        maxWidth    : '280px',
        lineHeight  : '1.6',
    },
    circle: {
        position        : 'absolute',
        borderRadius    : '50%',
        opacity         : 0.08,
    },
    circle1: {
        width       : '400px',
        height      : '400px',
        background  : '#6C63FF',
        top         : '-100px',
        right       : '-100px',
    },
    circle2: {
        width       : '300px',
        height      : '300px',
        background  : '#00D4AA',
        bottom      : '-50px',
        left        : '-80px',
    },
    circle3: {
        width       : '200px',
        height      : '200px',
        background  : '#FF6B9D',
        bottom      : '30%',
        right       : '10%',
    },
    rightPanel: {
        flex            : 1,
        display         : 'flex',
        alignItems      : 'center',
        justifyContent  : 'center',
        padding         : '40px',
    },
    formCard: {
        width           : '100%',
        maxWidth        : '420px',
        animation       : 'fadeIn 0.5s ease forwards',
    },
    title: {
        fontSize        : '1.8rem',
        fontWeight      : '700',
        color           : '#FFFFFF',
        marginBottom    : '8px',
    },
    subtitle: {
        color           : '#8892A4',
        marginBottom    : '32px',
        fontSize        : '0.95rem',
    },
    alertError: {
        background      : 'rgba(255, 107, 107, 0.1)',
        border          : '1px solid rgba(255, 107, 107, 0.3)',
        color           : '#FF6B6B',
        padding         : '12px 16px',
        borderRadius    : '8px',
        marginBottom    : '20px',
        fontSize        : '0.9rem',
    },
    formGroup: {
        marginBottom    : '20px',
    },
    label: {
        display         : 'block',
        fontSize        : '0.75rem',
        fontWeight      : '600',
        color           : '#8892A4',
        letterSpacing   : '0.08em',
        marginBottom    : '8px',
    },
    inputWrapper: {
        position        : 'relative',
        display         : 'flex',
        alignItems      : 'center',
    },
    inputIcon: {
        position        : 'absolute',
        left            : '14px',
        color           : '#8892A4',
        fontSize        : '1rem',
        zIndex          : 1,
    },
    input: {
        width           : '100%',
        background      : '#1A1D2E',
        border          : '1px solid #2A2D3E',
        borderRadius    : '8px',
        padding         : '12px 16px 12px 42px',
        color           : '#FFFFFF',
        fontSize        : '0.95rem',
        fontFamily      : 'Inter, sans-serif',
        outline         : 'none',
        transition      : 'all 0.3s ease',
    },
    submitBtn: {
        width           : '100%',
        padding         : '14px',
        background      : 'linear-gradient(135deg, #6C63FF, #00D4AA)',
        border          : 'none',
        borderRadius    : '8px',
        color           : 'white',
        fontSize        : '1rem',
        fontWeight      : '600',
        fontFamily      : 'Inter, sans-serif',
        cursor          : 'pointer',
        display         : 'flex',
        alignItems      : 'center',
        justifyContent  : 'center',
        gap             : '8px',
        marginTop       : '8px',
        transition      : 'all 0.3s ease',
    },
    switchText: {
        textAlign       : 'center',
        color           : '#8892A4',
        fontSize        : '0.9rem',
        marginTop       : '24px',
    },
    switchLink: {
        color           : '#6C63FF',
        cursor          : 'pointer',
        fontWeight      : '500',
        transition      : 'color 0.3s ease',
    },
};

export default Login;