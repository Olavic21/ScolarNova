from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.notification import Notification
from app.models.personnes import Etudiant
from app.models.user import User
from app.services.common import get_or_404
from app.services.errors import ForbiddenError


def notifier_etudiant(db: Session, etudiant_id: int, titre: str, message: str,
                      categorie: str = "systeme") -> None:
    """Ajoute une notification au compte de l'étudiant, s'il en a un. Le commit est fait par l'appelant."""
    etudiant = db.get(Etudiant, etudiant_id)
    if etudiant is None or etudiant.utilisateur_id is None:
        return
    db.add(Notification(utilisateur_id=etudiant.utilisateur_id, titre=titre,
                        message=message, categorie=categorie))


def list_notifications(db: Session, user: User) -> list[Notification]:
    """Notifications de l'utilisateur connecté, les plus récentes en premier (RG-11)."""
    stmt = (
        select(Notification)
        .where(Notification.utilisateur_id == user.id)
        .order_by(Notification.id.desc())
    )
    return list(db.scalars(stmt).all())


def marquer_lue(db: Session, user: User, notification_id: int) -> Notification:
    notification = get_or_404(db, Notification, notification_id, "Notification")
    if notification.utilisateur_id != user.id:
        raise ForbiddenError("Cette notification ne vous appartient pas")
    notification.lue = True
    db.commit()
    db.refresh(notification)
    return notification