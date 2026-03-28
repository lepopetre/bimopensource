// src/outils_valides/@index.js

import { 
    pxToM, 
    mToPx, 
    getAngle, 
    getTextePosition, 
    getDistance 
} from './geometrie.js';

import { calculerPositionIntelligente } from './moteur_calcul.js';
import { genererCheminsFusionnes } from './fusion_murs.js';
import { traiterSaisiePolaire } from './clavier_polaire.js';
import { calculerSnapAngulaire } from './aimantation_angulaire.js';
import { detecterNoeuds } from './edition_noeuds.js';
import { getIntersection } from './geometrie.js'; // Assurez-vous d'importer ça aussi
import { creerRaccord } from './outil_raccord.js';

// --- AJOUT DES FICHIERS ICI ---
import { chargerProjet, telechargerProjet } from './gestion_fichiers.js';

import Apercu3D from './Apercu3D.jsx'; 

export {
    pxToM,
    mToPx,
    getAngle,
    getTextePosition,
    getDistance,
    calculerPositionIntelligente,
    genererCheminsFusionnes,
    traiterSaisiePolaire,
    calculerSnapAngulaire,
    detecterNoeuds,
    // --- ET EXPORT ICI ---
    chargerProjet,
    telechargerProjet,
    Apercu3D,
	getIntersection,
    creerRaccord,
};