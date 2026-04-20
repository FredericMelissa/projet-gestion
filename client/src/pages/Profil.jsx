// ============================================================
// pages/Profil.jsx
// Page de profil utilisateur
// ============================================================

import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import {
    FiUser, FiMail, FiLock,
    FiSave, FiShield, FiCalendar
} from 'react-icons/fi';

const Profil = () => {
    const { utilisateur, deconnexion } = useAuth();

    const [nom, setNom]                         = useState(utilisateur?.nom || '');
    const [email, setEmail]                     = useState(utilisateur?.email || '');
    const [ancienMdp, setAncienMdp]             = useState('');
    const [nouveauMdp, setNouveauMdp]           = useState('');
    const [confirmerMdp, setConfirmerMdp]       = useState('');
    const [succesInfo, setSuccesInfo]           = useState('');
    const [succesMdp, setSuccesMdp]             = useState('');
    const [erreurInfo, setErreurInfo]           = useState('');
    const [erreurMdp, setErreurMdp]             = useState('');
    const [chargementInfo, setChargementInfo]   = useState(false);
    const [chargementMdp, setChargementMdp]     = useState(false);

    // ── MODIFIER LES INFOS ──
    const modifierInfos = async (e) => {
        e.preventDefault();
        setErreurInfo('');
        setSuccesInfo('');
        setChargementInfo(true);

        try {
            await api.put(`/utilisateurs/${utilisateur.id}`, { nom, email });
            setSuccesInfo('✅ Informations mises à jour !');
            setTimeout(() => setSuccesInfo(''), 3000);
        } catch (erreur) {
            setErreurInfo(erreur.response?.data?.message || 'Erreur lors de la mise à jour');
        } finally {
            setChargementInfo(false);
        }
    };

    // ── MODIFIER LE MOT DE PASSE ──
    const modifierMotDePasse = async (e) => {
        e.preventDefault();
        setErreurMdp('');
        setSuccesMdp('');

        if (nouveauMdp !== confirmerMdp) {
            setErreurMdp('Les mots de passe ne correspondent pas');
            return;
        }

        if (nouveauMdp.length < 6) {
            setErreurMdp('Le mot de passe doit contenir au moins 6 caractères');
            return;
        }

        setChargementMdp(true);

        try {
            await api.put(`/utilisateurs/${utilisateur.id}/password`, {
                ancien_mot_de_passe  : ancienMdp,
                nouveau_mot_de_passe : nouveauMdp
            });
            setSuccesMdp('✅ Mot de passe modifié ! Reconnectez-vous.');
            setAncienMdp('');
            setNouveauMdp('');
            setConfirmerMdp('');
            setTimeout(() => deconnexion(), 2000);
        } catch (erreur) {
            setErreurMdp(erreur.response?.data?.message || 'Erreur lors du changement');
        } finally {
            setChargementMdp(false);
        }
    };

    return (
        <div style={styles.container}>

            {/* ── EN-TÊTE PROFIL ── */}
            <div style={styles.profilHeader}>
                <div style={styles.avatarGrand}>
                    {utilisateur?.nom?.charAt(0).toUpperCase()}
                </div>
                <div>
                    <h1 style={styles.profilNom}>{utilisateur?.nom}</h1>
                    <p style={styles.profilEmail}>{utilisateur?.email}</p>
                    <span style={styles.roleBadge}>
                        {utilisateur?.role === 'admin' ? '👑 Administrateur' : '👤 Membre'}
                    </span>
                </div>
            </div>

            <div style={styles.grid}>

                {/* ── CARTE INFORMATIONS ── */}
                <div style={styles.card}>
                    <h3 style={styles.cardTitle}>
                        <FiUser style={{color: '#6C63FF'}} />
                        Informations personnelles
                    </h3>

                    {succesInfo && <div style={styles.alertSuccess}>{succesInfo}</div>}
                    {erreurInfo && <div style={styles.alertError}>⚠️ {erreurInfo}</div>}

                    <form onSubmit={modifierInfos}>
                        <div style={styles.formGroup}>
                            <label style={styles.label}>NOM COMPLET</label>
                            <div style={styles.inputWrapper}>
                                <FiUser style={styles.inputIcon} />
                                <input
                                    type="text"
                                    value={nom}
                                    onChange={(e) => setNom(e.target.value)}
                                    style={styles.input}
                                    placeholder="Votre nom"
                                />
                            </div>
                        </div>

                        <div style={styles.formGroup}>
                            <label style={styles.label}>EMAIL</label>
                            <div style={styles.inputWrapper}>
                                <FiMail style={styles.inputIcon} />
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    style={styles.input}
                                    placeholder="votre@email.com"
                                />
                            </div>
                        </div>

                        <div style={styles.formGroup}>
                            <label style={styles.label}>RÔLE</label>
                            <div style={styles.inputWrapper}>
                                <FiShield style={styles.inputIcon} />
                                <input
                                    type="text"
                                    value={utilisateur?.role}
                                    style={{...styles.input, color: '#8892A4'}}
                                    disabled
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            style={{
                                ...styles.saveBtn,
                                opacity: chargementInfo ? 0.7 : 1
                            }}
                            disabled={chargementInfo}
                        >
                            <FiSave />
                            {chargementInfo ? 'Sauvegarde...' : 'Sauvegarder'}
                        </button>
                    </form>
                </div>

                {/* ── CARTE MOT DE PASSE ── */}
                <div style={styles.card}>
                    <h3 style={styles.cardTitle}>
                        <FiLock style={{color: '#00D4AA'}} />
                        Changer le mot de passe
                    </h3>

                    {succesMdp && <div style={styles.alertSuccess}>{succesMdp}</div>}
                    {erreurMdp && <div style={styles.alertError}>⚠️ {erreurMdp}</div>}

                    <form onSubmit={modifierMotDePasse}>
                        <div style={styles.formGroup}>
                            <label style={styles.label}>ANCIEN MOT DE PASSE</label>
                            <div style={styles.inputWrapper}>
                                <FiLock style={styles.inputIcon} />
                                <input
                                    type="password"
                                    value={ancienMdp}
                                    onChange={(e) => setAncienMdp(e.target.value)}
                                    style={styles.input}
                                    placeholder="••••••••"
                                    required
                                />
                            </div>
                        </div>

                        <div style={styles.formGroup}>
                            <label style={styles.label}>NOUVEAU MOT DE PASSE</label>
                            <div style={styles.inputWrapper}>
                                <FiLock style={styles.inputIcon} />
                                <input
                                    type="password"
                                    value={nouveauMdp}
                                    onChange={(e) => setNouveauMdp(e.target.value)}
                                    style={styles.input}
                                    placeholder="••••••••"
                                    required
                                />
                            </div>
                        </div>

                        <div style={styles.formGroup}>
                            <label style={styles.label}>CONFIRMER LE MOT DE PASSE</label>
                            <div style={styles.inputWrapper}>
                                <FiLock style={styles.inputIcon} />
                                <input
                                    type="password"
                                    value={confirmerMdp}
                                    onChange={(e) => setConfirmerMdp(e.target.value)}
                                    style={styles.input}
                                    placeholder="••••••••"
                                    required
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            style={{
                                ...styles.saveBtn,
                                background: 'linear-gradient(135deg, #00D4AA, #6C63FF)',
                                opacity: chargementMdp ? 0.7 : 1
                            }}
                            disabled={chargementMdp}
                        >
                            <FiLock />
                            {chargementMdp ? 'Modification...' : 'Changer le mot de passe'}
                        </button>
                    </form>
                </div>

                {/* ── CARTE STATISTIQUES PERSONNELLES ── */}
                <div style={{...styles.card, gridColumn: '1 / -1'}}>
                    <h3 style={styles.cardTitle}>
                        <FiCalendar style={{color: '#FF6B9D'}} />
                        Informations du compte
                    </h3>
                    <div style={styles.infoGrid}>
                        <div style={styles.infoItem}>
                            <p style={styles.infoLabel}>Identifiant</p>
                            <p style={styles.infoValue}>#{utilisateur?.id}</p>
                        </div>
                        <div style={styles.infoItem}>
                            <p style={styles.infoLabel}>Rôle</p>
                            <p style={styles.infoValue}>{utilisateur?.role}</p>
                        </div>
                        <div style={styles.infoItem}>
                            <p style={styles.infoLabel}>Statut</p>
                            <p style={{...styles.infoValue, color: '#00D4AA'}}>● Actif</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

// ── STYLES ──
const styles = {
    container: {
        padding     : '32px',
        maxWidth    : '1000px',
    },
    profilHeader: {
        display         : 'flex',
        alignItems      : 'center',
        gap             : '24px',
        marginBottom    : '32px',
        padding         : '24px',
        background      : '#1E2139',
        borderRadius    : '16px',
        border          : '1px solid #2A2D3E',
    },
    avatarGrand: {
        width           : '80px',
        height          : '80px',
        borderRadius    : '50%',
        background      : 'linear-gradient(135deg, #6C63FF, #00D4AA)',
        display         : 'flex',
        alignItems      : 'center',
        justifyContent  : 'center',
        fontSize        : '2rem',
        fontWeight      : '700',
        color           : 'white',
        flexShrink      : 0,
    },
    profilNom: {
        fontSize        : '1.5rem',
        fontWeight      : '700',
        color           : '#FFFFFF',
        marginBottom    : '4px',
    },
    profilEmail: {
        color           : '#8892A4',
        fontSize        : '0.95rem',
        marginBottom    : '8px',
    },
    roleBadge: {
        background      : 'rgba(108,99,255,0.15)',
        color           : '#6C63FF',
        padding         : '4px 12px',
        borderRadius    : '20px',
        fontSize        : '0.8rem',
        fontWeight      : '500',
        border          : '1px solid rgba(108,99,255,0.3)',
    },
    grid: {
        display                 : 'grid',
        gridTemplateColumns     : '1fr 1fr',
        gap                     : '24px',
    },
    card: {
        background      : '#1E2139',
        border          : '1px solid #2A2D3E',
        borderRadius    : '12px',
        padding         : '24px',
    },
    cardTitle: {
        display         : 'flex',
        alignItems      : 'center',
        gap             : '8px',
        fontSize        : '1rem',
        fontWeight      : '600',
        color           : '#FFFFFF',
        marginBottom    : '24px',
    },
    alertSuccess: {
        background      : 'rgba(107,203,119,0.1)',
        border          : '1px solid rgba(107,203,119,0.3)',
        color           : '#6BCB77',
        padding         : '10px 14px',
        borderRadius    : '8px',
        marginBottom    : '16px',
        fontSize        : '0.85rem',
    },
    alertError: {
        background      : 'rgba(255,107,107,0.1)',
        border          : '1px solid rgba(255,107,107,0.3)',
        color           : '#FF6B6B',
        padding         : '10px 14px',
        borderRadius    : '8px',
        marginBottom    : '16px',
        fontSize        : '0.85rem',
    },
    formGroup: {
        marginBottom    : '16px',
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
    },
    input: {
        width           : '100%',
        background      : '#0F1117',
        border          : '1px solid #2A2D3E',
        borderRadius    : '8px',
        padding         : '12px 16px 12px 42px',
        color           : '#FFFFFF',
        fontSize        : '0.9rem',
        fontFamily      : 'Inter, sans-serif',
        outline         : 'none',
        transition      : 'all 0.3s ease',
    },
    saveBtn: {
        display         : 'flex',
        alignItems      : 'center',
        gap             : '8px',
        padding         : '12px 24px',
        background      : 'linear-gradient(135deg, #6C63FF, #00D4AA)',
        border          : 'none',
        borderRadius    : '8px',
        color           : 'white',
        fontSize        : '0.9rem',
        fontWeight      : '600',
        fontFamily      : 'Inter, sans-serif',
        cursor          : 'pointer',
        marginTop       : '8px',
        transition      : 'all 0.3s ease',
    },
    infoGrid: {
        display                 : 'grid',
        gridTemplateColumns     : 'repeat(3, 1fr)',
        gap                     : '16px',
    },
    infoItem: {
        background      : '#0F1117',
        borderRadius    : '8px',
        padding         : '16px',
        textAlign       : 'center',
    },
    infoLabel: {
        fontSize        : '0.75rem',
        color           : '#8892A4',
        marginBottom    : '8px',
        textTransform   : 'uppercase',
        letterSpacing   : '0.05em',
    },
    infoValue: {
        fontSize        : '1.1rem',
        fontWeight      : '600',
        color           : '#FFFFFF',
        textTransform   : 'capitalize',
    },
};

export default Profil;