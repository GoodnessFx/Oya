CREATE TABLE IF NOT EXISTS leads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id UUID NULL,
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  intent TEXT NULL,
  notes TEXT NULL,
  source TEXT NOT NULL DEFAULT 'whatsapp',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
