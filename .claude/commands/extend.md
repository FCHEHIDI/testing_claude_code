---
description: Étend un module existant en ajoutant une fonctionnalité sans rompre l'architecture.
---

Ajoute la fonctionnalité demandée au module ciblé.

Contraintes :
- Respecte l'architecture et les patterns existants dans src/
- N'introduis pas d'abstractions non justifiées
- Maintiens la compatibilité avec les modules qui dépendent de la cible
- Applique les conventions de prompts/conventions.md

Demande : $ARGUMENTS

Contexte : examine src/ pour comprendre l'architecture avant d'étendre.
