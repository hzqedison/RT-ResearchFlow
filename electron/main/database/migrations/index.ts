import type Database from 'better-sqlite3'
import type { DatabaseMigration } from './types'
import { MIGRATIONS_V001_053 } from './v001_053_foundation'
import { MIGRATIONS_V054_090 } from './v054_090_strategy_and_market'
import { MIGRATIONS_V091_115 } from './v091_115_industry_research'
import { MIGRATIONS_V116_137 } from './v116_137_premarket_and_public_market'

export type { DatabaseMigration } from './types'

export const DATABASE_MIGRATIONS: readonly DatabaseMigration[] = [
  ...MIGRATIONS_V001_053,
  ...MIGRATIONS_V054_090,
  ...MIGRATIONS_V091_115,
  ...MIGRATIONS_V116_137,
]

export function runMigrations(
  db: Database.Database,
  migrations: readonly DatabaseMigration[] = DATABASE_MIGRATIONS,
): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      version   INTEGER PRIMARY KEY,
      appliedAt INTEGER NOT NULL
    )
  `)

  const applied = db
    .prepare('SELECT version FROM schema_migrations ORDER BY version')
    .all() as { version: number }[]
  const appliedVersions = new Set(applied.map((r) => r.version))
  const recordMigration = db.prepare(
    'INSERT INTO schema_migrations (version, appliedAt) VALUES (?, ?)',
  )
  const applyMigration = db.transaction((migration: DatabaseMigration) => {
    db.exec(migration.sql)
    recordMigration.run(migration.version, Date.now())
  })

  const applyForeignKeyIsolatedMigration = (migration: DatabaseMigration): void => {
    const foreignKeysEnabled = Number(db.pragma('foreign_keys', { simple: true })) === 1
    db.pragma('foreign_keys = OFF')
    try {
      db.exec('BEGIN IMMEDIATE')
      db.exec(migration.sql)
      recordMigration.run(migration.version, Date.now())
      db.exec('COMMIT')
    } catch (error) {
      if (db.inTransaction) db.exec('ROLLBACK')
      throw error
    } finally {
      if (foreignKeysEnabled) db.pragma('foreign_keys = ON')
    }
  }

  for (const migration of migrations) {
    if (!appliedVersions.has(migration.version)) {
      try {
        if (migration.isolateForeignKeys) applyForeignKeyIsolatedMigration(migration)
        else applyMigration(migration)
        console.log(`[DB] Applied migration ${migration.version}`)
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err)
        throw new Error(`Migration #${migration.version} 执行失败：${message}`, { cause: err })
      }
    }
  }
}
