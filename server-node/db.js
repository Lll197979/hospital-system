import pg from 'pg'
import Database from 'better-sqlite3'
import path from 'path'
import fs from 'fs'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
fs.mkdirSync(path.join(__dirname, 'data'), { recursive: true })

const USE_PG = !!process.env.DATABASE_URL

// ==================== SQLite 实现（本地） ====================
let sqlite, stmts

function initSQLite() {
  const dbPath = path.join(__dirname, 'data', 'hospital.db')
  sqlite = new Database(dbPath)
  sqlite.pragma('journal_mode = WAL')
  sqlite.pragma('foreign_keys = ON')

  sqlite.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL CHECK(role IN ('patient','doctor','nurse','pharmacist','insurance','admin')),
      created_at TEXT DEFAULT (datetime('now', 'localtime'))
    );
    CREATE TABLE IF NOT EXISTS sessions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      token TEXT UNIQUE NOT NULL,
      created_at TEXT DEFAULT (datetime('now', 'localtime')),
      expires_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
  `)

  stmts = {
    insertUser: sqlite.prepare('INSERT INTO users (username, password_hash, role) VALUES (?, ?, ?)'),
    findUserByUsername: sqlite.prepare('SELECT * FROM users WHERE username = ?'),
    findUserById: sqlite.prepare('SELECT * FROM users WHERE id = ?'),
    insertSession: sqlite.prepare("INSERT INTO sessions (user_id, token, expires_at) VALUES (?, ?, datetime('now', 'localtime', ?))"),
    findSessionByToken: sqlite.prepare("SELECT * FROM sessions WHERE token = ? AND expires_at > datetime('now', 'localtime')"),
    deleteSession: sqlite.prepare('DELETE FROM sessions WHERE token = ?'),
    cleanupSessions: sqlite.prepare("DELETE FROM sessions WHERE expires_at <= datetime('now', 'localtime')"),
  }

  stmts.cleanupSessions.run()
}

// ==================== PostgreSQL 实现（云端） ====================
let pool

function initPG() {
  pool = new pg.Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false },
  })
}

async function ensurePGTables() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      username TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL CHECK(role IN ('patient','doctor','nurse','pharmacist','insurance','admin')),
      created_at TIMESTAMPTZ DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS sessions (
      id SERIAL PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      token TEXT UNIQUE NOT NULL,
      created_at TIMESTAMPTZ DEFAULT NOW(),
      expires_at TIMESTAMPTZ NOT NULL
    );
  `)
  // Cleanup expired sessions
  await pool.query("DELETE FROM sessions WHERE expires_at <= NOW()")
}

// ==================== 统一接口 ====================

// users
export async function insertUser(username, passwordHash, role) {
  if (USE_PG) {
    try {
      await pool.query('INSERT INTO users (username, password_hash, role) VALUES ($1, $2, $3)', [username, passwordHash, role])
      return true
    } catch (e) {
      if (e.code === '23505') return false // unique violation
      throw e
    }
  } else {
    try {
      stmts.insertUser.run(username, passwordHash, role)
      return true
    } catch (e) {
      if (e.code === 'SQLITE_CONSTRAINT_UNIQUE') return false
      throw e
    }
  }
}

export async function findUserByUsername(username) {
  if (USE_PG) {
    const r = await pool.query('SELECT * FROM users WHERE username = $1', [username])
    return r.rows[0] || null
  }
  return stmts.findUserByUsername.get(username) || null
}

export async function findUserById(id) {
  if (USE_PG) {
    const r = await pool.query('SELECT * FROM users WHERE id = $1', [id])
    return r.rows[0] || null
  }
  return stmts.findUserById.get(id) || null
}

// sessions
export async function insertSession(userId, token, expireHours = 24) {
  if (USE_PG) {
    await pool.query("INSERT INTO sessions (user_id, token, expires_at) VALUES ($1, $2, NOW() + INTERVAL '1 hour' * $3)", [userId, token, expireHours])
    return true
  }
  stmts.insertSession.run(userId, token, `+${expireHours} hours`)
  return true
}

export async function findSessionByToken(token) {
  if (USE_PG) {
    const r = await pool.query('SELECT * FROM sessions WHERE token = $1 AND expires_at > NOW()', [token])
    return r.rows[0] || null
  }
  return stmts.findSessionByToken.get(token) || null
}

export async function deleteSession(token) {
  if (USE_PG) {
    const r = await pool.query('DELETE FROM sessions WHERE token = $1', [token])
    return r.rowCount > 0
  }
  const info = stmts.deleteSession.run(token)
  return info.changes > 0
}

// ==================== 初始化 ====================
export async function initDB() {
  if (USE_PG) {
    initPG()
    await ensurePGTables()
    console.log('DB: PostgreSQL (Supabase) connected')
  } else {
    initSQLite()
    console.log('DB: SQLite (local) connected')
  }
}
