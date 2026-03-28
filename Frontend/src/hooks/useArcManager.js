import { useState, useRef } from 'react';

export const useArcManager = () => {
  const [step, setStep] = useState(0); // 0: Centre, 1: Rayon, 2: Dessin
  const [center, setCenter] = useState(null);
  const [start, setStart] = useState(null);
  const [sweepFlag, setSweepFlag] = useState(1); // 1 = Horaire, 0 = Anti-horaire

  // LA MÉMOIRE (Pour que ça ne saute pas à 180°)
  const prevAngleRef = useRef(null);

  const reset = () => {
    setStep(0);
    setCenter(null);
    setStart(null);
    setSweepFlag(1);
    prevAngleRef.current = null;
  };

  // LOGIQUE BASÉE SUR LE MOUVEMENT (Delta)
  const updateSweepLogic = (cursor) => {
    if (step !== 2 || !center) return;

    const currentAngle = Math.atan2(cursor.y - center.y, cursor.x - center.x);
    
    // Si on a un angle précédent, on compare
    if (prevAngleRef.current !== null) {
      let delta = currentAngle - prevAngleRef.current;

      // Gestion du passage -PI / +PI (le saut de 360°)
      while (delta <= -Math.PI) delta += 2 * Math.PI;
      while (delta > Math.PI) delta -= 2 * Math.PI;

      // Si le delta est significatif, on met à jour le sens
      // Cela permet de continuer à tourner > 180° sans que le flag ne s'inverse
      if (Math.abs(delta) > 0.001) { // Petite tolérance pour éviter le bruit
         if (delta > 0) setSweepFlag(1); // Sens Horaire
         else setSweepFlag(0);           // Sens Anti-horaire
      }
    }

    prevAngleRef.current = currentAngle;
  };

  const handleClick = (cursor, setWalls, walls) => {
    if (step === 0) {
      setCenter(cursor);
      setStep(1);
    } else if (step === 1) {
      setStart(cursor);
      setStep(2);
      // On initialise l'angle de référence pour ne pas partir de zéro
      prevAngleRef.current = Math.atan2(cursor.y - center.y, cursor.x - center.x);
    } else if (step === 2) {
      // VALIDATION ET CRÉATION DES MURS
      const radius = Math.hypot(start.x - center.x, start.y - center.y);
      const startAngle = Math.atan2(start.y - center.y, start.x - center.x);
      const endAngle = Math.atan2(cursor.y - center.y, cursor.x - center.x);

      // Calcul de l'angle total (diff) en respectant le sens choisi (sweepFlag)
      let diff = endAngle - startAngle;

      if (sweepFlag === 1) { // Horaire
        if (diff < 0) diff += 2 * Math.PI; 
      } else { // Anti-horaire
        if (diff > 0) diff -= 2 * Math.PI;
      }

      // Génération des segments
      const segments = [];
      const steps = 30; // 30 segments pour être bien lisse

      for (let i = 0; i < steps; i++) {
        const factor1 = i / steps;
        const factor2 = (i + 1) / steps;
        
        // Interpolation linéaire de l'angle
        const a1 = startAngle + diff * factor1;
        const a2 = startAngle + diff * factor2;

        segments.push({
          id: Date.now() + Math.random(),
          type: 'wall',
          x1: center.x + radius * Math.cos(a1),
          y1: center.y + radius * Math.sin(a1),
          x2: center.x + radius * Math.cos(a2),
          y2: center.y + radius * Math.sin(a2),
          thickness: 20
        });
      }

      // Ajout du centre persistant ("+")
      const centerObject = {
        id: Date.now() + '_center',
        type: 'center',
        x: center.x,
        y: center.y
      };

      setWalls([...walls, ...segments, centerObject]);
      reset();
    }
  };

  return { step, center, start, handleClick, reset, updateSweepLogic, sweepFlag };
};