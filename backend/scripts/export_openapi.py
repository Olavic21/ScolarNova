import json
from pathlib import Path

from app.main import app

# backend/scripts/export_openapi.py -> racine du dépôt -> docs/
output = Path(__file__).resolve().parents[2] / "docs" / "openapi.json"
output.parent.mkdir(parents=True, exist_ok=True)
output.write_text(json.dumps(app.openapi(), ensure_ascii=False, indent=2), encoding="utf-8")
print(f"Contrat OpenAPI exporté : {output}")