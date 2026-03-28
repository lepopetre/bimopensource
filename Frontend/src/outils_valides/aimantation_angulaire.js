export const calculerSnapAngulaire = (start, end, step = 15) => {
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  
  // Calcul de la distance et de l'angle actuel
  const dist = Math.sqrt(dx*dx + dy*dy);
  let angle = Math.atan2(dy, dx) * 180 / Math.PI;
  
  // Arrondi au pas le plus proche (ex: 15°)
  const snappedAngle = Math.round(angle / step) * step;
  const rad = snappedAngle * Math.PI / 180;
  
  // Calcul de la nouvelle position
  return {
    pos: {
      x: start.x + dist * Math.cos(rad),
      y: start.y + dist * Math.sin(rad)
    },
    angle: snappedAngle
  };
};