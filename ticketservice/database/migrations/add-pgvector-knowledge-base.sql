-- Migration: add-pgvector-knowledge-base
-- Purpose:   Enable pgvector extension, create knowledge_base table,
--            and add embedding column to tickets for RAG retrieval.
-- Branch:    feature/llm-rag-whatsapp-clarification-bot
-- Date:      2026-03-11
--
-- Index strategy: hnsw (not ivfflat) — hnsw works correctly on empty tables
-- and requires no training data. ivfflat needs sufficient rows to build
-- meaningful cluster lists and will underperform on a freshly created table.

-- ─────────────────────────────────────────
-- 1. Enable pgvector extension
-- ─────────────────────────────────────────
CREATE EXTENSION IF NOT EXISTS vector;

-- ─────────────────────────────────────────
-- 2. Knowledge base table
--    Stores FAQ articles, runbooks, and any
--    curated support documents for RAG retrieval.
-- ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS knowledge_base (
  id         BIGSERIAL PRIMARY KEY,
  content    TEXT        NOT NULL,
  embedding  vector(1536),                        -- text-embedding-3-small output dimension
  source     VARCHAR(100),                        -- e.g. 'faq', 'runbook', 'past_ticket'
  metadata   JSONB       NOT NULL DEFAULT '{}'::JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- hnsw index for approximate nearest-neighbour search (cosine distance)
CREATE INDEX IF NOT EXISTS idx_knowledge_base_embedding
  ON knowledge_base
  USING hnsw (embedding vector_cosine_ops);

-- ─────────────────────────────────────────
-- 3. Add embedding column to tickets table
--    Populated asynchronously after ticket
--    creation — never blocks ticket writes.
-- ─────────────────────────────────────────
ALTER TABLE tickets
  ADD COLUMN IF NOT EXISTS embedding vector(1536);

-- hnsw index on tickets for similarity retrieval during RAG
CREATE INDEX IF NOT EXISTS idx_tickets_embedding
  ON tickets
  USING hnsw (embedding vector_cosine_ops);
