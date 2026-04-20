import { useLocation } from "react-router-dom";
import { FiBell, FiUser } from "react-icons/fi";
import { useAuth } from "../context/AuthContext";

// Dictionnaire URL → Titre affiché
const TITRES = {
  "/dashboard":  "Dashboard",
  "/projets":    "Mes Projets",
};

export default function Navbar() {
  const { utilisateur } = useAuth();
  const location = useLocation();

  // Trouver le bon titre selon l'URL
  function getTitre() {
    if (location.pathname.startsWith("/projets/")) return "Détail du projet";
    return TITRES[location.pathname] || "Digital Solutions";
  }

  return (
    <div style={styles.navbar}>

      {/* Titre de la page courante */}
      <h2 style={styles.titre}>{getTitre()}</h2>

      {/* Partie droite : cloche + utilisateur */}
      <div style={styles.droite}>

        {/* Bouton notifications */}
        <div style={styles.clocheContainer}>
          <FiBell style={styles.cloche} />
          <span style={styles.badge}>3</span>
        </div>

        {/* Avatar + nom utilisateur */}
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
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "16px 28px",
    background: "#1E2139",
    borderBottom: "1px solid #2D3561",
    position: "sticky",
    top: 0,
    zIndex: 50,
  },
  titre: {
    margin: 0,
    fontSize: "20px",
    fontWeight: "600",
    color: "#FFFFFF",
  },
  droite: {
    display: "flex",
    alignItems: "center",
    gap: "20px",
  },
  clocheContainer: {
    position: "relative",
    cursor: "pointer",
  },
  cloche: {
    fontSize: "22px",
    color: "#8892B0",
  },
  badge: {
    position: "absolute",
    top: "-6px",
    right: "-6px",
    background: "#FF6B6B",
    color: "#FFFFFF",
    fontSize: "10px",
    fontWeight: "700",
    borderRadius: "50%",
    width: "16px",
    height: "16px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  utilisateur: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    cursor: "pointer",
  },
  avatar: {
    width: "34px",
    height: "34px",
    borderRadius: "50%",
    background: "#6C63FF",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    color: "#FFFFFF",
  },
  nom: {
    fontSize: "14px",
    fontWeight: "500",
    color: "#E2E8F0",
  },
};