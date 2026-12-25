# QuizCore API

API REST de gestion des classes, quiz, tentatives et corrections.
NestJS 12, TypeScript, MongoDB, Mongoose et JWT.

## Installation

Prérequis : Node.js 22 ou plus, et Docker (ou un MongoDB déjà installé).

```bash
npm install
cp .env.example .env      # puis changer JWT_SECRET
docker compose up -d      # démarre MongoDB sur le port 27017
npm run seed              # données de démonstration
npm run start:dev
```

- API : http://localhost:3000
- Swagger : http://localhost:3000/api/docs

## Configuration (.env)

| Variable | Rôle | Défaut |
| --- | --- | --- |
| `PORT` | Port HTTP | `3000` |
| `MONGO_URI` | Adresse MongoDB | obligatoire |
| `JWT_SECRET` | Clé de signature des tokens | obligatoire |
| `JWT_EXPIRES_IN` | Durée de vie d'un token | `1d` |
| `AI_PROVIDER` | Fournisseur IA (`mock`) | `mock` |

L'application refuse de démarrer si une variable obligatoire manque.

## Comptes de démonstration

Mot de passe commun : `Password123`

| E-mail | Rôle | Situation |
| --- | --- | --- |
| `formateur@quizcore.dev` | Formateur | Propriétaire de la classe et du quiz publié |
| `apprenant1@quizcore.dev` | Apprenant | Membre de la classe |
| `apprenant2@quizcore.dev` | Apprenant | Invitation en attente |

Le seed ne fait rien si ces comptes existent déjà.

## Architecture

Controller (HTTP) → Service (règles métier) → Modèle Mongoose (base de données).

| Module | Responsabilité |
| --- | --- |
| `auth`, `users` | Inscription, connexion JWT, profil |
| `classes` | Classes et membres |
| `invitations` | Demandes internes, acceptation et refus |
| `quizzes` | Quiz, publication, clôture, vue apprenant |
| `questions` | Questions d'un quiz brouillon et règles des QCM |
| `attempts` | Soumission unique, consultation, route de notation |
| `grading` | Correction QCM, notation Explain, score final |
| `ai` | Optionnel : génération de quiz et suggestion de note |
| `common` | Guards, décorateurs, filtre d'erreurs, enums |

Les questions sont imbriquées dans le quiz et les réponses dans la tentative.
Diagramme de classes : [docs/uml.md](docs/uml.md).

## Endpoints

F = formateur, A = apprenant.

| Méthode | Route | Accès |
| --- | --- | --- |
| POST | `/auth/register` | public |
| POST | `/auth/login` | public |
| GET | `/auth/me` | F, A |
| POST, GET | `/classes` | F |
| GET, PATCH | `/classes/:id` | F |
| GET | `/classes/:id/members` | F |
| GET | `/me/classes` | A |
| POST, GET | `/classes/:id/invitations` | F |
| GET | `/me/invitations?status=` | A |
| PATCH | `/invitations/:id/accept` | A |
| PATCH | `/invitations/:id/reject` | A |
| POST, GET | `/classes/:id/quizzes` | F |
| GET, PATCH | `/quizzes/:id` | F |
| PATCH | `/quizzes/:id/publish` | F |
| PATCH | `/quizzes/:id/close` | F |
| POST | `/quizzes/:id/questions` | F |
| PATCH, DELETE | `/quizzes/:id/questions/:qid` | F |
| GET | `/me/quizzes` | A |
| GET | `/me/quizzes/:id` | A |
| POST | `/quizzes/:id/attempts` | A |
| GET | `/quizzes/:id/attempts?status=` | F |
| GET | `/attempts/:id` | F |
| PATCH | `/attempts/:id/answers/:questionId/grade` | F |
| GET | `/me/attempts` | A |
| GET | `/me/attempts/:id` | A |
| POST | `/classes/:id/quizzes/ai-generate` | F |
| POST | `/attempts/:id/answers/:questionId/ai-suggest` | F |

**Déconnexion** : le JWT est sans état. Le client supprime son token ; sinon, il expire après `JWT_EXPIRES_IN`.

**Erreurs** : toujours `{ "statusCode", "message", "path" }`, avec 400 (données invalides), 401 (non connecté), 403 (interdit), 404 (introuvable) ou 409 (conflit).

## Parcours de démonstration

1. `POST /auth/register` : créer un formateur, puis un apprenant.
2. `POST /classes` avec le token du formateur.
3. `POST /classes/:id/invitations` avec l'e-mail de l'apprenant.
4. `GET /me/invitations` puis `PATCH /invitations/:id/accept` avec le token de l'apprenant.
5. `POST /classes/:id/quizzes`, puis `POST /quizzes/:id/questions` : un QCM et une question Explain.
6. `PATCH /quizzes/:id/publish`.
7. `GET /me/quizzes/:id` puis `POST /quizzes/:id/attempts` côté apprenant.
8. `GET /quizzes/:id/attempts?status=PENDING_GRADING` puis `PATCH /attempts/:id/answers/:questionId/grade` côté formateur.
9. `GET /me/attempts/:id` : l'apprenant voit sa note finale.

## Partie IA (optionnelle)

Le fournisseur `mock` est simulé : gratuit, sans clé, et toujours le même résultat.

1. `POST /classes/:id/quizzes/ai-generate` avec `{ "theme": "les Guards", "count": 4, "type": "MIXED" }` crée un quiz **brouillon**.
2. `POST /attempts/:id/answers/:questionId/ai-suggest` enregistre une proposition de note.
3. La proposition ne change jamais la note : le formateur la valide ou la modifie avec la route `/grade`.

## Tests

```bash
npm test            # tests unitaires de la correction
npm run test:e2e    # parcours complet, MongoDB requis
```

Les tests e2e **vident** la base `quizcore_test`. Une autre adresse peut être donnée avec `MONGO_URI_TEST`.
