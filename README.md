# StageLink

Plateforme web qui relie **étudiant**, **entreprise** et **professeur** pour organiser et suivre les stages.

## Fonctionnalités

- **Étudiant** : trouver des offres de stage (spécialité, lieu), déposer une candidature, enregistrer son stage, déposer des rapports, consulter les évaluations.
- **Entreprise** : publier des offres, assigner un encadreur, suivre les stagiaires et les évaluer (effort, concentration, qualité) par étoiles ; les évaluations remontent au professeur.
- **Professeur** : suivre la progression des étudiants, voir les évaluations, alerter en cas de points faibles ou encourager en cas de progrès.

## Stack

- **Frontend** : React 19, React Router, contexte d’authentification
- **Backend** : Node.js, Express, **MongoDB local** (Mongoose), JWT  
- **Base de données** : MongoDB utilisé avec **MongoDB Compass** (pas Atlas).

## Démarrage

### 0. MongoDB (Compass — local)

1. Installe [MongoDB Community Server](https://www.mongodb.com/try/download/community) sur ta machine.
2. Démarre le service MongoDB (sous Windows : service « MongoDB », ou `mongod` en ligne de commande).
3. Ouvre **MongoDB Compass** et connecte-toi à :  
   `mongodb://localhost:27017`  
   La base `stagelink` sera créée automatiquement au premier lancement du serveur.

Le site utilise donc **MongoDB Compass** (base locale), pas MongoDB Atlas.

### 1. Frontend (React)

```bash
npm install
npm start
```

Ouvre [http://localhost:3000](http://localhost:3000).

Sans backend, après une tentative de connexion échouée, utiliser **« Continuer en mode démo »** pour tester l’interface.

### 2. Backend (API)

```bash
cd server
npm install
cp .env.example .env
# Éditer .env : MONGODB_URI, JWT_SECRET, optionnellement PORT et CLIENT_URL
npm run dev
```

API : [http://localhost:5000](http://localhost:5000).

### 3. Variables d’environnement

**Racine (frontend)**  
- `REACT_APP_API_URL` : URL de l’API (ex. `http://localhost:5000/api`). Si non définie, le frontend utilise `http://localhost:5000/api`.

**server/.env**  
- `PORT` : port du serveur (défaut 5000)
- `MONGODB_URI` : connexion **MongoDB local** pour Compass : `mongodb://localhost:27017/stagelink` (pas d’Atlas)
- `JWT_SECRET` : secret pour les tokens JWT
- `CLIENT_URL` : origine autorisée en CORS (ex. `http://localhost:3000`)

## Structure

```
stageo/
├── src/
│   ├── api/          # client API (auth, offres, candidatures)
│   ├── components/   # Layout, etc.
│   ├── context/      # AuthContext
│   └── pages/       # Login, Register, dashboards par rôle
├── server/
│   ├── config/      # connexion MongoDB
│   ├── middleware/ # auth, rôles
│   ├── models/      # User, Offer, Application, Internship, Evaluation, Report
│   └── routes/      # auth, offers, applications
└── public/
```

## Évolutions possibles

- Statistiques et tableaux de bord
- Rapports et pièces jointes
- Messagerie interne
- Notifications (alertes professeur / étudiant)
