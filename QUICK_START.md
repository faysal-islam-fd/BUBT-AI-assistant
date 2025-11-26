# Quick Start Guide

Get up and running in 5 minutes!

## 1. Install Dependencies

**Backend:**
```bash
cd backend
npm install
```

**Frontend:**
```bash
cd frontend
npm install
```

**Note:** Frontend uses Vite (faster than Create React App)

## 2. Configure Backend

Create `backend/.env`:
```env
GEMINI_API_KEY=your_api_key_here
```

Get your API key: https://makersuite.google.com/app/apikey

## 3. Start Backend

```bash
cd backend
npm run dev
```

Should see: `🚀 Server running on http://localhost:5000`

## 4. Start Frontend

Open a new terminal:
```bash
cd frontend
npm start
```

Browser opens to: `http://localhost:3000`

## 5. Add a PDF

```bash
# Mac/Linux
curl -X POST http://localhost:5000/api/embed/embed-data \
  -F "pdf=@/path/to/university-document.pdf"

# Windows PowerShell
$form = @{pdf = Get-Item "C:\path\to\university-document.pdf"}
Invoke-RestMethod -Uri http://localhost:5000/api/embed/embed-data -Method Post -Form $form
```

## 6. Ask Questions!

Type your question in the chat and press Enter.

---

**That's it!** For detailed setup, see [SETUP_GUIDE.md](SETUP_GUIDE.md)

