// src/outils_valides/rendu_murs.js

/**
 * Calcule le rectangle (polygone) du corps du mur
 */
export const genererPolygoneMur = (w) => {
    const dx = w.x2 - w.x1;
    const dy = w.y2 - w.y1;
    const len = Math.hypot(dx, dy);
    if (len === 0) return "";

    const offsetX = (dy / len) * (w.thickness / 2);
    const offsetY = (-dx / len) * (w.thickness / 2);

    // Les 4 coins du mur
    const p1 = `${w.x1 + offsetX},${w.y1 + offsetY}`;
    const p2 = `${w.x2 + offsetX},${w.y2 + offsetY}`;
    const p3 = `${w.x2 - offsetX},${w.y2 - offsetY}`;
    const p4 = `${w.x1 - offsetX},${w.y1 - offsetY}`;

    return `${p1} ${p2} ${p3} ${p4}`;
};

/**
 * Calcule les disques de comblement pour les angles saillants
 */
export const genererComblementAngle = (w) => {
    return [
        { id: 'start', cx: w.x1, cy: w.y1, r: w.thickness / 2 },
        { id: 'end', cx: w.x2, cy: w.y2, r: w.thickness / 2 }
    ];
};