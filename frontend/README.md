# Frontend - University ChatBOT

Built with **Vite + React + TypeScript + Tailwind CSS**

## Setup Instructions

1. Install dependencies:
```bash
npm install
```

2. (Optional) Create `.env` file:
```env
VITE_API_URL=http://localhost:5000/api
```

3. Start development server:
```bash
npm run dev
```

The app will run on `http://localhost:3000`

4. Build for production:
```bash
npm run build
```

5. Preview production build:
```bash
npm run preview
```

## Project Structure

- `src/components/` - React components
  - `ChatInterface.tsx` - Main chat container
  - `MessageList.tsx` - Message display
  - `InputBox.tsx` - Input component
- `src/services/` - API integration
  - `api.ts` - API service functions
- `src/types/` - TypeScript type definitions

## Features

- Clean, ChatGPT-style UI
- Real-time message display
- Source citation display
- Loading states
- Error handling

