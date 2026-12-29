import os
import sys

from sqlalchemy import select

from app.core.database import SessionLocal
from app.core.security import hash_password
from app.models.user import Role, User


def main() -> None:
    username = os.environ.get("ADMIN_USERNAME")
    password = os.environ.get("ADMIN_PASSWORD")
    if not username or not password:
        sys.exit("Définir les variables ADMIN_USERNAME et ADMIN_PASSWORD.")

    with SessionLocal() as db:
        if db.scalar(select(User).where(User.username == username)):
            print(f"L'utilisateur {username} existe déjà.")
            return
        db.add(User(
            username=username,
            password_hash=hash_password(password),
            role=Role.ADMINISTRATEUR.value,
            actif=True,
        ))
        db.commit()
        print(f"Administrateur {username} créé.")


if __name__ == "__main__":
    main()