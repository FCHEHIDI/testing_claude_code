---
description: Dérive un type, une fonction ou une transformation à partir d'un contrat ou d'un fichier existant.
---

Dérive la structure ou la fonction demandée à partir du contexte.

Règles :
- Respecte strictement les contrats définis dans prompts/data_contract.md
- Applique les conventions de prompts/conventions.md (TypeScript strict, immutabilité, fonctions pures)
- Ne crée rien qui n'est pas justifié par le contrat source

Demande : $ARGUMENTS

Contexte : examine prompts/data_contract.md et src/ avant de dériver.
