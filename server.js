import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import {
  initializeDatabase,
  closeDatabase,
  verifyToken,
  register,
  login,
  getCurrentUser,
  getClients,
  getClientById,
  createClient,
  updateClient,
  deleteClient,
  getInsurances,
  getInsuranceById,
  createInsurance,
  updateInsurance,
  deleteInsurance,
  getDashboardStats,
  getBranches
} from './apiservice.js';

const app = express();
const PORT = process.env.PORT || 3003;

// ============================================
// MIDDLEWARE
// ============================================

app.use(cors());
app.use(express.json());

// Request logging
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} ${req.method} ${req.path}`);
  next();
});

// Authentication middleware
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({
      success: false,
      error: 'Token manquant'
    });
  }

  try {
    const decoded = verifyToken(token);
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(403).json({
      success: false,
      error: 'Token invalide ou expiré'
    });
  }
};

// Error handler
const handleError = (error, res, statusCode = 500) => {
  console.error('Error:', error.message);
  res.status(statusCode).json({
    success: false,
    error: error.message || 'Erreur serveur'
  });
};

// ============================================
// AUTHENTICATION ROUTES
// ============================================

app.post('/api/auth/register', async (req, res) => {
  try {
    const { email, password, role, branch_id } = req.body;
    const result = await register(email, password, role, branch_id);
    res.status(201).json({
      success: true,
      data: result,
      message: 'Inscription réussie'
    });
  } catch (error) {
    handleError(error, res, 400);
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const result = await login(email, password);
    res.json({
      success: true,
      data: result,
      message: 'Connexion réussie'
    });
  } catch (error) {
    handleError(error, res, 401);
  }
});

app.get('/api/auth/me', authenticateToken, async (req, res) => {
  try {
    const user = await getCurrentUser(req.user.userId);
    res.json({
      success: true,
      data: user
    });
  } catch (error) {
    handleError(error, res, 404);
  }
});

// ============================================
// CLIENTS ROUTES
// ============================================

app.get('/api/clients', authenticateToken, async (req, res) => {
  try {
    const { branch_id } = req.query;
    const clients = await getClients(branch_id);
    res.json({
      success: true,
      data: clients
    });
  } catch (error) {
    handleError(error, res);
  }
});

app.get('/api/clients/:id', authenticateToken, async (req, res) => {
  try {
    const client = await getClientById(req.params.id);
    res.json({
      success: true,
      data: client
    });
  } catch (error) {
    handleError(error, res, 404);
  }
});

app.post('/api/clients', authenticateToken, async (req, res) => {
  try {
    const client = await createClient(req.body);
    res.status(201).json({
      success: true,
      data: client,
      message: 'Client créé avec succès'
    });
  } catch (error) {
    handleError(error, res, 400);
  }
});

app.put('/api/clients/:id', authenticateToken, async (req, res) => {
  try {
    const client = await updateClient(req.params.id, req.body);
    res.json({
      success: true,
      data: client,
      message: 'Client mis à jour avec succès'
    });
  } catch (error) {
    handleError(error, res, 400);
  }
});

app.delete('/api/clients/:id', authenticateToken, async (req, res) => {
  try {
    await deleteClient(req.params.id);
    res.json({
      success: true,
      message: 'Client supprimé avec succès'
    });
  } catch (error) {
    handleError(error, res, 404);
  }
});

// ============================================
// INSURANCES ROUTES
// ============================================

app.get('/api/insurances', authenticateToken, async (req, res) => {
  try {
    const { branch_id, client_id, status } = req.query;
    const insurances = await getInsurances({
      branch_id,
      client_id,
      status
    });
    res.json({
      success: true,
      data: insurances
    });
  } catch (error) {
    handleError(error, res);
  }
});

app.get('/api/insurances/:id', authenticateToken, async (req, res) => {
  try {
    const insurance = await getInsuranceById(req.params.id);
    res.json({
      success: true,
      data: insurance
    });
  } catch (error) {
    handleError(error, res, 404);
  }
});

app.post('/api/insurances', authenticateToken, async (req, res) => {
  try {
    const insurance = await createInsurance(req.body);
    res.status(201).json({
      success: true,
      data: insurance,
      message: 'Assurance créée avec succès'
    });
  } catch (error) {
    handleError(error, res, 400);
  }
});

app.put('/api/insurances/:id', authenticateToken, async (req, res) => {
  try {
    const insurance = await updateInsurance(req.params.id, req.body);
    res.json({
      success: true,
      data: insurance,
      message: 'Assurance mise à jour avec succès'
    });
  } catch (error) {
    handleError(error, res, 400);
  }
});

app.delete('/api/insurances/:id', authenticateToken, async (req, res) => {
  try {
    await deleteInsurance(req.params.id);
    res.json({
      success: true,
      message: 'Assurance supprimée avec succès'
    });
  } catch (error) {
    handleError(error, res, 404);
  }
});

// ============================================
// DASHBOARD ROUTES
// ============================================

app.get('/api/dashboard/stats', authenticateToken, async (req, res) => {
  try {
    const stats = await getDashboardStats(req.user.role, req.user.branch_id);
    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    handleError(error, res);
  }
});

// Branches (public)
app.get('/api/branches', async (req, res) => {
  try {
    const branches = await getBranches();
    res.json({ success: true, data: branches });
  } catch (error) {
    handleError(error, res);
  }
});

// ============================================
// HEALTH CHECK
// ============================================

app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// ============================================
// ERROR HANDLING
// ============================================

app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(500).json({
    success: false,
    error: 'Erreur interne du serveur'
  });
});

app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: 'Route non trouvée'
  });
});

// ============================================
// SERVER INITIALIZATION
// ============================================

async function start() {
  try {
    const dbConnected = await initializeDatabase();
    if (!dbConnected) {
      console.error('Failed to connect to database');
      process.exit(1);
    }

    const server = app.listen(PORT);

    server.on('listening', () => {
      console.log(`✓ Server running on port ${PORT}`);
      console.log(`✓ API available at http://localhost:${PORT}/api`);
      console.log(`✓ Health check: http://localhost:${PORT}/health`);
    });

    server.on('error', async (err) => {
      if (err && err.code === 'EADDRINUSE') {
        console.error(`✗ Port ${PORT} is already in use. Another process is listening on this port.`);
        try {
          await closeDatabase();
        } catch (e) {
          // ignore
        }
        process.exit(1);
      }
      console.error('Server error:', err);
      try {
        await closeDatabase();
      } catch (e) {
        // ignore
      }
      process.exit(1);
    });

    const shutdown = async (signal) => {
      console.log(`\n✓ Received ${signal}. Shutting down gracefully...`);
      server.close(async () => {
        await closeDatabase();
        process.exit(0);
      });
      // Force exit if not closed in time
      setTimeout(() => process.exit(1), 10000).unref();
    };

    process.on('SIGINT', () => shutdown('SIGINT'));
    process.on('SIGTERM', () => shutdown('SIGTERM'));

    process.on('uncaughtException', async (err) => {
      console.error('Uncaught exception:', err);
      try { await closeDatabase(); } catch (e) {}
      process.exit(1);
    });

    process.on('unhandledRejection', async (reason) => {
      console.error('Unhandled promise rejection:', reason);
      try { await closeDatabase(); } catch (e) {}
      process.exit(1);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

start();
