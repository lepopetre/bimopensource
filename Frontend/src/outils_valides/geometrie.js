// src/outils_valides/geometrie.js

// --- CONSTANTES ---
export const PIXELS_PAR_METRE = 50;
export const TOLERANCE_ALIGNEMENT = 0.1; // Tolérance pour considérer que c'est aligné

// --- CONVERSIONS ---
export const pxToM = (px) => (Math.round((px / PIXELS_PAR_METRE) * 100) / 100).toFixed(2);
export const mToPx = (m) => m * PIXELS_PAR_METRE;

// --- MATHS DE BASE ---
export const getDistance = (p1, p2) => Math.hypot(p2.x - p1.x, p2.y - p1.y);

export const getAngle = (p1, p2) => {
  const dx = p2.x - p1.x;
  const dy = p2.y - p1.y;
  let deg = (Math.atan2(dy, dx) * 180) / Math.PI;
  if (deg < 0) deg += 360;
  return Math.round(deg);
};

export const getTextePosition = (w) => ({ 
    x: (w.x1 + w.x2) / 2, 
    y: (w.y1 + w.y2) / 2 - 10 
});

// --- INTERSECTION ROBUSTE (MÉTHODE VECTORIELLE) ---
// Trouve l'intersection des lignes infinies (p1-p2) et (p3-p4)
export const getIntersection = (p1, p2, p3, p4) => {
  const dx12 = p1.x - p2.x;
  const dy12 = p1.y - p2.y;
  const dx34 = p3.x - p4.x;
  const dy34 = p3.y - p4.y;

  const denominator = dx12 * dy34 - dy12 * dx34;

  // Si le dénominateur est 0, les lignes sont parallèles
  if (Math.abs(denominator) < 0.0001) return null;

  // On calcule le paramètre 't' qui représente la position sur le premier segment
  const t = ((p1.x - p3.x) * dy34 - (p1.y - p3.y) * dx34) / denominator;

  // MAGIE DU VECTORIEL :
  // Le point est calculé en partant de p1 et en glissant sur la ligne p1-p2.
  // Si la ligne est horizontale (p1.y === p2.y), alors (p1.y - p2.y) vaut 0.
  // Donc 'y' ne changera pas, quoi qu'il arrive. L'horizontalité est préservée.
  return {
    x: p1.x - t * dx12,
    y: p1.y - t * dy12
  };
};

// --- ALIGNEMENT ---
export const sontColineaires = (p1, p2, p3, p4) => {
  // Calcul vectoriel simple pour vérifier le parallélisme
  const v1 = { x: p2.x - p1.x, y: p2.y - p1.y };
  const v2 = { x: p4.x - p3.x, y: p4.y - p3.y };
  
  // Produit en croix (Cross product) doit être proche de 0
  const crossProduct = v1.x * v2.y - v1.y * v2.x;
  
  // Vérification de l'alignement (sont-ils sur la même ligne infinie ?)
  // On teste si p3 est sur la ligne p1-p2
  const v3 = { x: p3.x - p1.x, y: p3.y - p1.y };
  const crossProductAlign = v1.x * v3.y - v1.y * v3.x;

  // Il faut que les vecteurs soient parallèles (cp ~ 0) ET alignés (cpAlign ~ 0)
  return Math.abs(crossProduct) < 500 && Math.abs(crossProductAlign) < 500;
};