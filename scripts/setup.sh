#!/bin/bash

# Sports Prediction App - Local Setup Script
echo "🏆 Setting up Sports Prediction App locally..."

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 18+ first."
    echo "Visit: https://nodejs.org/"
    exit 1
fi

# Check Node.js version
NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    echo "❌ Node.js version 18+ is required. Current version: $(node -v)"
    exit 1
fi

echo "✅ Node.js $(node -v) detected"

# Install dependencies
echo "📦 Installing dependencies..."
npm install

# Create environment file if it doesn't exist
if [ ! -f .env.local ]; then
    echo "🔧 Creating environment file..."
    cat > .env.local << EOL
# Database Configuration
DATABASE_URL="postgresql://username:password@localhost:5432/sports_prediction_db"

# Supabase Configuration (Optional - for production)
NEXT_PUBLIC_SUPABASE_URL="your-supabase-url"
NEXT_PUBLIC_SUPABASE_ANON_KEY="your-supabase-anon-key"
SUPABASE_SERVICE_ROLE_KEY="your-supabase-service-role-key"

# Authentication
NEXTAUTH_SECRET="your-nextauth-secret-key"
NEXTAUTH_URL="http://localhost:3000"

# Payment Integration (Optional)
MERCADOPAGO_ACCESS_TOKEN="your-mercadopago-token"
STRIPE_SECRET_KEY="your-stripe-secret-key"
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY="your-stripe-publishable-key"

# App Configuration
NEXT_PUBLIC_APP_URL="http://localhost:3000"
NEXT_PUBLIC_APP_NAME="Prode360"
EOL
    echo "✅ Created .env.local file"
    echo "⚠️  Please update the environment variables in .env.local"
else
    echo "✅ Environment file already exists"
fi

# Check if PostgreSQL is running (optional)
if command -v psql &> /dev/null; then
    echo "✅ PostgreSQL detected"
    echo "💡 Make sure your database is running and update DATABASE_URL in .env.local"
else
    echo "⚠️  PostgreSQL not detected. You can:"
    echo "   1. Install PostgreSQL locally"
    echo "   2. Use Docker: docker run --name postgres -e POSTGRES_PASSWORD=password -p 5432:5432 -d postgres"
    echo "   3. Use a cloud database (Supabase, Neon, etc.)"
fi

echo ""
echo "🚀 Setup complete! Next steps:"
echo ""
echo "1. Update your .env.local file with your database credentials"
echo "2. Run the database setup: npm run db:migrate"
echo "3. Seed the database: npm run db:seed"
echo "4. Start the development server: npm run dev"
echo ""
echo "Your app will be available at: http://localhost:3000"
echo ""
EOL
