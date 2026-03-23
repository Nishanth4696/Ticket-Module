# Ticketservice Architecture

## Multi-Channel Support Architecture

This service now supports multiple communication channels (WhatsApp, Email, Web, etc.) with a clean separation of concerns.

## Folder Structure

```
ticketservice/src/
├── infrastructure/          # External service adapters (API boundaries)
│   ├── whatsapp-api.adapter.js       # WhatsApp Business API client
│   ├── openai-api.adapter.js         # OpenAI chat & embeddings API
│   └── azure-blob-storage.adapter.js # Azure Blob Storage client
│
├── shared/                  # Cross-cutting utilities (channel-agnostic)
│   ├── logger.js                     # Pino logger instance
│   ├── sanitise.util.js              # Input sanitization
│   └── generate-ticket-id.util.js    # Ticket ID generation
│
├── services/                # Business logic (channel-agnostic core)
│   ├── intent-classification.service.js   # LLM-based intent classification
│   ├── rag.service.js                     # RAG retrieval (analytics/policy/error)
│   ├── llm-conversation.service.js        # LLM clarification conversation
│   ├── ticket-creation.service.js         # Ticket creation with retry logic
│   ├── whatsapp-input-validator.service.js # Input validation rules
│   ├── whatsapp-webhook.service.js        # WhatsApp flow orchestrator
│   └── download-whatsapp-media.js         # WhatsApp media downloader
│
├── models/                  # Data access layer (channel-agnostic)
│   ├── ticket.model.js               # Ticket CRUD operations
│   └── knowledge-base.model.js       # RAG vector search queries
│
├── controllers/             # HTTP request handlers (channel-specific)
│   ├── whatsapp.controller.js        # WhatsApp webhook endpoint
│   └── ticket.controller.js          # Ticket REST API
│
├── routes/                  # API routes
│   ├── whatsapp.routes.js            # POST /api/whatsapp/webhook
│   └── ticket.routes.js              # Ticket CRUD endpoints
│
├── middleware/              # Request validation/authentication
│   └── error.middleware.js           # Global error handler
│
├── config/                  # Configuration
│   ├── config.js                     # Environment variables
│   └── db.js                         # PostgreSQL connection pool
│
└── errors/                  # Custom error classes
    └── app.error.js                  # AppError class
```

---

## Architecture Principles

### 1. **Hexagonal Architecture (Ports & Adapters)**

```
┌─────────────────────────────────────────────────────────────┐
│  Infrastructure (Adapters)                                  │
│  WhatsApp API | Email SMTP | OpenAI | Azure Blob           │
└──────────────────────┬──────────────────────────────────────┘
                       │
┌──────────────────────▼──────────────────────────────────────┐
│  Controllers (HTTP Boundary)                                │
│  whatsapp.controller.js | email.controller.js              │
└──────────────────────┬──────────────────────────────────────┘
                       │
┌──────────────────────▼──────────────────────────────────────┐
│  Services (Channel-Agnostic Core)                           │
│  • Intent Classification                                    │
│  • RAG Retrieval (Analytics/Policy/Error)                   │
│  • LLM Conversation                                         │
│  • Ticket Creation                                          │
└──────────────────────┬──────────────────────────────────────┘
                       │
┌──────────────────────▼──────────────────────────────────────┐
│  Models (Data Access)                                       │
│  ticket.model.js | knowledge-base.model.js                  │
└─────────────────────────────────────────────────────────────┘
```

### 2. **Channel Independence**

The core business logic (`services/`) is **100% channel-agnostic**:

- ✅ `intent-classification.service.js` - works with any text input
- ✅ `rag.service.js` - retrieves context regardless of source
- ✅ `llm-conversation.service.js` - generates responses for any channel
- ✅ `ticket-creation.service.js` - creates tickets from any channel

**Channel-specific code lives only in:**

- `infrastructure/` (API clients)
- `controllers/` (request/response handling)
- `services/*-webhook.service.js` (flow orchestrators)

### 3. **Three-Path Intent Routing**

```
User Query → Intent Classification
                    │
        ┌───────────┼───────────┐
        ▼           ▼           ▼
    Analytics    Policy      Error
        │           │           │
   SQL Query    Knowledge    Ticket
   (Future)       Base       Creation
```

---

## Multi-Channel Flow Examples

### **WhatsApp Flow**

```
1. User sends message → WhatsApp webhook
2. whatsapp.controller.js parses payload
3. whatsapp-webhook.service.js orchestrates flow
4. Calls intent-classification.service.js
5. Calls rag.service.js for context
6. Calls llm-conversation.service.js for clarification
7. Calls ticket-creation.service.js
8. Infrastructure/whatsapp-api.adapter.js sends reply
```

### **Email Flow (Future)**

```
1. Inbound email → Email webhook (SendGrid/Mailgun)
2. email.controller.js parses payload
3. email-webhook.service.js orchestrates flow
4. Calls SAME services (intent, RAG, LLM, ticket creation)
5. Infrastructure/email-client.adapter.js sends reply
```

**Key insight:** Steps 4 are identical — only controllers and infrastructure adapters change.

---

## Database Schema Changes

### New `channel` Column

```sql
-- Migration: ticketservice/database/migrations/add-channel-column.sql
ALTER TABLE tickets
ADD COLUMN channel VARCHAR(20) DEFAULT 'whatsapp' NOT NULL;

ALTER TABLE tickets
ADD CONSTRAINT tickets_channel_check
CHECK (channel IN ('whatsapp', 'email', 'web', 'api', 'phone'));
```

**Usage:**

```javascript
await createTicket({
  ticketId: "ACME-WEB-42",
  projectName: "Web App",
  issueDescription: "Payment failing",
  channel: "whatsapp", // ← Tracks source channel
  status: "OPEN",
});
```

---

## Adding a New Channel (e.g., Email)

### Step 1: Create Infrastructure Adapter

```javascript
// infrastructure/email-client.adapter.js
export const sendEmail = async (to, subject, body) => {
  // SMTP logic using nodemailer
};
```

### Step 2: Create Controller

```javascript
// controllers/email.controller.js
export const handleInboundEmail = async (req, res) => {
  const { from, subject, body, attachments } = parseEmailWebhook(req.body);
  // Parse email-specific payload
};
```

### Step 3: Create Orchestrator Service

```javascript
// services/email-webhook.service.js
export const processInboundEmail = async (emailData) => {
  // 1. Classify intent
  const { intent } = await classifyIntent(emailData.body);

  // 2. Retrieve RAG context
  const context = await retrieveRagContext(emailData.body, intent);

  // 3. Generate response (same LLM service!)
  const response = await generateClarificationQuestion(context, [], emailData.body);

  // 4. Create ticket
  await createTicketFromSession({ ...emailData, channel: "email" });

  // 5. Send reply via email adapter
  await sendEmail(emailData.from, "Re: " + emailData.subject, response);
};
```

### Step 4: Add Route

```javascript
// routes/email.routes.js
router.post("/inbound", emailController.handleInboundEmail);
```

**That's it!** No changes needed to core services (intent, RAG, LLM, ticket creation).

---

## Testing Strategy

### Unit Tests (Isolated)

- `services/*.test.js` - Test business logic with mocked dependencies
- `models/*.test.js` - Test DB queries with test database

### Integration Tests (End-to-End)

- `tests/integration/whatsapp-flow.test.js` - Full WhatsApp webhook → ticket creation
- `tests/integration/email-flow.test.js` - Full email → ticket creation (future)

### Key Test Principles

- ✅ Services are channel-agnostic (test with plain objects)
- ✅ Infrastructure adapters are mocked (avoid real API calls)
- ✅ Controllers test payload parsing only

---

## Environment Variables

```bash
# OpenAI (Infrastructure)
OPENAI_API_KEY=sk-...
OPENAI_CHAT_MODEL=gpt-4o-mini
OPENAI_EMBEDDING_MODEL=text-embedding-3-small

# WhatsApp (Infrastructure)
WHATSAPP_ACCESS_TOKEN=...
WHATSAPP_PHONE_NUMBER_ID=...
WHATSAPP_VERIFY_TOKEN=...

# Azure Blob Storage (Infrastructure)
AZURE_STORAGE_CONNECTION_STRING=...
AZURE_STORAGE_CONTAINER_NAME=ticket-attachments

# Database
DATABASE_URL=postgresql://user:pass@localhost:5432/ticketdb
```

---

## Migration Checklist

- [x] Create `infrastructure/` folder
- [x] Create `shared/` folder
- [x] Move `logger.js` → `shared/logger.js`
- [x] Move `openai.util.js` → `infrastructure/openai-api.adapter.js`
- [x] Move `azure-blob.util.js` → `infrastructure/azure-blob-storage.adapter.js`
- [x] Move `whatsapp-window.service.js` → `infrastructure/whatsapp-api.adapter.js`
- [x] Move `sanitise.util.js` → `shared/sanitise.util.js`
- [x] Move `generate-ticket-id.js` → `shared/generate-ticket-id.util.js`
- [x] Update all import paths across codebase
- [x] Add `channel` column to tickets table
- [x] Update ticket.model.js to support channel field
- [x] Update ticket-creation.service.js to set channel="whatsapp"
- [x] Run ESLint (0 errors)
- [ ] Run database migration (add-channel-column.sql)
- [ ] Deploy to staging
- [ ] Verify WhatsApp flow still works
- [ ] Create email flow (future)

---

## Summary

This refactoring achieves:

1. ✅ **Multi-channel support** - Easy to add Email, Web, SMS, etc.
2. ✅ **Clean separation of concerns** - Infrastructure ≠ Business Logic
3. ✅ **Testability** - Services are pure functions (no side effects)
4. ✅ **Maintainability** - Changes to one channel don't affect others
5. ✅ **Scalability** - Shared services reduce duplication

**Next Steps:**

1. Run migration: `psql -d ticketdb -f ticketservice/database/migrations/add-channel-column.sql`
2. Test WhatsApp flow end-to-end
3. Implement email flow when ready (reuse 90% of existing code)
