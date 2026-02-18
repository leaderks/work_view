
# Dossier de Spécifications Techniques - Intia Assurance

## 1. Introduction
Ce document détaille la conception technique de la plateforme de gestion d'Intia Assurance. L'objectif est de centraliser la gestion des clients et des polices d'assurance pour la Direction Générale et ses deux succursales.

## 2. Architecture Logicielle
- **Frontend** : React.js (v18+) avec TypeScript.
- **Backend** : Node.js avec Express.js.
- **Base de données** : PostgreSQL.
- **Stylisation** : Tailwind CSS pour une interface responsive et moderne.

## 3. Modèle de Données (PostgreSQL)
### Table: branches
- id (PK, UUID)
- name (Direction Générale, Succursale A, Succursale B)
- location (Text)

### Table: clients
- id (PK, UUID)
- first_name (Varchar)
- last_name (Varchar)
- email (Varchar, Unique)
- phone (Varchar)
- address (Text)
- branch_id (FK -> branches)
- created_at (Timestamp)

### Table: insurances
- id (PK, UUID)
- client_id (FK -> clients)
- type (Auto, Vie, Habitation, Santé)
- premium (Decimal)
- start_date (Date)
- end_date (Date)
- status (Active, Expirée, Résiliée)
- branch_id (FK -> branches)

## 4. Fonctionnalités
- **Dashboard** : Statistiques globales et par succursale.
- **Gestion des Clients** : CRUD complet avec filtrage par succursale.
- **Gestion des Assurances** : Suivi des contrats par client.
- **Authentification** : Gestion des accès par rôle (Admin DG, Manager Succursale).

## 5. Sécurité
- Chiffrement des mots de passe avec Argon2.
- Authentification via JWT (JSON Web Tokens).
- Validation des données avec Zod.
