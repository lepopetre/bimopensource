export const MATERIAUX = {
  "Béton": { col: "#8c8c8c", dens: 2400 },
  "Brique": { col: "#cc5544", dens: 1900 },
  "Bois": { col: "#d4a373", dens: 600 },
  "Verre": { col: "#aaddff", dens: 2500 }
};

const safeFloat = (val) => {
    const n = parseFloat(val);
    return (isNaN(n) || !isFinite(n)) ? 0 : n;
};

export const distPoints = (p1, p2) => {
    if (!p1 || !p2) return 0;
    return Math.sqrt(Math.pow(p2.x - p1.x, 2) + Math.pow(p2.z - p1.z, 2));
};

// --- Moteur 3D -> Points (Lecture) ---
export const getExtremites = (mur) => {
    if (!mur) return { start: {x:0,z:0}, end: {x:0,z:0} };

    const L = safeFloat(mur.longueur_m);
    const R = safeFloat(mur.rotation_y);
    const X = safeFloat(mur.pos_x);
    const Z = safeFloat(mur.pos_z);

    const demiL = L / 2;
    const dx = Math.cos(R) * demiL;
    const dz = -Math.sin(R) * demiL; 

    return {
        start: { x: X - dx, z: Z - dz },
        end:   { x: X + dx, z: Z + dz }
    };
};

// --- Points -> Moteur 3D (Ecriture) ---
export const pointsToWallData = (pStart, pEnd) => {
    const dx = pEnd.x - pStart.x;
    const dz = pEnd.z - pStart.z;

    // Calcul de la longueur (Théorème de Pythagore)
    const longueur = Math.sqrt(dx * dx + dz * dz);
    
    // Calcul du centre
    const centreX = (pStart.x + pEnd.x) / 2;
    const centreZ = (pStart.z + pEnd.z) / 2;
    
    // Calcul de l'angle
    const angle = Math.atan2(-dz, dx);

    return {
        pos_x: centreX,
        pos_z: centreZ,
        rotation_y: angle,
        longueur_m: safeFloat(longueur) // On sécurise le float ici
    };
};