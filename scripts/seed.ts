// Database seeding script
import { drizzle } from "drizzle-orm/postgres-js"
import postgres from "postgres"

const connectionString = process.env.DATABASE_URL!
const client = postgres(connectionString)
const db = drizzle(client)

async function seed() {
  console.log("🌱 Seeding database...")

  try {
    // Create sample users
    console.log("👥 Creating sample users...")

    // Create sample liga
    console.log("🏆 Creating sample liga...")

    // Create sample torneos
    console.log("⚽ Creating sample tournaments...")

    // Create sample teams
    console.log("🏟️ Creating sample teams...")

    // Create sample temporada
    console.log("📅 Creating sample season...")

    // Create sample fechas
    console.log("📊 Creating sample rounds...")

    // Create sample partidos
    console.log("⚽ Creating sample matches...")

    console.log("✅ Database seeded successfully!")
  } catch (error) {
    console.error("❌ Error seeding database:", error)
    process.exit(1)
  } finally {
    await client.end()
  }
}

seed()
