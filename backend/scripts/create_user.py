import argparse
import sys

from sqlalchemy import select

from app.core.database import SessionLocal
from app.core.security import hash_password
from app.models.user import Role, User


def main() -> None:
    parser = argparse.ArgumentParser(description="Crée un compte utilisateur.")
    parser.add_argument("username")
    parser.add_argument("password")
    parser.add_argument("--role", required=True, choices=[role.value for role in Role])
    args = parser.parse_args()

    if len(args.password) < 8:
        sys.exit("Le mot de passe doit contenir au moins 8 caractères.")

    with SessionLocal() as db:
        if db.scalar(select(User).where(User.username == args.username)):
            print(f"L'utilisateur {args.username} existe déjà.")
            return
        db.add(User(
            username=args.username,
            password_hash=hash_password(args.password),
            role=args.role,
            actif=True,
        ))
        db.commit()
        print(f"Compte {args.username} ({args.role}) créé.")


if __name__ == "__main__":
    main()