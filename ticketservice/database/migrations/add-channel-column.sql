-- Migration: Add channel column to tickets table
-- Purpose: Support multi-channel ticket creation (WhatsApp, Email, Web, etc.)
-- Date: 2026-03-16

-- Add channel column with default value 'whatsapp' for backwards compatibility
ALTER TABLE tickets
ADD COLUMN IF NOT EXISTS channel VARCHAR(20) DEFAULT 'whatsapp' NOT NULL;

-- Add check constraint to ensure valid channel values
ALTER TABLE tickets
ADD CONSTRAINT tickets_channel_check
CHECK (channel IN ('whatsapp', 'email', 'web', 'api', 'phone'));

-- Create index for filtering by channel in analytics
CREATE INDEX IF NOT EXISTS idx_tickets_channel ON tickets(channel);

-- Add comment for documentation
COMMENT ON COLUMN tickets.channel IS 'Communication channel through which the ticket was created';
