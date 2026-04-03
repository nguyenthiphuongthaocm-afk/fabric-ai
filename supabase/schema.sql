-- Create products table
CREATE TABLE IF NOT EXISTS products (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  fabric_name TEXT NOT NULL,
  features TEXT NOT NULL,
  description TEXT NOT NULL,
  seo_title TEXT NOT NULL,
  bullet_points JSONB NOT NULL DEFAULT '[]',
  tags JSONB NOT NULL DEFAULT '[]',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Index for faster fabric_name search
CREATE INDEX IF NOT EXISTS idx_products_fabric_name ON products USING GIN (to_tsvector('english', fabric_name));
CREATE INDEX IF NOT EXISTS idx_products_created_at ON products (created_at DESC);
