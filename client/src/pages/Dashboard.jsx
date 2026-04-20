// ============================================================
// pages/Dashboard.jsx
// Tableau de bord principal
// ============================================================

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

import api from '../services/api';
import {
    FiFolder, FiCheckSquare, FiUsers,
    FiClock, FiTrendingUp, FiPlus
} from 'react-icons/fi';
import {
    BarChart, Bar, XAxis, YAxis,
    Tooltip, ResponsiveContainer, Cell
} from 'recharts';

const Dashboard = () => {
    const { utilisateur } = useAuth();
    const navigate = useNavigate();

    const [projets, setProjets]       = useState([]);
    const [chargement, setChargement] = useState(true);

    // On charge les projets au démarrage
    useEffect(() => {
        const chargerProjets = async () => {
            try {
                const reponse = await api.get('/projets');
                setProjets(reponse.data);
            } catch (erreur) {
                console.error('Erreur chargement projets:', erreur);
            } finally {
                setChargement(false);
            }
        };
        chargerProjets();
    }, []);

    // ── CALCUL DES STATISTIQUES ──
    const stats = {
        totalProjets : projets.length,
        actifs       : projets.filter(p => p.statut === 'actif').length,
        archives     : projets.filter(p => p.statut === 'archive').length,
    };

    // Données pour le graphique
    const dataGraphique = [
        { name: 'Actifs',   value: stats.actifs,   color: '#6C63FF' },
        { name: 'Archivés', value: stats.archives,  color: '#00D4AA' },
        { name: 'Total',    value: stats.totalProjets, color: '#FF6B9D' },
    ];

    // Heure de la journée pour le message d'accueil
    const heure = new Date().getHours();
    const salutation = heure < 12 ? 'Bonjour' : heure < 18 ? 'Bon après-midi' : 'Bonsoir';

    return (
    <main style={styles.main}>
        {/* ── EN-TÊTE ── */}
        <div style={styles.header}>
            <div>
                <h1 style={styles.title}>
                    {salutation}, {utilisateur?.nom?.split(' ')[0]} 👋
                </h1>
                <p style={styles.subtitle}>
                    Voici un résumé de votre activité aujourd'hui
                </p>
            </div>
            <button
                style={styles.newBtn}
                onClick={() => navigate('/projets')}
            >
                <FiPlus /> Nouveau projet
            </button>
        </div>

        {/* ── CARTES STATISTIQUES ── */}
        <div style={styles.statsGrid}>
            <StatCard icon={FiFolder} label="Total Projets" value={stats.totalProjets} color="#6C63FF" sousTitre="projets créés" />
            <StatCard icon={FiTrendingUp} label="Projets Actifs" value={stats.actifs} color="#00D4AA" sousTitre="en cours" />
            <StatCard icon={FiCheckSquare} label="Archivés" value={stats.archives} color="#FF6B9D" sousTitre="terminés" />
            <StatCard icon={FiUsers} label="Mon Rôle" value={utilisateur?.role === 'admin' ? '👑' : '👤'} color="#FFD93D" sousTitre={utilisateur?.role} />
        </div>

        {/* ── CONTENU PRINCIPAL ── */}
        <div style={styles.contentGrid}>
            <div style={styles.card}>
                <h3 style={styles.cardTitle}>
                    <FiTrendingUp style={{color: '#6C63FF'}} />
                    Vue d'ensemble des projets
                </h3>
                <ResponsiveContainer width="100%" height={200}>
                    <BarChart data={dataGraphique}>
                        <XAxis dataKey="name" tick={{ fill: '#8892A4', fontSize: 12 }} axisLine={false} tickLine={false} />
                        <YAxis tick={{ fill: '#8892A4', fontSize: 12 }} axisLine={false} tickLine={false} />
                        <Tooltip contentStyle={{ background: '#1E2139', border: '1px solid #2A2D3E', borderRadius: '8px', color: '#fff' }} />
                        <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                            {dataGraphique.map((entry, index) => (
                                <Cell key={index} fill={entry.color} />
                            ))}
                        </Bar>
                    </BarChart>
                </ResponsiveContainer>
            </div>

            <div style={styles.card}>
                <h3 style={styles.cardTitle}>
                    <FiClock style={{color: '#00D4AA'}} />
                    Projets récents
                </h3>
                {chargement ? (
                    <p style={styles.loading}>Chargement...</p>
                ) : projets.length === 0 ? (
                    <div style={styles.empty}>
                        <p>Aucun projet pour le moment</p>
                        <button style={styles.newBtn} onClick={() => navigate('/projets')}>
                            <FiPlus /> Créer un projet
                        </button>
                    </div>
                ) : (
                    <div style={styles.projetsList}>
                        {projets.slice(0, 5).map(projet => (
                            <div key={projet.id} style={styles.projetItem} onClick={() => navigate(`/projets/${projet.id}`)}>
                                <div style={styles.projetDot} />
                                <div style={styles.projetInfo}>
                                    <p style={styles.projetNom}>{projet.titre}</p>
                                    <p style={styles.projetMeta}>Par {projet.createur_nom}</p>
                                </div>
                                <span style={{
                                    ...styles.badge,
                                    background: projet.statut === 'actif' ? 'rgba(0,212,170,0.15)' : 'rgba(139,146,164,0.15)',
                                    color: projet.statut === 'actif' ? '#00D4AA' : '#8892A4',
                                }}>
                                    {projet.statut}
                                </span>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    </main>
);
};

// ── COMPOSANT CARTE STATISTIQUE ──
const StatCard = ({ icon: Icon, label, value, color, sousTitre }) => (
    <div style={styles.statCard}>
        <div style={{...styles.statIcon, background: `${color}20`}}>
            <Icon style={{color, fontSize: '1.3rem'}} />
        </div>
        <div>
            <p style={styles.statLabel}>{label}</p>
            <p style={{...styles.statValue, color}}>{value}</p>
            <p style={styles.statSousTitre}>{sousTitre}</p>
        </div>
    </div>
);

// ── STYLES ──
const styles = {
    
    main: {
        flex        : 1,
        overflowY   : 'auto',
        padding     : '32px',
    },
    header: {
        display         : 'flex',
        justifyContent  : 'space-between',
        alignItems      : 'center',
        marginBottom    : '32px',
    },
    title: {
        fontSize    : '1.8rem',
        fontWeight  : '700',
        color       : '#FFFFFF',
        marginBottom: '4px',
    },
    subtitle: {
        color       : '#8892A4',
        fontSize    : '0.95rem',
    },
    newBtn: {
        display     : 'flex',
        alignItems  : 'center',
        gap         : '8px',
        padding     : '10px 20px',
        background  : 'linear-gradient(135deg, #6C63FF, #00D4AA)',
        border      : 'none',
        borderRadius: '8px',
        color       : 'white',
        fontSize    : '0.9rem',
        fontWeight  : '600',
        fontFamily  : 'Inter, sans-serif',
        cursor      : 'pointer',
        transition  : 'all 0.3s ease',
    },
    statsGrid: {
        display                 : 'grid',
        gridTemplateColumns     : 'repeat(4, 1fr)',
        gap                     : '16px',
        marginBottom            : '24px',
    },
    statCard: {
        background      : '#1E2139',
        border          : '1px solid #2A2D3E',
        borderRadius    : '12px',
        padding         : '20px',
        display         : 'flex',
        alignItems      : 'center',
        gap             : '16px',
        transition      : 'all 0.3s ease',
        cursor          : 'default',
    },
    statIcon: {
        width           : '48px',
        height          : '48px',
        borderRadius    : '12px',
        display         : 'flex',
        alignItems      : 'center',
        justifyContent  : 'center',
        flexShrink      : 0,
    },
    statLabel: {
        fontSize    : '0.8rem',
        color       : '#8892A4',
        marginBottom: '4px',
        fontWeight  : '500',
    },
    statValue: {
        fontSize    : '1.6rem',
        fontWeight  : '700',
        lineHeight  : '1',
        marginBottom: '2px',
    },
    statSousTitre: {
        fontSize    : '0.75rem',
        color       : '#4A5568',
        textTransform : 'capitalize',
    },
    contentGrid: {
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
        marginBottom    : '20px',
    },
    loading: {
        color       : '#8892A4',
        textAlign   : 'center',
        padding     : '20px',
    },
    empty: {
        textAlign   : 'center',
        color       : '#8892A4',
        padding     : '20px',
        display     : 'flex',
        flexDirection : 'column',
        gap         : '16px',
        alignItems  : 'center',
    },
    projetsList: {
        display         : 'flex',
        flexDirection   : 'column',
        gap             : '8px',
    },
    projetItem: {
        display         : 'flex',
        alignItems      : 'center',
        gap             : '12px',
        padding         : '12px',
        borderRadius    : '8px',
        cursor          : 'pointer',
        transition      : 'all 0.2s ease',
        border          : '1px solid transparent',
    },
    projetDot: {
        width           : '8px',
        height          : '8px',
        borderRadius    : '50%',
        background      : '#6C63FF',
        flexShrink      : 0,
    },
    projetInfo: {
        flex            : 1,
    },
    projetNom: {
        fontSize        : '0.9rem',
        fontWeight      : '500',
        color           : '#FFFFFF',
        marginBottom    : '2px',
    },
    projetMeta: {
        fontSize        : '0.75rem',
        color           : '#8892A4',
    },
    badge: {
        padding         : '4px 10px',
        borderRadius    : '20px',
        fontSize        : '0.75rem',
        fontWeight      : '500',
        textTransform   : 'capitalize',
    },
};

export default Dashboard;