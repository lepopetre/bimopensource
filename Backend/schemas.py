from pydantic import BaseModel, Field

# 1. Les propriétés physiques (Matière, dimensions verticales)
class ProprietesPhysiquesInput(BaseModel):
    materiau: str
    epaisseur_m: float = Field(gt=0, description="Épaisseur")
    densite_kg_m3: float = Field(gt=0, description="Masse volumique")
    hauteur_m: float = Field(default=3.0, gt=0, description="Hauteur")
    altitude_m: float = Field(default=0.0, description="Altitude Z")

# 2. Le modèle pour la CRÉATION (Ce que le Frontend envoie)
class EntiteCreate(BaseModel):
    nom: str
    type_entite: str
    
    # --- GÉOMÉTRIE (C'est ça qui manquait peut-être) ---
    pos_x: float = 0.0
    pos_z: float = 0.0
    rotation_y: float = 0.0
    longueur_m: float = 1.0
    # ---------------------------------------------------

    donnees_physiques: ProprietesPhysiquesInput

# 3. Le modèle pour la LECTURE (Ce que le Backend renvoie)
class EntiteRead(BaseModel):
    id: int
    nom: str
    type_entite: str
    pos_x: float
    pos_z: float
    rotation_y: float
    longueur_m: float
    proprietes_physiques: dict

    class Config:
        from_attributes = True
# Modèle pour la mise à jour partielle (PATCH/PUT)
class EntiteUpdate(BaseModel):
    rotation_y: float | None = None
    pos_x: float | None = None
    pos_z: float | None = None
    # Tu pourrais aussi vouloir modifier les propriétés physiques un jour
    # donnees_physiques: dict | None = None
    
# Modèle pour la mise à jour partielle (PATCH/PUT)
class EntiteUpdate(BaseModel):
    rotation_y: float | None = None
    pos_x: float | None = None
    pos_z: float | None = None
    # Tu pourrais aussi vouloir modifier les propriétés physiques un jour
    # donnees_physiques: dict | None = None