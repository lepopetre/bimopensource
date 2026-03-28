// src/utils/bimGeometry.js

export const SCALE_UNIT = 100;
export const SNAP_RADIUS = 15;

/** Calcule la position du texte avec décalage perpendiculaire */
export const calculateTextPos = (w) => {
    const midX = (w.x1 + w.x2) / 2;
    const midY = (w.y1 + w.y2) / 2;
    const dx = w.x2 - w.x1;
    const dy = w.y2 - w.y1;
    const len = Math.hypot(dx, dy);
    if (len === 0) return { x: midX, y: midY };
    return { x: midX - (dy / len) * 25, y: midY + (dx / len) * 25 };
};

/** Convertit les pixels en mètres */
export const pxToM = (px) => (px / SCALE_UNIT).toFixed(2);

/** Calcule l'angle entre deux points en degrés */
export const getAngleDeg = (p1, p2) => {
    const angle = Math.atan2(p2.y - p1.y, p2.x - p1.x) * (180 / Math.PI);
    return ((angle + 360) % 360).toFixed(1);
};

/** Gère le Snap Tracking et le Snapping Point */
export const computeSmartPosition = (rawPos, walls, startPoint, drawing, dragSelection, isOrtho, zoom) => {
    let finalPos = { ...rawPos };
    let guides = [];
    let snappedPoint = null;
    const effectiveSnap = SNAP_RADIUS / zoom;

    const points = [];
    walls.forEach(w => { 
        if (!dragSelection?.some(s => s.id === w.id)) points.push({x: w.x1, y: w.y1}, {x: w.x2, y: w.y2}); 
    });
    if (drawing) points.push(startPoint);

    // Logic Ortho
    if (drawing && isOrtho) {
        const dx = Math.abs(finalPos.x - startPoint.x);
        const dy = Math.abs(finalPos.y - startPoint.y);
        finalPos = dx > dy ? { x: finalPos.x, y: startPoint.y } : { x: startPoint.x, y: finalPos.y };
    }

    // Logic Tracking (Lignes vertes)
    points.forEach(pt => {
        if (Math.abs(finalPos.x - pt.x) < effectiveSnap) {
            finalPos.x = pt.x;
            guides.push({id: `v-${pt.x}-${pt.y}`, x1: pt.x, y1: pt.y, x2: pt.x, y2: finalPos.y});
        }
        if (Math.abs(finalPos.y - pt.y) < effectiveSnap) {
            finalPos.y = pt.y;
            guides.push({id: `h-${pt.y}-${pt.x}`, x1: pt.x, y1: pt.y, x2: finalPos.x, y2: pt.y});
        }
    });

    // Snapping final
    points.forEach(pt => {
        if (Math.hypot(pt.x - finalPos.x, pt.y - finalPos.y) < effectiveSnap) {
            finalPos = { x: pt.x, y: pt.y };
            snappedPoint = finalPos;
            guides = []; 
        }
    });

    return { finalPos, snappedPoint, guides };
};