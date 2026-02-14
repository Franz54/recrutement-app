# Spécifications Techniques : Recruitment Dashboard

## 1. Vision du Projet
Plateforme de gestion centralisée pour les entretiens de recrutement ESN, permettant de passer de la préparation à la décision finale avec une assistance IA (Gemini).

## 2. Architecture Technique
- **Frontend** : React + Vite + Tailwind CSS.
- **Visualisation** : ReactFlow pour la vue nodale du cycle de vie.
- **Icônes** : Lucide-React.
- **Persistence** : LocalStorage (préfixe `prepe2_`) pour une autonomie complète sans base de données lourde.
- **Bridge OS** : Middleware Vite custom dans `vite.config.ts` pour interagir avec le système de fichiers macOS (création de dossiers, ouverture via `open`).

## 3. Modèle de Données (Candidat)
Chaque candidat est un objet JSON stocké dans la liste `candidates` :
- `id` : Identifiant unique (timestamp).
- `trigramme` : 3 lettres (ex: FNI).
- `poste` : Type de poste (DEV, AMOA, etc.).
- `recruteur` : Nom du chargé de recrutement.
- `date` : Date de l'entretien.
- `status` : 'prep' (Préparation) ou 'suivi' (Suivi Entretien).
- `notes` : Contenu Markdown de l'entretien.
- `reco` : Décision (GO, NOGO, RESERVE, IDLE).
- `salary` : Prétention salariale.
- `avail` : Disponibilité.
- `stack` : Compétences techniques.
- `summary` : Synthèse IA bullet points.

## 4. Fonctionnalités Clés Implémentées
- **Multi-Candidats** : Dashboard avec gestion de plusieurs fiches.
- **Vue Grille/Liste** : Toggle de mode d'affichage avec persistance du choix.
- **Expert Editor** : Éditeur Markdown avec auto-save.
- **Génération d'Arborescence** : Création automatique des dossiers de mission sur Google Drive via le bouton "Générer Dossier".
- **E2 Intelligence (V1)** : Panneau de synthèse et bouton "Magic Extract" (Mock) pour extraire les métadonnées depuis les notes.

## 5. Environnement & Commandes
- **Lancement** : `npm run dev`
- **Port** : `5173`
- **Dépôt Git** : [Franz54/recrutement-app](https://github.com/Franz54/recrutement-app)
