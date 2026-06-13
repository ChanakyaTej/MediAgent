# MediAgent — System Architecture

## Overview

MediAgent is a full-stack medical report analysis platform. Users upload PDF or image
medical reports; the system extracts text via OCR, sends it to a local LLM (Ollama)
for analysis, and presents a patient-friendly breakdown.

## High-Level Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        Client (Browser)                     │
│  React 18 · Vite · Tailwind CSS · React Router · Axios     │
└──────────────────────────┬──────────────────────────────────┘
                           │  HTTP / REST
                           ▼
┌─────────────────────────────────────────────────────────────┐
│                     FastAPI Backend                          │
│                                                             │
│  ┌─────────┐   ┌────────────┐   ┌────────────┐             │
│  │   API   │──▶│  Services  │──▶│  Database   │             │
│  │ Routes  │   │            │   │  (SQLite)   │             │
│  └─────────┘   │ OCRService │   └────────────┘             │
│                │ LLMService │                               │
│                │ ReportSvc  │──▶  Ollama (local LLM)        │
│                └────────────┘                               │
└─────────────────────────────────────────────────────────────┘
```

## Component Breakdown

### Frontend

| Component           | Purpose                                       |
|---------------------|-----------------------------------------------|
| `HomePage`          | Landing page with feature overview             |
| `UploadPage`        | Drag-and-drop medical report upload            |
| `ReportDetailsPage` | Full AI analysis view with summary & abnormals |
| `HistoryPage`       | Paginated list of all uploaded reports          |

### Backend Services

| Service          | Responsibility                                                 |
|------------------|----------------------------------------------------------------|
| `OCRService`     | Text extraction from PDFs (pdfplumber) and images (pytesseract)|
| `LLMService`     | Sends extracted text to Ollama and parses structured JSON      |
| `ReportService`  | Orchestrates upload → OCR → LLM → DB persistence              |

### Data Flow

1. **Upload** — User drops a PDF/image → `POST /api/upload`
2. **Save** — File saved to `uploads/`, DB record created with `status=pending`
3. **Extract** — OCRService extracts text (pdfplumber → pytesseract fallback)
4. **Analyze** — LLMService sends text to Ollama, receives structured JSON
5. **Persist** — AI summary stored in DB, `status=completed`
6. **Display** — Frontend polls for status, renders summary when ready

### Database Schema

```
reports
├── id              INTEGER  PK AUTOINCREMENT
├── filename        TEXT     (stored filename with UUID)
├── original_filename TEXT   (user's original filename)
├── upload_date     DATETIME (UTC)
├── extracted_text  TEXT
├── ai_summary      TEXT     (JSON string)
├── status          TEXT     (pending|processing|completed|failed)
├── file_size       INTEGER
├── file_type       TEXT
└── error_message   TEXT
```

## Technology Choices

| Concern     | Choice         | Rationale                                    |
|-------------|----------------|----------------------------------------------|
| Frontend    | React + Vite   | Fast DX, modern tooling                      |
| Styling     | Tailwind CSS   | Utility-first, rapid UI development          |
| Backend     | FastAPI        | Async-native, auto-docs, Pydantic validation |
| Database    | SQLite         | Zero-config, perfect for MVP                 |
| OCR         | pdfplumber     | Best pure-Python PDF text extraction         |
| OCR images  | pytesseract    | Industry-standard OCR engine                 |
| LLM         | Ollama (local) | Privacy-preserving, no API keys needed       |
