-- Football Fields Database Schema for Supabase

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users table (extends Supabase auth.users)
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT UNIQUE NOT NULL,
    full_name TEXT,
    avatar_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Fields table
CREATE TABLE IF NOT EXISTS fields (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    description TEXT,
    address TEXT NOT NULL,
    latitude DECIMAL(10, 8) NOT NULL,
    longitude DECIMAL(11, 8) NOT NULL,
    phone TEXT NOT NULL,
    email TEXT,
    whatsapp TEXT,
    image_url TEXT,
    images TEXT[],
    price_per_hour DECIMAL(10, 2),
    rating DECIMAL(3, 2),
    opening_hours TEXT,
    amenities TEXT[],
    field_type TEXT CHECK (field_type IN ('futbol_5', 'futbol_7', 'futbol_11')),
    surface_type TEXT CHECK (surface_type IN ('cesped_natural', 'cesped_sintetico', 'tierra')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Comments table
CREATE TABLE IF NOT EXISTS comments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    field_id UUID NOT NULL REFERENCES fields(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Favorites table
CREATE TABLE IF NOT EXISTS favorites (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    field_id UUID NOT NULL REFERENCES fields(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, field_id)
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_fields_location ON fields(latitude, longitude);
CREATE INDEX IF NOT EXISTS idx_comments_field_id ON comments(field_id);
CREATE INDEX IF NOT EXISTS idx_comments_user_id ON comments(user_id);
CREATE INDEX IF NOT EXISTS idx_favorites_user_id ON favorites(user_id);
CREATE INDEX IF NOT EXISTS idx_favorites_field_id ON favorites(field_id);

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Triggers to update updated_at
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_fields_updated_at BEFORE UPDATE ON fields
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_comments_updated_at BEFORE UPDATE ON comments
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Function to update field rating based on comments
CREATE OR REPLACE FUNCTION update_field_rating()
RETURNS TRIGGER AS $$
BEGIN
    UPDATE fields
    SET rating = (
        SELECT AVG(rating)::DECIMAL(3,2)
        FROM comments
        WHERE field_id = NEW.field_id
    )
    WHERE id = NEW.field_id;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Trigger to update field rating when comment is added
CREATE TRIGGER update_field_rating_on_comment
AFTER INSERT OR UPDATE ON comments
FOR EACH ROW EXECUTE FUNCTION update_field_rating();

-- Row Level Security (RLS) Policies
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE fields ENABLE ROW LEVEL SECURITY;
ALTER TABLE comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE favorites ENABLE ROW LEVEL SECURITY;

-- Users policies
CREATE POLICY "Users can view all profiles" ON users FOR SELECT USING (true);
CREATE POLICY "Users can update own profile" ON users FOR UPDATE USING (auth.uid() = id);

-- Fields policies (all users can read, only authenticated can create/update/delete in production)
CREATE POLICY "Anyone can view fields" ON fields FOR SELECT USING (true);
CREATE POLICY "Authenticated users can create fields" ON fields FOR INSERT WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Authenticated users can update fields" ON fields FOR UPDATE USING (auth.role() = 'authenticated');
CREATE POLICY "Authenticated users can delete fields" ON fields FOR DELETE USING (auth.role() = 'authenticated');

-- Comments policies
CREATE POLICY "Anyone can view comments" ON comments FOR SELECT USING (true);
CREATE POLICY "Authenticated users can create comments" ON comments FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own comments" ON comments FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own comments" ON comments FOR DELETE USING (auth.uid() = user_id);

-- Favorites policies
CREATE POLICY "Users can view own favorites" ON favorites FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can create own favorites" ON favorites FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can delete own favorites" ON favorites FOR DELETE USING (auth.uid() = user_id);

-- Insert sample data (optional)
INSERT INTO fields (name, description, address, latitude, longitude, phone, image_url, price_per_hour, field_type, surface_type) VALUES
('Cancha La Bombonera', 'Cancha de fútbol 5 con césped sintético de alta calidad', 'Av. Corrientes 1234, Buenos Aires', -34.603722, -58.381592, '+54 11 1234-5678', 'https://images.unsplash.com/photo-1529900748604-07564a03e7a6?w=800', 3000, 'futbol_5', 'cesped_sintetico'),
('Complejo El Monumental', 'Canchas de fútbol 7 y 11 con todas las comodidades', 'Av. Libertador 5678, Buenos Aires', -34.545277, -58.449722, '+54 11 8765-4321', 'https://images.unsplash.com/photo-1459865264687-595d652de67e?w=800', 5000, 'futbol_7', 'cesped_natural'),
('Futbol Club Palermo', 'Cancha techada con vestuarios y estacionamiento', 'Av. Santa Fe 9012, Buenos Aires', -34.588888, -58.425555, '+54 11 5555-1234', 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=800', 4000, 'futbol_5', 'cesped_sintetico');
