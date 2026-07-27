# Production data integration contract

## Approved data path

```text
WhatsApp / n8n workflow
        ↓
Authenticated server-side API
        ↓
Supabase tables with validated Workspace mapping
        ↓
SuperChat Client Dashboard
```

The browser is read-oriented. It uses only the Supabase Project URL and Publishable Key. Production automation must never write with the Publishable Key.

## Server-side requirements

The future writer may be a Supabase Edge Function, Cloudflare Worker or another controlled backend. It must provide:

- Server-side secrets stored outside frontend bundles
- Request authentication and authorization
- A trusted mapping from the source account/phone number to `workspace_id`
- Schema validation and field length limits
- Rate limiting
- Idempotency keys for retried events
- Structured audit logs
- Safe error handling without leaking credentials

Never trust a browser- or webhook-supplied `workspace_id` without resolving it against a server-controlled mapping.

## Table event mapping

### `contacts`

Upsert when a new external customer is identified. Store only a safe external identifier, display name where allowed, and a masked phone representation for the dashboard.

### `conversations`

Upsert the current conversation state, last message summary, current flow/step and last message time. Link to a contact and the server-resolved Workspace.

### `bookings`

Create or update only after validating service, date, time, status and Workspace ownership. Use an idempotency key in server metadata to avoid duplicate bookings.

### `handover_events`

Create when a complaint, explicit human request, exception or configured business rule needs a person. Validate priority and status.

### `connections`

Update safe health fields only: provider, status, last sync time and a non-sensitive display message. Never write tokens, webhooks, credential payloads or refresh tokens to this table.

### `activity_logs`

Append a concise event after successful server-side processing. Metadata must be allowlisted and must not contain credentials, full phone numbers or message payloads that are not needed by the client.

## Not connected in V1

- n8n executions
- WhatsApp or Meta credentials
- Telegram Bot Token
- Google credentials or refresh tokens
- Production webhooks
- Live server-side ingestion API
