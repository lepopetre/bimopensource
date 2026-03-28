// src/outils_valides/gestion_fichiers.js

/**
 * Sauvegarde l'état actuel du chantier dans un fichier JSON
 * @param {Array} walls - La liste des murs
 */
export const telechargerProjet = (walls) => {
    // 1. On prépare l'enveloppe du projet (avec une date pour s'y retrouver)
    const projet = {
        version: "1.0",
        date: new Date().toLocaleString(),
        murs: walls
    };

    // 2. Transformation en texte JSON
    const dataStr = JSON.stringify(projet, null, 2); // "null, 2" pour que ce soit lisible par un humain

    // 3. Création du fichier virtuel (Blob)
    const blob = new Blob([dataStr], { type: "application/json" });
    const url = URL.createObjectURL(blob);

    // 4. Création d'un lien invisible pour forcer le téléchargement
    const link = document.createElement('a');
    link.href = url;
    link.download = `plan_chantier_${Date.now()}.json`; // Nom unique avec timestamp
    document.body.appendChild(link);
    
    // 5. Clic automatique et nettoyage
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
};
/**
 * Ouvre une fenêtre système pour choisir un fichier JSON et met à jour les murs
 * @param {Function} setWalls - La fonction pour mettre à jour l'état des murs dans l'App
 */
export const chargerProjet = (setWalls) => {
    // 1. Création d'un input invisible
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';

    // 2. Écoute du choix de fichier
    input.onchange = (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (event) => {
            try {
                // 3. Lecture et Parsing
                const projet = JSON.parse(event.target.result);
                
                // 4. Validation basique et Envoi vers l'App
                if (projet.murs && Array.isArray(projet.murs)) {
                    // On simule un petit délai pour que l'interface respire
                    setWalls(projet.murs);
                    alert("Chantier chargé avec succès !");
                } else {
                    alert("Erreur : Ce fichier ne ressemble pas à un plan valide.");
                }
            } catch (error) {
                alert("Erreur de lecture du fichier JSON.");
            }
        };
        reader.readAsText(file);
    };

    // 5. Déclenchement du clic
    input.click();
};