---
description: Produit une première version d'un module ou d'une fonctionnalité. Priorité : clarté, structure, intention.
---

Rédige une première version du code demandé.

Priorités :
- Clarté et lisibilité avant tout
- Structure modulaire, fonctions pures (voir prompts/conventions.md)
- Typage TypeScript strict (pas de `any`)
- Intention claire : noms explicites, pas de commentaires inutiles

Respecte les contrats de données définis dans prompts/data_contract.md et les conventions de prompts/conventions.md.

Demande : $ARGUMENTS

Contexte : examine src/ pour t'aligner avec l'architecture existante.
