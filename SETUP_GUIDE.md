# Setup Guide - University ChatBOT

## Step-by-Step Setup Instructions

### Step 1: Get Gemini API Key

1. Go to [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Sign in with your Google account
3. Click "Create API Key"
4. Copy your API key (you'll need it in Step 3)

### Step 2: Install Node.js

Make sure you have Node.js v18 or higher installed:
```bash
node --version
```

If not installed, download from [nodejs.org](https://nodejs.org/)

### Step 3: Backend Setup

1. Navigate to backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env` file:
```bash
# Windows (PowerShell)
New-Item -Path .env -ItemType File

# Mac/Linux
touch .env
```

4. Add your configuration to `.env`:
```env
PORT=5000
GEMINI_API_KEY=paste_your_api_key_here
VECTOR_DB_TYPE=faiss
FAISS_INDEX_PATH=./data/faiss_index
EMBEDDINGS_MODEL=text-embedding-004
LLM_MODEL=gemini-2.5-flash
```

5. Start the backend server:
```bash
npm run dev
```

You should see:
```
🚀 Server running on http://localhost:5000
📚 Vector store initialized with 0 vectors
```

### Step 4: Frontend Setup

1. Open a new terminal and navigate to frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. (Optional) Create `.env` file if you want to change API URL:
```env
VITE_API_URL=http://localhost:5000/api
```

4. Start the frontend:
```bash
npm run dev
```

The browser should automatically open to `http://localhost:3000`

### Step 5: Add Your First PDF

Before you can ask questions, you need to add university documents.

**Option A: Using curl (Mac/Linux/Git Bash)**
```bash
curl -X POST http://localhost:5000/api/embed/embed-data \
  -F "pdf=@/path/to/your/university-document.pdf"
```

**Option B: Using PowerShell (Windows)**
```powershell
$uri = "http://localhost:5000/api/embed/embed-data"
$form = @{
    pdf = Get-Item -Path "C:\path\to\your\university-document.pdf"
}
Invoke-RestMethod -Uri $uri -Method Post -Form $form
```

**Option C: Using the provided script**
```bash
# Mac/Linux
chmod +x backend/scripts/upload-pdf.sh
./backend/scripts/upload-pdf.sh /path/to/file.pdf

# Windows PowerShell
.\backend\scripts\upload-pdf.ps1 C:\path\to\file.pdf
```

**Option D: Using Postman**
1. Open Postman
2. Create a new POST request to `http://localhost:5000/api/embed/embed-data`
3. Go to Body → form-data
4. Add key `pdf` (type: File)
5. Select your PDF file
6. Click Send

### Step 6: Test the Chatbot

1. Go to `http://localhost:3000` in your browser
2. Type a question in the chat box
3. Press Enter or click Send
4. The bot will answer based on the PDFs you uploaded!

## Common Issues & Solutions

### Issue: "GEMINI_API_KEY is not defined"
**Solution**: Make sure your `.env` file in the `backend` directory has the correct API key.

### Issue: "Failed to generate embedding"
**Solution**: 
- Check your API key is correct
- Verify you have API quota available
- Try changing `EMBEDDINGS_MODEL` to `embedding-001` in `.env`

### Issue: "Cannot find module"
**Solution**: Run `npm install` in both backend and frontend directories.

### Issue: Port already in use
**Solution**: 
- Change `PORT` in backend `.env` to a different port (e.g., 5001)
- Update frontend `.env` to match: `REACT_APP_API_URL=http://localhost:5001/api`

### Issue: CORS errors
**Solution**: Make sure backend is running before starting frontend.

## Next Steps

1. **Add more PDFs**: Upload multiple university documents for better coverage
2. **Customize prompts**: Edit `backend/src/prompts/systemPrompt.ts` to change bot behavior
3. **Adjust chunk size**: Modify chunk size in `backend/src/routes/embed.ts` if needed
4. **Test different questions**: Try various questions to see how the RAG system performs

## Understanding the Flow

1. **Upload PDF** → Text extracted → Chunked → Embedded → Stored
2. **Ask Question** → Question embedded → Similar chunks found → Context built → Answer generated

For more details, see the main [README.md](README.md)

