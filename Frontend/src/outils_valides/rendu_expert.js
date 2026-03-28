// src/outils_valides/rendu_expert.js

/**
 * Calcule les points du polygone d'un mur avec détection de connexion
 */
export const genererMurGeometrique = (w, allWalls) => {
  const half = w.thickness / 2;
  const angle = Math.atan2(w.y2 - w.y1, w.x2 - w.x1);
  
  // Vecteurs perpendiculaires pour les bords
  const perpX = Math.cos(angle + Math.PI / 2) * half;
  const perpY = Math.sin(angle + Math.PI / 2) * half;

  // Par défaut, bords droits
  let p1 = { x: w.x1 + perpX, y: w.y1 + perpY };
  let p2 = { x: w.x2 + perpX, y: w.y2 + perpY };
  let p3 = { x: w.x2 - perpX, y: w.y2 - perpY };
  let p4 = { x: w.x1 - perpX, y: w.y1 - perpY };

  // --- LOGIQUE DE JONCTION SAILLANTE ---
  // On regarde si un autre mur partage le point (x1, y1)
  const connectionStart = allWalls.find(other => 
    other.id !== w.id && 
    (Math.hypot(other.x1 - w.x1, other.y1 - w.y1) < 1 || Math.hypot(other.x2 - w.x1, other.y2 - w.y1) < 1)
  );

  // Si connecté, on pourrait calculer l'onglet. 
  // Mais pour un rendu immédiat "Pro" sans calculs trigonométriques complexes :
  // On utilise stroke-linecap="butt" et un "bouchon" de jonction carré.
  
  return `${p1.x},${p1.y} ${p2.x},${p2.y} ${p3.x},${p3.y} ${p4.x},${p4.y}`;
};