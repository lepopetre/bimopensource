import { mToPx, getDistance } from './geometrie'; // Assurez-vous que geometrie exporte mToPx et getDistance

export const traiterSaisiePolaire = (input, startPoint, currentCursor) => {
  if (!input) return null;
  
  // CAS 1 : Format "Distance < Angle" (ex: 5<45)
  if (input.includes('<')) {
    const [distStr, angStr] = input.split('<');
    const dist = parseFloat(distStr);
    const angle = parseFloat(angStr);
    
    if (isNaN(dist) || isNaN(angle)) return null;

    const angleRad = (angle * Math.PI) / 180;
    
    // Calcul de la position absolue
    return {
      x: startPoint.x + mToPx(dist) * Math.cos(angleRad),
      y: startPoint.y + mToPx(dist) * Math.sin(angleRad)
    };
  } 
  // CAS 2 : Distance simple (ex: 5)
  else {
    const dist = parseFloat(input);
    if (isNaN(dist)) return null;
    
    // On calcule la direction actuelle de la souris
    const currentDist = getDistance(startPoint, currentCursor);
    if (currentDist === 0) return { x: startPoint.x + mToPx(dist), y: startPoint.y }; // Sécurité

    const ratio = mToPx(dist) / currentDist;
    
    // On projette le point sur le vecteur souris
    return {
      x: startPoint.x + (currentCursor.x - startPoint.x) * ratio,
      y: startPoint.y + (currentCursor.y - startPoint.y) * ratio
    };
  }
};