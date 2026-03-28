export const detecterNoeuds = (snapIndicator, walls) => {
  if (!snapIndicator) return null;
  
  const selection = [];
  
  // On regarde quels murs touchent le point survolé
  walls.forEach(w => {
    // Tolérance de 1 pixel pour trouver les correspondances
    if (Math.abs(w.x1 - snapIndicator.x) < 1 && Math.abs(w.y1 - snapIndicator.y) < 1) {
      selection.push({ id: w.id, end: 'start' });
    }
    if (Math.abs(w.x2 - snapIndicator.x) < 1 && Math.abs(w.y2 - snapIndicator.y) < 1) {
      selection.push({ id: w.id, end: 'end' });
    }
  });
  
  return selection.length > 0 ? selection : null;
};