import React from 'react';

const RenduFantome = ({ activeTool, drawing, arcManager, startPoint, cursor, isOrtho, zoom }) => {
  
  // 1. MUR STANDARD
  if (activeTool === 'wall' && drawing) {
    let end = { ...cursor };
    if (isOrtho) {
        if (Math.abs(cursor.x - startPoint.x) > Math.abs(cursor.y - startPoint.y)) {
            end.y = startPoint.y;
        } else {
            end.x = startPoint.x;
        }
    }
    return (
      <line x1={startPoint.x} y1={startPoint.y} x2={end.x} y2={end.y} stroke="#3498db" strokeWidth={20} opacity={0.5} strokeLinecap="round"/>
    );
  }

  // 2. ARC DE CERCLE
  if (activeTool === 'arc') {
    const { step, center, start, sweepFlag } = arcManager;

    return (
      <g pointerEvents="none">
        
        {/* LE "+" DU CENTRE (Toujours visible) */}
        {center && (
            <g>
                <line x1={center.x - 10/zoom} y1={center.y} x2={center.x + 10/zoom} y2={center.y} stroke="#e67e22" strokeWidth={2/zoom} />
                <line x1={center.x} y1={center.y - 10/zoom} x2={center.x} y2={center.y + 10/zoom} stroke="#e67e22" strokeWidth={2/zoom} />
                <circle cx={center.x} cy={center.y} r={3/zoom} fill="#e67e22" />
            </g>
        )}

        {/* ÉTAPE 1 : RAYON ÉLASTIQUE */}
        {step === 1 && center && (
          <line x1={center.x} y1={center.y} x2={cursor.x} y2={cursor.y} stroke="#3498db" strokeWidth={2 / zoom} strokeDasharray="5,5" />
        )}

        {/* ÉTAPE 2 : ARC BLEU DYNAMIQUE */}
        {step === 2 && center && start && (
          (() => {
            const radius = Math.hypot(start.x - center.x, start.y - center.y);
            const startAngle = Math.atan2(start.y - center.y, start.x - center.x);
            const endAngle = Math.atan2(cursor.y - center.y, cursor.x - center.x);
            
            // Calcul de la différence d'angle brute
            let diff = endAngle - startAngle;

            // ON FORCE LE SENS CHOISI PAR L'UTILISATEUR (SweepFlag)
            // Si l'utilisateur tourne en Horaire (1), on veut un angle Positif (0 à 2PI)
            // Si l'utilisateur tourne en Anti-horaire (0), on veut un angle Négatif (0 à -2PI)
            if (sweepFlag === 1) { 
                if (diff < 0) diff += 2 * Math.PI; // On transforme -90° en 270°
            } else { 
                if (diff > 0) diff -= 2 * Math.PI; // On transforme 90° en -270°
            }

            // LE FIX EST ICI :
            // Si la valeur absolue de l'angle dépasse PI (180°), alors c'est un "Grand Arc"
            const largeArcFlag = Math.abs(diff) > Math.PI ? 1 : 0;
            
            // Point final projeté sur le cercle
            const finalX = center.x + radius * Math.cos(endAngle);
            const finalY = center.y + radius * Math.sin(endAngle);

            // Construction SVG
            const d = `
              M ${start.x} ${start.y}
              A ${radius} ${radius} 0 ${largeArcFlag} ${sweepFlag} ${finalX} ${finalY}
            `;

            return (
              <g>
                {/* Ligne pointillée vers la souris pour guider l'oeil */}
                <line x1={center.x} y1={center.y} x2={finalX} y2={finalY} stroke="#3498db" strokeWidth={1/zoom} strokeDasharray="2,2" opacity={0.3} />
                
                {/* L'ARC BLEU EPAIS */}
                <path 
                  d={d} 
                  stroke="#3498db" 
                  strokeWidth={20} 
                  fill="none" 
                  opacity={0.5} 
                  strokeLinecap="round"
                />
              </g>
            );
          })()
        )}
      </g>
    );
  }

  return null;
};

export default RenduFantome;