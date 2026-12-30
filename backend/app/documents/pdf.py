from datetime import date
from io import BytesIO
from xml.sax.saxutils import escape

from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER, TA_JUSTIFY
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.units import cm
from reportlab.platypus import Paragraph, SimpleDocTemplate, Spacer, Table, TableStyle

# Identité SIGIS ; le code « SCN » des numéros est conservé pour compatibilité
# avec les documents déjà émis (voir documents_service.CODE_ETABLISSEMENT).
ETABLISSEMENT = "SIGIS — SUP'PTIC"
BASELINE = "L'intelligence au service de la gestion académique"
SIGNATAIRE = "Le responsable de la scolarité"

POLICE = "Times-Roman"
POLICE_GRAS = "Times-Bold"

TITRE = ParagraphStyle("titre", fontName=POLICE_GRAS, fontSize=16, leading=20,
                       alignment=TA_CENTER, spaceAfter=14)
CORPS = ParagraphStyle("corps", fontName=POLICE, fontSize=12, leading=17,
                       alignment=TA_JUSTIFY, spaceAfter=10)
ENTETE = ParagraphStyle("entete", fontName=POLICE_GRAS, fontSize=12, leading=16, alignment=TA_CENTER)
CELLULE = ParagraphStyle("cellule", fontName=POLICE, fontSize=11, leading=14)
CELLULE_VAL = ParagraphStyle("cellule_val", fontName=POLICE_GRAS, fontSize=11, leading=14)


def _e(texte) -> str:
    """Échappe une valeur saisie avant son insertion dans un Paragraph (balises XML)."""
    return escape(str(texte))
def _date_fr(iso: str | None) -> str | None:
    return f"{date.fromisoformat(iso):%d/%m/%Y}" if iso else None


def _construire(story: list, numero: str, date_emission: date) -> bytes:
    def pied(canvas, _doc):
        canvas.saveState()
        canvas.setFont(POLICE, 9)
        canvas.drawString(2 * cm, 1.2 * cm, f"N° {numero}")
        canvas.drawRightString(A4[0] - 2 * cm, 1.2 * cm, f"Émis le {date_emission:%d/%m/%Y}")
        canvas.restoreState()

    buffer = BytesIO()
    doc = SimpleDocTemplate(
        buffer, pagesize=A4,
        leftMargin=2 * cm, rightMargin=2 * cm, topMargin=2 * cm, bottomMargin=2 * cm,
        title=f"Document {numero}", author=ETABLISSEMENT,
    )
    doc.build(story, onFirstPage=pied, onLaterPages=pied)
    return buffer.getvalue()

def rendre_certificat(contenu: dict, numero: str, date_emission: date) -> bytes:
    e = contenu["etudiant"]
    champs = [
        ("Nom et prénoms", f"{e['prenom']} {e['nom']}"),
        ("Né(e) le", _date_fr(e.get("date_naissance"))),
        ("à", e.get("lieu_naissance")),
        ("Fils / fille de", e.get("nom_pere")),
        ("Et de", e.get("nom_mere")),
        ("Inscrit(e) en", contenu["niveau"]),
        ("Cursus", contenu["cursus"]),
        ("Cycle", contenu["cycle"]),
        ("Spécialité", contenu.get("specialite")),
        ("Promotion", contenu.get("promotion")),
        ("Année académique", contenu["annee"]),
        ("Matricule", e["matricule"]),
    ]

    # Champ absent = tiret, pour que le certificat reste lisible sans mention renseignée
    lignes = [
        [Paragraph(_e(libelle), CELLULE), Paragraph(_e(valeur or "—"), CELLULE_VAL)]
        for libelle, valeur in champs
    ]
    tableau = Table(lignes, colWidths=[5 * cm, 11 * cm])
    tableau.setStyle(TableStyle([
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("LINEBELOW", (0, 0), (-1, -1), 0.3, colors.grey),
    ]))

    story = [
        Paragraph(_e(ETABLISSEMENT), ENTETE),
        Paragraph(_e(BASELINE), ParagraphStyle("baseline", fontName=POLICE, fontSize=9, leading=12,
                                               alignment=TA_CENTER, textColor=colors.HexColor("#64748B"))),
        Spacer(1, 1.0 * cm),
        Paragraph("CERTIFICAT DE SCOLARITÉ", TITRE),
        Paragraph(f"{SIGNATAIRE} certifie que :", CORPS),
        Spacer(1, 0.3 * cm),
        tableau,
        Spacer(1, 0.6 * cm),
        Paragraph("En foi de quoi, le présent certificat est établi pour servir et valoir ce que de droit.", CORPS),
        Spacer(1, 1.5 * cm),
        Paragraph(f"Fait le {date_emission:%d/%m/%Y}", CORPS),
        Paragraph("Signature et cachet :", CORPS),
    ]
    return _construire(story, numero, date_emission)

def rendre_releve(contenu: dict, numero: str, date_emission: date) -> bytes:
    e = contenu["etudiant"]

    # Les cellules d'un Table sont du texte brut : pas d'échappement XML ici
    lignes = [["UE", "Intitulé", "Crédits", "Note /20", "Validation"]]
    for ligne in contenu["ues"]:
        lignes.append([
            ligne["code"],
            ligne["libelle"],
            str(ligne["credits"]),
            f"{ligne['note']:.2f}",
            "Validée" if ligne["valide"] else "Non validée",
        ])

    tableau = Table(lignes, colWidths=[2.5 * cm, 7 * cm, 2 * cm, 2.5 * cm, 3 * cm], repeatRows=1)
    tableau.setStyle(TableStyle([
        ("FONTNAME", (0, 0), (-1, -1), POLICE),
        ("FONTNAME", (0, 0), (-1, 0), POLICE_GRAS),
        ("FONTSIZE", (0, 0), (-1, -1), 10),
        ("GRID", (0, 0), (-1, -1), 0.5, colors.grey),
        ("ALIGN", (2, 0), (-1, -1), "CENTER"),
        ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
    ]))

    moyenne = "non calculable" if contenu["moyenne"] is None else f"{contenu['moyenne']:.2f} / 20"
    story = [
        Paragraph(_e(ETABLISSEMENT), ENTETE),
        Paragraph(_e(BASELINE), ParagraphStyle("baseline_r", fontName=POLICE, fontSize=9, leading=12,
                                               alignment=TA_CENTER, textColor=colors.HexColor("#64748B"))),
        Spacer(1, 0.8 * cm),
        Paragraph("RELEVÉ DE NOTES", TITRE),
        Paragraph(f"Étudiant(e) : <b>{_e(e['prenom'])} {_e(e['nom'])}</b>, "
                  f"matricule <b>{_e(e['matricule'])}</b>", CORPS),
        Paragraph(f"Année académique : <b>{_e(contenu['annee'])}</b> — "
                  f"Niveau : <b>{_e(contenu['niveau'])}</b>", CORPS),
        Spacer(1, 0.4 * cm),
        tableau,
        Spacer(1, 0.6 * cm),
        Paragraph(f"Crédits validés : <b>{contenu['credits_valides']} / {contenu['credits_total']}</b>", CORPS),
        Paragraph(f"Moyenne pondérée par les crédits : <b>{moyenne}</b>", CORPS),
        Spacer(1, 1.5 * cm),
        Paragraph("Signature et cachet :", CORPS),
    ]
    return _construire(story, numero, date_emission)


def rendre_attestation(contenu: dict, numero: str, date_emission: date) -> bytes:
    e = contenu["etudiant"]
    story = [
        Paragraph(_e(ETABLISSEMENT), ENTETE),
        Paragraph(_e(BASELINE), ParagraphStyle("baseline_a", fontName=POLICE, fontSize=9,
                                               leading=12, alignment=TA_CENTER,
                                               textColor=colors.HexColor("#64748B"))),
        Spacer(1, 1.0 * cm),
        Paragraph("ATTESTATION DE RÉUSSITE", TITRE),
        Paragraph(
            f"{SIGNATAIRE} atteste que <b>{_e(e['prenom'])} {_e(e['nom'])}</b>, "
            f"matricule <b>{_e(e['matricule'])}</b>, a obtenu une moyenne générale "
            f"de <b>{contenu['moyenne']:.2f} / 20</b> "
            f"pour l'année académique {_e(contenu['annee'])}.",
            CORPS,
        ),
        Spacer(1, 0.3 * cm),
        Paragraph(
            f"Décision académique : <b>{_e(contenu['decision'])}</b>. "
            "Cette attestation est fondée exclusivement sur les notes publiées ou verrouillées.",
            CORPS,
        ),
        Spacer(1, 1.5 * cm),
        Paragraph(f"Fait le {date_emission:%d/%m/%Y}", CORPS),
        Paragraph("Signature et cachet :", CORPS),
    ]
    return _construire(story, numero, date_emission)