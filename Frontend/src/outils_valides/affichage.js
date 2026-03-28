export const getTextePosition = (w) => {
  const midX = (w.x1 + w.x2) / 2;
  const midY = (w.y1 + w.y2) / 2;
  const dx = w.x2 - w.x1;
  const dy = w.y2 - w.y1;
  const len = Math.hypot(dx, dy);
  if (len === 0) return { x: midX, y: midY };
  // Décalage perpendiculaire pour la lisibilité
  return { x: midX - (dy / len) * 25, y: midY + (dx / len) * 25 };
};