import dotenv from 'dotenv';
dotenv.config();
import postgres from 'postgres';
import { hash, verify } from 'argon2';
import jwt from 'jsonwebtoken';

const DATABASE_URL = process.env.DATABASE_URL || 'postgresql://intia_user:intia_password@localhost:5432/intia_assurance';
const JWT_SECRET = process.env.JWT_SECRET || 'inititial_secret_key';
const JWT_EXPIRES_IN = '24h';

export const sql = postgres(DATABASE_URL, { max: 20, idle_timeout: 30 });

// --- INITIALISATION & MIGRATIONS ---

export async function initializeDatabase() {
  try {
    await sql`SELECT NOW()`;
    console.log('✓ Database connected');
    await runMigrations();
    return true;
  } catch (error) {
    console.error('✗ Database connection failed:', error);
    return false;
  }
}

async function runMigrations() {
  try {
    // 1. Création des tables
    await sql`
      CREATE TABLE IF NOT EXISTS branches (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        name VARCHAR(255) NOT NULL UNIQUE,
        location TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `;

    await sql`
      CREATE TABLE IF NOT EXISTS users (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        email VARCHAR(255) NOT NULL UNIQUE,
        password_hash VARCHAR(255) NOT NULL,
        role VARCHAR(50) NOT NULL,
        branch_id UUID REFERENCES branches(id) ON DELETE SET NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `;

    await sql`
      CREATE TABLE IF NOT EXISTS clients (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        first_name VARCHAR(255) NOT NULL,
        last_name VARCHAR(255) NOT NULL,
        email VARCHAR(255) NOT NULL UNIQUE,
        phone VARCHAR(20) NOT NULL,
        address TEXT NOT NULL,
        branch_id UUID NOT NULL REFERENCES branches(id) ON DELETE RESTRICT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `;

    await sql`
      CREATE TABLE IF NOT EXISTS insurances (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        client_id UUID NOT NULL REFERENCES clients(id) ON DELETE RESTRICT,
        type VARCHAR(50) NOT NULL,
        premium DECIMAL(10, 2) NOT NULL,
        start_date DATE NOT NULL,
        end_date DATE NOT NULL,
        status VARCHAR(50) NOT NULL,
        branch_id UUID NOT NULL REFERENCES branches(id) ON DELETE RESTRICT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `;

    // 2. Insertion des branches par défaut
    const branches = await sql`SELECT COUNT(*) as count FROM branches`;
    if (parseInt(branches[0].count) === 0) {
      await sql`
        INSERT INTO branches (name, location) VALUES
        ('Direction Générale', 'Siège social'),
        ('Succursale A', 'Antenne région A'),
        ('Succursale B', 'Antenne région B')
      `;
      console.log('✓ Default branches created');
    }

    // 3. Insertion de l'utilisateur ADMIN par défaut
    const usersCount = await sql`SELECT COUNT(*) as count FROM users`;
    if (parseInt(usersCount[0].count) === 0) {
      // On récupère l'ID de la Direction Générale pour l'admin
      const mainBranch = await sql`SELECT id FROM branches WHERE name = 'Direction Générale' LIMIT 1`;
      const adminPasswordHash = await hash('admin123');
      
      await sql`
        INSERT INTO users (email, password_hash, role, branch_id)
        VALUES ('admin@intia.com', ${adminPasswordHash}, 'admin', ${mainBranch[0].id})
      `;
      console.log('✓ Default admin user created: admin@intia.com / admin123');
    }

    console.log('✓ Database migrations completed');
  } catch (error) {
    console.error('✗ Migration error:', error);
    throw error;
  }
}

export async function closeDatabase() {
  try { await sql.end(); } catch (e) {}
}

// --- AUTHENTIFICATION ---

export async function register(email, password, role, branch_id) {
  if (!email || !password) throw new Error('Données invalides');
  const existing = await sql`SELECT id FROM users WHERE email = ${email}`;
  if (existing.length > 0) throw new Error('Cet email est déjà utilisé');
  const password_hash = await hash(password);
  const users = await sql`
    INSERT INTO users (email, password_hash, role, branch_id)
    VALUES (${email}, ${password_hash}, ${role}, ${branch_id || null})
    RETURNING id, email, role, branch_id, created_at
  `;
  const user = users[0];
  const accessToken = jwt.sign({ userId: user.id, email: user.email, role: user.role, branch_id: user.branch_id }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
  return { accessToken, user };
}

export async function login(email, password) {
  if (!email || !password) throw new Error('Données invalides');
  const users = await sql`SELECT * FROM users WHERE email = ${email}`;
  if (users.length === 0) throw new Error('Email ou mot de passe incorrect');
  const user = users[0];
  const ok = await verify(user.password_hash, password);
  if (!ok) throw new Error('Email ou mot de passe incorrect');
  const accessToken = jwt.sign({ userId: user.id, email: user.email, role: user.role, branch_id: user.branch_id }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
  return { accessToken, user: { id: user.id, email: user.email, role: user.role, branch_id: user.branch_id, created_at: user.created_at } };
}

export async function getCurrentUser(userId) {
  const users = await sql`SELECT id, email, role, branch_id, created_at FROM users WHERE id = ${userId}`;
  if (users.length === 0) throw new Error('Utilisateur non trouvé');
  return users[0];
}

export function verifyToken(token) {
  try { return jwt.verify(token, JWT_SECRET); } catch (e) { throw new Error('Token invalide ou expiré'); }
}

// --- GESTION CLIENTS ---

export async function getClients(branch_id) {
  if (branch_id) return await sql`SELECT * FROM clients WHERE branch_id = ${branch_id} ORDER BY created_at DESC`;
  return await sql`SELECT * FROM clients ORDER BY created_at DESC`;
}

export async function getClientById(id) {
  const rows = await sql`SELECT * FROM clients WHERE id = ${id}`;
  if (rows.length === 0) throw new Error('Client non trouvé');
  return rows[0];
}

export async function createClient(data) {
  const { first_name, last_name, email, phone, address, branch_id } = data;
  const rows = await sql`
    INSERT INTO clients (first_name, last_name, email, phone, address, branch_id)
    VALUES (${first_name}, ${last_name}, ${email}, ${phone}, ${address}, ${branch_id})
    RETURNING *
  `;
  return rows[0];
}

export async function updateClient(id, data) {
  const existing = await sql`SELECT * FROM clients WHERE id = ${id}`;
  if (existing.length === 0) throw new Error('Client non trouvé');
  const merged = { ...existing[0], ...data };
  const rows = await sql`
    UPDATE clients SET
      first_name = ${merged.first_name},
      last_name = ${merged.last_name},
      email = ${merged.email},
      phone = ${merged.phone},
      address = ${merged.address},
      branch_id = ${merged.branch_id}
    WHERE id = ${id}
    RETURNING *
  `;
  return rows[0];
}

export async function deleteClient(id) {
  return await sql`DELETE FROM clients WHERE id = ${id}`;
}

// --- GESTION ASSURANCES ---

export async function getInsurances(filters) {
  return await sql`SELECT * FROM insurances ORDER BY created_at DESC`;
}

export async function getInsuranceById(id) {
  const rows = await sql`SELECT * FROM insurances WHERE id = ${id}`;
  if (rows.length === 0) throw new Error('Assurance non trouvée');
  return rows[0];
}

export async function createInsurance(data) {
  const rows = await sql`
    INSERT INTO insurances (client_id, type, premium, start_date, end_date, status, branch_id) 
    VALUES (${data.client_id}, ${data.type}, ${data.premium}, ${data.start_date}, ${data.end_date}, ${data.status}, ${data.branch_id}) 
    RETURNING *
  `;
  return rows[0];
}

export async function updateInsurance(id, data) {
  const existing = await sql`SELECT * FROM insurances WHERE id = ${id}`;
  if (existing.length === 0) throw new Error('Assurance non trouvée');
  const merged = { ...existing[0], ...data };
  const rows = await sql`
    UPDATE insurances SET 
      client_id=${merged.client_id}, type=${merged.type}, premium=${merged.premium}, 
      start_date=${merged.start_date}, end_date=${merged.end_date}, 
      status=${merged.status}, branch_id=${merged.branch_id} 
    WHERE id=${id} RETURNING *
  `;
  return rows[0];
}

export async function deleteInsurance(id) {
  return await sql`DELETE FROM insurances WHERE id = ${id}`;
}

// --- STATISTIQUES & BRANCHES ---

export async function getDashboardStats(userRole, userBranchId) {
  const clientsResult = await sql`SELECT COUNT(*) as count FROM clients`;
  const activeResult = await sql`SELECT COUNT(*) as count FROM insurances WHERE status = 'Active'`;
  const revenueResult = await sql`SELECT COALESCE(SUM(premium), 0) as total FROM insurances WHERE status = 'Active'`;
  const branchesResult = await sql`SELECT COUNT(*) as count FROM branches`;
  return {
    totalClients: clientsResult[0]?.count || 0,
    activeInsurances: activeResult[0]?.count || 0,
    totalRevenue: Number(revenueResult[0]?.total || 0),
    totalBranches: branchesResult[0]?.count || 0,
    clientsByBranch: [],
    insurancesByStatus: []
  };
}

export async function getBranches() {
  return await sql`SELECT id, name, location, created_at FROM branches ORDER BY name`;
}