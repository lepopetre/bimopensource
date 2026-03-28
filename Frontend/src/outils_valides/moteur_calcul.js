// src/outils_valides/moteur_calcul.js
import { getDistance } from './geometrie.js';

const SNAP_DISTANCE = 15; // Tolérance en pixels (rayon d'aimantation)

// --- FONCTION UTILITAIRE : PROJECTION SUR SEGMENT ---
const getClosestPointOnSegment = (p, a, b) => {
  const atob = { x: b.x - a.x, y: b.y - a.y };
  const atop = { x: p.x - a.x, y: p.y - a.y };
  const len = atob.x * atob.x + atob.y * atob.y;
  let dot = atop.x * atob.x + atop.y * atob.y;
  let t = Math.min(1, Math.max(0, dot / len));
  return { x: a.x + atob.x * t, y: a.y + atob.y * t };
};

export const calculerPositionIntelligente = (worldPos, walls, startPoint, isDrawing, dragSelection, isOrtho, zoom) => {
  let finalPos = { x: worldPos.x, y: worldPos.y };
  let snappedPoint = null;
  let guides = [];
  
  // Distance d'aimantation adaptée au zoom
  const distAimantation = SNAP_DISTANCE / zoom;
  let bestDist = distAimantation;

  // -------------------------------------------------------------
  // 1. AIMANTATION "MAGNÉTIQUE" (Priorité absolue : s'accrocher physiquement)
  // -------------------------------------------------------------
  
  // A. Les Coins (Extrémités)
  for (let w of walls) {
    const p1 = { x: w.x1, y: w.y1 };
    const p2 = { x: w.x2, y: w.y2 };
    
    if (getDistance(p1, worldPos) < bestDist) {
      bestDist = getDistance(p1, worldPos);
      finalPos = p1;
      snappedPoint = p1;
    }
    else if (getDistance(p2, worldPos) < bestDist) {
      bestDist = getDistance(p2, worldPos);
      finalPos = p2;
      snappedPoint = p2;
    }
  }

  // B. Les Murs (Projection sur la ligne) - Seulement si on n'a pas trouvé de coin
  if (!snappedPoint) {
    for (let w of walls) {
      const proj = getClosestPointOnSegment(worldPos, {x:w.x1, y:w.y1}, {x:w.x2, y:w.y2});
      const d = getDistance(proj, worldPos);
      if (d < bestDist) {
        bestDist = d;
        finalPos = proj;
        snappedPoint = proj; // On considère qu'on est "accroché"
      }
    }
  }

  // -------------------------------------------------------------
  // 2. GUIDES D'ALIGNEMENT (Le fameux "Trait Vert")
  // -------------------------------------------------------------
  // S'active seulement si on n'est PAS déjà accroché physiquement à un mur
  if (!snappedPoint) {
    
    // On collecte tous les points "intéressants" de la scène (tous les coins de murs)
    // + le point de départ si on est en train de dessiner
    let pointsInteret = [];
    walls.forEach(w => {
      pointsInteret.push({ x: w.x1, y: w.y1 });
      pointsInteret.push({ x: w.x2, y: w.y2 });
    });
    if (isDrawing && startPoint) {
      pointsInteret.push(startPoint);
    }

    // On cherche si notre souris s'aligne (X ou Y) avec un de ces points
    // On utilise une tolérance un peu plus faible pour éviter que ça clignote partout
    const tolGuide = (SNAP_DISTANCE - 5) / zoom; 

    // Alignement X (Vertical)
    for (let p of pointsInteret) {
      if (Math.abs(p.x - worldPos.x) < tolGuide) {
        finalPos.x = p.x; // Hop, on force le X à s'aligner
        // On crée le guide visuel (Ligne verte)
        guides.push({ x1: p.x, y1: p.y, x2: p.x, y2: worldPos.y });
        break; // On s'arrête au premier trouvé pour éviter le chaos
      }
    }

    // Alignement Y (Horizontal)
    for (let p of pointsInteret) {
      if (Math.abs(p.y - worldPos.y) < tolGuide) {
        finalPos.y = p.y; // Hop, on force le Y à s'aligner
        guides.push({ x1: p.x, y1: p.y, x2: worldPos.x, y2: p.y });
        break;
      }
    }
  }

  // -------------------------------------------------------------
  // 3. MODE ORTHOGONAL (Shift ou Checkbox)
  // -------------------------------------------------------------
  // Priorité la plus faible : modifie la position finale si activé
  if (isDrawing && startPoint && !snappedPoint && isOrtho && guides.length === 0) {
      const dx = Math.abs(finalPos.x - startPoint.x);
      const dy = Math.abs(finalPos.y - startPoint.y);
      
      if (dx > dy) {
        finalPos.y = startPoint.y; 
        guides.push({ x1: startPoint.x, y1: startPoint.y, x2: finalPos.x, y2: finalPos.y });
      } else {
        finalPos.x = startPoint.x; 
        guides.push({ x1: startPoint.x, y1: startPoint.y, x2: finalPos.x, y2: finalPos.y });
      }
  }

  return { finalPos, snappedPoint, guides };
};