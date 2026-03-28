# library.py

# C'est ici qu'on définit les "Outils" disponibles dans le logiciel.
# Le Frontend va lire ça pour savoir quels boutons afficher.

TOOLS_CATALOG = [
    {
        "id": "mur_standard",
        "label": "Mur Standard",
        "type_entite": "MUR",
        "icon": "square",  # Nom d'icone pour le frontend
        "default_props": {
            "longueur_m": 2.0,
            "materiau": "brique",
            "epaisseur_m": 0.20,
            "hauteur_m": 2.5
        }
    },
    {
        "id": "cloison_placo",
        "label": "Cloison Placo",
        "type_entite": "MUR", # C'est aussi un mur, mais plus fin
        "icon": "line",
        "default_props": {
            "longueur_m": 1.0,
            "materiau": "platre",
            "epaisseur_m": 0.07,
            "hauteur_m": 2.5
        }
    },
    {
        "id": "poteau_beton",
        "label": "Poteau Béton",
        "type_entite": "POTEAU",
        "icon": "circle",
        "default_props": {
            "longueur_m": 0.30, # Pour un poteau carré 30x30
            "materiau": "beton",
            "epaisseur_m": 0.30,
            "hauteur_m": 3.0
        }
    }
]

def get_tool_by_id(tool_id: str):
    for tool in TOOLS_CATALOG:
        if tool["id"] == tool_id:
            return tool
    return None