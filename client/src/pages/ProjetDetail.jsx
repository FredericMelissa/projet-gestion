// ============================================================
// pages/ProjetDetail.jsx
// Tableau Kanban avec Drag & Drop
// ============================================================

import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";
import api from "../services/api";
import { FiPlus, FiArrowLeft, FiTrash2, FiCheck } from "react-icons/fi";

// Les 3 colonnes du Kanban
const COLONNES = [
    { id: "a_faire",  label: "📋 À faire",  couleur: "#FF6B6B" },
    { id: "en_cours", label: "⚙️ En cours", couleur: "#FFD93D" },
    { id: "termine",  label: "✅ Terminé",  couleur: "#6BCB77" },
];

export default function ProjetDetail() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [projet, setProjet]         = useState(null);
    const [taches, setTaches]         = useState([]);
    const [chargement, setChargement] = useState(true);
    const [erreur, setErreur]         = useState("");
    const [modalOuvert, setModalOuvert] = useState(false);
    const [nouvelleTache, setNouvelleTache] = useState({
        titre: "", description: "", echeance: "",
    });

    useEffect(() => {
        chargerDonnees();
    }, [id]);

    async function chargerDonnees() {
        try {
            setChargement(true);
            const [resProjet, resTaches] = await Promise.all([
                api.get(`/projets/${id}`),
                api.get(`/projets/${id}/taches`),
            ]);
            setProjet(resProjet.data);
            setTaches(resTaches.data);
        } catch (err) {
            setErreur("Impossible de charger le projet.");
        } finally {
            setChargement(false);
        }
    }

    async function creerTache(e) {
        e.preventDefault();
        if (!nouvelleTache.titre.trim()) return;
        try {
            await api.post(`/projets/${id}/taches`, {
                ...nouvelleTache,
                statut: "a_faire",
            });
            setModalOuvert(false);
            setNouvelleTache({ titre: "", description: "", echeance: "" });
            chargerDonnees();
        } catch {
            setErreur("Erreur lors de la création de la tâche.");
        }
    }

    async function changerStatut(tacheId, nouveauStatut) {
        try {
            await api.patch(`/taches/${tacheId}/statut`, { statut: nouveauStatut });
            chargerDonnees();
        } catch {
            setErreur("Erreur lors du changement de statut.");
        }
    }

    async function supprimerTache(tacheId) {
        if (!window.confirm("Supprimer cette tâche ?")) return;
        try {
            await api.delete(`/taches/${tacheId}`);
            chargerDonnees();
        } catch {
            setErreur("Erreur lors de la suppression.");
        }
    }

    // ── FONCTION DRAG & DROP ──
    // C'est elle qui s'exécute quand on lâche une carte
    async function onDragEnd(result) {
        // Si on lâche en dehors d'une colonne → on annule
        if (!result.destination) return;

        const colonneDepart  = result.source.droppableId;
        const colonneArrivee = result.destination.droppableId;

        // Si on lâche dans la même colonne → rien à faire
        if (colonneDepart === colonneArrivee) return;

        const tacheId = parseInt(result.draggableId);

        // On met à jour l'affichage immédiatement (sans attendre l'API)
        // C'est ce qu'on appelle "optimistic update" — l'interface
        // réagit instantanément et l'API confirme après
        setTaches(prev => prev.map(t =>
            t.id === tacheId ? { ...t, statut: colonneArrivee } : t
        ));

        // On envoie la mise à jour au Backend
        try {
            await api.patch(`/taches/${tacheId}/statut`, {
                statut: colonneArrivee
            });
        } catch {
            // Si l'API échoue, on recharge les vraies données
            chargerDonnees();
            setErreur("Erreur lors du déplacement de la tâche.");
        }
    }

    function tachesDeLaColonne(colonneId) {
        return taches.filter((t) => t.statut === colonneId);
    }

    function statutSuivant(statutActuel) {
        if (statutActuel === "a_faire")  return "en_cours";
        if (statutActuel === "en_cours") return "termine";
        return null;
    }

    if (chargement) return <div style={styles.centre}>Chargement...</div>;
    if (erreur)     return <div style={styles.centre}>{erreur}</div>;
    if (!projet)    return <div style={styles.centre}>Projet introuvable.</div>;

    return (
        <div style={styles.page}>

            {/* ── EN-TÊTE ── */}
            <div style={styles.entete}>
                <button style={styles.btnRetour} onClick={() => navigate("/projets")}>
                    <FiArrowLeft /> Retour
                </button>
                <div style={{flex: 1}}>
                    <h1 style={styles.titre}>{projet.titre}</h1>
                    <p style={styles.description}>{projet.description}</p>
                </div>
                <button style={styles.btnCreer} onClick={() => setModalOuvert(true)}>
                    <FiPlus /> Nouvelle tâche
                </button>
            </div>

            {/* ── STATISTIQUES RAPIDES ── */}
            <div style={styles.statsBar}>
                {COLONNES.map(col => (
                    <div key={col.id} style={styles.statItem}>
                        <span style={{...styles.statDot, background: col.couleur}} />
                        <span style={styles.statLabel}>{col.label}</span>
                        <span style={{
                            ...styles.statBadge,
                            background : `${col.couleur}20`,
                            color      : col.couleur,
                        }}>
                            {tachesDeLaColonne(col.id).length}
                        </span>
                    </div>
                ))}
                <div style={styles.statItem}>
                    <span style={styles.statLabel}>Total</span>
                    <span style={styles.statBadge}>{taches.length} tâches</span>
                </div>
            </div>

            {/* ── TABLEAU KANBAN AVEC DRAG & DROP ── */}
            {/* DragDropContext entoure TOUT le kanban */}
            <DragDropContext onDragEnd={onDragEnd}>
                <div style={styles.kanban}>
                    {COLONNES.map((colonne) => (
                        <div key={colonne.id} style={styles.colonne}>

                            {/* Titre de la colonne */}
                            <div style={styles.titreColonne}>
                                <div style={styles.titreCologneGauche}>
                                    <div style={{
                                        ...styles.colonneIndicateur,
                                        background: colonne.couleur
                                    }}/>
                                    <span style={styles.colonneLabel}>
                                        {colonne.label}
                                    </span>
                                </div>
                                <span style={{
                                    ...styles.badge,
                                    background : `${colonne.couleur}20`,
                                    color      : colonne.couleur,
                                }}>
                                    {tachesDeLaColonne(colonne.id).length}
                                </span>
                            </div>

                            {/* Droppable = zone où on peut déposer */}
                            <Droppable droppableId={colonne.id}>
                                {(provided, snapshot) => (
                                    <div
                                        ref={provided.innerRef}
                                        {...provided.droppableProps}
                                        style={{
                                            ...styles.listeTaches,
                                            background: snapshot.isDraggingOver
                                                ? `${colonne.couleur}10`
                                                : 'transparent',
                                            borderRadius   : '8px',
                                            minHeight      : '200px',
                                            padding        : '8px',
                                            transition     : 'background 0.2s ease',
                                        }}
                                    >
                                        {tachesDeLaColonne(colonne.id).map((tache, index) => (

                                            // Draggable = carte qu'on peut glisser
                                            <Draggable
                                                key={tache.id}
                                                draggableId={String(tache.id)}
                                                index={index}
                                            >
                                                {(provided, snapshot) => (
                                                    <div
                                                        ref={provided.innerRef}
                                                        {...provided.draggableProps}
                                                        {...provided.dragHandleProps}
                                                        style={{
                                                            ...styles.carte,
                                                            ...provided.draggableProps.style,
                                                            // Effet visuel pendant le glissement
                                                            boxShadow: snapshot.isDragging
                                                                ? `0 8px 32px rgba(108,99,255,0.4)`
                                                                : 'none',
                                                            transform: snapshot.isDragging
                                                                ? `${provided.draggableProps.style?.transform} rotate(2deg)`
                                                                : provided.draggableProps.style?.transform,
                                                            opacity: snapshot.isDragging ? 0.9 : 1,
                                                            border: snapshot.isDragging
                                                                ? '1px solid #6C63FF'
                                                                : '1px solid #2D3561',
                                                        }}
                                                    >
                                                        {/* Indicateur de couleur */}
                                                        <div style={{
                                                            width      : '3px',
                                                            height     : '100%',
                                                            background : colonne.couleur,
                                                            position   : 'absolute',
                                                            left       : 0,
                                                            top        : 0,
                                                            borderRadius: '10px 0 0 10px',
                                                        }}/>

                                                        <p style={styles.titreTache}>
                                                            {tache.titre}
                                                        </p>

                                                        {tache.description && (
                                                            <p style={styles.descTache}>
                                                                {tache.description}
                                                            </p>
                                                        )}

                                                        {tache.echeance && (
                                                            <p style={styles.echeance}>
                                                                📅 {new Date(tache.echeance)
                                                                    .toLocaleDateString("fr-FR")}
                                                            </p>
                                                        )}

                                                        <div style={styles.actions}>
                                                            {statutSuivant(tache.statut) && (
                                                                <button
                                                                    style={styles.btnAvancer}
                                                                    onClick={() => changerStatut(
                                                                        tache.id,
                                                                        statutSuivant(tache.statut)
                                                                    )}
                                                                >
                                                                    <FiCheck /> Avancer
                                                                </button>
                                                            )}
                                                            <button
                                                                style={styles.btnSupprimer}
                                                                onClick={() => supprimerTache(tache.id)}
                                                            >
                                                                <FiTrash2 />
                                                            </button>
                                                        </div>
                                                    </div>
                                                )}
                                            </Draggable>
                                        ))}

                                        {/* Espace réservé pendant le glissement */}
                                        {provided.placeholder}

                                        {tachesDeLaColonne(colonne.id).length === 0 && (
                                            <p style={styles.vide}>
                                                Glisse une tâche ici
                                            </p>
                                        )}
                                    </div>
                                )}
                            </Droppable>
                        </div>
                    ))}
                </div>
            </DragDropContext>

            {/* ── MODAL CRÉATION ── */}
            {modalOuvert && (
                <div style={styles.overlay}>
                    <div style={styles.modal}>
                        <h2 style={styles.titreModal}>✨ Nouvelle tâche</h2>

                        <form onSubmit={creerTache}>
                            <div style={styles.champ}>
                                <label style={styles.label}>TITRE *</label>
                                <input
                                    style={styles.input}
                                    type="text"
                                    placeholder="Ex : Créer la page login"
                                    value={nouvelleTache.titre}
                                    onChange={(e) => setNouvelleTache({
                                        ...nouvelleTache, titre: e.target.value
                                    })}
                                    required
                                    autoFocus
                                />
                            </div>

                            <div style={styles.champ}>
                                <label style={styles.label}>DESCRIPTION</label>
                                <textarea
                                    style={{...styles.input, height: "80px", resize: "vertical"}}
                                    placeholder="Détails de la tâche..."
                                    value={nouvelleTache.description}
                                    onChange={(e) => setNouvelleTache({
                                        ...nouvelleTache, description: e.target.value
                                    })}
                                />
                            </div>

                            <div style={styles.champ}>
                                <label style={styles.label}>ÉCHÉANCE</label>
                                <input
                                    style={styles.input}
                                    type="date"
                                    value={nouvelleTache.echeance}
                                    onChange={(e) => setNouvelleTache({
                                        ...nouvelleTache, echeance: e.target.value
                                    })}
                                />
                            </div>

                            <div style={styles.boutonsModal}>
                                <button
                                    type="button"
                                    style={styles.btnAnnuler}
                                    onClick={() => setModalOuvert(false)}
                                >
                                    Annuler
                                </button>
                                <button type="submit" style={styles.btnCreerModal}>
                                    <FiPlus /> Créer la tâche
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

// ── STYLES ──
const styles = {
    page: {
        padding    : "24px",
        minHeight  : "100vh",
        background : "#0F1117",
        color      : "#E2E8F0",
        fontFamily : "Inter, sans-serif",
    },
    centre: {
        display        : "flex",
        justifyContent : "center",
        alignItems     : "center",
        height         : "100vh",
        color          : "#E2E8F0",
        background     : "#0F1117",
    },
    entete: {
        display     : "flex",
        alignItems  : "center",
        gap         : "20px",
        marginBottom: "24px",
        flexWrap    : "wrap",
    },
    btnRetour: {
        display     : "flex",
        alignItems  : "center",
        gap         : "6px",
        background  : "#1E2139",
        border      : "1px solid #2D3561",
        color       : "#E2E8F0",
        padding     : "8px 16px",
        borderRadius: "8px",
        cursor      : "pointer",
        fontSize    : "14px",
    },
    titre: {
        fontSize  : "24px",
        fontWeight: "700",
        margin    : 0,
        color     : "#FFFFFF",
    },
    description: {
        margin   : "4px 0 0",
        color    : "#8892B0",
        fontSize : "14px",
    },
    btnCreer: {
        display     : "flex",
        alignItems  : "center",
        gap         : "6px",
        background  : "linear-gradient(135deg, #6C63FF, #00D4AA)",
        border      : "none",
        color       : "#FFFFFF",
        padding     : "10px 20px",
        borderRadius: "8px",
        cursor      : "pointer",
        fontSize    : "14px",
        fontWeight  : "600",
    },
    statsBar: {
        display      : "flex",
        gap          : "16px",
        marginBottom : "24px",
        padding      : "16px",
        background   : "#1E2139",
        borderRadius : "12px",
        border       : "1px solid #2D3561",
        flexWrap     : "wrap",
    },
    statItem: {
        display    : "flex",
        alignItems : "center",
        gap        : "8px",
    },
    statDot: {
        width        : "8px",
        height       : "8px",
        borderRadius : "50%",
        flexShrink   : 0,
    },
    statLabel: {
        fontSize : "13px",
        color    : "#8892B0",
    },
    statBadge: {
        background   : "#2D3561",
        color        : "#8892B0",
        borderRadius : "12px",
        padding      : "2px 10px",
        fontSize     : "12px",
        fontWeight   : "600",
    },
    kanban: {
        display    : "flex",
        gap        : "16px",
        alignItems : "flex-start",
    },
    colonne: {
        flex         : 1,
        background   : "#1E2139",
        borderRadius : "12px",
        padding      : "16px",
        minHeight    : "400px",
    },
    titreColonne: {
        display        : "flex",
        justifyContent : "space-between",
        alignItems     : "center",
        marginBottom   : "12px",
    },
    titreCologneGauche: {
        display    : "flex",
        alignItems : "center",
        gap        : "8px",
    },
    colonneIndicateur: {
        width        : "4px",
        height       : "16px",
        borderRadius : "2px",
    },
    colonneLabel: {
        fontSize   : "14px",
        fontWeight : "600",
        color      : "#FFFFFF",
    },
    badge: {
        borderRadius : "12px",
        padding      : "2px 10px",
        fontSize     : "12px",
        fontWeight   : "600",
    },
    listeTaches: {
        display       : "flex",
        flexDirection : "column",
        gap           : "10px",
    },
    carte: {
        background   : "#0F1117",
        borderRadius : "10px",
        padding      : "14px 14px 14px 18px",
        border       : "1px solid #2D3561",
        position     : "relative",
        cursor       : "grab",
        transition   : "box-shadow 0.2s ease",
    },
    titreTache: {
        margin     : "0 0 6px",
        fontWeight : "600",
        fontSize   : "14px",
        color      : "#FFFFFF",
    },
    descTache: {
        margin   : "0 0 6px",
        fontSize : "13px",
        color    : "#8892B0",
    },
    echeance: {
        margin   : "0 0 10px",
        fontSize : "12px",
        color    : "#00D4AA",
    },
    actions: {
        display    : "flex",
        justifyContent: "space-between",
        alignItems : "center",
        marginTop  : "10px",
    },
    btnAvancer: {
        display     : "flex",
        alignItems  : "center",
        gap         : "4px",
        background  : "#6C63FF22",
        border      : "1px solid #6C63FF",
        color       : "#6C63FF",
        padding     : "4px 10px",
        borderRadius: "6px",
        cursor      : "pointer",
        fontSize    : "12px",
    },
    btnSupprimer: {
        background : "transparent",
        border     : "none",
        color      : "#FF6B6B",
        cursor     : "pointer",
        fontSize   : "16px",
    },
    vide: {
        textAlign : "center",
        color     : "#8892B0",
        fontSize  : "13px",
        padding   : "40px 0",
        border    : "2px dashed #2D3561",
        borderRadius: "8px",
    },
    overlay: {
        position       : "fixed",
        top            : 0,
        left           : 0,
        right          : 0,
        bottom         : 0,
        background     : "rgba(0,0,0,0.7)",
        display        : "flex",
        justifyContent : "center",
        alignItems     : "center",
        zIndex         : 1000,
        backdropFilter : "blur(4px)",
    },
    modal: {
        background   : "#1E2139",
        borderRadius : "16px",
        padding      : "32px",
        width        : "100%",
        maxWidth     : "480px",
        border       : "1px solid #2D3561",
    },
    titreModal: {
        margin   : "0 0 24px",
        fontSize : "20px",
        color    : "#FFFFFF",
    },
    champ        : { marginBottom: "16px" },
    label: {
        display      : "block",
        marginBottom : "6px",
        fontSize     : "11px",
        color        : "#8892B0",
        fontWeight   : "600",
        letterSpacing: "0.08em",
    },
    input: {
        width        : "100%",
        background   : "#0F1117",
        border       : "1px solid #2D3561",
        color        : "#E2E8F0",
        borderRadius : "8px",
        padding      : "10px 12px",
        fontSize     : "14px",
        boxSizing    : "border-box",
        fontFamily   : "Inter, sans-serif",
        outline      : "none",
    },
    boutonsModal: {
        display        : "flex",
        gap            : "12px",
        justifyContent : "flex-end",
        marginTop      : "24px",
    },
    btnAnnuler: {
        background   : "transparent",
        border       : "1px solid #2D3561",
        color        : "#8892B0",
        padding      : "10px 20px",
        borderRadius : "8px",
        cursor       : "pointer",
        fontSize     : "14px",
    },
    btnCreerModal: {
        display     : "flex",
        alignItems  : "center",
        gap         : "6px",
        background  : "linear-gradient(135deg, #6C63FF, #00D4AA)",
        border      : "none",
        color       : "#FFFFFF",
        padding     : "10px 20px",
        borderRadius: "8px",
        cursor      : "pointer",
        fontSize    : "14px",
        fontWeight  : "600",
    },
};