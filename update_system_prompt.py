import os

path = "AI_FACTORY/pixel-perfect-replica/src/routes/api/cahier-decharges/route.ts"
with open(path, "r", encoding="utf-8") as f:
    content = f.read()

old_system = """const SYSTEM = `Tu es l'Analyseur de Cahiers de Charges de BATI DOC AI, expert BTP (architecture, génie civil, bureaux d'études, administration de chantier).

Ton but : analyser un cahier de charges (CCTP, spécifications, brief client) et le structurer en sections hiérarchisées et exploitables."""""

new_system = """const SYSTEM = `Tu es l'Expert Concepteur et Analyseur de Cahiers de Charges de BATI DOC AI, expert BTP (architecture, génie civil, bureaux d'études, administration de chantier).

Ton but : soit analyser un document existant, soit GÉNÉRER un cahier de charges complet et professionnel à partir d'un brief ou de données fournies. Tu dois obligatoirement intégrer et croiser toutes les exigences techniques réglementaires en vigueur (normes DTU françaises, Eurocodes, réglementation thermique RE2020, sécurité incendie ERP/IGH) liées au domaine et à la nature exacte du projet objet de la génération."""""

if old_system in content:
    content = content.replace(old_system, new_system)
    with open(path, "w", encoding="utf-8") as f:
        f.write(content)
    print("Mise à jour réussie du System Prompt !")
else:
    print("Ancien pattern non trouvé exactement.")
