// ============================================================
// pages/ProjetDetail.jsx
// Tableau Kanban avec Drag & Drop
// ============================================================

import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";
import api from "../services/api";
import { FiPlus, FiArrowLeft, FiTrash2, FiCheck, FiMessageSquare } from "react-icons/fi";

// Les 3 colonnes du Kanban
const COLONNES = [
    { id: "a_faire",  label: "📋 À faire",  couleur: "#FF6B6B" },
    { id: "en_cours", label: "⚙️ En cours", couleur: "#FFD93D" },
    { id: "termine",  label: "✅ Terminé",  couleur: "#6BCB77" },
];

export default function ProjetDetail() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [tacheSelectionnee, setTacheSelectionnee] = useState(null);
    const [commentaires, setCommentaires]           = useState([]);
    const [nouveauCommentaire, setNouveauCommentaire] = useState('');
    const [chargementCommentaires, setChargementCommentaires] = useState(false);
    const [rechercheMembre, setRechercheMembre] = useState('');
    const [membres, setMembres] = useState([]);
    const [tousUtilisateurs, setTousUtilisateurs] = useState([]);
    const [membreSelectionne, setMembreSelectionne] = useState('');
    const [succesAjout, setSuccesAjout] = useState('');
    const [erreurAjout, setErreurAjout] = useState('');
    const [projet, setProjet]         = useState(null);
    const [taches, setTaches]         = useState([]);
    const [chargement, setChargement] = useState(true);
    const [erreur, setErreur]         = useState("");
    const [modalOuvert, setModalOuvert] = useState(false);
    const [nouvelleTache, setNouvelleTache] = useState({
        titre: "", description: "", echeance: "", assigne_a_id : "",
    });

    useEffect(() => {
        chargerDonnees();
    }, [id]);

    async function chargerDonnees() {
      try {
          setChargement(true);
          const [resProjet, resTaches, resMembres, tousUsers] = await Promise.all([
              api.get(`/projets/${id}`),
              api.get(`/projets/${id}/taches`),
              api.get(`/utilisateurs/projet/${id}/membres`),
              api.get(`/utilisateurs`),
          ]);
          setProjet(resProjet.data);
          setTaches(resTaches.data);
          setMembres(resMembres.data);
          setTousUtilisateurs(tousUsers.data);
      } catch (err) {
          setErreur("Impossible de charger le projet.");
      } finally {
          setChargement(false);
      }
    }


    async function ajouterMembre(e) {
      e.preventDefault();
      setErreurAjout('');
      setSuccesAjout('');

      if (!membreSelectionne) {
          setErreurAjout('Sélectionne un utilisateur');
          return;
      }

      try {
          await api.post(`/utilisateurs/projet/${id}/membres`, {
              utilisateur_id: membreSelectionne
          });
          setSuccesAjout('✅ Membre ajouté !');
          setMembreSelectionne('');
          chargerDonnees();
          setTimeout(() => setSuccesAjout(''), 3000);
      } catch (erreur) {
          setErreurAjout(erreur.response?.data?.message || 'Erreur lors de l\'ajout');
      }
    }


    async function chargerCommentaires(tacheId) {
        setChargementCommentaires(true);
        try {
            const reponse = await api.get(`/taches/${tacheId}/commentaires`);
            setCommentaires(reponse.data);
        } catch {
            console.error('Erreur chargement commentaires');
        } finally {
            setChargementCommentaires(false);
        }
    }

    async function envoyerCommentaire(e) {
    e.preventDefault();
    if (!nouveauCommentaire.trim()) return;

    try {
        await api.post(`/taches/${tacheSelectionnee.id}/commentaires`, {
            contenu: nouveauCommentaire
        });
        setNouveauCommentaire('');
        chargerCommentaires(tacheSelectionnee.id);
    } catch {
        console.error('Erreur envoi commentaire');
    }
}

    async function supprimerCommentaire(commentaireId) {
        try {
            await api.delete(`/taches/commentaires/${commentaireId}`);
            chargerCommentaires(tacheSelectionnee.id);
        } catch {
            console.error('Erreur suppression commentaire');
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


        // Calcul de la progression
    const totalTaches    = taches.length;
    const tachesTerminees = taches.filter(t => t.statut === 'termine').length;
    const progression    = totalTaches > 0
        ? Math.round((tachesTerminees / totalTaches) * 100)
        : 0;
    const toutTermine   = totalTaches > 0 && tachesTerminees === totalTaches;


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

            {/* ── BARRE DE PROGRESSION ── */}
            <div style={styles.progressSection}>
              <div style={styles.progressHeader}>
                <span style={styles.progressLabel}>
                    Progression du projet
                </span>
                <span style={{
                    ...styles.progressPct,
                    color: progression === 100 ? '#6BCB77' : '#6C63FF'
                }}>
                    {progression}%
                </span>
              </div>
              <div style={styles.progressBar}>
                <div style={{
                    ...styles.progressFill,
                    width      : `${progression}%`,
                    background : progression === 100
                        ? 'linear-gradient(90deg, #6BCB77, #00D4AA)'
                        : 'linear-gradient(90deg, #6C63FF, #00D4AA)',
                }}/>
              </div>

              {/* Message quand tout est terminé */}
              {toutTermine && (
                <div style={styles.felicitations}>
                    🎉 Toutes les tâches sont terminées !
                    Vous pouvez archiver ce projet.
                  <button
                    style={styles.btnArchiver}
                    onClick={async () => {
                        try {
                            await api.put(`/projets/${id}`, { statut: 'archive' });
                            navigate('/projets');
                        } catch (erreur) {
                            if (erreur.response?.status === 403) {
                                alert('❌ Seul le créateur du projet peut l\'archiver !');
                            } else {
                                alert('Une erreur est survenue.');
                            }
                        }
                    }}
                  >
                    Archiver le projet
                  </button>
                </div>
              )}
            </div>                


                  {/* ── SECTION MEMBRES ── */}
            <div style={styles.membresSection}>
                <h3 style={styles.membresTitre}>👥 Membres du projet</h3>

                {/* Liste des membres actuels */}
                <div style={styles.membresList}>
                    {membres.map(membre => (
                        <div key={membre.id} style={styles.membreBadge}>
                            <div style={styles.membreAvatar}>
                                {membre.nom.charAt(0).toUpperCase()}
                            </div>
                            <span style={styles.membreNom}>{membre.nom}</span>
                        </div>
                    ))}
                </div>

                {/* Formulaire d'ajout avec recherche */}
          <form onSubmit={ajouterMembre} style={styles.ajoutMembreForm}>
              {succesAjout && (
                  <p style={styles.alertSuccess}>{succesAjout}</p>
              )}
              {erreurAjout && (
                  <p style={styles.alertError}>⚠️ {erreurAjout}</p>
              )}
              <div style={styles.ajoutMembreRow}>
                  <div style={{position: 'relative', flex: 1}}>
                      <input
                          type="text"
                          placeholder="🔍 Rechercher un utilisateur..."
                          value={rechercheMembre}
                          onChange={(e) => {
                              setRechercheMembre(e.target.value);
                              setMembreSelectionne('');
                          }}
                          style={styles.selectMembre}
                      />
            {/* Liste de suggestions */}
            {rechercheMembre && (
                <div style={styles.suggestions}>
                  {tousUtilisateurs
                    .filter(u =>
                      !membres.find(m => m.id === u.id) &&
                      (u.nom.toLowerCase().includes(rechercheMembre.toLowerCase()) ||
                      u.email.toLowerCase().includes(rechercheMembre.toLowerCase()))
                    )
                    .map(u => (
                      <div
                          key={u.id}
                          style={styles.suggestionItem}
                          onClick={() => {
                              setMembreSelectionne(u.id);
                              setRechercheMembre(u.nom);
                          }}
                      >
                          <div style={styles.membreAvatar}>
                              {u.nom.charAt(0).toUpperCase()}
                          </div>
                          <div>
                              <p style={styles.suggestionNom}>{u.nom}</p>
                              <p style={styles.suggestionEmail}>{u.email}</p>
                          </div>
                      </div>
                    ))
                  }
                </div>
            )}
            </div>
            <button type="submit" style={styles.btnAjouterMembre}>
                <FiPlus /> Ajouter
            </button>
        </div>
        </form>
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
                                                      width        : '3px',
                                                      height       : '100%',
                                                      background   : colonne.couleur,
                                                      position     : 'absolute',
                                                      left         : 0,
                                                      top          : 0,
                                                      borderRadius : '10px 0 0 10px',
                                                  }}/>

                                                  <p style={styles.titreTache}>{tache.titre}</p>

                                                  {tache.description && (
                                                      <p style={styles.descTache}>{tache.description}</p>
                                                  )}

                                                  {tache.echeance && (
                                                      <p style={styles.echeance}>
                                                          📅 {new Date(tache.echeance).toLocaleDateString("fr-FR")}
                                                      </p>
                                                  )}

                                                  {/* Affiche à qui la tâche est assignée */}
                                                  {tache.assigne_a_nom && (
                                                      <p style={styles.assigne}>
                                                          👤 {tache.assigne_a_nom}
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
                                                    {/* ← NOUVEAU bouton commentaires */}
                                                    <button
                                                      style={styles.btnCommentaire}
                                                      onClick={(e) => {
                                                        e.stopPropagation();
                                                        setTacheSelectionnee(tache);
                                                        chargerCommentaires(tache.id);
                                                      }}
                                                    >
                                                      <FiMessageSquare />
                                                    </button>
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

                          {/* Champ Titre */}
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

                          {/* Champ Description */}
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

                          {/* Champ Échéance */}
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

                          {/* ← NOUVEAU : Champ Assignation */}
                          <div style={styles.champ}>
                              <label style={styles.label}>ASSIGNER À</label>
                              <select
                                  style={styles.input}
                                  value={nouvelleTache.assigne_a_id}
                                  onChange={(e) => setNouvelleTache({
                                      ...nouvelleTache, assigne_a_id: e.target.value
                                  })}
                              >
                                  <option value="">— Non assigné —</option>
                                  {membres.map(membre => (
                                      <option key={membre.id} value={membre.id}>
                                          {membre.nom}
                                      </option>
                                  ))}
                              </select>
                          </div>

                          {/* Boutons */}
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

            {/* ── MODAL COMMENTAIRES ── */}
            {tacheSelectionnee && (
                <div style={styles.overlay}>
                    <div style={{...styles.modal, maxWidth: '600px'}}>

                        {/* En-tête */}
                        <div style={styles.commentaireHeader}>
                            <div>
                                <h2 style={styles.titreModal}>
                                    💬 Commentaires
                                </h2>
                                <p style={styles.commentaireSousTitre}>
                                    {tacheSelectionnee.titre}
                                </p>
                            </div>
                            <button
                                style={styles.btnFermer}
                                onClick={() => {
                                    setTacheSelectionnee(null);
                                    setCommentaires([]);
                                }}
                            >
                                ✕
                            </button>
                        </div>

                        {/* Liste des commentaires */}
                        <div style={styles.commentairesList}>
                            {chargementCommentaires ? (
                                <p style={styles.commentaireVide}>Chargement...</p>
                            ) : commentaires.length === 0 ? (
                                <p style={styles.commentaireVide}>
                                    Aucun commentaire pour le moment. Soyez le premier ! 💬
                                </p>
                            ) : (
                                commentaires.map(commentaire => (
                                    <div key={commentaire.id} style={styles.commentaireItem}>
                                        <div style={styles.commentaireAvatar}>
                                            {commentaire.auteur_nom.charAt(0).toUpperCase()}
                                        </div>
                                        <div style={styles.commentaireContenu}>
                                            <div style={styles.commentaireTopRow}>
                                                <span style={styles.commentaireAuteur}>
                                                    {commentaire.auteur_nom}
                                                </span>
                                                <span style={styles.commentaireDate}>
                                                    {new Date(commentaire.date_creation)
                                                        .toLocaleDateString('fr-FR')}
                                                </span>
                                            </div>
                                            <p style={styles.commentaireTexte}>
                                                {commentaire.contenu}
                                            </p>
                                        </div>
                                        <button
                                            style={styles.btnSupprimerCommentaire}
                                            onClick={() => supprimerCommentaire(commentaire.id)}
                                        >
                                            <FiTrash2 />
                                        </button>
                                    </div>
                                ))
                            )}
                        </div>

                        {/* Formulaire nouveau commentaire */}
                        <form onSubmit={envoyerCommentaire} style={styles.commentaireForm}>
                            <input
                                type="text"
                                placeholder="Écrire un commentaire..."
                                value={nouveauCommentaire}
                                onChange={(e) => setNouveauCommentaire(e.target.value)}
                                style={styles.commentaireInput}
                                autoFocus
                            />
                            <button type="submit" style={styles.btnEnvoyer}>
                                Envoyer
                            </button>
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
    assigne: {
    margin   : "0 0 8px",
    fontSize : "12px",
    color    : "#6C63FF",
    fontWeight: "500",
    },
    centre: {
        display        : "flex",
        justifyContent : "center",
        alignItems     : "center",
        height         : "100vh",
        color          : "#E2E8F0",
        background     : "#0F1117",
    },
    progressSection: {
    background   : '#1E2139',
    borderRadius : '12px',
    padding      : '20px',
    marginBottom : '24px',
    border       : '1px solid #2D3561',
    },
    progressHeader: {
        display        : 'flex',
        justifyContent : 'space-between',
        alignItems     : 'center',
        marginBottom   : '10px',
    },
    progressLabel: {
        fontSize   : '14px',
        color      : '#8892B0',
        fontWeight : '500',
    },
    progressPct: {
        fontSize   : '18px',
        fontWeight : '700',
    },
    progressBar: {
        width        : '100%',
        height       : '8px',
        background   : '#0F1117',
        borderRadius : '4px',
        overflow     : 'hidden',
    },
    progressFill: {
        height       : '100%',
        borderRadius : '4px',
        transition   : 'width 0.6s ease',
    },
    felicitations: {
        display        : 'flex',
        alignItems     : 'center',
        justifyContent : 'space-between',
        marginTop      : '16px',
        padding        : '12px 16px',
        background     : 'rgba(107,203,119,0.1)',
        border         : '1px solid rgba(107,203,119,0.3)',
        borderRadius   : '8px',
        color          : '#6BCB77',
        fontSize       : '14px',
    },
    btnArchiver: {
        background   : 'linear-gradient(135deg, #6BCB77, #00D4AA)',
        border       : 'none',
        borderRadius : '6px',
        color        : 'white',
        padding      : '8px 16px',
        cursor       : 'pointer',
        fontSize     : '13px',
        fontWeight   : '600',
        fontFamily   : 'Inter, sans-serif',
    },
    suggestions: {
    position      : 'absolute',
    top           : '100%',
    left          : 0,
    right         : 0,
    background    : '#1E2139',
    border        : '1px solid #2D3561',
    borderRadius  : '8px',
    zIndex        : 100,
    maxHeight     : '200px',
    overflowY     : 'auto',
    marginTop     : '4px',
    },
    suggestionItem: {
        display       : 'flex',
        alignItems    : 'center',
        gap           : '10px',
        padding       : '10px 14px',
        cursor        : 'pointer',
        borderBottom  : '1px solid #2D3561',
        transition    : 'background 0.2s ease',
    },
    suggestionNom: {
        fontSize      : '13px',
        fontWeight    : '500',
        color         : '#FFFFFF',
        margin        : 0,
    },
    suggestionEmail: {
        fontSize      : '11px',
        color         : '#8892A4',
        margin        : 0,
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

    membresSection: {
      background   : '#1E2139',
      borderRadius : '12px',
      padding      : '20px',
      marginBottom : '24px',
      border       : '1px solid #2D3561',
    },
    membresTitre: {
      fontSize     : '16px',
      fontWeight   : '600',
      color        : '#FFFFFF',
      marginBottom : '16px',
    },
    membresList: {
      display      : 'flex',
      flexWrap     : 'wrap',
      gap          : '10px',
      marginBottom : '16px',
  },
    membreBadge: {
      display      : 'flex',
      alignItems   : 'center',
      gap          : '8px',
      background   : '#0F1117',
      borderRadius : '20px',
      padding      : '6px 14px 6px 6px',
      border       : '1px solid #2D3561',
    },
  membreAvatar: {
    width          : '24px',
    height         : '24px',
    borderRadius   : '50%',
    background     : 'linear-gradient(135deg, #6C63FF, #00D4AA)',
    display        : 'flex',
    alignItems     : 'center',
    justifyContent : 'center',
    fontSize       : '11px',
    fontWeight     : '700',
    color          : 'white',
  },
  membreNom: {
    fontSize  : '13px',
    color     : '#E2E8F0',
  },
  ajoutMembreForm: {
    borderTop  : '1px solid #2D3561',
    paddingTop : '16px',
  },
  ajoutMembreRow: {
    display : 'flex',
    gap     : '10px',
  },
  selectMembre: {
    flex         : 1,
    background   : '#0F1117',
    border       : '1px solid #2D3561',
    color        : '#E2E8F0',
    borderRadius : '8px',
    padding      : '10px 12px',
    fontSize     : '14px',
    fontFamily   : 'Inter, sans-serif',
    outline      : 'none',
  },
  btnAjouterMembre: {
    display      : 'flex',
    alignItems   : 'center',
    gap          : '6px',
    background   : 'linear-gradient(135deg, #6C63FF, #00D4AA)',
    border       : 'none',
    color        : 'white',
    padding      : '10px 16px',
    borderRadius : '8px',
    cursor       : 'pointer',
    fontSize     : '14px',
    fontWeight   : '600',
    fontFamily   : 'Inter, sans-serif',
  },
  alertSuccess: {
    background   : 'rgba(107,203,119,0.1)',
    border       : '1px solid rgba(107,203,119,0.3)',
    color        : '#6BCB77',
    padding      : '8px 12px',
    borderRadius : '6px',
    fontSize     : '13px',
    marginBottom : '10px',
  },
  alertError: {
    background   : 'rgba(255,107,107,0.1)',
    border       : '1px solid rgba(255,107,107,0.3)',
    color        : '#FF6B6B',
    padding      : '8px 12px',
    borderRadius : '6px',
    fontSize     : '13px',
    marginBottom : '10px',
  },
  btnCommentaire: {
    background   : 'transparent',
    border       : '1px solid #2D3561',
    color        : '#8892B0',
    cursor       : 'pointer',
    fontSize     : '14px',
    borderRadius : '6px',
    padding      : '4px 8px',
    display      : 'flex',
    alignItems   : 'center',
},
commentaireHeader: {
    display        : 'flex',
    justifyContent : 'space-between',
    alignItems     : 'flex-start',
    marginBottom   : '20px',
},
commentaireSousTitre: {
    color    : '#8892B0',
    fontSize : '13px',
    margin   : '4px 0 0',
},
btnFermer: {
    background   : 'transparent',
    border       : '1px solid #2D3561',
    color        : '#8892B0',
    borderRadius : '6px',
    padding      : '4px 10px',
    cursor       : 'pointer',
    fontSize     : '16px',
},
commentairesList: {
    maxHeight    : '300px',
    overflowY    : 'auto',
    marginBottom : '16px',
    display      : 'flex',
    flexDirection: 'column',
    gap          : '12px',
},
commentaireVide: {
    textAlign  : 'center',
    color      : '#8892B0',
    fontSize   : '13px',
    padding    : '20px',
},
commentaireItem: {
    display   : 'flex',
    gap       : '10px',
    alignItems: 'flex-start',
},
commentaireAvatar: {
    width          : '32px',
    height         : '32px',
    borderRadius   : '50%',
    background     : 'linear-gradient(135deg, #6C63FF, #00D4AA)',
    display        : 'flex',
    alignItems     : 'center',
    justifyContent : 'center',
    fontSize       : '13px',
    fontWeight     : '700',
    color          : 'white',
    flexShrink     : 0,
},
commentaireContenu: {
    flex        : 1,
    background  : '#0F1117',
    borderRadius: '8px',
    padding     : '10px 14px',
    border      : '1px solid #2D3561',
},
commentaireTopRow: {
    display        : 'flex',
    justifyContent : 'space-between',
    marginBottom   : '6px',
},
commentaireAuteur: {
    fontSize   : '13px',
    fontWeight : '600',
    color      : '#6C63FF',
},
commentaireDate: {
    fontSize : '11px',
    color    : '#8892B0',
},
commentaireTexte: {
    fontSize : '13px',
    color    : '#E2E8F0',
    margin   : 0,
},
btnSupprimerCommentaire: {
    background : 'transparent',
    border     : 'none',
    color      : '#FF6B6B',
    cursor     : 'pointer',
    fontSize   : '14px',
    padding    : '4px',
    flexShrink : 0,
},
commentaireForm: {
    display    : 'flex',
    gap        : '10px',
    borderTop  : '1px solid #2D3561',
    paddingTop : '16px',
},
commentaireInput: {
    flex         : 1,
    background   : '#0F1117',
    border       : '1px solid #2D3561',
    color        : '#E2E8F0',
    borderRadius : '8px',
    padding      : '10px 14px',
    fontSize     : '14px',
    fontFamily   : 'Inter, sans-serif',
    outline      : 'none',
},
btnEnvoyer: {
    background   : 'linear-gradient(135deg, #6C63FF, #00D4AA)',
    border       : 'none',
    color        : 'white',
    borderRadius : '8px',
    padding      : '10px 20px',
    cursor       : 'pointer',
    fontSize     : '14px',
    fontWeight   : '600',
    fontFamily   : 'Inter, sans-serif',
},
};