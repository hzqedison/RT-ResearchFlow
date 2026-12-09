export interface DatabaseMigration {
  version: number
  sql: string
  isolateForeignKeys?: boolean
}
