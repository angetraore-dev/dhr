
---

# HANDOFF TECHNIQUE — Projet DHR (v1.5)

**Date** : 3 décembre 2026
**Statut global** : Backend opérationnel (54/54 tests `pytest` OK, `ruff check` OK, `ruff format` appliqué sur `app/`, pipeline complet testé). Build frontend (`npm run build`) vert après correction des erreurs TypeScript. CI mise à jour (`pyproject.toml` + `npm run build`). Derniers points de clôture de la PR en cours.

---

## 1. Architecture & Modèle Métier

### 1.1 Stack

| Couche | Technologie | Version |
| --- | --- | --- |
| Base | PostgreSQL + PostGIS | 16 + 3.4 |
| Backend | Python + FastAPI | 3.12 + 0.115 |
| ORM | SQLAlchemy + GeoAlchemy2 | 2.0 + 0.16 |
| Validation | Pydantic | 2.9 |
| Migrations | Alembic | 1.13 |
| Excel | openpyxl + XlsxWriter | 3.1 + 3.2 |
| Frontend | React + Vite + TS | 18 + 5.4 |
| UI | Tailwind + shadcn/ui | 3.4 |
| Carto | Leaflet + Esri | 1.9 |
| État API | TanStack Query | 5.59 |

### 1.2 Modèle métier (ADR-014)

* **3 champs sémantiques** sur `ouvrage` :
* `nature_ouvrage` : `puits` | `forage` | `inconnu`
* `type_alimentation` : `PMH` | `HVA` | `PEA` | `HV` | `AUTRE`
* `realisation_par` : `public` | `prive` | `inconnu`


* **Pas de `type_ouvrage**` legacy.
* **Pas de `district**` (sauf KPI export).
* `metadata` (JSONB) + `qualite_eau` (JSONB, nullable).

---

## 2. Backend — État validé

### 2.1 Tests, lint & formatage

* **54/54 tests `pytest**` passent.
* **`ruff check`** : 0 erreur.
* **`ruff format`** : exécuté sur `app/` ; reste `ruff format .` pour aligner également les 14 fichiers restants dans `alembic/`, `scripts/` et `tests/` afin que `ruff format --check .` soit vert en CI.

### 2.2 Services

| Service | Statut | Détail |
| --- | --- | --- |
| `upload.py` | ✅ | SHA-256, détection feuilles, 409 sur doublon |
| `mapping.py` | ✅ | Proposition auto + validation |
| `ingestion.py` | ✅ | Rejets détectés, `nb_lignes_total = stockées + rejetées` |
| `rapprochement.py` | ✅ | Exact > alias > trigram, `message_qualite` strict |
| `consolidation.py` | ✅ | Dédoublonnage 3 niveaux (code, tuple, GPS ≤ 20 m), `qualite_eau` |
| `export.py` | ✅ | CTE récursive ORM, KPI `par_district` |
| `import_localites.py` | ✅ | Détection auto feuille + en-tête |

### 2.3 Données en base (exemple)

* **679 nouvelles localités** + **628 existantes** (0 erreur) via `import_referentiels.py`.
* **`Forage.xlsx`** : 1306 lignes (1 rejetée), 1306 rapprochées (0 non résolue).
* **1070 ouvrages** consolidés (fichier 1).
* **`fichier1.xlsx`** (run 56/57) : 3511 lignes, 2353 ouvrages créés, 26 mis à jour.
* **3423 ouvrages** au total en base.

### 2.4 Corrections backend appliquées (Phase D)

| # | Écart | Fichier | Statut |
| --- | --- | --- | --- |
| B1 | `export.py` importe `TypeOuvrage` | `export.py` | ✅ |
| B2–B4 | `models.py` (noms, CHECK, UNIQUE) | `models.py` | ✅ |
| B5 | `ingestion.py` (rejets) | `ingestion.py` | ✅ |
| B6 | `consolidation.py` (3 règles) | `consolidation.py` | ✅ |
| I1–I4 | `ingestion.py` / `rapprochement.py` | — | ✅ |
| B10 | RFC 7807 + lifespan | `main.py` | ✅ |
| A1–A4 | `carto.py` (vue, `qualite_eau`, `bailleur` EXISTS, filtres) | `carto.py` | ✅ |
| C8 | `carto.py` (`Literal`) | `carto.py` | ✅ |
| B1–B3 | `referentiels.py` (`geom_centre`, N+1, CTE) | `referentiels.py` | ✅ |
| B9 | `deps.py` (`Literal` + `StatutQualite`) | `deps.py` | ✅ |
| B6 | `fichiers.py` (imports dupliqués) | `fichiers.py` | ✅ |
| B7 | `MappingValidation` unicité `entete_brut` | `schemas/fichiers.py` | ✅ |
| Bug Pydantic | `from __future__ import annotations` retiré de `deps.py`, `carto.py`, `fichiers.py` | — | ✅ |
| **B8** | `GET /ouvrages` expose `region`/`departement`/`sous_prefecture` | `schemas/ouvrages.py` + `routers/ouvrages.py` | ✅ |
| **B1 (bis)** | `LocaliteResume` enrichi + `list_localites` avec filtres géo | `schemas/referentiels.py` + `routers/referentiels.py` | ✅ |
| **B2 (bis)** | `/carto/fichiers/{id}/ouvrages` | `carto.py` | ✅ |
| **D6** | `message_qualite` dans `LigneIngeree` | `schemas/ingestion.py` | ✅ |

### 2.5 Écarts backend restants

**Aucun** sur les écarts fonctionnels identifiés ; reste à vérifier `qualite_eau` dans `patterns.py` et à formater les 14 fichiers hors `app/` avec `ruff format .` si besoin pour `ruff format --check .`.

---

## 3. Frontend — État et vérifications

### 3.1 Build & fichiers mis à jour / validés

| Fichier | Statut | Détail |
| --- | --- | --- |
| `src/lib/api.ts` | ✅ | Types complets, `exportOuvrages` (fetch+blob), 401 redirect, `toQuery`, `parseProblem`, `cartoFichiersOuvrages`, `localites` avec filtres géo, build TS OK |
| `vite.config.ts` | ✅ | Proxy `/api` → `backend:8000/v1` |
| `src/lib/filters.ts` | ✅ | `Filters` + `EMPTY_FILTERS` centralisés |
| `src/components/FiltersPanel.tsx` | ✅ | Cascade géo, reset, autocomplete contextuel (`region › departement › sous_prefecture`), filtres géo transmis à `/localites`, build TS OK |
| `src/components/ui/dialog.tsx` | ✅ | Erreur TypeScript corrigée (`npm run build` OK) |
| `src/pages/Liste.tsx` | ✅ | 4 niveaux géo, export, modale détail |
| `src/pages/Carte.tsx` | ✅ | Sous-mode `brut`/`ouvrages`, sélecteur `id_run`, légende conditionnelle |
| `src/components/MapView.tsx` | ✅ | `sousMode`, palette conditionnelle, `details` metadata, `qualite_eau` popup |
| `src/pages/Qualite.tsx` | ✅ | JSX corrigé, build TS OK, `message_qualite` présent (validation finale à faire) |
| `src/pages/Fichiers.tsx` | ✅ | Erreurs TS corrigées, build TS OK (améliorations V2) |
| `src/pages/Mapping.tsx` | ✅ | Erreur TS corrigée, build TS OK (vérifier `qualite_eau` côté `patterns.py`) |
| `src/components/UploadDialog.tsx` | ✅ | Audité (OK, `force` V2) |
| `src/components/RunStatus.tsx` | ✅ | Audité (OK) |
| `src/App.tsx` | ✅ | Audité (OK, 404 V2) |

### 3.2 Fichier restant à compléter sur la PR

| Fichier | Statut |
| --- | --- |
| `src/pages/Parametres.tsx` | 🟠 Ajouter **F9** : bouton « Supprimer le JWT » |

### 3.3 Écarts frontend restants (2e PR / suivi)

| # | Écart | Fichier | Priorité |
| --- | --- | --- | --- |
| **F4** | `OLD_Carte.tsx` traîne dans `pages/` (si encore présent) | `pages/` | 🟡 Basse |
| **F6** | Skeletons au lieu de « Chargement... » | Toutes les pages | 🟡 Basse |
| **F7** | `Liste.tsx` : colonnes géo | `Liste.tsx` | ✅ Fait |
| **F9** | `Parametres.tsx` : bouton « Supprimer le JWT » | `Parametres.tsx` | 🟠 À faire pour clôturer la PR |

---

## 4. Décisions actées

### 4.1 Décisions frontend

| # | Décision | Justification | Statut |
| --- | --- | --- | --- |
| D1 | `Filters` + `EMPTY_FILTERS` dans `src/lib/filters.ts` | Évite duplication, warning HMR | ✅ |
| D2 | Sélecteur `id_run` dans `Carte.tsx` (mode Fichier) | Résout le problème des 3098 points ; respecte la Bible (G5, G8) | ✅ |
| D3 | Palette par `statut_qualite` en mode Fichier | Cohérent avec la sémantique (brut = qualité) | ✅ |
| D4 | Pas de dédoublonnage à l'ingestion | Contredit la Bible (G5, G8) ; préférer le diff entre runs (V2) | ✅ |
| D5 | Lignes `rejete` non stockées | Conforme à la Bible § 3.1.6 ; V2 pour les stocker | ✅ |

### 4.2 Décisions backend

| # | Décision | Référence | Statut |
| --- | --- | --- | --- |
| D6 | `message_qualite` dans `LigneIngeree` (schéma) | Nécessaire pour `Qualite.tsx` | ✅ |
| D7 | 6 statuts de qualité | Bible § 3.1.6 | ✅ |
| D8 | Dédoublonnage 3 niveaux | Bible § 3.2.3 | ✅ |
| **D9** | **`GET /ouvrages` expose `region`/`departement`/`sous_prefecture**` | **Nécessaire pour `Liste.tsx**` | ✅ |
| **D10** | **`Liste.tsx` affiche 4 niveaux géo (région → département → sous-préfecture → localité)** | **Demande client** | ✅ |

### 4.3 CI (`../.github/workflows/CI.yml`)

* Job `backend` : utilise `pyproject.toml` (`pip install -e ".[dev]"`) à la place de `requirements.txt`, lance `ruff check .`, `ruff format --check .`, `mypy app/services app/models`, les migrations Alembic et `pytest` avec couverture.
* Job `frontend` : exécute `npm ci` et `npm run build` (`tsc -b && vite build`), sans les scripts `lint` et `test` non installés dans le projet.

---

## 5. Prochaines étapes (clôture de la PR)

| # | Tâche | Fichier | Statut |
| --- | --- | --- | --- |
| **F9** | Bouton « Supprimer le JWT » | `src/pages/Parametres.tsx` | ⏳ À faire |
| **Mapping** | Vérifier `qualite_eau` | `backend/app/services/patterns.py` | ⏳ À vérifier |
| **Qualité** | Valider l'affichage de `message_qualite` | `src/pages/Qualite.tsx` | ⏳ À vérifier |
| **Doc API** | Mettre à jour `openapi.yaml` | `openapi.yaml` | ⏳ À faire |

### V2 (documenté)

* Stocker les lignes `rejete` (Bible § 3.1.6, exception V2).
* Endpoint `/runs/{id}/diff/{id_autre}` (comparer deux runs).
* UI de gestion des versions (Bible § 2.3.5, G5).
* `F4` (`OLD_Carte.tsx`) et `F6` (Skeletons).

---

## 6. Commandes utiles

```powershell
# Backend
docker compose exec -T backend pytest -q
docker compose exec -T backend ruff check .
docker compose exec -T backend ruff format .
docker compose exec -T backend ruff format --check .

# Frontend
docker compose exec -T frontend npm run build

# Logs
docker compose logs -f backend
docker compose logs -f frontend

# URLs
# Frontend : http://localhost:5173
# Backend  : http://localhost:8000/docs
# API key  : dhr_dev_read_key_change_me

```

---

## 7. Points d'attention

### 7.1 Mode Fichier — points multiples (résolu)

**Solution implémentée** : sélecteur `id_run` dans `Carte.tsx` (D2). « Tous les runs » par défaut, ou un run spécifique.

### 7.2 Points gris en mode Fichier (résolu)

**Solution implémentée** : palette par `statut_qualite` (D3). Vert = ok, orange = localite_non_resolue, rouge = geom_invalide, violet = type_ouvrage_inconnu, jaune = doublon_suspect.

### 7.3 Lignes rejetées

**Comportement** : non stockées (Bible § 3.1.6). Comptées dans `nb_rejetes`. Affichées dans la carte « Lignes rejetées » de `Qualite.tsx`, mais pas dans le tableau de détail.

**V2** : stocker pour correction manuelle.

### 7.4 `message_qualite`

**Comportement** : ajouté au schéma `LigneIngeree` (D6) et affiché dans `Qualite.tsx` ; validation finale à confirmer.

### 7.5 `GET /ouvrages` sans géo

**Comportement** : `Ouvrage` expose `region`/`departement`/`sous_prefecture` (B8, D9). `Liste.tsx` les affiche.

**Statut** : ✅ Résolu.

### 7.6 Autocomplete localité — doublons

**Comportement** : `FiltersPanel.tsx` affiche `nom (region › departement › sous_prefecture)`. Les filtres géo sont transmis à `/localites` pour affiner.

**Statut** : ✅ Résolu.

---

## 8. Documents de référence

| Document | Rôle | Statut |
| --- | --- | --- |
| `DHR.md` | Bible (fait autorité) | ✅ v1.0 (5.4.4, 4.3.4, 7.1, 7.4 mis à jour) |
| `CONSTITUTION.md` | Contrat opérationnel | ✅ v1.0 |
| `openapi.yaml` | Contrat API | 🟠 À mettre à jour |
| `metadata_conventions.md` | Conventions metadata | 🟠 À réécrire (M1–M6) |
| `HANDOFF.md` | Ce document | ✅ v1.5 |

---

## 9. Commandes de reprise

> « Je reprends le projet DHR. Backend opérationnel (54/54 tests `pytest` OK, `ruff check` OK, `ruff format` appliqué sur `app/`). Build frontend (`npm run build`) vert et CI mise à jour.
> **Il reste pour clôturer la PR** :
> 1. `Parametres.tsx` : bouton « Supprimer le JWT » (F9).
> 2. `patterns.py` : vérifier `qualite_eau`.
> 3. `Qualite.tsx` : valider l'affichage de `message_qualite`.
> 4. `openapi.yaml` : mettre à jour la spécification.
>
>
> On commence par `Parametres.tsx` (F9). »

---

## 10. Annexe — Fichiers modifiés / vérifiés récemment

| Fichier | Changement |
| --- | --- |
| `frontend/src/lib/api.ts` | Types mis à jour (`LocaliteResume`, `OuvrageFilters`), build TS OK |
| `frontend/src/components/FiltersPanel.tsx` | Erreurs TypeScript corrigées, autocomplete contextuel, build TS OK |
| `frontend/src/components/ui/dialog.tsx` | Import inutilisé retiré, build TS OK |
| `frontend/src/pages/Fichiers.tsx` | Import inutilisé retiré et appel `lancerRun` corrigé, build TS OK |
| `frontend/src/pages/Mapping.tsx` | Import inutilisé retiré, build TS OK |
| `frontend/src/pages/Qualite.tsx` | Imports inutilisés retirés, build TS OK, affichage `message_qualite` |
| `frontend/src/pages/Liste.tsx` | 4 niveaux géo, export, modale détail |
| `frontend/src/pages/Carte.tsx` & `MapView.tsx` | Sous-modes, sélecteur `id_run`, palette qualité, popups |
| `../.github/workflows/CI.yml` | Dépendances backend via `pyproject.toml` (`pip install -e ".[dev]"`) et build frontend via `npm run build` |
| `backend/app/**` | `ruff check` OK et `ruff format` appliqué sur `app/` |