import { useLocation } from "react-router-dom";
import { FiBell, FiUser } from "react-icons/fi";
import { useAuth } from "../context/AuthContext";
import { useState, useEffect } from "react";
import api from "../services/api";

const TITRES = {
    "/dashboard" : "Dashboard",
    "/projets"   : "Mes Projets",
    "/profil"    : "Mon Profil",
};

export default function Navbar() {
    const { utilisateur } = useAuth();
    const location = useLocation();
    const [notifCount, setNotifCount] = useState(0);

    // Charger le nombre de notifications non lues
    useEffect(() => {
        const chargerNotifs = async () => {
            try {
                const reponse = await api.get('/notifications');
                const nonLues = reponse.data.filter(n => !n.lu);
                setNotifCount(nonLues.length);
            } catch {
                setNotifCount(0);
            }
        };
        chargerNotifs();
    }, [location]); // se recharge à chaque changement de page

    function getTitre() {
        if (location.pathname.startsWith("/projets/")) return "Détail du projet";
        return TITRES[location.pathname] || "Digital Solutions";
    }

    return (
        <div style={styles.navbar}>
            <h2 style={styles.titre}>{getTitre()}</h2>

            <div style={styles.droite}>
                <div style={styles.clocheContainer}>
                    <FiBell style={styles.cloche} />
                    {notifCount > 0 && (
                        <span style={styles.badge}>{notifCount}</span>
                    )}
                </div>

                <div style={styles.utilisateur}>
                    <div style={styles.avatar}>
                        <FiUser size={16} />
                    </div>
                    <span style={styles.nom}>
                        {utilisateur?.nom || "Utilisateur"}
                    </span>
                </div>
            </div>
        </div>
    );
}

const styles = {
    navbar: {
        display        : "flex",
        justifyContent : "space-between",
        alignItems     : "center",
        padding        : "16px 28px",
        background     : "#1E2139",
        borderBottom   : "1px solid #2D3561",
        position       : "sticky",
        top            : 0,
        zIndex         : 50,
    },
    titre: {
        margin     : 0,
        fontSize   : "20px",
        fontWeight : "600",
        color      : "#FFFFFF",
    },
    droite: {
        display    : "flex",
        alignItems : "center",
        gap        : "20px",
    },
    clocheContainer: {
        position : "relative",
        cursor   : "pointer",
    },
    cloche: {
        fontSize : "22px",
        color    : "#8892B0",
    },
    badge: {
        position     : "absolute",
        top          : "-6px",
        right        : "-6px",
        background   : "#FF6B6B",
        color        : "#FFFFFF",
        fontSize     : "10px",
        fontWeight   : "700",
        borderRadius : "50%",
        width        : "16px",
        height       : "16px",
        display      : "flex",
        alignItems   : "center",
        justifyContent: "center",
    },
    utilisateur: {
        display    : "flex",
        alignItems : "center",
        gap        : "10px",
        cursor     : "pointer",
    },
    avatar: {
        width          : "34px",
        height         : "34px",
        borderRadius   : "50%",
        background     : "#6C63FF",
        display        : "flex",
        alignItems     : "center",
        justifyContent : "center",
        color          : "#FFFFFF",
    },
    nom: {
        fontSize   : "14px",
        fontWeight : "500",
        color      : "#E2E8F0",
    },
};