class NotFoundError(Exception):
    """Une ressource référencée n'existe pas (HTTP 404)."""


class ConflictError(Exception):
    """Une contrainte métier ou d'unicité est violée (HTTP 409)."""


class ForbiddenError(Exception):
    """L'utilisateur n'a pas le droit d'effectuer cette action sur cette ressource (HTTP 403)."""