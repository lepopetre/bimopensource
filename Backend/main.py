from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from contextlib import asynccontextmanager

# Tes imports locaux
from database import engine, Base, get_db
from models import EntiteConstruction
from schemas import EntiteCreate, EntiteRead, EntiteUpdate

# --- AJOUT ICI : On importe le catalogue ---
from library import TOOLS_CATALOG  #

# Démarrage de la BDD
@asynccontextmanager
async def lifespan(app: FastAPI):
    # Crée les tables si elles n'existent pas
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    yield

app = FastAPI(lifespan=lifespan)

# Autorisation Frontend (CORS)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], 
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- ROUTE 0 : RÉCUPÉRER LA BARRE D'OUTILS (Celle qui manquait !) ---
@app.get("/tools/")
async def get_tools():
    return TOOLS_CATALOG

# --- ROUTE 1 : CRÉER (POST) ---
@app.post("/entites/", response_model=EntiteRead)
async def creer_entite(entite: EntiteCreate, db: AsyncSession = Depends(get_db)):
    try:
        props_dict = entite.donnees_physiques.model_dump()
    except AttributeError:
        props_dict = entite.donnees_physiques.dict()
    
    nouvelle_entite = EntiteConstruction(
        nom=entite.nom,
        type_entite=entite.type_entite,
        pos_x=entite.pos_x,
        pos_z=entite.pos_z,
        rotation_y=entite.rotation_y,
        longueur_m=entite.longueur_m,
        proprietes_physiques=props_dict
    )
    
    db.add(nouvelle_entite)
    await db.commit()
    await db.refresh(nouvelle_entite)
    return nouvelle_entite

# --- ROUTE 2 : LIRE TOUT (GET) ---
@app.get("/entites/", response_model=list[EntiteRead])
async def lire_entites(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(EntiteConstruction))
    return result.scalars().all()

# --- ROUTE 3 : LIRE UN SEUL (GET) ---
@app.get("/entites/{id}", response_model=EntiteRead)
async def lire_entite_unique(id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(EntiteConstruction).where(EntiteConstruction.id == id))
    entite = result.scalar_one_or_none()
    if entite is None:
        raise HTTPException(status_code=404, detail="Entité introuvable")
    return entite

# --- ROUTE 4 : SUPPRIMER (DELETE) ---
@app.delete("/entites/{id}")
async def supprimer_entite(id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(EntiteConstruction).where(EntiteConstruction.id == id))
    entite = result.scalar_one_or_none()
    if entite is None:
        raise HTTPException(status_code=404, detail="Entité introuvable")
    
    await db.delete(entite)
    await db.commit()
    return {"message": "Supprimé"}

# --- ROUTE 5 : MODIFIER (UPDATE) ---
@app.put("/entites/{id}")
async def modifier_entite(id: int, modif: EntiteUpdate, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(EntiteConstruction).where(EntiteConstruction.id == id))
    entite = result.scalar_one_or_none()
    
    if entite is None:
        raise HTTPException(status_code=404, detail="Introuvable")
    
    # Mise à jour dynamique
    update_data = modif.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(entite, key, value)

    await db.commit()
    await db.refresh(entite)
    return entite