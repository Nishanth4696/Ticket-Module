CREATE TABLE IF NOT EXISTS tickets (
  id BIGSERIAL PRIMARY KEY,
  ticket_id VARCHAR(50) UNIQUE NOT NULL,
  company_name VARCHAR(150) NOT NULL,
  project_name VARCHAR(150) NOT NULL,
  issue_description TEXT NOT NULL,
  attachment_urls TEXT[] DEFAULT ARRAY[]::TEXT[],
  created_user_number VARCHAR(20),
  created_user_email VARCHAR(150),
  status VARCHAR(50) NOT NULL DEFAULT 'open',
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_tickets_ticket_id ON tickets(ticket_id);
CREATE INDEX IF NOT EXISTS idx_tickets_company_name ON tickets(company_name);
CREATE INDEX IF NOT EXISTS idx_tickets_created_user_email ON tickets(created_user_email);
CREATE INDEX IF NOT EXISTS idx_tickets_created_user_number ON tickets(created_user_number);
CREATE INDEX IF NOT EXISTS idx_tickets_status ON tickets(status);
