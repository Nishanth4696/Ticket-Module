CREATE TABLE IF NOT EXISTS users (
  id BIGSERIAL PRIMARY KEY,
  userid VARCHAR(50) UNIQUE NOT NULL,
  company_name VARCHAR(100) NOT NULL,
  user_name VARCHAR(100),
  email VARCHAR(150) UNIQUE NOT NULL,
  country_code VARCHAR(10),
  phone VARCHAR(20),
  password_hash VARCHAR(255) NOT NULL,
  role VARCHAR(50) NOT NULL DEFAULT 'user',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_phone ON users(phone);
