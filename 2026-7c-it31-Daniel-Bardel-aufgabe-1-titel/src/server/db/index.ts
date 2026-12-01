import { mkdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { createClient } from '@libsql/client'
import { drizzle } from 'drizzle-orm/libsql'
import { migrate } from 'drizzle-orm/libsql/migrator'

export async function openDb() {
  const databasePath = process.env.DATABASE_PATH ?? './data/app.db'
  mkdirSync(dirname(resolve(databasePath)), { recursive: true })

  const db = drizzle(createClient({ url: `file:${databasePath}` }))
  await migrate(db, { migrationsFolder: './drizzle' })
  return db
}
