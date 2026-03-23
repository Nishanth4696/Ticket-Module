/**
 * @module Infrastructure.Models.KnowledgeBaseModel
 * @description Data access layer for RAG retrieval. Executes parameterised
 * pgvector similarity searches against the tickets and knowledge_base tables.
 * Layer: infrastructure/models. Depends on Config.DB.
 * Used by Services.RagService.
 */

import { getPool } from "../config/db.js";

/**
 * @typedef {Object} SimilarTicket
 * @property {string} project_name Project the ticket belongs to.
 * @property {string} issue_description Original issue text from the ticket.
 * @property {string} status Final status of the ticket (e.g. CLOSED).
 * @property {number} similarity Cosine similarity score (0–1).
 */

/**
 * @typedef {Object} SimilarKnowledgeEntry
 * @property {string} content Knowledge base article or FAQ text.
 * @property {string|null} source Source label (e.g. "faq", "runbook").
 * @property {number} similarity Cosine similarity score (0–1).
 */

/**
 * Retrieves the top similar tickets from the tickets table using pgvector
 * cosine similarity. Only returns rows whose embedding column is populated
 * and whose similarity meets the minimum threshold.
 *
 * @function findSimilarTickets
 * @name findSimilarTickets
 * @memberof module:Infrastructure.Models.KnowledgeBaseModel
 * @async
 * @param {number[]} embedding Query vector (1536 dimensions) from the embedding model.
 * @param {number} threshold Minimum cosine similarity (0–1). Rows below this are excluded.
 * @param {number} limit Maximum number of rows to return.
 * @returns {Promise<SimilarTicket[]>} Array of similar ticket rows ordered by similarity descending.
 */
export const findSimilarTickets = async (embedding, threshold, limit) => {
  const pool = getPool();

  const query = `
    SELECT
      project_name,
      issue_description,
      status,
      1 - (embedding <=> $1::vector) AS similarity
    FROM tickets
    WHERE
      embedding IS NOT NULL
      AND 1 - (embedding <=> $1::vector) >= $2
    ORDER BY similarity DESC
    LIMIT $3
  `;

  const values = [`[${embedding.join(",")}]`, threshold, limit];

  const result = await pool.query(query, values);
  return result.rows;
};

/**
 * Retrieves the top similar entries from the knowledge_base table using
 * pgvector cosine similarity. Only returns rows whose similarity meets the
 * minimum threshold.
 *
 * @function findSimilarKnowledgeEntries
 * @name findSimilarKnowledgeEntries
 * @memberof module:Infrastructure.Models.KnowledgeBaseModel
 * @async
 * @param {number[]} embedding Query vector (1536 dimensions) from the embedding model.
 * @param {number} threshold Minimum cosine similarity (0–1). Rows below this are excluded.
 * @param {number} limit Maximum number of rows to return.
 * @returns {Promise<SimilarKnowledgeEntry[]>} Array of knowledge base rows ordered by similarity descending.
 */
export const findSimilarKnowledgeEntries = async (embedding, threshold, limit) => {
  const pool = getPool();

  const query = `
    SELECT
      content,
      source,
      1 - (embedding <=> $1::vector) AS similarity
    FROM knowledge_base
    WHERE
      embedding IS NOT NULL
      AND 1 - (embedding <=> $1::vector) >= $2
    ORDER BY similarity DESC
    LIMIT $3
  `;

  const values = [`[${embedding.join(",")}]`, threshold, limit];

  const result = await pool.query(query, values);
  return result.rows;
};

/**
 * Saves ticket embedding to knowledge_base table for RAG retrieval.
 * Inserts ticket content and embedding vector for future similarity search.
 * Called asynchronously after ticket creation — never blocks the ticket write.
 *
 * @function saveTicketEmbedding
 * @name saveTicketEmbedding
 * @memberof module:Infrastructure.Models.KnowledgeBaseModel
 * @async
 * @param {string} ticketId The ticket_id value to reference in metadata.
 * @param {number[]} embedding Embedding vector (1536 dimensions) to store.
 * @param {string} content The full ticket content (project_name + issue_description).
 * @param {object} [metadata={}] Additional metadata (status, created_at, etc.).
 * @returns {Promise<void>}
 */
export const saveTicketEmbedding = async (ticketId, embedding, content, metadata = {}) => {
  const pool = getPool();

  const query = `
    INSERT INTO knowledge_base (content, embedding, source, metadata)
    VALUES ($1, $2::vector, $3, $4)
  `;

  const enrichedMetadata = {
    ticket_id: ticketId,
    ...metadata,
  };

  const values = [
    content,
    `[${embedding.join(",")}]`,
    "past_ticket",
    JSON.stringify(enrichedMetadata),
  ];

  await pool.query(query, values);
};
