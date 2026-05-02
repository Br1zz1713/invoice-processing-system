# Invoice Processing System API

A REST API for an Invoice Processing System built with Node.js, Express, TypeScript, and Prisma (SQLite).

## Requirements

- Node.js (v18+)
- npm

## Setup

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Environment Variables**
   Create a `.env` file based on `.env.example`:
   ```bash
   cp .env.example .env
   ```

3. **Database Setup**
   The project uses SQLite for local development. Initialize the database by running:
   ```bash
   npx prisma db push
   ```
   Or if you want to run the existing migrations:
   ```bash
   npx prisma migrate dev
   ```

4. **Start the Development Server**
   ```bash
   npm run dev
   ```
   The server will start on `http://localhost:3000`. The background worker will also start automatically and poll for uploaded invoices.

## API Endpoints

### 1. Upload Invoice
- **URL**: `POST /invoices`
- **Content-Type**: `multipart/form-data`
- **Body**: `file` (PDF, JPEG, PNG, max 10MB)

### 2. List Invoices
- **URL**: `GET /invoices`
- **Response**: Array of all invoices, sorted by creation date (newest first).

### 3. Get Invoice Details
- **URL**: `GET /invoices/:id`
- **Response**: Single invoice details including extracted data.

### 4. Retry Failed Invoice
- **URL**: `PATCH /invoices/:id/retry`
- **Response**: Re-queues a failed invoice for processing.

## Background Worker
The worker is implemented as a simple polling loop in `src/worker/index.ts`. It continuously checks the database for invoices with the `uploaded` status, simulates processing (and occasionally fails to demonstrate the retry feature), and updates the status to `completed` or `failed`.
