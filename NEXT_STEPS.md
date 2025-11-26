# Next Steps - Getting Started with BUBT Chatbot

Now that you have the Gemini API key configured, follow these steps:

## Step 1: Start the Backend Server

Open a terminal and run:

```bash
cd backend
npm install  # If you haven't already
npm run dev
```

You should see:
```
🚀 Server running on http://localhost:5000
📚 Vector store initialized with 0 vectors
```

**Keep this terminal open!**

## Step 2: Start the Frontend Server

Open a **new terminal** and run:

```bash
cd frontend
npm install  # If you haven't already
npm run dev
```

The browser should automatically open to `http://localhost:3000`

## Step 3: Add BUBT Data to Knowledge Base

You have **two options** to add BUBT university data:

### Option A: Scrape BUBT Website (Recommended)

The easiest way to get started is to scrape the BUBT website:

1. **Install additional dependencies** (if not already installed):
```bash
cd backend
npm install
```

2. **Run the basic scraping script** (14 pages):
```bash
node scripts/scrape-bubt.js
```

3. **Or run the comprehensive scraping script** (40+ pages, recommended):
```bash
node scripts/scrape-bubt-comprehensive.js
```

The comprehensive script will scrape:
- Core information (About, History, Mission)
- All admission information (Requirements, Tuition Fees, Scholarships)
- All academic programs (CSE, EEE, Business, etc.)
- Student resources and procedures
- Campus and library information

This will give your chatbot much more detailed information about BUBT!

**Or use the API directly:**

```bash
# Scrape single page
curl -X POST http://localhost:5000/api/scrape \
  -H "Content-Type: application/json" \
  -d '{"url": "https://bubt.edu.bd/"}'

# Scrape multiple pages
curl -X POST http://localhost:5000/api/scrape \
  -H "Content-Type: application/json" \
  -d '{"urls": ["https://bubt.edu.bd/", "https://bubt.edu.bd/about/bubt"]}'
```

### Option B: Upload PDF Documents

If you have PDF documents about BUBT (handbooks, admission guides, etc.):

```bash
# Using curl (Mac/Linux/Git Bash)
curl -X POST http://localhost:5000/api/embed/embed-data \
  -F "pdf=@/path/to/bubt-document.pdf"

# Using PowerShell (Windows)
$form = @{pdf = Get-Item "C:\path\to\bubt-document.pdf"}
Invoke-RestMethod -Uri http://localhost:5000/api/embed/embed-data -Method Post -Form $form
```

## Step 4: Test the Chatbot!

1. Go to `http://localhost:3000` in your browser
2. Try asking questions like:
   - "What programs does BUBT offer?"
   - "What are the admission requirements?"
   - "Tell me about BUBT's history"
   - "What are the tuition fees?"
   - "What facilities are available on campus?"

## Step 5: Verify Data Was Added

Check how many vectors are in your knowledge base:

```bash
curl http://localhost:5000/api/health
```

You should see something like:
```json
{
  "status": "ok",
  "vectors": 150
}
```

## Important BUBT Pages to Scrape

If you want to manually scrape specific pages, here are important ones:

- Home: https://bubt.edu.bd/
- About BUBT: https://bubt.edu.bd/about/bubt
- History: https://bubt.edu.bd/about/history
- Mission & Objectives: https://bubt.edu.bd/about/mission-and-objectives
- Faculties: https://bubt.edu.bd/academic/faculty
- Admission Info: https://bubt.edu.bd/admission/information
- Requirements: https://bubt.edu.bd/admission/requirements-procedures
- Programs: https://bubt.edu.bd/admission/degree-offering
- Tuition Fees: https://bubt.edu.bd/admission/tuition-fees
- Scholarships: https://bubt.edu.bd/admission/scholarships-waiver
- Library: https://bubt.edu.bd/resources/library
- Campus: https://bubt.edu.bd/resources/campus

## Troubleshooting

### "No vectors found" error
- Make sure you've scraped the website or uploaded PDFs first
- Check the backend console for any errors during scraping

### Scraping fails
- Make sure the backend server is running
- Check your internet connection
- Some pages might be protected or require authentication

### API errors
- Verify your Gemini API key is correct in `backend/.env`
- Check if you have API quota available
- Look at the backend console for detailed error messages

## Next: Customize Your Chatbot

Once it's working, you can:
- Customize the system prompt in `backend/src/prompts/systemPrompt.ts`
- Add more pages to scrape
- Upload additional PDF documents
- Adjust chunk sizes in `backend/src/routes/embed.ts`

---

**Ready to start?** Run the commands in Step 1 and 2, then scrape the website in Step 3!

