---
description: Renforce la robustesse et la cohérence d'un module (typage strict, immutabilité, gestion d'erreurs).
---

Stabilise le code ciblé selon ces axes :
- **Typage** — TypeScript strict, pas de `any`, types explicites sur toutes les fonctions
- **Immutabilité** — `readonly`, `as const`, pas de mutation
- **Gestion d'erreurs** — `Result<T, E>` ou throws explicites, pas de `any` dans les catch
- **Cohérence** — noms cohérents avec le reste du projet
- **Fonctions pures** — pas d'effets de bord cachés

Cible : $ARGUMENTS

Contexte : examine src/ pour t'aligner avec les conventions existantes.
