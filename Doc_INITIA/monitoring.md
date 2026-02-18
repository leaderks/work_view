
# Stratégie de Monitoring et Disponibilité

Pour assurer que la plateforme Intia Assurance reste accessible 24/7 :

## 1. Surveillance de la Disponibilité (Uptime)
- Utilisation de **UptimeRobot** ou **Checkly** pour envoyer des alertes immédiates (Slack/Email) si le serveur ne répond plus.

## 2. Monitoring de Performance (APM)
- Mise en place de **Sentry** pour capturer les erreurs côté client (React) et côté serveur (Node.js) en temps réel.
- Analyse des temps de réponse des requêtes SQL.

## 3. Gestion des Logs
- Utilisation de **Winston** ou **Pino** pour centraliser les logs applicatifs.
- Stockage des logs critiques pour audit de sécurité (modifications/suppressions de clients).

## 4. Health Checks
- Création d'un endpoint `/api/health` qui vérifie la connexion à la base de données PostgreSQL.
- Configuration d'un redémarrage automatique via **PM2** ou Kubernetes en cas de crash.
