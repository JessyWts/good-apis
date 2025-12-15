/**
 * Database Migration Runner
 *
 * Exécute automatiquement toutes les migrations dans l'ordre.
 * Utilise une table `migrations` pour tracker l'exécution.
 *
 * Usage:
 *   npm run db:migrate        (exécute les migrations)
 *   npm run db:migrate up     (explicite up)
 *   npm run db:migrate down   (rollback - optionnel)
 *   npm run db:migrate status (voir le statut)
 */

import * as fs from "fs";
import * as path from "path";
import { Pool, PoolClient } from "pg";
import * as dotenv from "dotenv";

// Charger les variables d'environnement
dotenv.config();

/**
 * Configuration de la connexion à la BD
 */
const pool = new Pool({
  host: process.env.DB_HOST!,
  port: parseInt(process.env.DB_PORT!, 10),
  user: process.env.DB_USER!,
  password: process.env.DB_PASSWORD!,
  database: process.env.DB_NAME!,
});

/**
 * Interface pour une migration
 */
interface Migration {
  name: string;
  up: (client: PoolClient) => Promise<void>;
  down?: (client: PoolClient) => Promise<void>;
}

/**
 * Interface pour le résultat de la requête de migrations
 */
interface MigrationRow {
  name: string;
  executed_at: string;
}

/**
 * Initialiser la table de tracking des migrations
 */
async function initMigrationsTable(client: PoolClient): Promise<void> {
  await client.query(`
    CREATE TABLE IF NOT EXISTS migrations (
      id SERIAL PRIMARY KEY,
      name VARCHAR(255) NOT NULL UNIQUE,
      executed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);
}

/**
 * Obtenir la liste de tous les fichiers de migration
 */
function getMigrationFiles(): string[] {
  const migrationsDir = __dirname;
  return fs
    .readdirSync(migrationsDir)
    .filter((file) => {
      // Exclure run.ts et les fichiers non-TypeScript
      return (
        file.endsWith(".ts") && file !== "run.ts" && !file.endsWith(".test.ts")
      );
    })
    .sort(); // Tri alphabétique garantit l'ordre (001_, 002_, etc.)
}

/**
 * Obtenir les migrations déjà exécutées
 */
async function getExecutedMigrations(client: PoolClient): Promise<string[]> {
  const result = await client.query<MigrationRow>(
    "SELECT name FROM migrations ORDER BY executed_at ASC"
  );
  return result.rows.map((row) => row.name);
}

/**
 * Charger dynamiquement un fichier de migration
 */
async function loadMigration(filePath: string): Promise<Migration> {
  // FIX: Utiliser import() au lieu de require() pour TypeScript
  const migration = await import(filePath);
  return {
    name: path.basename(filePath, ".ts"),
    up: migration.up,
    down: migration.down,
  };
}

/**
 * Exécuter les migrations en avant (up)
 */
async function migrateUp(): Promise<void> {
  let client: PoolClient | null = null;

  try {
    client = await pool.connect();
    console.log("\n📈 Starting database migrations...\n");

    // Initialiser la table de migrations
    await initMigrationsTable(client);

    // Obtenir tous les fichiers de migration
    const migrationFiles = getMigrationFiles();
    if (migrationFiles.length === 0) {
      console.log("ℹ️  No migration files found.\n");
      return;
    }

    // Obtenir les migrations déjà exécutées
    const executedMigrations = await getExecutedMigrations(client);

    let migrationsRun = 0;

    // Exécuter chaque migration
    for (const file of migrationFiles) {
      const migrationName = path.basename(file, ".ts");

      // Vérifier si la migration a déjà été exécutée
      if (executedMigrations.includes(migrationName)) {
        console.log(`⏭️  Skipping ${migrationName} (already executed)`);
        continue;
      }

      try {
        const migrationPath = path.join(__dirname, file);
        const migration = await loadMigration(migrationPath);

        console.log(`⬆️  Running migration: ${migrationName}`);

        // Exécuter la migration dans une transaction
        await client.query("BEGIN");
        try {
          await migration.up(client);
          await client.query("INSERT INTO migrations (name) VALUES ($1)", [
            migrationName,
          ]);
          await client.query("COMMIT");
          console.log(`✅ Completed: ${migrationName}\n`);
          migrationsRun++;
        } catch (error) {
          await client.query("ROLLBACK");
          throw error;
        }
      } catch (error) {
        console.error(`\n❌ Error in migration ${migrationName}:`);
        console.error(error);
        process.exit(1);
      }
    }

    if (migrationsRun === 0) {
      console.log("✅ Database is up to date. No migrations to run.\n");
    } else {
      console.log(`🎉 Successfully ran ${migrationsRun} migration(s)!\n`);
    }
  } catch (error) {
    console.error("❌ Migration error:", error);
    process.exit(1);
  } finally {
    if (client) {
      await client.release();
    }
    await pool.end();
  }
}

/**
 * Rollback des migrations en arrière (down)
 */
async function migrateDown(steps: number = 1): Promise<void> {
  let client: PoolClient | null = null;

  try {
    client = await pool.connect();
    console.log(`\n📉 Rolling back ${steps} migration(s)...\n`);

    // Vérifier que la table de migrations existe
    const tableExistsResult = await client.query<{ exists: boolean }>(
      `
      SELECT EXISTS (
        SELECT 1 FROM information_schema.tables 
        WHERE table_name = 'migrations'
      ) as exists
      `
    );

    // FIX: Accéder correctement à la première ligne
    const tableExists = tableExistsResult.rows[0]?.exists ?? false;

    if (!tableExists) {
      console.log("ℹ️  No migrations table found. Nothing to rollback.\n");
      return;
    }

    // Obtenir les dernières migrations exécutées
    const result = await client.query<MigrationRow>(
      `SELECT name FROM migrations ORDER BY executed_at DESC LIMIT $1`,
      [steps]
    );

    const migrationsToRollback = result.rows.map((row) => row.name);

    if (migrationsToRollback.length === 0) {
      console.log("ℹ️  No migrations to rollback.\n");
      return;
    }

    // Exécuter les rollbacks
    for (const migrationName of migrationsToRollback) {
      try {
        const migrationFiles = getMigrationFiles();
        const file = migrationFiles.find((f) =>
          path.basename(f, ".ts").startsWith(migrationName)
        );

        if (!file) {
          console.warn(`⚠️  Migration file for ${migrationName} not found`);
          continue;
        }

        const migrationPath = path.join(__dirname, file);
        const migration = await loadMigration(migrationPath);

        if (!migration.down) {
          console.warn(
            `⚠️  No rollback defined for ${migrationName}, skipping...`
          );
          continue;
        }

        console.log(`⬇️  Rolling back: ${migrationName}`);

        // Rollback dans une transaction
        await client.query("BEGIN");
        try {
          await migration.down(client);
          await client.query("DELETE FROM migrations WHERE name = $1", [
            migrationName,
          ]);
          await client.query("COMMIT");
          console.log(`✅ Rolled back: ${migrationName}\n`);
        } catch (error) {
          await client.query("ROLLBACK");
          throw error;
        }
      } catch (error) {
        console.error(`\n❌ Error rolling back ${migrationName}:`);
        console.error(error);
        process.exit(1);
      }
    }

    console.log(`🎉 Successfully rolled back ${steps} migration(s)!\n`);
  } catch (error) {
    console.error("❌ Rollback error:", error);
    process.exit(1);
  } finally {
    if (client) {
      await client.release();
    }
    await pool.end();
  }
}

/**
 * Afficher le statut des migrations
 */
async function showStatus(): Promise<void> {
  let client: PoolClient | null = null;

  try {
    client = await pool.connect();
    console.log("\n📊 Migration Status:\n");

    // Vérifier que la table de migrations existe
    const tableExistsResult = await client.query<{ exists: boolean }>(
      `
      SELECT EXISTS (
        SELECT 1 FROM information_schema.tables 
        WHERE table_name = 'migrations'
      ) as exists
      `
    );

    const tableExists = tableExistsResult.rows[0]?.exists ?? false;

    if (!tableExists) {
      console.log("ℹ️  No migrations table found.\n");
      return;
    }

    // Afficher les migrations exécutées
    const result = await client.query<MigrationRow>(
      "SELECT name, executed_at FROM migrations ORDER BY executed_at ASC"
    );

    if (result.rows.length === 0) {
      console.log("ℹ️  No migrations executed yet.\n");
      return;
    }

    console.log("Executed migrations:");
    result.rows.forEach((row) => {
      const executedAt = new Date(row.executed_at).toLocaleString();
      console.log(`  ✅ ${row.name} - ${executedAt}`);
    });

    // Afficher les migrations disponibles non exécutées
    const migrationFiles = getMigrationFiles();
    const executedMigrations = result.rows.map((row) => row.name);
    const pendingMigrations = migrationFiles.filter(
      (file) => !executedMigrations.includes(path.basename(file, ".ts"))
    );

    if (pendingMigrations.length > 0) {
      console.log("\nPending migrations:");
      pendingMigrations.forEach((file) => {
        console.log(`  ⏳ ${path.basename(file, ".ts")}`);
      });
    }

    console.log();
  } catch (error) {
    console.error("❌ Status error:", error);
    process.exit(1);
  } finally {
    if (client) {
      await client.release();
    }
    await pool.end();
  }
}

/**
 * Point d'entrée principal
 */
async function main(): Promise<void> {
  // FIX: process.argv[2] est le 3e argument (après node et script)
  const command = process.argv[2];
  const steps = parseInt(process.argv[3] || "1", 10);

  try {
    switch (command) {
      case "down":
      case "rollback": {
        // Vérifier que le parsing a réussi
        if (isNaN(steps) || steps < 1) {
          console.error(
            "❌ Invalid steps argument. Must be a positive number."
          );
          process.exit(1);
        }

        await migrateDown(steps);
        break;
      }

      case "status":
        await showStatus();
        break;

      case "up":
      default:
        await migrateUp();
        break;
    }
  } catch (error) {
    console.error("Migration error:", error);
    process.exit(1);
  }
}

// Exécuter
main();
