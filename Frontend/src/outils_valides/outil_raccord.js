import { getIntersection, sontColineaires, getDistance } from './geometrie.js';

export const creerRaccord = (idMurA, idMurB, walls) => {
  const murA = walls.find(w => w.id === idMurA);
  const murB = walls.find(w => w.id === idMurB);

  if (!murA || !murB) return walls;

  const pA1 = {x: murA.x1, y: murA.y1}, pA2 = {x: murA.x2, y: murA.y2};
  const pB1 = {x: murB.x1, y: murB.y1}, pB2 = {x: murB.x2, y: murB.y2};

  // --- 1. CALCUL DU POINT DE RACCORD ---
  const intersection = getIntersection(pA1, pA2, pB1, pB2);

  if (intersection) {
    // SÉCURITÉ ANTI-DRIFT :
    // Si le mur était parfaitement horizontal/vertical, on force la coordonnée pour éviter le 100.000001
    
    // Mur A
    const isHorizA = Math.abs(murA.y1 - murA.y2) < 0.1;
    const isVertA = Math.abs(murA.x1 - murA.x2) < 0.1;
    if (isHorizA) intersection.y = murA.y1; // On force Y à rester stable
    if (isVertA) intersection.x = murA.x1;  // On force X à rester stable

    // Mur B (On applique la même logique, l'intersection est unique)
    const isHorizB = Math.abs(murB.y1 - murB.y2) < 0.1;
    const isVertB = Math.abs(murB.x1 - murB.x2) < 0.1;
    if (isHorizB) intersection.y = murB.y1;
    if (isVertB) intersection.x = murB.x1;

    // --- APPLICATION DU RACCORD ---
    // On bouge le point le plus proche de l'intersection vers celle-ci
    
    // Pour Mur A
    const newMurA = { ...murA };
    if (getDistance(pA1, intersection) < getDistance(pA2, intersection)) {
        newMurA.x1 = intersection.x; newMurA.y1 = intersection.y;
    } else {
        newMurA.x2 = intersection.x; newMurA.y2 = intersection.y;
    }

    // Pour Mur B
    const newMurB = { ...murB };
    if (getDistance(pB1, intersection) < getDistance(pB2, intersection)) {
        newMurB.x1 = intersection.x; newMurB.y1 = intersection.y;
    } else {
        newMurB.x2 = intersection.x; newMurB.y2 = intersection.y;
    }

    return walls.map(w => {
      if (w.id === idMurA) return newMurA;
      if (w.id === idMurB) return newMurB;
      return w;
    });
  }

  // --- 2. GESTION PARALLÈLE (BOUCHER LES TROUS) ---
  if (sontColineaires(pA1, pA2, pB1, pB2)) {
      // Calcul des distances entre toutes les extrémités pour trouver le "trou"
      const d1 = getDistance(pA1, pB1);
      const d2 = getDistance(pA1, pB2);
      const d3 = getDistance(pA2, pB1);
      const d4 = getDistance(pA2, pB2);

      const min = Math.min(d1, d2, d3, d4);
      const newMurA = { ...murA };
      
      // On colle juste A contre B pour fermer
      if (min === d1) { newMurA.x1 = pB1.x; newMurA.y1 = pB1.y; }
      else if (min === d2) { newMurA.x1 = pB2.x; newMurA.y1 = pB2.y; }
      else if (min === d3) { newMurA.x2 = pB1.x; newMurA.y2 = pB1.y; }
      else if (min === d4) { newMurA.x2 = pB2.x; newMurA.y2 = pB2.y; }

      return walls.map(w => w.id === idMurA ? newMurA : w);
  }

  return walls;
};