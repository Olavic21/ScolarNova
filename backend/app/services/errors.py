class NotFoundError(Exception):
    """Une ressource référencée n'existe pas (HTTP 404)."""


class ConflictError(Exception):
    """Une contrainte d'unicité est violée (HTTP 409)."""