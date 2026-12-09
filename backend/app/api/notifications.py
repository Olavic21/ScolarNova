from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.models.user import User
from app.schemas.notification import NotificationRead
from app.services import notifications_service as service

router = APIRouter(prefix="/api/notifications", tags=["notifications"])

authenticated = Depends(get_current_user)


@router.get("/mes-notifications", response_model=list[NotificationRead])
def list_mes_notifications(db: Session = Depends(get_db), user: User = authenticated):
    return service.list_notifications(db, user)


@router.post("/{notification_id}/lue", response_model=NotificationRead)
def marquer_lue(notification_id: int, db: Session = Depends(get_db), user: User = authenticated):
    return service.marquer_lue(db, user, notification_id)