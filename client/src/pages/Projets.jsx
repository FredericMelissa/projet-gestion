// ============================================================
// pages/Projets.jsx
// Liste et gestion des projets
// ============================================================

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

import api from '../services/api';
import {
    FiPlus, FiFolder, FiSearch,
    FiTrash2, FiEdit, FiEye,
    FiCalendar, FiUser
} from 'react-icons/fi';

const Projets = () => {
    const navigate = useNavigate();

    const [projets, setProjets]             = useState([]);
    const [chargement, setChargement]       = useState(true);
    const [recherche, setRecherche]         = useState('');
    const [showModal, setShowModal]         = useState(false);
    const [nouveauProjet, setNouveauProjet] = useState({
        titre: '', description: ''
    });
    const [erreur, setErreur]               = useState('');
    const [succes, setSucces]               = useState('');
    const [pageCourante, setPageCourante] = useState(1);
    const projetsParPage = 6;

    // ── CHARGEMENT DES PROJETS ──
    const chargerProjets = async () => {
        try {
            const reponse = await api.get('/projets');
            setProjets(reponse.data);
        } catch (erreur) {
            console.error('Erreur:', erreur);
        } finally {
            setChargement(false);
        }
    };

    useEffect(() => {
        chargerProjets();
    }, []);

    // ── FILTRAGE PAR RECHERCHE ──
    // On filtre les projets selon ce que l'utilisateur tape
    
    const projetsFiltres = projets.filter(p =>
        p.titre.toLowerCase().includes(recherche.toLowerCase()) ||
        p.description?.toLowerCase().includes(recherche.toLowerCase())
    );

    // Pagination
    const totalPages    = Math.ceil(projetsFiltres.length / projetsParPage);
    const debut         = (pageCourante - 1) * projetsParPage;
    const fin           = debut + projetsParPage;
    const projetsPagines = projetsFiltres.slice(debut, fin);
    // ── CRÉER UN PROJET ──
    const creerProjet = async (e) => {
        e.preventDefault();
        setErreur('');

        if (!nouveauProjet.titre) {
            setErreur('Le titre est obligatoire');
            return;
        }

        try {
            await api.post('/projets', nouveauProjet);
            setSucces('✅ Projet créé avec succès !');
            setShowModal(false);
            setNouveauProjet({ titre: '', description: '' });
            chargerProjets(); // on recharge la liste

            setTimeout(() => setSucces(''), 3000);
        } catch (erreur) {
            setErreur(erreur.response?.data?.message || 'Erreur lors de la création');
        }
    };

    // ── SUPPRIMER UN PROJET ──
    const supprimerProjet = async (id, e) => {
        e.stopPropagation(); // empêche la navigation vers le détail

        if (!window.confirm('Supprimer ce projet ?')) return;

        try {
            await api.delete(`/projets/${id}`);
            setProjets(projets.filter(p => p.id !== id));
            setSucces('✅ Projet supprimé !');
            setTimeout(() => setSucces(''), 3000);
        } catch (erreur) {
            setErreur(erreur.response?.data?.message || 'Erreur suppression');
        }
    };

    // Couleurs aléatoires pour les cartes
    const couleurs = ['#6C63FF', '#00D4AA', '#FF6B9D', '#FFD93D', '#6BCB77'];
    const getCouleur = (index) => couleurs[index % couleurs.length];

    return (
        <div style={styles.layout}>
            

            <main style={styles.main}>
                {/* ── EN-TÊTE ── */}
                <div style={styles.header}>
                    <div>
                        <h1 style={styles.title}>
                            <FiFolder style={{color: '#6C63FF'}} /> Mes Projets
                        </h1>
                        <p style={styles.subtitle}>
                            {projets.length} projet{projets.length > 1 ? 's' : ''} au total
                        </p>
                    </div>
                    <button
                        style={styles.newBtn}
                        onClick={() => setShowModal(true)}
                    >
                        <FiPlus /> Nouveau projet
                    </button>
                </div>

                {/* ── MESSAGES ── */}
                {succes && <div style={styles.alertSuccess}>{succes}</div>}
                {erreur && <div style={styles.alertError}>⚠️ {erreur}</div>}

                {/* ── BARRE DE RECHERCHE ── */}
                <div style={styles.searchWrapper}>
                    <FiSearch style={styles.searchIcon} />
                    <input
                        type="text"
                        placeholder="Rechercher un projet..."
                        value={recherche}
                        onChange={(e) => {
                            setRecherche(e.target.value)
                            setPageCourante(1); // reset à la première page à chaque nouvelle recherche
                        }

                        }
                        style={styles.searchInput}
                    />
                </div>

                {/* ── LISTE DES PROJETS ── */}
                {chargement ? (
                    <div style={styles.loading}>
                        <p>Chargement des projets...</p>
                    </div>
                ) : projetsFiltres.length === 0 ? (
                    <div style={styles.empty}>
                        <FiFolder style={{fontSize: '3rem', color: '#2A2D3E'}} />
                        <p style={{color: '#8892A4'}}>
                            {recherche ? 'Aucun projet trouvé' : 'Aucun projet pour le moment'}
                        </p>
                        {!recherche && (
                            <button
                                style={styles.newBtn}
                                onClick={() => setShowModal(true)}
                            >
                                <FiPlus /> Créer mon premier projet
                            </button>
                        )}
                    </div>
                ) : (
                    <div style={styles.grid}>
                        {projetsPagines.map((projet, index) => (
                            <div
                                key={projet.id}
                                style={styles.card}
                                onClick={() => navigate(`/projets/${projet.id}`)}
                            >
                                {/* Bande colorée en haut */}
                                <div style={{
                                    ...styles.cardAccent,
                                    background: getCouleur(index)
                                }} />

                                {/* Contenu de la carte */}
                                <div style={styles.cardBody}>
                                    <div style={styles.cardHeader}>
                                        <div style={{
                                            ...styles.cardIcon,
                                            background: `${getCouleur(index)}20`,
                                            color: getCouleur(index)
                                        }}>
                                            <FiFolder />
                                        </div>
                                        <span style={{
                                            ...styles.badge,
                                            background: projet.statut === 'actif'
                                                ? 'rgba(0,212,170,0.15)'
                                                : 'rgba(139,146,164,0.15)',
                                            color: projet.statut === 'actif'
                                                ? '#00D4AA' : '#8892A4',
                                        }}>
                                            {projet.statut}
                                        </span>
                                    </div>

                                    <h3 style={styles.cardTitle}>{projet.titre}</h3>
                                    <p style={styles.cardDesc}>
                                        {projet.description || 'Aucune description'}
                                    </p>

                                    <div style={styles.cardMeta}>
                                        <span style={styles.metaItem}>
                                            <FiUser style={{color: '#6C63FF'}} />
                                            {projet.createur_nom}
                                        </span>
                                        <span style={styles.metaItem}>
                                            <FiCalendar style={{color: '#00D4AA'}} />
                                            {new Date(projet.date_creation)
                                                .toLocaleDateString('fr-FR')}
                                        </span>
                                    </div>

                                    {/* Actions */}
                                    <div style={styles.cardActions}>
                                        <button
                                            style={styles.actionBtn}
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                navigate(`/projets/${projet.id}`);
                                            }}
                                        >
                                            <FiEye /> Voir
                                        </button>
                                        <button
                                            style={{
                                                ...styles.actionBtn,
                                                ...styles.actionBtnDanger
                                            }}
                                            onClick={(e) => supprimerProjet(projet.id, e)}
                                        >
                                            <FiTrash2 /> Supprimer
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* ── PAGINATION ── */}
                {totalPages > 1 && (
                    <div style={styles.pagination}>
                        <button
                            style={{
                                ...styles.pageBtn,
                                opacity : pageCourante === 1 ? 0.4 : 1,
                                cursor  : pageCourante === 1 ? 'not-allowed' : 'pointer',
                            }}
                            onClick={() => setPageCourante(p => Math.max(1, p - 1))}
                            disabled={pageCourante === 1}
                        >
                            ← Précédent
                        </button>

                        <div style={styles.pageNombres}>
                            {Array.from({ length: totalPages }, (_, i) => i + 1).map(num => (
                                <button
                                    key={num}
                                    style={{
                                        ...styles.pageNombre,
                                        background : pageCourante === num
                                            ? 'linear-gradient(135deg, #6C63FF, #00D4AA)'
                                            : 'transparent',
                                        color      : pageCourante === num
                                            ? 'white' : '#8892B0',
                                        border     : pageCourante === num
                                            ? 'none' : '1px solid #2D3561',
                                    }}
                                    onClick={() => setPageCourante(num)}
                                >
                                    {num}
                                </button>
                            ))}
                        </div>

                        <button
                            style={{
                                ...styles.pageBtn,
                                opacity : pageCourante === totalPages ? 0.4 : 1,
                                cursor  : pageCourante === totalPages ? 'not-allowed' : 'pointer',
                            }}
                            onClick={() => setPageCourante(p => Math.min(totalPages, p + 1))}
                            disabled={pageCourante === totalPages}
                        >
                            Suivant →
                        </button>
                    </div>
                )}
            </main>

            {/* ── MODAL CRÉATION ── */}
            {showModal && (
                <div style={styles.modalOverlay}
                    onClick={() => setShowModal(false)}
                >
                    <div style={styles.modal}
                        onClick={(e) => e.stopPropagation()}
                    >
                        <h2 style={styles.modalTitle}>
                            <FiPlus style={{color: '#6C63FF'}} />
                            Nouveau Projet
                        </h2>

                        {erreur && (
                            <div style={styles.alertError}>⚠️ {erreur}</div>
                        )}

                        <form onSubmit={creerProjet}>
                            <div style={styles.formGroup}>
                                <label style={styles.label}>TITRE *</label>
                                <input
                                    type="text"
                                    placeholder="Nom du projet"
                                    value={nouveauProjet.titre}
                                    onChange={(e) => setNouveauProjet({
                                        ...nouveauProjet,
                                        titre: e.target.value
                                    })}
                                    style={styles.input}
                                    autoFocus
                                />
                            </div>

                            <div style={styles.formGroup}>
                                <label style={styles.label}>DESCRIPTION</label>
                                <textarea
                                    placeholder="Description du projet (optionnel)"
                                    value={nouveauProjet.description}
                                    onChange={(e) => setNouveauProjet({
                                        ...nouveauProjet,
                                        description: e.target.value
                                    })}
                                    style={{...styles.input, ...styles.textarea}}
                                    rows={4}
                                />
                            </div>

                            <div style={styles.modalActions}>
                                <button
                                    type="button"
                                    style={styles.cancelBtn}
                                    onClick={() => {
                                        setShowModal(false);
                                        setErreur('');
                                    }}
                                >
                                    Annuler
                                </button>
                                <button
                                    type="submit"
                                    style={styles.newBtn}
                                >
                                    <FiPlus /> Créer le projet
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

// ── STYLES ──
const styles = {
    layout: {
        display     : 'flex',
        height      : '100vh',
        background  : '#0F1117',
    },
    main: {
        flex        : 1,
        overflowY   : 'auto',
        padding     : '32px',
    },
    header: {
        display         : 'flex',
        justifyContent  : 'space-between',
        alignItems      : 'center',
        marginBottom    : '24px',
    },
    title: {
        display     : 'flex',
        alignItems  : 'center',
        gap         : '10px',
        fontSize    : '1.8rem',
        fontWeight  : '700',
        color       : '#FFFFFF',
        marginBottom: '4px',
    },
    subtitle: {
        color       : '#8892A4',
        fontSize    : '0.9rem',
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
    },
    alertSuccess: {
        background  : 'rgba(107,203,119,0.1)',
        border      : '1px solid rgba(107,203,119,0.3)',
        color       : '#6BCB77',
        padding     : '12px 16px',
        borderRadius: '8px',
        marginBottom: '16px',
        fontSize    : '0.9rem',
    },
    alertError: {
        background  : 'rgba(255,107,107,0.1)',
        border      : '1px solid rgba(255,107,107,0.3)',
        color       : '#FF6B6B',
        padding     : '12px 16px',
        borderRadius: '8px',
        marginBottom: '16px',
        fontSize    : '0.9rem',
    },
    searchWrapper: {
        position    : 'relative',
        marginBottom: '24px',
    },
    searchIcon: {
        position    : 'absolute',
        left        : '14px',
        top         : '50%',
        transform   : 'translateY(-50%)',
        color       : '#8892A4',
    },
    searchInput: {
        width       : '100%',
        maxWidth    : '400px',
        background  : '#1E2139',
        border      : '1px solid #2A2D3E',
        borderRadius: '8px',
        padding     : '12px 16px 12px 42px',
        color       : '#FFFFFF',
        fontSize    : '0.95rem',
        fontFamily  : 'Inter, sans-serif',
        outline     : 'none',
    },
    grid: {
        display                 : 'grid',
        gridTemplateColumns     : 'repeat(auto-fill, minmax(300px, 1fr))',
        gap                     : '20px',
    },
    card: {
        background      : '#1E2139',
        border          : '1px solid #2A2D3E',
        borderRadius    : '12px',
        overflow        : 'hidden',
        cursor          : 'pointer',
        transition      : 'all 0.3s ease',
    },
    cardAccent: {
        height      : '4px',
        width       : '100%',
    },
    cardBody: {
        padding     : '20px',
    },
    cardHeader: {
        display         : 'flex',
        justifyContent  : 'space-between',
        alignItems      : 'center',
        marginBottom    : '16px',
    },
    cardIcon: {
        width           : '40px',
        height          : '40px',
        borderRadius    : '10px',
        display         : 'flex',
        alignItems      : 'center',
        justifyContent  : 'center',
        fontSize        : '1.1rem',
    },
    badge: {
        padding         : '4px 10px',
        borderRadius    : '20px',
        fontSize        : '0.75rem',
        fontWeight      : '500',
        textTransform   : 'capitalize',
    },
    cardTitle: {
        fontSize        : '1rem',
        fontWeight      : '600',
        color           : '#FFFFFF',
        marginBottom    : '8px',
    },
    cardDesc: {
        fontSize        : '0.85rem',
        color           : '#8892A4',
        marginBottom    : '16px',
        lineHeight      : '1.5',
        display         : '-webkit-box',
        WebkitLineClamp : 2,
        WebkitBoxOrient : 'vertical',
        overflow        : 'hidden',
    },
    cardMeta: {
        display         : 'flex',
        gap             : '16px',
        marginBottom    : '16px',
    },
    metaItem: {
        display         : 'flex',
        alignItems      : 'center',
        gap             : '6px',
        fontSize        : '0.8rem',
        color           : '#8892A4',
    },
    cardActions: {
        display         : 'flex',
        gap             : '8px',
        borderTop       : '1px solid #2A2D3E',
        paddingTop      : '16px',
    },
    actionBtn: {
        display         : 'flex',
        alignItems      : 'center',
        gap             : '6px',
        padding         : '8px 14px',
        background      : 'transparent',
        border          : '1px solid #2A2D3E',
        borderRadius    : '6px',
        color           : '#8892A4',
        fontSize        : '0.8rem',
        fontFamily      : 'Inter, sans-serif',
        cursor          : 'pointer',
        transition      : 'all 0.2s ease',
    },
    actionBtnDanger: {
        color           : '#FF6B6B',
        borderColor     : 'rgba(255,107,107,0.3)',
    },
    loading: {
        textAlign   : 'center',
        color       : '#8892A4',
        padding     : '60px',
    },
    empty: {
        textAlign       : 'center',
        padding         : '60px',
        display         : 'flex',
        flexDirection   : 'column',
        alignItems      : 'center',
        gap             : '16px',
    },
    modalOverlay: {
        position        : 'fixed',
        top             : 0,
        left            : 0,
        right           : 0,
        bottom          : 0,
        background      : 'rgba(0,0,0,0.7)',
        display         : 'flex',
        alignItems      : 'center',
        justifyContent  : 'center',
        zIndex          : 1000,
        backdropFilter  : 'blur(4px)',
    },
    modal: {
        background      : '#1E2139',
        border          : '1px solid #2A2D3E',
        borderRadius    : '16px',
        padding         : '32px',
        width           : '100%',
        maxWidth        : '500px',
        animation       : 'fadeIn 0.3s ease',
    },
    modalTitle: {
        display         : 'flex',
        alignItems      : 'center',
        gap             : '10px',
        fontSize        : '1.3rem',
        fontWeight      : '600',
        color           : '#FFFFFF',
        marginBottom    : '24px',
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
    input: {
        width           : '100%',
        background      : '#0F1117',
        border          : '1px solid #2A2D3E',
        borderRadius    : '8px',
        padding         : '12px 16px',
        color           : '#FFFFFF',
        fontSize        : '0.95rem',
        fontFamily      : 'Inter, sans-serif',
        outline         : 'none',
        transition      : 'all 0.3s ease',
    },
    textarea: {
        resize          : 'vertical',
        minHeight       : '100px',
    },
    modalActions: {
        display         : 'flex',
        justifyContent  : 'flex-end',
        gap             : '12px',
        marginTop       : '8px',
    },
    cancelBtn: {
        padding         : '10px 20px',
        background      : 'transparent',
        border          : '1px solid #2A2D3E',
        borderRadius    : '8px',
        color           : '#8892A4',
        fontSize        : '0.9rem',
        fontFamily      : 'Inter, sans-serif',
        cursor          : 'pointer',
    },

    pagination: {
    display        : 'flex',
    justifyContent : 'center',
    alignItems     : 'center',
    gap            : '16px',
    marginTop      : '32px',
    paddingBottom  : '32px',
},
pageBtn: {
    display      : 'flex',
    alignItems   : 'center',
    padding      : '10px 20px',
    background   : '#1E2139',
    border       : '1px solid #2D3561',
    borderRadius : '8px',
    color        : '#E2E8F0',
    fontSize     : '14px',
    fontFamily   : 'Inter, sans-serif',
    fontWeight   : '500',
    transition   : 'all 0.2s ease',
},
pageNombres: {
    display : 'flex',
    gap     : '8px',
},
pageNombre: {
    width        : '36px',
    height       : '36px',
    borderRadius : '8px',
    fontSize     : '14px',
    fontFamily   : 'Inter, sans-serif',
    fontWeight   : '600',
    cursor       : 'pointer',
    transition   : 'all 0.2s ease',
},
};

export default Projets;