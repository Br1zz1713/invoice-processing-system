# Invoice Processing System 🚀

An advanced, production-ready Full-Stack Invoice Processing application designed to automatically parse, classify, and extract structured data from PDF invoices and receipt images using **Google Gemini 1.5 Flash (Medium)**. The application features an interactive AI assistant chat that allows users to ask complex questions, verify calculations, and trigger actions on specific documents in real time.

This project was built to demonstrate a highly responsive, modern document management workflow using asynchronous job orchestration.

---

## 🏗 Architectural Architecture & Flow

The system employs a clean, layered architecture consisting of a React-based frontend client, a REST API server built with Express.js, and an asynchronous background worker task loop to handle long-running document analysis tasks without blocking web requests.

```mermaid
flowchart TD
    Browser["React Client (Vite + Tailwind)"]
    
    subgraph Server ["Full-Stack App Layer"]
        API["Express REST API"]
        Worker["Background Polling Worker"]
        DB[("SQLite Database (Prisma)")]
    end
    
    Gemini["Google Gemini 1.5 API"]
    
    Browser -->|1. Upload PDF/Image| API
    API -->|2. Save Metadata & Status: PENDING| DB
    API -->|3. Return Receipt / UI updates| Browser
    
    Worker -->|4. Fetch next PENDING invoice| DB
    Worker -->|5. Send document file + system prompt| Gemini
    Gemini -->|6. Return Structured JSON payload| Worker
    Worker -->|7. Parse & save structured invoice items| DB
    
    Browser -->|8. Conversational Chat over context| API
    API -->|9. Tool Call / Context retrieval| Gemini
    
    style Browser fill:#1e293b,stroke:#38bdf8,stroke-width:2px,color:#fff
    style Server fill:#0f172a,stroke:#475569,stroke-width:1px,color:#fff
    style Gemini fill:#1e1b4b,stroke:#818cf8,stroke-width:2px,color:#fff
```

### Key Design Patterns & Engineering Decisions
* **Asynchronous Polling Queue**: Instead of using heavy message brokers like RabbitMQ or BullMQ (which require Redis), the system implements a lightweight, robust background worker poll loop directly over the SQLite database. It checks for `PENDING` invoices every 3 seconds, handles execution states, error retries, and records execution logs.
* **Type-Safe Data Flow**: Powered by **TypeScript** on both front-end and back-end, with **Prisma ORM** ensuring schema integrity, and **Zod** schema validation enforcing API payloads and Gemini's JSON return structure.
* **Context-Aware Document Chat**: The chat assistant utilizes function calling / tool definitions, enabling it to retrieve invoice details from the database and perform operations (such as re-triggering failed extraction pipelines).

---

## ⚙️ Core Technology Stack

* **Frontend**: React 18, TypeScript, Tailwind CSS, Lucide React (Icons), React Hot Toast (Notifications), React Router DOM, Vite (Bundler).
* **Backend**: Node.js, Express.js, Multer (multipart file uploading), TypeScript.
* **Database & ORM**: SQLite, Prisma ORM (for schema migrations and type-safe database queries).
* **AI Engine**: `@google/generative-ai` SDK integration with Gemini API (utilizing structure JSON outputs and tool schemas).

---

## 📂 Codebase Organization

The repository is structured as a monorepo containing two main workspace directories:

```text
├── invoice-processing-api/        # Express.js REST API & Background Worker
│   ├── prisma/                    # Database models and migration configurations
│   ├── src/
│   │   ├── controllers/           # Route controller methods (Invoice, Chat)
│   │   ├── services/              # Gemini integration and Document Extraction logic
│   │   ├── worker/                # Background polling task handler loop
│   │   └── index.ts               # Server bootstrap entrypoint
│   └── uploads/                   # Local file storage directory for PDFs/receipts
│
└── invoice-processing-ui/         # React client SPA application (Vite-powered)
    ├── src/
    │   ├── components/            # UI components (Chat panel, Uploader, Dashboard)
    │   ├── hooks/                 # Reusable React hooks
    │   ├── App.tsx                # Main view layout orchestration
    │   └── main.tsx               # Client entrypoint script
```

---

## 🚀 Installation & Local Launch

### Prerequisites
* Node.js v18.x or higher
* npm v9.x or higher
* A valid Google Gemini API Key

### 1. Backend Server Setup
1. Navigate to the API folder:
   ```bash
   cd invoice-processing-api
   ```
2. Copy the environment template:
   ```bash
   cp .env.example .env
   ```
3. Open the `.env` file and insert your Google Gemini API key:
   ```env
   GOOGLE_API_KEY="your-gemini-api-key-here"
   PORT=3000
   ```
4. Install backend dependencies:
   ```bash
   npm install
   ```
5. Run the Prisma database migrations to initialize SQLite:
   ```bash
   npx prisma migrate dev
   ```
6. Start the API server and the background polling worker in development mode:
   ```bash
   npm run dev
   ```
   The backend server will run at `http://localhost:3000`.

### 2. Frontend Client Setup
1. Open a new terminal window and navigate to the UI folder:
   ```bash
   cd invoice-processing-ui
   ```
2. Install client dependencies:
   ```bash
   npm install
   ```
3. Start the Vite development server:
   ```bash
   npm run dev
   ```
4. Open the local link (usually `http://localhost:5173`) in your web browser.

---

## 🛠 Verifying Functionality via Terminal

To test the APIs directly without using the UI frontend:

### 1. Upload a Test Invoice Document (Image or PDF)
```bash
curl -X POST http://localhost:3000/invoices \
  -F "file=@./test-samples/invoice-catering.jpg"
```

### 2. Check Processing Status & Metadata
```bash
curl http://localhost:3000/invoices
```

### 3. Ask the Chat Assistant questions about invoices
```bash
curl -X POST http://localhost:3000/chat \
  -H "Content-Type: application/json" \
  -d '{"messages": [{"role": "user", "content": "How much did we spend on catering last week?"}]}'
```

---

## 📄 License

This software is released under the MIT License.
