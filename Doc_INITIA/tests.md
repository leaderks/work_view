
# Stratégie de Test - Intia Assurance

Pour garantir la fiabilité de la plateforme, nous proposons une démarche de test structurée en quatre phases :

## 1. Tests Unitaires (Vitest / Jest)
- Vérification des fonctions de calcul de primes.
- Validation des formats de saisie (email, téléphone, dates).
- Test des composants UI isolés.

## 2. Tests d'Intégration
- Vérification de la communication entre le Frontend React et l'API Express.
- Validation des requêtes SQL vers PostgreSQL via l'ORM (Prisma ou Sequelize).

## 3. Tests Fonctionnels (End-to-End - Playwright/Cypress)
- Parcours utilisateur complet : Création d'un client -> Ajout d'une assurance -> Consultation du dashboard.
- Test de la modification et suppression avec vérification en base de données.

## 4. Tests d'Acceptation (UAT)
- Session de test avec les agents de la Direction Générale.
- Vérification de la conformité avec les besoins métiers exprimés.

## Démarche de Test suggérée :
1. **Étape 1** : Définir les "User Stories".
2. **Étape 2** : Écrire les scripts de test automatisés pour le CRUD.
3. **Étape 3** : Exécution systématique à chaque déploiement (CI/CD).
