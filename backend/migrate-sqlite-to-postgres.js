import 'dotenv/config'
import { DatabaseSync } from 'node:sqlite'
import { pool } from './db.js'

const sqlite = new DatabaseSync('data/jingcraft.db')

const tables = {
  users: [
    'id', 'name', 'email', 'password_hash',
    'email_verified', 'email_verified_at', 'avatar_path',
  ],
  designs: [
    'id', 'user_id', 'name', 'motif', 'vessel',
    'palette', 'finish', 'prompt', 'created_at',
  ],
  email_otps: [
    'id', 'user_id', 'purpose', 'otp_hash', 'expires_at',
    'attempts', 'last_sent_at', 'created_at', 'consumed_at',
  ],
  password_reset_tokens: [
    'id', 'user_id', 'token_hash', 'expires_at',
    'created_at', 'used_at',
  ],
}

async function migrate() {
  const client = await pool.connect()

  try {
    // Refuse to overwrite existing Supabase data.
    for (const table of Object.keys(tables)) {
      const result = await client.query(`SELECT COUNT(*)::int AS total FROM ${table}`)

      if (result.rows[0].total !== 0) {
        throw new Error(`Supabase table "${table}" is not empty. Migration stopped.`)
      }
    }

    await client.query('BEGIN')

    for (const [table, columns] of Object.entries(tables)) {
      const rows = sqlite.prepare(`SELECT * FROM ${table}`).all()

      for (const row of rows) {
        const placeholders = columns.map((_, index) => `$${index + 1}`).join(', ')
        const columnList = columns.join(', ')
        const values = columns.map((column) => row[column])

        await client.query(
          `INSERT INTO ${table} (${columnList}) VALUES (${placeholders})`,
          values
        )
      }

      console.log(`${table}: ${rows.length} records migrated`)
    }

    // Synchronize generated ID sequences with the imported IDs.
    for (const table of Object.keys(tables)) {
      await client.query(`
        SELECT setval(
          pg_get_serial_sequence('${table}', 'id'),
          COALESCE((SELECT MAX(id) FROM ${table}), 1),
          EXISTS(SELECT 1 FROM ${table})
        )
      `)
    }

    await client.query('COMMIT')
    console.log('\\nMigration completed successfully.')
  } catch (error) {
    await client.query('ROLLBACK')
    console.error('\\nMigration failed:', error.message)
    process.exitCode = 1
  } finally {
    client.release()
    sqlite.close()
    await pool.end()
  }
}

migrate()
