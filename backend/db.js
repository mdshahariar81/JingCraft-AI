import pg from 'pg'

const { Pool } = pg

// Connect to the Supabase PostgreSQL database.
// DATABASE_URL must remain in the backend environment only.
if (!process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL is missing from backend environment.')
}

export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: {
    rejectUnauthorized: false,
  },
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 10000,
})

// Reusable query helper for backend database operations.
export async function query(text, params = []) {
  return pool.query(text, params)
}

// Run related database operations as one atomic transaction.
export async function withTransaction(callback) {
  const client = await pool.connect()

  try {
    await client.query('BEGIN')
    const result = await callback(client)
    await client.query('COMMIT')
    return result
  } catch (error) {
    await client.query('ROLLBACK')
    throw error
  } finally {
    client.release()
  }
}
