# 🏆 Sports Prediction App

A comprehensive sports prediction platform built with Next.js, featuring tournament management, user predictions, and prize distribution.

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- PostgreSQL database
- npm or yarn

### 1. Clone and Install
\`\`\`bash
git clone <your-repo-url>
cd sports-prediction-app
npm install
\`\`\`

### 2. Environment Setup
Copy the environment template:
\`\`\`bash
cp .env.example .env.local
\`\`\`

Update `.env.local` with your configuration:
\`\`\`env
DATABASE_URL="postgresql://username:password@localhost:5432/sports_prediction_db"
NEXTAUTH_SECRET="your-secret-key"
NEXTAUTH_URL="http://localhost:3000"
\`\`\`

### 3. Database Setup
\`\`\`bash
# Run migrations
npm run db:migrate

# Seed with sample data
npm run db:seed
\`\`\`

### 4. Start Development Server
\`\`\`bash
npm run dev
\`\`\`

Visit [http://localhost:3000](http://localhost:3000) to see your app!

## 📁 Project Structure

\`\`\`
sports-prediction-app/
├── app/                    # Next.js App Router
│   ├── page.tsx           # Landing page
│   ├── dashboard/         # User dashboard
│   ├── torneo/           # Tournament pages
│   ├── admin/            # Admin panel
│   └── mobile/           # Mobile-optimized pages
├── components/           # Reusable UI components
│   └── ui/              # shadcn/ui components
├── lib/                 # Utilities and configurations
│   ├── db/             # Database schema and queries
│   └── utils.ts        # Helper functions
├── scripts/            # Database and setup scripts
└── public/            # Static assets
\`\`\`

## 🎯 Features

### For Players
- 🎮 Make predictions on sports matches
- 🏆 Join tournaments and compete
- 💰 Win real money prizes
- 📊 Track performance and rankings
- 📱 Mobile-optimized interface

### For Administrators
- 🏟️ Create and manage tournaments
- ⚽ Add matches and results
- 💵 Manage prize distributions
- 👥 User management
- 📈 Analytics and reporting

### Technical Features
- 🔐 Secure authentication
- 💳 Payment integration
- 📱 Responsive design
- 🚀 Fast performance
- 🔍 SEO optimized

## 🛠️ Available Scripts

\`\`\`bash
npm run dev          # Start development server
npm run build        # Build for production
npm run start        # Start production server
npm run lint         # Run ESLint
npm run db:generate  # Generate database migrations
npm run db:migrate   # Run database migrations
npm run db:studio    # Open Drizzle Studio
npm run db:seed      # Seed database with sample data
\`\`\`

## 🗄️ Database

The app uses PostgreSQL with the following main entities:
- **Users** - Player accounts and authentication
- **Ligas** - Regional leagues
- **Torneos** - Tournaments within leagues
- **Temporadas** - Tournament seasons
- **Fechas** - Match rounds
- **Partidos** - Individual matches
- **Predictions** - User predictions
- **Transactions** - Financial records

## 🔧 Configuration

### Database Options
1. **Local PostgreSQL**
2. **Docker**: `docker run --name postgres -e POSTGRES_PASSWORD=password -p 5432:5432 -d postgres`
3. **Cloud**: Supabase, Neon, Railway, etc.

### Payment Integration
- MercadoPago (Argentina)
- Stripe (International)
- Custom wallet system

## 📱 Mobile Support

The app includes mobile-optimized pages:
- `/mobile/home` - Mobile dashboard
- `/mobile/tournament-detail` - Tournament view
- `/mobile/tournaments-list` - Tournament listing
- `/mobile/profile` - User profile
- `/mobile/admin-mobile` - Admin panel

## 🚀 Deployment

### Vercel (Recommended)
\`\`\`bash
npm run build
vercel --prod
\`\`\`

### Docker
\`\`\`bash
docker build -t sports-prediction-app .
docker run -p 3000:3000 sports-prediction-app
\`\`\`

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Run tests and linting
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.
\`\`\`
