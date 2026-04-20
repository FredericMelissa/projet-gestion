// ============================================================
// components/Sidebar.jsx
// Barre de navigation latérale
// ============================================================

import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
    FiGrid, FiFolder, FiUser,
    FiLogOut, FiChevronLeft, FiChevronRight
} from 'react-icons/fi';

// Les liens de navigation
const navItems = [
    { icon: FiGrid,   label: 'Dashboard', path: '/dashboard' },
    { icon: FiFolder, label: 'Projets',   path: '/projets'   },
    { icon: FiUser,   label: 'Profil',    path: '/profil'    },
];

const Sidebar = () => {
    const [reduite, setReduite] = useState(false); // sidebar ouverte ou réduite
    const { utilisateur, deconnexion } = useAuth();
    const navigate  = useNavigate();
    const location  = useLocation(); // pour savoir sur quelle page on est

    const handleDeconnexion = () => {
        deconnexion();
        navigate('/login');
    };

    return (
        <div style={{
            ...styles.sidebar,
            width: reduite ? '70px' : '240px',
        }}>

            {/* ── LOGO ── */}
            <div style={styles.logoZone}>
                <div style={styles.logo}>DP</div>
                {!reduite && (
                    <span style={styles.logoText}>Digital Projects</span>
                )}
                <button
                    style={styles.toggleBtn}
                    onClick={() => setReduite(!reduite)}
                >
                    {reduite ? <FiChevronRight /> : <FiChevronLeft />}
                </button>
            </div>

            {/* ── BOUTON RÉDUIRE ── */}
            <button
                style={styles.toggleBtn}
                onClick={() => setReduite(!reduite)}
            >
                {reduite ? <FiChevronRight /> : <FiChevronLeft />}
            </button>

            {/* ── NAVIGATION ── */}
            <nav style={styles.nav}>
                {navItems.map((item) => {
                    const estActif = location.pathname === item.path;
                    const Icon     = item.icon;

                    return (
                        <div
                            key={item.path}
                            style={{
                                ...styles.navItem,
                                background  : estActif ? 'rgba(108,99,255,0.15)' : 'transparent',
                                borderColor : estActif ? '#6C63FF' : 'transparent',
                                color       : estActif ? '#6C63FF' : '#8892A4',
                            }}
                            onClick={() => navigate(item.path)}
                        >
                            <Icon style={styles.navIcon} />
                            {!reduite && (
                                <span style={styles.navLabel}>{item.label}</span>
                            )}
                        </div>
                    );
                })}
            </nav>

            {/* ── PROFIL + DÉCONNEXION ── */}
            <div style={styles.bottomZone}>
                {!reduite && (
                    <div style={styles.userInfo}>
                        <div style={styles.avatar}>
                            {utilisateur?.nom?.charAt(0).toUpperCase()}
                        </div>
                        <div>
                            <p style={styles.userName}>{utilisateur?.nom}</p>
                            <p style={styles.userRole}>{utilisateur?.role}</p>
                        </div>
                    </div>
                )}

                <button
                    style={styles.logoutBtn}
                    onClick={handleDeconnexion}
                >
                    <FiLogOut />
                    {!reduite && <span>Déconnexion</span>}
                </button>
            </div>
        </div>
    );
};

// ── STYLES ──
const styles = {
    sidebar: {
        height          : '100vh',
        background      : '#1A1D2E',
        borderRight     : '1px solid #2A2D3E',
        display         : 'flex',
        flexDirection   : 'column',
        padding         : '24px 12px',
        position        : 'relative',
        top             : 0,
        zIndex         : 200,
        transition      : 'width 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        overflow        : 'visible',
        flexShrink      : 0,
    },
    logoZone: {
        display         : 'flex',
        alignItems      : 'center',
        gap             : '12px',
        marginBottom    : '32px',
        paddingLeft     : '8px',
    },
    logo: {
        width           : '36px',
        height          : '36px',
        borderRadius    : '10px',
        background      : 'linear-gradient(135deg, #6C63FF, #00D4AA)',
        display         : 'flex',
        alignItems      : 'center',
        justifyContent  : 'center',
        fontSize        : '0.85rem',
        fontWeight      : '700',
        color           : 'white',
        flexShrink      : 0,
    },
    logoText: {
        fontSize        : '0.95rem',
        fontWeight      : '600',
        color           : '#FFFFFF',
        whiteSpace      : 'nowrap',
    },
    toggleBtn: {
        position        : 'absolute',
        top             : '24px',
        right           : '-12px',
        width           : '24px',
        height          : '24px',
        borderRadius    : '50%',
        background      : '#6C63FF',
        border          : 'none',
        color           : 'white',
        cursor          : 'pointer',
        display         : 'flex',
        alignItems      : 'center',
        justifyContent  : 'center',
        fontSize        : '0.75rem',
        zIndex          : 200,
    },
    nav: {
        flex            : 1,
        display         : 'flex',
        flexDirection   : 'column',
        gap             : '4px',
    },
    navItem: {
        display         : 'flex',
        alignItems      : 'center',
        gap             : '12px',
        padding         : '12px',
        borderRadius    : '8px',
        cursor          : 'pointer',
        border          : '1px solid transparent',
        transition      : 'all 0.2s ease',
        whiteSpace      : 'nowrap',
    },
    navIcon: {
        fontSize        : '1.1rem',
        flexShrink      : 0,
    },
    navLabel: {
        fontSize        : '0.9rem',
        fontWeight      : '500',
    },
    bottomZone: {
        borderTop       : '1px solid #2A2D3E',
        paddingTop      : '16px',
        display         : 'flex',
        flexDirection   : 'column',
        gap             : '12px',
    },
    userInfo: {
        display         : 'flex',
        alignItems      : 'center',
        gap             : '10px',
        padding         : '8px',
    },
    avatar: {
        width           : '32px',
        height          : '32px',
        borderRadius    : '50%',
        background      : 'linear-gradient(135deg, #6C63FF, #00D4AA)',
        display         : 'flex',
        alignItems      : 'center',
        justifyContent  : 'center',
        fontSize        : '0.85rem',
        fontWeight      : '700',
        color           : 'white',
        flexShrink      : 0,
    },
    userName: {
        fontSize        : '0.85rem',
        fontWeight      : '500',
        color           : '#FFFFFF',
        whiteSpace      : 'nowrap',
    },
    userRole: {
        fontSize        : '0.75rem',
        color           : '#8892A4',
        textTransform   : 'capitalize',
    },
    logoutBtn: {
        display         : 'flex',
        alignItems      : 'center',
        gap             : '10px',
        padding         : '10px 12px',
        borderRadius    : '8px',
        background      : 'transparent',
        border          : '1px solid rgba(255,107,107,0.3)',
        color           : '#FF6B6B',
        cursor          : 'pointer',
        fontSize        : '0.9rem',
        fontFamily      : 'Inter, sans-serif',
        transition      : 'all 0.2s ease',
        whiteSpace      : 'nowrap',
    },
};

export default Sidebar;