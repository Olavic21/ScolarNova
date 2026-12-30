from datetime import datetime

from pydantic import BaseModel, ConfigDict


class NotificationRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    titre: str
    message: str
    categorie: str = "systeme"
    lue: bool
    cree_le: datetime