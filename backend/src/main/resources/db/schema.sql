-- BROCODE Digital – PostgreSQL Schema
CREATE TABLE IF NOT EXISTS inquiries (
    id              BIGSERIAL PRIMARY KEY,
    full_name       VARCHAR(120) NOT NULL,
    company_name    VARCHAR(150),
    email           VARCHAR(160) NOT NULL,
    phone           VARCHAR(30)  NOT NULL,
    service         VARCHAR(80)  NOT NULL,
    budget          VARCHAR(80)  NOT NULL,
    description     TEXT         NOT NULL,
    status          VARCHAR(30)  NOT NULL DEFAULT 'NEW',
    created_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_inquiries_created_at ON inquiries (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_inquiries_status ON inquiries (status);
