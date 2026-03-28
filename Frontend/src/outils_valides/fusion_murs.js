import { getDistance } from './geometrie.js';

// Tolérance pour considérer que deux murs se touchent (en pixels)
const TOLERANCE = 10;

export const genererCheminsFusionnes = (allElements) => {
  // SÉCURITÉ : Si la liste est vide, on arrête tout de suite
  if (!allElements || allElements.length === 0) return [];

  // --- FILTRE CRITIQUE ---
  // On ne garde que les éléments qui sont des murs linéaires.
  // On rejette les cercles (type === 'circle') car ils n'ont pas de x1/x2 et feraient planter le calcul.
  const walls = allElements.filter(e => !e.type || e.type === 'wall');

  if (walls.length === 0) return [];

  // --- DÉBUT DE L'ALGORITHME DE FUSION ---
  
  // Copie de travail pour marquer les murs "visités"
  let pool = walls.map(w => ({ ...w, visited: false }));
  const paths = [];

  // Tant qu'il reste des murs non traités
  while (pool.some(w => !w.visited)) {
    // On prend le premier mur disponible
    let currentWall = pool.find(w => !w.visited);
    if (!currentWall) break;

    currentWall.visited = true;

    // On initialise le chemin avec les points de ce mur
    let points = [
      { x: currentWall.x1, y: currentWall.y1 },
      { x: currentWall.x2, y: currentWall.y2 }
    ];
    let thickness = currentWall.thickness;

    // --- RECHERCHE EN AVANT (Depuis la fin du tracé actuel) ---
    let foundNext = true;
    while (foundNext) {
      foundNext = false;
      const lastPoint = points[points.length - 1];

      // On cherche un mur compatible connecté au dernier point
      const nextWallIndex = pool.findIndex(w => !w.visited && w.thickness === thickness && (
        getDistance({x: w.x1, y: w.y1}, lastPoint) < TOLERANCE || 
        getDistance({x: w.x2, y: w.y2}, lastPoint) < TOLERANCE
      ));

      if (nextWallIndex !== -1) {
        const nextWall = pool[nextWallIndex];
        nextWall.visited = true;
        foundNext = true;

        // SOUDURE : On remplace le dernier point par le point EXACT du nouveau mur
        // pour garantir une jonction parfaite (butt join)
        if (getDistance({x: nextWall.x1, y: nextWall.y1}, lastPoint) < TOLERANCE) {
          points[points.length - 1] = { x: nextWall.x1, y: nextWall.y1 }; // Soudure
          points.push({ x: nextWall.x2, y: nextWall.y2 });
        } else {
          points[points.length - 1] = { x: nextWall.x2, y: nextWall.y2 }; // Soudure
          points.push({ x: nextWall.x1, y: nextWall.y1 });
        }
      }
    }

    // --- RECHERCHE EN ARRIÈRE (Depuis le début du tracé actuel) ---
    let foundPrev = true;
    while (foundPrev) {
      foundPrev = false;
      const firstPoint = points[0];

      const prevWallIndex = pool.findIndex(w => !w.visited && w.thickness === thickness && (
        getDistance({x: w.x1, y: w.y1}, firstPoint) < TOLERANCE || 
        getDistance({x: w.x2, y: w.y2}, firstPoint) < TOLERANCE
      ));

      if (prevWallIndex !== -1) {
        const prevWall = pool[prevWallIndex];
        prevWall.visited = true;
        foundPrev = true;

        // SOUDURE ARRIÈRE
        if (getDistance({x: prevWall.x2, y: prevWall.y2}, firstPoint) < TOLERANCE) {
          points[0] = { x: prevWall.x2, y: prevWall.y2 }; // Soudure
          points.unshift({ x: prevWall.x1, y: prevWall.y1 });
        } else {
          points[0] = { x: prevWall.x1, y: prevWall.y1 }; // Soudure
          points.unshift({ x: prevWall.x2, y: prevWall.y2 });
        }
      }
    }

    // --- CRÉATION DU PATH SVG ---
    
    // Vérifier si la boucle est fermée (le dernier point touche le premier)
    const isClosed = getDistance(points[0], points[points.length - 1]) < TOLERANCE;

    // Si fermé, on force le dernier point à être strictement identique au premier
    if (isClosed) {
        points[points.length - 1] = points[0];
    }

    let d = `M ${points[0].x} ${points[0].y}`;
    for (let i = 1; i < points.length; i++) {
      d += ` L ${points[i].x} ${points[i].y}`;
    }

    if (isClosed) {
      d += " Z"; // "Z" ferme proprement le chemin pour l'angle saillant
    }

    paths.push({
      id: `path-${currentWall.id}`,
      thickness: thickness,
      d: d
    });
  }

  return paths;
};