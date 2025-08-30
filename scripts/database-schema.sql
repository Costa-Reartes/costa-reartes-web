-- Sports Prediction Platform Database Schema
-- Hierarchical structure: Liga > Torneo > Temporada > Fecha > Partidos

-- =============================================
-- CORE ENTITIES
-- =============================================

-- Users table - All platform users
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    phone VARCHAR(20),
    date_of_birth DATE,
    avatar_url TEXT,
    is_active BOOLEAN DEFAULT true,
    email_verified BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- User roles and permissions
CREATE TABLE user_roles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    role VARCHAR(50) NOT NULL, -- 'admin', 'league_admin', 'player'
    entity_type VARCHAR(50), -- 'liga', 'torneo', null for global roles
    entity_id UUID, -- Reference to liga or torneo
    granted_by UUID REFERENCES users(id),
    granted_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    expires_at TIMESTAMP WITH TIME ZONE,
    is_active BOOLEAN DEFAULT true
);

-- =============================================
-- ORGANIZATIONAL HIERARCHY
-- =============================================

-- Ligas - Top level organization (e.g., "Liga Deportiva del Sur")
CREATE TABLE ligas (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    description TEXT,
    logo_url TEXT,
    website VARCHAR(255),
    contact_email VARCHAR(255),
    contact_phone VARCHAR(20),
    address TEXT,
    region VARCHAR(100),
    country VARCHAR(100) DEFAULT 'Argentina',
    is_active BOOLEAN DEFAULT true,
    created_by UUID NOT NULL REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Torneos - Competitions within a Liga (e.g., "Fútbol Masculino Primera División")
CREATE TABLE torneos (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    liga_id UUID NOT NULL REFERENCES ligas(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    sport VARCHAR(100) NOT NULL, -- 'futbol', 'basquet', 'voley', etc.
    category VARCHAR(100), -- 'masculino', 'femenino', 'mixto'
    division VARCHAR(100), -- 'primera', 'segunda', etc.
    prediction_cost DECIMAL(10,2) NOT NULL DEFAULT 50.00,
    commission_percentage DECIMAL(5,2) DEFAULT 20.00, -- Platform commission
    max_participants INTEGER,
    min_participants INTEGER DEFAULT 1,
    is_active BOOLEAN DEFAULT true,
    created_by UUID NOT NULL REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Temporadas - Seasons within a Torneo (e.g., "2024", "Apertura 2024")
CREATE TABLE temporadas (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    torneo_id UUID NOT NULL REFERENCES torneos(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL, -- "2024", "Apertura 2024"
    year INTEGER NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE,
    is_active BOOLEAN DEFAULT true,
    is_current BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Fechas - Match rounds within a Temporada (e.g., "Fecha 15")
CREATE TABLE fechas (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    temporada_id UUID NOT NULL REFERENCES temporadas(id) ON DELETE CASCADE,
    round_number INTEGER NOT NULL,
    name VARCHAR(255), -- "Fecha 15", "Semifinal", etc.
    start_date TIMESTAMP WITH TIME ZONE,
    end_date TIMESTAMP WITH TIME ZONE,
    predictions_close_at TIMESTAMP WITH TIME ZONE,
    status VARCHAR(50) DEFAULT 'scheduled', -- 'scheduled', 'open', 'closed', 'completed'
    is_playoff BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- =============================================
-- TEAMS AND MATCHES
-- =============================================

-- Teams participating in tournaments
CREATE TABLE teams (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    short_name VARCHAR(50),
    logo_url TEXT,
    city VARCHAR(100),
    founded_year INTEGER,
    stadium VARCHAR(255),
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Team participation in specific tournaments
CREATE TABLE torneo_teams (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    torneo_id UUID NOT NULL REFERENCES torneos(id) ON DELETE CASCADE,
    team_id UUID NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
    temporada_id UUID NOT NULL REFERENCES temporadas(id) ON DELETE CASCADE,
    joined_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(torneo_id, team_id, temporada_id)
);

-- Partidos - Individual matches within a Fecha
CREATE TABLE partidos (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    fecha_id UUID NOT NULL REFERENCES fechas(id) ON DELETE CASCADE,
    home_team_id UUID NOT NULL REFERENCES teams(id),
    away_team_id UUID NOT NULL REFERENCES teams(id),
    scheduled_at TIMESTAMP WITH TIME ZONE NOT NULL,
    venue VARCHAR(255),
    home_score INTEGER,
    away_score INTEGER,
    status VARCHAR(50) DEFAULT 'scheduled', -- 'scheduled', 'live', 'finished', 'postponed', 'cancelled'
    result VARCHAR(50), -- 'home_win', 'away_win', 'draw'
    finished_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CHECK (home_team_id != away_team_id)
);

-- =============================================
-- PREDICTIONS AND PARTICIPATION
-- =============================================

-- User participation in tournaments
CREATE TABLE torneo_participants (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    torneo_id UUID NOT NULL REFERENCES torneos(id) ON DELETE CASCADE,
    temporada_id UUID NOT NULL REFERENCES temporadas(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    joined_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    is_active BOOLEAN DEFAULT true,
    UNIQUE(torneo_id, temporada_id, user_id)
);

-- User predictions for specific matches
CREATE TABLE predictions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    partido_id UUID NOT NULL REFERENCES partidos(id) ON DELETE CASCADE,
    home_score_prediction INTEGER NOT NULL CHECK (home_score_prediction >= 0),
    away_score_prediction INTEGER NOT NULL CHECK (away_score_prediction >= 0),
    predicted_result VARCHAR(50), -- 'home_win', 'away_win', 'draw' (calculated)
    points_earned INTEGER DEFAULT 0,
    is_correct_result BOOLEAN,
    is_exact_score BOOLEAN,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, partido_id)
);

-- =============================================
-- FINANCIAL SYSTEM
-- =============================================

-- User wallet/balance
CREATE TABLE user_wallets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    balance DECIMAL(12,2) DEFAULT 0.00,
    tickets_balance INTEGER DEFAULT 0, -- Prepaid prediction tickets
    total_deposited DECIMAL(12,2) DEFAULT 0.00,
    total_withdrawn DECIMAL(12,2) DEFAULT 0.00,
    total_earned DECIMAL(12,2) DEFAULT 0.00,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id)
);

-- Financial transactions
CREATE TABLE transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    type VARCHAR(50) NOT NULL, -- 'deposit', 'withdrawal', 'prediction_payment', 'prize_payout', 'ticket_purchase'
    amount DECIMAL(12,2) NOT NULL,
    currency VARCHAR(3) DEFAULT 'ARS',
    status VARCHAR(50) DEFAULT 'pending', -- 'pending', 'completed', 'failed', 'cancelled'
    reference_type VARCHAR(50), -- 'prediction', 'fecha', 'torneo'
    reference_id UUID,
    payment_method VARCHAR(50), -- 'credit_card', 'bank_transfer', 'wallet', 'tickets'
    payment_provider VARCHAR(50), -- 'mercadopago', 'stripe', etc.
    external_transaction_id VARCHAR(255),
    description TEXT,
    metadata JSONB,
    processed_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Prediction payments (linking predictions to transactions)
CREATE TABLE prediction_payments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    prediction_id UUID NOT NULL REFERENCES predictions(id) ON DELETE CASCADE,
    transaction_id UUID NOT NULL REFERENCES transactions(id) ON DELETE CASCADE,
    amount_paid DECIMAL(10,2) NOT NULL,
    payment_method VARCHAR(50) NOT NULL,
    paid_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(prediction_id)
);

-- Prize pools for each fecha
CREATE TABLE fecha_prize_pools (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    fecha_id UUID NOT NULL REFERENCES fechas(id) ON DELETE CASCADE,
    total_collected DECIMAL(12,2) DEFAULT 0.00,
    platform_commission DECIMAL(12,2) DEFAULT 0.00,
    total_distributed DECIMAL(12,2) DEFAULT 0.00,
    remaining_balance DECIMAL(12,2) DEFAULT 0.00,
    distribution_completed BOOLEAN DEFAULT false,
    calculated_at TIMESTAMP WITH TIME ZONE,
    distributed_at TIMESTAMP WITH TIME ZONE,
    UNIQUE(fecha_id)
);

-- Prize distributions to users
CREATE TABLE prize_distributions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    fecha_id UUID NOT NULL REFERENCES fechas(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    points_earned INTEGER NOT NULL,
    prize_amount DECIMAL(10,2) NOT NULL,
    rank_position INTEGER,
    total_participants INTEGER,
    transaction_id UUID REFERENCES transactions(id),
    distributed_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(fecha_id, user_id)
);

-- =============================================
-- RANKINGS AND STATISTICS
-- =============================================

-- Tournament rankings (calculated periodically)
CREATE TABLE torneo_rankings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    torneo_id UUID NOT NULL REFERENCES torneos(id) ON DELETE CASCADE,
    temporada_id UUID NOT NULL REFERENCES temporadas(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    total_points INTEGER DEFAULT 0,
    total_predictions INTEGER DEFAULT 0,
    correct_results INTEGER DEFAULT 0,
    exact_scores INTEGER DEFAULT 0,
    accuracy_percentage DECIMAL(5,2) DEFAULT 0.00,
    total_earned DECIMAL(12,2) DEFAULT 0.00,
    total_invested DECIMAL(12,2) DEFAULT 0.00,
    net_profit DECIMAL(12,2) DEFAULT 0.00,
    current_rank INTEGER,
    best_rank INTEGER,
    last_updated TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(torneo_id, temporada_id, user_id)
);

-- Fecha-specific rankings
CREATE TABLE fecha_rankings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    fecha_id UUID NOT NULL REFERENCES fechas(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    points_earned INTEGER DEFAULT 0,
    predictions_made INTEGER DEFAULT 0,
    correct_results INTEGER DEFAULT 0,
    exact_scores INTEGER DEFAULT 0,
    rank_position INTEGER,
    prize_earned DECIMAL(10,2) DEFAULT 0.00,
    calculated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(fecha_id, user_id)
);

-- =============================================
-- SYSTEM CONFIGURATION
-- =============================================

-- Scoring system configuration
CREATE TABLE scoring_rules (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    torneo_id UUID REFERENCES torneos(id) ON DELETE CASCADE,
    rule_type VARCHAR(50) NOT NULL, -- 'exact_score', 'correct_result', 'wrong_prediction'
    points INTEGER NOT NULL,
    description TEXT,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Platform settings
CREATE TABLE platform_settings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    key VARCHAR(100) UNIQUE NOT NULL,
    value TEXT NOT NULL,
    data_type VARCHAR(50) DEFAULT 'string', -- 'string', 'number', 'boolean', 'json'
    description TEXT,
    is_public BOOLEAN DEFAULT false,
    updated_by UUID REFERENCES users(id),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- =============================================
-- AUDIT AND LOGS
-- =============================================

-- Audit log for important actions
CREATE TABLE audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id),
    action VARCHAR(100) NOT NULL,
    entity_type VARCHAR(50) NOT NULL,
    entity_id UUID NOT NULL,
    old_values JSONB,
    new_values JSONB,
    ip_address INET,
    user_agent TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- =============================================
-- INDEXES FOR PERFORMANCE
-- =============================================

-- User indexes
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_active ON users(is_active);

-- Hierarchy indexes
CREATE INDEX idx_torneos_liga ON torneos(liga_id);
CREATE INDEX idx_temporadas_torneo ON temporadas(torneo_id);
CREATE INDEX idx_fechas_temporada ON fechas(temporada_id);
CREATE INDEX idx_partidos_fecha ON partidos(fecha_id);

-- Prediction indexes
CREATE INDEX idx_predictions_user ON predictions(user_id);
CREATE INDEX idx_predictions_partido ON predictions(partido_id);
CREATE INDEX idx_predictions_user_partido ON predictions(user_id, partido_id);

-- Financial indexes
CREATE INDEX idx_transactions_user ON transactions(user_id);
CREATE INDEX idx_transactions_type ON transactions(type);
CREATE INDEX idx_transactions_status ON transactions(status);
CREATE INDEX idx_transactions_created ON transactions(created_at);

-- Ranking indexes
CREATE INDEX idx_torneo_rankings_torneo_temporada ON torneo_rankings(torneo_id, temporada_id);
CREATE INDEX idx_torneo_rankings_user ON torneo_rankings(user_id);
CREATE INDEX idx_fecha_rankings_fecha ON fecha_rankings(fecha_id);

-- Performance indexes
CREATE INDEX idx_partidos_scheduled ON partidos(scheduled_at);
CREATE INDEX idx_fechas_status ON fechas(status);
CREATE INDEX idx_temporadas_active ON temporadas(is_active);

-- =============================================
-- TRIGGERS AND FUNCTIONS
-- =============================================

-- Function to update timestamps
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply timestamp triggers
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_ligas_updated_at BEFORE UPDATE ON ligas FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_torneos_updated_at BEFORE UPDATE ON torneos FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_temporadas_updated_at BEFORE UPDATE ON temporadas FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_fechas_updated_at BEFORE UPDATE ON fechas FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_partidos_updated_at BEFORE UPDATE ON partidos FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_predictions_updated_at BEFORE UPDATE ON predictions FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_user_wallets_updated_at BEFORE UPDATE ON user_wallets FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Function to calculate prediction result
CREATE OR REPLACE FUNCTION calculate_prediction_result()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.home_score_prediction > NEW.away_score_prediction THEN
        NEW.predicted_result = 'home_win';
    ELSIF NEW.home_score_prediction < NEW.away_score_prediction THEN
        NEW.predicted_result = 'away_win';
    ELSE
        NEW.predicted_result = 'draw';
    END IF;
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER calculate_prediction_result_trigger 
    BEFORE INSERT OR UPDATE ON predictions 
    FOR EACH ROW EXECUTE FUNCTION calculate_prediction_result();

-- =============================================
-- SAMPLE DATA INSERTS
-- =============================================

-- Insert default scoring rules
INSERT INTO platform_settings (key, value, description, is_public) VALUES
('exact_score_points', '3', 'Points awarded for exact score prediction', true),
('correct_result_points', '1', 'Points awarded for correct result prediction', true),
('wrong_prediction_points', '0', 'Points awarded for wrong prediction', true),
('default_commission_percentage', '20.00', 'Default platform commission percentage', false),
('min_prediction_cost', '10.00', 'Minimum cost per prediction', false),
('max_prediction_cost', '1000.00', 'Maximum cost per prediction', false);
