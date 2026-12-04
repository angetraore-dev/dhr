"""Crée un utilisateur admin par défaut si la table est vide."""
import sys
sys.path.insert(0, "/app")
from app.db import SessionLocal
from app.models import Utilisateur
from app.auth import hash_password

def main():
    db = SessionLocal()
    try:
        if db.query(Utilisateur).count() == 0:
            admin = Utilisateur(
                email="admin@dhr.ci",
                mot_de_passe_hash=hash_password("admin123"),
                role="admin",
                actif=True,
            )
            db.add(admin)
            db.commit()
            print("✅ Utilisateur admin créé : admin@dhr.ci / admin123")
        else:
            print("ℹ️ La table utilisateur n'est pas vide, rien à faire.")
    finally:
        db.close()

if __name__ == "__main__":
    main()

