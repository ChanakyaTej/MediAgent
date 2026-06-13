# 🏥 MediAgent — AI-Powered Medical Report Analyzer

MediAgent is a web application that allows users to upload medical reports (PDF or image),
extracts report contents using OCR, analyzes them with a local LLM, and provides
patient-friendly explanations with highlighted abnormal values and suggested next steps.

---

## ✨ Features

- **📄 Upload Medical Reports** — PDF, PNG, JPG, JPEG
- **🔍 OCR Extraction** — Automatic text extraction with scanned-document fallback
- **🤖 AI Analysis** — Local LLM-powered medical report interpretation
- **📊 Dashboard** — Report summary, abnormal values, plain-English explanation
- **📁 Upload History** — Browse and manage all past reports
- **📱 Responsive UI** — Works on desktop, tablet, and mobile

---

## 🏗️ Tech Stack

| Layer    | Technology                                           |
|----------|------------------------------------------------------|
| Frontend | React 18, Vite, Tailwind CSS, React Router, Axios   |
| Backend  | FastAPI, Python 3.11+, SQLAlchemy, Pydantic          |
| Database | SQLite                                               |
| OCR      | pdfplumber, pytesseract (Tesseract OCR)              |
| LLM      | Ollama (local, configurable model)                   |

---

## 📁 Project Structure

```
mediagent/
├── frontend/                # React + Vite frontend
│   ├── src/
│   │   ├── api/             # Axios client & API helpers
│   │   ├── components/      # Reusable UI components
│   │   └── pages/           # Route pages
│   └── package.json
├── backend/                 # FastAPI backend
│   ├── app/
│   │   ├── api/             # Route handlers
│   │   ├── core/            # Config & logging
│   │   ├── database/        # DB engine & session
│   │   ├── models/          # SQLAlchemy models
│   │   ├── schemas/         # Pydantic schemas
│   │   ├── services/        # OCR, LLM, Report services
│   │   └── utils/           # File utilities
│   ├── tests/               # API tests
│   ├── main.py              # App entry point
│   └── requirements.txt
├── docker/                  # Docker & Compose configs
├── docs/                    # Architecture documentation
├── .env.example             # Environment variable template
└── README.md
```

---

## 🚀 Quick Start (Local Development)

### Prerequisites

- **Python 3.11+**
- **Node.js 18+**
- **Tesseract OCR** — [Install Guide](https://github.com/tesseract-ocr/tesseract#installing-tesseract)
  - Windows: `choco install tesseract` or download from [UB-Mannheim](https://github.com/UB-Mannheim/tesseract/wiki)
  - macOS: `brew install tesseract`
  - Linux: `sudo apt install tesseract-ocr`
- **Ollama** — [Install Guide](https://ollama.com/download)

### 1. Clone & Configure

```bash
cd mediagent
cp .env.example .env
# Edit .env if needed (model name, ports, etc.)
```

### 2. Start Ollama

```bash
ollama serve
ollama pull qwen3:14b    # or your preferred model
```

### 3. Start Backend

```bash
cd backend
python -m venv venv
# Windows:
venv\Scripts\activate
# macOS/Linux:
source venv/bin/activate

pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

The API will be available at `http://localhost:8000`.
API docs at `http://localhost:8000/docs`.

### 4. Start Frontend

```bash
cd frontend
npm install
npm run dev
```

The app will be available at `http://localhost:5173`.

---

## 🐳 Docker (Full Stack)

```bash
cd docker
docker compose up --build
```

| Service  | URL                      |
|----------|--------------------------|
| Frontend | http://localhost:3000     |
| Backend  | http://localhost:8000     |
| Ollama   | http://localhost:11434    |

---

## 🔌 API Endpoints

| Method | Endpoint            | Description               |
|--------|---------------------|---------------------------|
| POST   | `/api/upload`       | Upload a medical report   |
| GET    | `/api/reports`      | List all reports          |
| GET    | `/api/report/{id}`  | Get report details        |
| DELETE | `/api/report/{id}`  | Delete a report           |

---

## ⚙️ Environment Variables

| Variable           | Default                     | Description                  |
|--------------------|-----------------------------|------------------------------|
| `OLLAMA_URL`       | `http://localhost:11434`    | Ollama API endpoint          |
| `OLLAMA_MODEL`     | `qwen3:14b`                | LLM model name               |
| `DATABASE_URL`     | `sqlite:///./mediagent.db`  | SQLite database path         |
| `UPLOAD_DIR`       | `./uploads`                 | Uploaded files directory     |
| `MAX_FILE_SIZE_MB` | `20`                        | Maximum upload file size     |
| `LOG_LEVEL`        | `INFO`                      | Logging verbosity            |

---

## 🧪 Running Tests

```bash
cd backend
pip install pytest httpx
pytest tests/ -v
```

---

## 📖 Documentation

- [Architecture Overview](docs/ARCHITECTURE.md)

---

## 📝 License

This project is for educational and personal use. Not intended for clinical decision-making.
Always consult a qualified healthcare professional for medical advice.
