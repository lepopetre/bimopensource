from sqlalchemy import Column, Integer, String, Float
from sqlalchemy.dialects.postgresql import JSONB
from database import Base

class EntiteConstruction(Base):
    __tablename__ = "entites_construction_v2"

    id = Column(Integer, primary_key=True, index=True)
    nom = Column(String, nullable=False)
    type_entite = Column(String, nullable=False)
    
    # --- NOUVELLES COLONNES GÉOMÉTRIQUES ---
    pos_x = Column(Float, default=0.0)
    pos_z = Column(Float, default=0.0)
    rotation_y = Column(Float, default=0.0)
    longueur_m = Column(Float, default=1.0)
    # ---------------------------------------

    proprietes_physiques = Column(JSONB, nullable=False)