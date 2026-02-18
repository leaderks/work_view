
# Guide d'Installation et Déploiement - Intia Assurance

## Prérequis
- Node.js (v18+)
- PostgreSQL (v14+)
- npm ou yarn

## Installation Locale

### 1. Base de données
```sql
CREATE DATABASE intia_db;
-- Exécuter les scripts de migration fournis dans /backend/prisma/schema.prisma
```

### 2. Backend (Express)
```bash
cd backend
npm install
# Configurer le fichier .env (DATABASE_URL, JWT_SECRET, PORT)
npm run dev
```

### 3. Frontend (React)
```bash
cd frontend
npm install
npm run dev
```

## Déploiement (Production)
1. **Frontend** : Générer le build statique (`npm run build`) et héberger sur Vercel, Netlify ou un serveur Nginx.
2. **Backend** : Déployer l'image Docker sur un VPS ou utiliser des services comme Render / Railway.
3. **Base de données** : Utiliser un service managé comme AWS RDS ou Supabase pour la persistance PostgreSQL.
