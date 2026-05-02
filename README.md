# Invoice Processing System 🚀

A full-stack invoice processing application that accepts PDF and image uploads, extracts structured data using AI, and surfaces everything through a clean React UI with an integrated active AI assistant.

## 🏗 Architectural Approach (My Approach)

This project implements a robust architecture for real-time document processing.

```mermaid
flowchart LR
    Browser["React UI\n(Vite + Tailwind)"]

    subgraph API ["invoice-processing-api (Express)"]
        REST["REST Routes\n/invoices\n/chat"]
        Worker["Background Worker\n(polling loop)"]
    end

    DB[("SQLite\n(Prisma)")]
    Gemini["Google Gemini API"]

    Browser -- "POST /invoices\nGET /invoices\nPATCH /retry\nPOST /chat" --> REST
    REST -- "Read / Write" --> DB
    Worker -- "Poll every 3s" --> DB
    Worker -- "Base64 file + prompt" --> Gemini
    Gemini -- "JSON response" --> Worker
    REST -- "Tool calls" --> Gemini
```

### Key Decisions:
- **Clean Architecture**: Clear separation of layers (API, Worker, UI) for predictability and scalability.
- **Express + TypeScript**: Minimal friction and high type safety across all business logic.
- **Prisma + SQLite**: Secure data handling with zero infrastructure overhead (Zero-config).
- **Polling Worker**: Efficient task queue implementation without external dependencies like Redis (perfect for MVP).
- **Active AI (Function Calling)**: Leveraging Google Gemini API allows the assistant to not only answer questions but also change system state (e.g., retrying processing).

## 🤖 AI Tooling & Methodology

The project was developed in close collaboration with **Antigravity** (AI coding assistant by Google DeepMind).

*   **Scaffolding**: AI created the skeleton for all components (REST API, Worker, Chat Panel) based on the specs.
*   **Source Code**: All code was generated or edited by AI under human supervision.
*   **Self-Correction**: AI independently fixed TypeScript errors and architectural inconsistencies during development.
*   **Decision Making**: AI proposed and justified the choice of technology stack (Polling vs BullMQ, etc.).

> [!NOTE]
> All design artifacts (prompts, specifications) are saved in the `/artifacts` folder.

## ⏳ Future Improvements

1. **Scalability**: Replace Polling with BullMQ + Redis for concurrent processing.
2. **Storage**: Move uploaded files from `uploads/` to S3 for horizontal scaling of the API.
3. **Observability**: Add detailed logging and monitoring for AI request states.
4. **Auth**: JWT authentication for scoping invoice access.
5. **Streaming UI**: Stream responses from Gemini for near-instant chat feedback.

## 🛠 Setup & Testing

### Requirements
- Node.js v18+
- npm v9+

### 1. Backend
```bash
cd invoice-processing-api
cp .env.example .env
# Set GOOGLE_API_KEY in .env
npm install
npx prisma migrate dev
npm run dev
```

### 2. Frontend
```bash
cd invoice-processing-ui
npm install
npm run dev
```

### Testing
Example requests to verify functionality:
```bash
# Upload
curl -X POST http://localhost:3000/invoices -F "file=@./test-samples/invoice-catering.jpg"
# Chat
curl -X POST http://localhost:3000/chat -H "Content-Type: application/json" -d '{"messages": [{"role": "user", "content": "Show my recent invoices"}]}'
```
