# Guide de démarrage rapide

## Option 1 : Développement local (sans Docker)

### 1. Démarrer PostgreSQL avec la base de données partagée

```bash
# Depuis la racine du projet Good_APIs
cd shared
docker-compose -f docker-compose-databases.yml up -d postgres
```

PostgreSQL sera accessible sur `localhost:5432`

### 2. Lancer l'API

```bash
cd exemples/typescript/nodejs/rest/clean-architecture
npm install
npm run dev
```

API accessible sur http://localhost:3000

---

## Option 2 : Tout avec Docker (API + PostgreSQL)

### 1. Lancer le stack complet

```bash
cd exemples/typescript/nodejs/rest/clean-architecture
docker-compose up -d
```

- PostgreSQL : accessible sur `localhost:5433`
- API : accessible sur `localhost:3001`

### 2. Voir les logs

```bash
docker-compose logs -f api
```

### 3. Arrêter

```bash
docker-compose down
```

---

## Vérification rapide

### Test de connexion PostgreSQL

```bash
# Avec la base partagée (port 5432)
psql -h localhost -p 5432 -U api_user -d good_apis

# Avec Docker Compose local (port 5433)
psql -h localhost -p 5433 -U api_user -d good_apis
```

### Test de l'API

```bash
# Local (port 3000)
curl http://localhost:3000/api/health

# Docker (port 3001)
curl http://localhost:3001/api/health
```

---

## Résolution des problèmes

### Erreur "ECONNREFUSED" (PostgreSQL)

**En local :**
```bash
# Vérifier que PostgreSQL est démarré
docker ps | grep postgres

# Si non démarré, lancer la base partagée
cd shared
docker-compose -f docker-compose-databases.yml up -d postgres
```

**Dans Docker :**
```bash
# Vérifier que les conteneurs communiquent
docker-compose ps

# Logs PostgreSQL
docker-compose logs postgres
```

### Erreur "ts-node-dev: not found" dans Docker

Cela vient du fait que les devDependencies n'étaient pas installées.
Solution : le nouveau docker-compose.yml installe toutes les dépendances.

```bash
# Reconstruire
docker-compose down
docker-compose up -d --build
```

---

## Variables d'environnement

### Pour développement local (.env)

```env
NODE_ENV=development
PORT=3000
DB_HOST=localhost
DB_PORT=5432
DB_NAME=good_apis
DB_USER=api_user
DB_PASSWORD=api_password
```

### Pour Docker (déjà configuré dans docker-compose.yml)

```env
NODE_ENV=development
DB_HOST=postgres  # Nom du service Docker
DB_PORT=5432      # Port interne Docker
```

---

## Commandes utiles

```bash
# Développement local
npm run dev           # Démarrer avec hot-reload
npm run build         # Compiler TypeScript
npm test              # Lancer les tests
npm run lint          # Vérifier le code

# Docker
docker-compose up -d              # Démarrer en arrière-plan
docker-compose logs -f api        # Voir les logs de l'API
docker-compose restart api        # Redémarrer l'API
docker-compose down -v            # Tout supprimer (avec volumes)
docker-compose exec api sh        # Shell dans le conteneur
```