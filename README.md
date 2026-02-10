# Shopify AI Email Support Backend (Express + TypeScript)

Backend service that receives customer emails, enriches data with Shopify orders, generates AI replies in Italian using OpenAI, and decides between automatic response and escalation.

## Features

- **POST `/webhook/email`**: receives incoming email payloads (e.g., from Gmail webhook), validates signature, queues processing.
- **POST `/send-reply`**: internal endpoint to send a manual reply via Gmail API.
- **GET `/shopify/orders/:email`**: searches orders by customer email via Shopify Admin API.
- Regex-based extraction of potential order IDs from the message.
- OpenAI chat completion prompt with business logic:
  - If output is exactly `ESCALATION`, forwards email to merchant.
  - Otherwise, sends generated response to customer.
- SQLite logging for each processed email:
  - incoming text
  - AI response
  - decision
  - Shopify order details

## Project Structure

```txt
src/
  app.ts
  server.ts
  config/
  db/
  middleware/
  routes/
  services/
  types/
  utils/
tests/
.env.example
```

## Prerequisites

- Node.js 18+
- npm
- Shopify Admin API credentials
- OpenAI API key
- Gmail OAuth credentials

## Setup

1. Install dependencies:

```bash
npm install
```

2. Configure environment:

```bash
cp .env.example .env
```

Fill all required variables.

3. Run in development:

```bash
npm run dev
```

4. Build and start production:

```bash
npm run build
npm start
```

## API Endpoints

### POST `/webhook/email`

Headers:
- `x-webhook-signature`: HMAC SHA256 hex digest of raw JSON body signed with `WEBHOOK_SHARED_SECRET`.

Body example:

```json
{
  "source": "gmail-webhook",
  "sender": "Mario Rossi <mario@example.com>",
  "subject": "Aggiornamento ordine",
  "text": "Ciao, dov'è il mio ordine #12345?",
  "threadId": "abc123"
}
```

Returns `202 {"status":"queued"}` if valid.

### POST `/send-reply`

```json
{
  "to": "customer@example.com",
  "subject": "Re: Richiesta",
  "body": "Grazie per averci scritto..."
}
```

### GET `/shopify/orders/:email`

Returns recent orders for the provided customer email.

## Decision Logic

1. Parse sender, subject, text.
2. Extract possible order ID.
3. Query Shopify by order ID or customer email.
4. Build prompt and call OpenAI (`gpt-4o-mini` by default).
5. If model output is exactly `ESCALATION`, forward to merchant.
6. Otherwise send AI response to customer in Italian.
7. Persist everything in SQLite.

## Testing

Run unit tests:

```bash
npm test
```

## Notes

- Keep all keys server-side only.
- Use HTTPS and a strict secret for webhook verification.
- For production queueing, replace `setImmediate` with a real queue (BullMQ/SQS/etc.).
