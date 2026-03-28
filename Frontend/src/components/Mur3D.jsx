import React from 'react';
import { MATERIAUX } from '../utils/maths';

export default function Mur3D({ data, onRightClick, setSurvol }) {
  const props = data.proprietes_physiques || {};
  
  const longueur = parseFloat(data.longueur_m) || 1;
  const hauteur = parseFloat(props.hauteur_m) || 2.5;
  const epaisseur = parseFloat(props.epaisseur_m) || 0.2;
  
  const matInfo = MATERIAUX[props.materiau] || MATERIAUX["Béton"];
  const posY = (parseFloat(props.altitude_m) || 0) + (hauteur / 2);

  return (
    <group 
        position={[data.pos_x, posY, data.pos_z]} 
        rotation={[0, data.rotation_y, 0]}
    >
      <mesh 
        onPointerEnter={() => { document.body.style.cursor = 'pointer'; setSurvol(true); }}
        onPointerLeave={() => { document.body.style.cursor = 'auto'; setSurvol(false); }}
        onContextMenu={(e) => {
            e.stopPropagation();
            onRightClick(data.id, e.nativeEvent.clientX, e.nativeEvent.clientY);
        }}
      >
        <boxGeometry args={[longueur, hauteur, epaisseur]} />
        <meshStandardMaterial 
            color={matInfo.col} 
            transparent={props.materiau === "Verre"} 
            opacity={props.materiau === "Verre" ? 0.5 : 1} 
        />
      </mesh>
      
      <mesh position={[longueur/2 - 0.1, hauteur/2 + 0.1, 0]}>
          <boxGeometry args={[0.1, 0.1, epaisseur + 0.05]} />
          <meshBasicMaterial color="black" />
      </mesh>
    </group>
  );
}
