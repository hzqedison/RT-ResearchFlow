import Database from 'better-sqlite3'
import { app } from 'electron'
import { join } from 'path'
import { existsSync, statSync } from 'fs'
import { runDatabaseStartup } from './databaseStartup'
import { DATABASE_MIGRATIONS, runMigrations } from './migrations'

export type { DatabaseMigration } from './migrations'
export { DATABASE_MIGRATIONS, runMigrations } from './migrations'

let _db: Database.Database | null = null
let initialization: Promise<Database.Database> | null = null

export function getDb(): Database.Database {
  if (!_db) {
    throw new Error('Database not initialized. Call initDb() first.')
  }
  return _db
}

export function initDb(): Promise<Database.Database> {
  if (_db) return Promise.resolve(_db)
  if (initialization) return initialization
  initialization = initializeDatabase().finally(() => {
    initialization = null
  })
  return initialization
}

async function initializeDatabase(): Promise<Database.Database> {
  const userDataPath = app.getPath('userData')
  const dbPath = join(userDataPath, 'trade-watch.db')
  const existedBeforeOpen = existsSync(dbPath) && statSync(dbPath).size > 0
  const db = new Database(dbPath)

  try {
    db.pragma('journal_mode = WAL')
    db.pragma('foreign_keys = ON')
    db.pragma('synchronous = NORMAL')
    db.pragma('cache_size = -32000') // 32 MB cache

    await runDatabaseStartup(
      db,
      {
        databasePath: dbPath,
        existedBeforeOpen,
        migrationVersions: DATABASE_MIGRATIONS.map((migration) => migration.version),
        onWarning: (code) => console.warn(`[DB] ${code}`),
      },
      () => runMigrations(db),
    )
  } catch (err) {
    const logPath = join(app.getPath('logs'), 'trade-watch.log')
    const message = err instanceof Error ? err.message : String(err)
    db.close()
    throw new Error(`${message}\n\n日志路径：${logPath}`)
  }

  _db = db
  return db
}

export function closeDb(): void {
  if (_db) {
    _db.close()
    _db = null
  }
}
