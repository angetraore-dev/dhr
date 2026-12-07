
---

# Conventions des métadonnées (`*.metadata`)

**Version** : 1.1
**Date** : 3 décembre 2026
**Objet** : Conventions de nommage et de peuplement des champs JSONB `metadata` et `qualite_eau`.
**Référence** : Bible `DHR.md` § 2.1.2 (P2, P6, P12), § 2.3.4, ADR-002, ADR-013.

---

## 1. Objectif

Les fichiers reçus des sources (ONEP, SODECI, UNICEF, BAD, LONACI, État…) contiennent souvent des colonnes **non mappées** vers les champs normalisés de la base. Pour ne pas perdre cette information, on la conserve dans :

- `ligne_ingeree.donnees_brutes` (JSONB) — **ligne Excel brute intégrale**, immuable
- `localite.metadata` (JSONB) — attributs consolidés non mappés de la localité
- `ouvrage.metadata` (JSONB) — attributs consolidés non mappés de l'ouvrage
- `ouvrage.qualite_eau` (JSONB, nullable) — indicateurs sanitaires et physico-chimiques
- `cgpe.metadata` (JSONB) — attributs consolidés non mappés du CGPE

Ce document définit la **convention de nommage** et la **liste des clés connues** pour les trois tables métier.

---

## 2. Règles de nommage

Toute clé ajoutée dans un `metadata` doit respecter :

1. **`snake_case`** : `profondeur_forage`, pas `ProfondeurForage` ni `profondeur-forage`.
2. **Unité dans le nom si pertinent** : `profondeur_forage_m`, `debit_l_s`.
3. **Préfixe source si ambiguïté** : `onep_profondeur_forage_m` (quand deux sources donnent des valeurs différentes pour le même concept).
4. **Valeur typée** : nombre pour les numériques, booléen pour les oui/non, chaîne ISO 8601 pour les dates (`"2023-05-12"`).
5. **Pas de valeur `null`** : si la valeur est absente, **ne pas mettre la clé**.
6. **Pas de clé générique** : `valeur1`, `champ2`, `colonne_x` sont interdits.
7. **Documenter ici** toute nouvelle clé (section 4).

---

## 3. Cycle de vie d'une clé `metadata`

1. **Détection** : à l'ingestion, la clé non mappée est détectée dans `donnees_brutes` (à la consolidation `ligne_ingeree` → entité métier).
2. **Proposition** : la clé est nommée selon la convention et ajoutée au `metadata` de l'entité concernée (`localite`, `ouvrage` ou `cgpe`).
3. **Documentation** : ajoutée à la section 4 de ce document.
4. **Promotion (V2)** : si la clé devient critique (utilisée dans des filtres, rapports, exports), elle est promue en attribut de première classe via `attribut_definition` + `ouvrage_attribut`. Elle peut alors être retirée de `metadata` (ou conservée en doublon temporaire le temps de la migration).

---

## 4. Clés documentées

> Cette liste est **vivante**. Elle est mise à jour à chaque nouvelle clé rencontrée.

### 4.1 `localite.metadata`

| Clé                      | Type    | Unité     | Description                                      | Sources connues |
|--------------------------|---------|-----------|--------------------------------------------------|-----------------|
| `population_estimee`     | number  | habitants | Population estimée de la localité                | ONEP, UNICEF    |
| `existence_ecole`        | boolean | —         | Présence d'une école                             | ONEP            |
| `existence_dispensaire`  | boolean | —         | Présence d'un dispensaire                        | ONEP            |
| `type_habitat`           | string  | —         | Type d'habitat dominant (ex. "habitat dispersé") | ONEP            |
| `accessibilite_routiere` | string  | —         | Accessibilité (ex. "piste dégradée")             | UNICEF          |

### 4.2 `ouvrage.metadata`

| Clé                    | Type              | Unité | Description                      | Sources connues |
|------------------------|-------------------|-------|----------------------------------|-----------------|
| `profondeur_forage_m`  | number            | m     | Profondeur totale du forage      | ONEP, UNICEF    |
| `debit_l_s`            | number            | L/s   | Débit nominal de l'ouvrage       | ONEP            |
| `nom_prestataire`      | string            | —     | Nom de l'entreprise réalisatrice | UNICEF, BAD     |
| `date_mise_en_service` | string (ISO 8601) | —     | Date de mise en service          | ONEP            |
| `observations_terrain` | string            | —     | Observations libres de l'agent   | ONEP, UNICEF    |

### 4.3 `cgpe.metadata`

| Clé                     | Type              | Unité | Description                 | Sources connues |
|-------------------------|-------------------|-------|-----------------------------|-----------------|
| `nom_president`         | string            | —     | Nom du président du CGPE    | ONEP            |
| `contact_president`     | string            | —     | Téléphone du président      | ONEP            |
| `date_derniere_reunion` | string (ISO 8601) | —     | Date de la dernière réunion | UNICEF          |

### 4.4 `ouvrage.qualite_eau` (clés normalisées)

| Clé                | Type    | Unité | Description                | Sources connues |
|--------------------|---------|-------|----------------------------|-----------------|
| `onchocercose`     | boolean | —     | Présence d'onchocercose    | ONEP, UNICEF    |
| `vers_de_guinee`   | boolean | —     | Présence de vers de Guinée | ONEP            |
| `bilharziose`      | boolean | —     | Présence de bilharziose    | ONEP            |
| `eau_salee`        | boolean | —     | Eau salée                  | ONEP            |

> **Note** : les clés brutes (`brut_<entête>`) coexistent toujours avec les clés normalisées (traçabilité).

### 4.5 `mapping_feuille.champ_cible`

La colonne `mapping_feuille.champ_cible` contient le **champ cible** validé par l'utilisateur pour chaque entête Excel.

**3 familles de valeurs** :

| Valeur | Description |
|--------|-------------|
| `region_brute`, `departement_brut`, `sous_prefecture_brute`, `localite_brute`, `type_localite_brut`, `latitude_decimal`, `longitude_decimal`, `type_ouvrage_brut`, `usage_ouvrage_brut`, `etat_ouvrage_brut`, `annee_projet`, `bailleur_brut`, `type_financement_brut`, `a_cgpe` | Champ cible standard (colonne brute dédiée sur `ligne_ingeree`) |
| `metadata.ouvrage.<clé>`, `metadata.localite.<clé>`, `metadata.cgpe.<clé>` | Destination métadonnée explicite (clé `snake_case` documentée en section 4) |
| `metadata.qualite_eau.<clé>` | Destination `qualite_eau` explicite (indicateur sanitaire) |
| `NULL` | Colonne ignorée (va dans `donnees_brutes` uniquement, pas de métadonnée explicite) |

**Note** : `departement_brut` est sans `e` (cohérent avec `ligne_ingeree.departement_brut`). `region_brute`, `sous_prefecture_brute`, `localite_brute` sont avec `e`.

---

## 5. Ce qu'il ne faut **pas** mettre dans `metadata`

- Les champs déjà normalisés (`etat`, `annee_realisation`, `type_ouvrage`, `latitude_decimal`, `longitude_decimal`, `id_localite`, `nom_usage`…) → ils ont leurs colonnes dédiées.
- Les identifiants internes (`id_ligne`, `id_fichier`, `id_run`) → ils sont dans `ligne_ingeree`.
- Les données personnelles sensibles sans base légale (RGPD) → à traiter séparément si besoin.
- Les fichiers binaires ou les URLs temporaires.
- Les champs de `mapping_feuille` (ce sont des métadonnées de mapping, pas des métadonnées d'entité).

---

## 6. Requêtes utiles

### 6.1 Lister les ouvrages ayant une clé `metadata` donnée

```sql
SELECT id_ouvrage, metadata->>'profondeur_forage_m' AS profondeur
FROM ouvrage
WHERE metadata ? 'profondeur_forage_m';
```

### 6.2 Compter les occurrences d'une clé par source

```sql
SELECT s.nom AS source, COUNT(*) AS nb
FROM ouvrage o
JOIN ligne_ingeree li ON li.id_ouvrage_consolide = o.id_ouvrage
JOIN feuille fe ON fe.id_feuille = li.id_feuille
JOIN fichier f ON f.id_fichier = fe.id_fichier
JOIN source s ON s.id_source = f.id_source
WHERE o.metadata ? 'profondeur_forage_m'
GROUP BY s.nom
ORDER BY nb DESC;
```

### 6.3 Détecter les clés `metadata` non documentées

```sql
SELECT 'localite' AS table_cible, cle FROM (
    SELECT DISTINCT jsonb_object_keys(metadata) AS cle
    FROM localite WHERE metadata <> '{}'::jsonb
) t
UNION ALL
SELECT 'ouvrage' AS table_cible, cle FROM (
    SELECT DISTINCT jsonb_object_keys(metadata) AS cle
    FROM ouvrage WHERE metadata <> '{}'::jsonb
) t
UNION ALL
SELECT 'cgpe' AS table_cible, cle FROM (
    SELECT DISTINCT jsonb_object_keys(metadata) AS cle
    FROM cgpe WHERE metadata <> '{}'::jsonb
) t
UNION ALL
SELECT 'qualite_eau' AS table_cible, cle FROM (
    SELECT DISTINCT jsonb_object_keys(qualite_eau) AS cle
    FROM ouvrage WHERE qualite_eau IS NOT NULL
) t
ORDER BY table_cible, cle;
```

→ Comparer le résultat à la section 4 de ce document. Toute clé absente doit être soit documentée, soit supprimée (si jugée non pertinente).

---

## 7. Évolution

- **MVP** : `metadata` simple, sans traçabilité fine de l'origine.
- **V2** : ajout de `metadata_sources` (JSONB) sur chaque table métier pour tracer l'origine de chaque clé (fichier, ligne, source, date).
- **V2+** : `attribut_definition` + `ouvrage_attribut` pour promouvoir les clés critiques en attributs de première classe.

---

## 2. `openapi.yaml` — 3 patches à appliquer

Tu peux appliquer les 3 patches maintenant (avant le push) :

### Patch A — Ajouter `/v1/carto/fichiers/{id_fichier}/ouvrages`

**Dans `paths:`**, après `/v1/carto/fichiers/{id_fichier}/points.geojson`, ajouter :

```yaml
    /v1/carto/fichiers/{id_fichier}/ouvrages:
        get:
            tags: [Carto]
            summary: Ouvrages consolidés d'un fichier (GeoJSON)
            description: |
                Retourne les ouvrages consolidés issus de ce fichier
                (via `ligne_ingeree.id_ouvrage_consolide`).

                Contrairement à `/points` (qui expose les lignes brutes),
                cet endpoint expose les ouvrages consolidés (métier), avec
                les mêmes `properties` que le mode Tous (`/carto/tous/points`).

                Aucun filtre n'est accepté : retourne tous les ouvrages du fichier.
            parameters:
                - name: id_fichier
                  in: path
                  required: true
                  schema: { type: integer, format: int64 }
            responses:
                '200':
                    description: FeatureCollection GeoJSON
                    content:
                        application/geo+json:
                            schema: { $ref: '#/components/schemas/FeatureCollectionPoints' }
                '401': { $ref: '#/components/responses/Unauthorized' }
                '404': { $ref: '#/components/responses/NotFound' }
```

### Patch B — Enrichir `LocaliteResume`

**Dans `components.schemas`, remplacer** :

```yaml
        LocaliteResume:
            type: object
            required: [id_localite, nom_usage]
            properties:
                id_localite: { type: integer }
                nom_usage: { type: string }
```

**Par** :

```yaml
        LocaliteResume:
            type: object
            required: [id_localite, nom_usage]
            properties:
                id_localite: { type: integer }
                nom_usage: { type: string }
                region: { type: string, nullable: true }
                departement: { type: string, nullable: true }
                sous_prefecture: { type: string, nullable: true }
```

### Patch C — Enrichir `Ouvrage`

**Dans `components.schemas`, remplacer** :

```yaml
        Ouvrage:
            type: object
            required: [id_ouvrage, etat, localite]
            properties:
                id_ouvrage: { type: integer, format: int64 }
                code_ouvrage: { type: string, nullable: true }
                ...
```

**Par** (ajouter les 3 champs après `annee_realisation`) :

```yaml
        Ouvrage:
            type: object
            required: [id_ouvrage, etat, localite]
            properties:
                id_ouvrage: { type: integer, format: int64 }
                code_ouvrage: { type: string, nullable: true }
                nature_ouvrage:
                    type: string
                    nullable: true
                    enum: [puits, forage, inconnu, null]
                type_alimentation:
                    type: string
                    nullable: true
                    enum: [PMH, HVA, PEA, HV, AUTRE, null]
                realisation_par:
                    type: string
                    nullable: true
                    enum: [public, prive, inconnu, null]
                etat:
                    type: string
                    enum: [fonctionnel, en_panne, abandonne, inconnu]
                annee_realisation: { type: integer, nullable: true }
                region: { type: string, nullable: true }
                departement: { type: string, nullable: true }
                sous_prefecture: { type: string, nullable: true }
                localite: { $ref: '#/components/schemas/LocaliteResume' }
                geom: { $ref: '#/components/schemas/GeoJSONPoint' }
                cgpe: { $ref: '#/components/schemas/CGPESummary' }
                financements:
                    type: array
                    items: { $ref: '#/components/schemas/FinancementResume' }
                metadata:
                    type: object
                    nullable: true
                    description: Présent uniquement si ?include=metadata
                qualite_eau:
                    type: object
                    nullable: true
```

---
