import os
from dotenv import load_dotenv
from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession
from sqlalchemy.orm import sessionmaker, declarative_base

# 1. On charge les variables du fichier .env
load_dotenv()

# 2. On récupère l'URL sécurisée
DATABASE_URL = os.getenv("DATABASE_URL")

# Vérification simple pour éviter de planter plus loin si le .env est mal configuré
if not DATABASE_URL:
    raise ValueError("❌ Erreur : La variable DATABASE_URL est introuvable. Vérifie ton fichier .env !")

print(f"--- CONNEXION BDD VERS : {DATABASE_URL} ---")

# 3. Création du moteur asynchrone
engine = create_async_engine(
    DATABASE_URL,
    echo=True, # Mets à False en production pour moins de logs
)

# 4. Configuration de la session
AsyncSessionLocal = sessionmaker(
    bind=engine,
    class_=AsyncSession,
    expire_on_commit=False
)

Base = declarative_base()

# 5. Dépendance pour récupérer la session dans les routes FastAPI
async def get_db():
    async with AsyncSessionLocal() as session:
        yield session