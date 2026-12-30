"""Pagination générique pour les endpoints de consultation."""

from math import ceil
from typing import Generic, TypeVar

from fastapi import Query
from pydantic import BaseModel
from sqlalchemy import Select, func, select
from sqlalchemy.orm import Session

T = TypeVar("T")


class Page(BaseModel, Generic[T]):
    items: list[T]
    total: int
    page: int
    size: int
    pages: int


class PaginationParams:
    def __init__(
        self,
        page: int = Query(1, ge=1, description="Numéro de page (1-based)"),
        size: int = Query(20, ge=1, le=100, description="Nombre d'éléments par page"),
    ) -> None:
        self.page = page
        self.size = size
        self.offset = (page - 1) * size


def paginate(db: Session, stmt: Select, params: PaginationParams) -> dict:
    """Exécute une requête paginée et renvoie les métadonnées + les résultats."""
    total = db.scalar(select(func.count()).select_from(stmt.order_by(None).subquery())) or 0
    items = list(db.scalars(stmt.offset(params.offset).limit(params.size)).all())
    return {
        "items": items,
        "total": total,
        "page": params.page,
        "size": params.size,
        "pages": ceil(total / params.size) if total else 0,
    }
