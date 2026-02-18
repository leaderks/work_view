import dotenv from 'dotenv';
dotenv.config();
import postgres from 'postgres';
import { hash, verify } from 'argon2';
import jwt from 'jsonwebtoken';

const DATABASE_URL = process.env.DATABASE_URL || 'postgresql://intia_user:intia_password@localhost:5432/intia_assurance';
const JWT_SECRET = process.env.JWT_SECRET || 'inititial_secret_key';
const JWT_EXPIRES_IN = '24h';

export const sql = postgres(DATABASE_URL, { max: 20, idle_timeout: 30 });

// --- INITIALISATION ---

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
    // Création des tables
    await sql`CREATE TABLE IF NOT EXISTS branches (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      name VARCHAR(255) NOT NULL UNIQUE,
      location TEXT NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )`;

    await sql`CREATE TABLE IF NOT EXISTS users (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      email VARCHAR(255) NOT NULL UNIQUE,
      password_hash VARCHAR(255) NOT NULL,
      role VARCHAR(50) NOT NULL,
      branch_id UUID REFERENCES branches(id) ON DELETE SET NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )`;

    await sql`CREATE TABLE IF NOT EXISTS clients (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      first_name VARCHAR(255) NOT NULL,
      last_name VARCHAR(255) NOT NULL,
      email VARCHAR(255) NOT NULL UNIQUE,
      phone VARCHAR(20) NOT NULL,
      address TEXT NOT NULL,
      branch_id UUID NOT NULL REFERENCES branches(id) ON DELETE RESTRICT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )`;

    await sql`CREATE TABLE IF NOT EXISTS insurances (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      client_id UUID NOT NULL REFERENCES clients(id) ON DELETE RESTRICT,
      type VARCHAR(50) NOT NULL,
      premium DECIMAL(10, 2) NOT NULL,
      start_date DATE NOT NULL,
      end_date DATE NOT NULL,
      status VARCHAR(50) NOT NULL,
      branch_id UUID NOT NULL REFERENCES branches(id) ON DELETE RESTRICT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )`;

    // Insertion des branches
    const branches = await sql`SELECT COUNT(*) as count FROM branches`;
    if (parseInt(branches[0].count) === 0) {
      await sql`INSERT INTO branches (name, location) VALUES 
        ('Direction Générale', 'Siège social'),
        ('Succursale A', 'Antenne région A')`;
      console.log('✓ Default branches created');
    }

    // INSERTION ADMIN PAR DÉFAUT (La clé pour ton 401)
    const usersCount = await sql`SELECT COUNT(*) as count FROM users`;
    if (parseInt(usersCount[0].count) === 0) {
      const mainBranch = await sql`SELECT id FROM branches WHERE name = 'Direction Générale' LIMIT 1`;
      const adminPasswordHash = await hash('admin123'); // Mot de passe : admin123
      
      await sql`INSERT INTO users (email, password_hash, role, branch_id)
        VALUES ('admin@intia.com', ${adminPasswordHash}, 'admin', ${mainBranch[0].id})`;
      console.log('✓ Default admin created: admin@intia.com / admin123');
    }

  } catch (error) {
    console.error('✗ Migration error:', error);
    throw error;
  }
}

// --- AUTHENTIFICATION ---

export async function login(email, password) {
  if (!email || !password) throw new Error('Données invalides');
  
  const users = await sql`SELECT * FROM users WHERE email = ${email}`;
  if (users.length === 0) throw new Error('Utilisateur non trouvé');
  
  const user = users[0];
  const isValid = await verify(user.password_hash, password);
  
  if (!isValid) throw new Error('Mot de passe incorrect');

  const accessToken = jwt.sign(
    { userId: user.id, email: user.email, role: user.role, branch_id: user.branch_id }, 
    JWT_SECRET, 
    { expiresIn: JWT_EXPIRES_IN }
  );

  return { accessToken, user };
}

export function verifyToken(token) {
  return jwt.verify(token, JWT_SECRET);
}

// --- AUTRES EXPORTS (Stubs pour faire tourner ton serveur) ---
export async function getBranches() { return await sql`SELECT * FROM branches`; }
export async function getClients() { return await sql`SELECT * FROM clients`; }
export async function createClient(data) { /* ton code */ }
export async function getInsurances() { return await sql`SELECT * FROM insurances`; }
export async function getDashboardStats() { return { totalClients: 0 }; }
export async function closeDatabase() { await sql.end(); }