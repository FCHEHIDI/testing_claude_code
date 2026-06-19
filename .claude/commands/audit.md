---
description: Audit complet d'un module ou du projet — problèmes, risques, violations d'invariants, recommandations.
---

Réalise un audit complet de la cible :

1. **Problèmes détectés** — bugs, erreurs de typage, imports manquants
2. **Risques** — code fragile, effets de bord, state global
3. **Violations d'invariants** — écarts par rapport aux conventions (prompts/conventions.md)
4. **Fichiers vides ou incomplets** — placeholders non remplis
5. **Recommandations** — actions prioritaires, ordre d'implémentation suggéré

Cible : $ARGUMENTS

Contexte : examine src/ et prompts/ pour évaluer les écarts.
