-- Businesses (tenants) linked to WhatsApp phone_number_id
CREATE TABLE businesses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    phone_number_id VARCHAR(50) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    system_prompt TEXT,
    timezone VARCHAR(100) DEFAULT 'Africa/Lagos',
    business_hours JSONB DEFAULT '{}', -- e.g., {mon: ["09:00-17:00"], ...}
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_business_phone_number_id ON businesses(phone_number_id);
