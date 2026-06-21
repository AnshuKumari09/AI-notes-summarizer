#🎙 AI Notes Summarizer
An AI-powered application that converts spoken audio into concise, structured notes using speech-to-text and large language models.


🚀 Live Demo
Frontend: https://ai-notes-summarizer-one.vercel.app/
Backend: https://ai-notes-summarizer-4jpg.onrender.com


✨ Features
🎙 Voice Recording — Record audio directly from browser
📄 Auto Transcription — Groq Whisper converts speech to text instantly
🤖 AI Summary — LLaMA 3.3 70B generates structured notes with key points and action items
📋 Copy to Clipboard — One click copy for transcript and summary
🎯 Clean UI — Simple, distraction-free interface


🏗 Architecture
User speaks
    ↓
Browser MediaRecorder API (captures audio)
    ↓
POST /transcribe → Groq Whisper API (Speech to Text)
    ↓
POST /summarize → Groq LLaMA 3.3 70B (Structured Notes)
    ↓
Display Transcript + Summary


🛠 Tech Stack
Layer
Technology
Frontend
React + Vite + Tailwind CSS
Backend
FastAPI (Python)
Speech-to-Text
Groq Whisper API (whisper-large-v3-turbo)
LLM
Groq LLaMA 3.3 70B
Frontend Deploy
Vercel
Backend Deploy
Render



📁 Project Structure
ai-notes-summarizer/

├── backend/

│   ├── main.py           # FastAPI app — /transcribe and /summarize endpoints

│   ├── requirements.txt

│   └── .env              # GROQ_API_KEY (not committed)

└── frontend/

    ├── src/

    │   └── App.jsx       # Main React component

    ├── index.html

    └── package.json


⚙️ Local Setup
1. Clone the repository
git clone https://github.com/your-username/ai-notes-summarizer.git

cd ai-notes-summarizer
2. Backend Setup
cd backend

python -m venv venv

venv\Scripts\activate      # Windows

source venv/bin/activate   # Mac/Linux

pip install -r requirements.txt
3. Environment Variables
Create a .env file in backend/:

GROQ_API_KEY=your_groq_api_key_here

Get your free API key at: console.groq.com
4. Run Backend
uvicorn main:app --reload

Backend runs at: http://localhost:8000
5. Frontend Setup
cd frontend

npm install

Create .env in frontend/:

VITE_BACKEND_URL=http://localhost:8000
6. Run Frontend
npm run dev

Frontend runs at: http://localhost:5173


🌐 Deployment
Backend → Render
Go to render.com → New Web Service
Connect GitHub repo
Settings:
Root Directory: backend
Build Command: pip install -r requirements.txt
Start Command: uvicorn main:app --host 0.0.0.0 --port $PORT
Add environment variable: GROQ_API_KEY=your_key
Frontend → Vercel
Go to vercel.com → New Project
Connect GitHub repo
Settings:
Root Directory: frontend
Build Command: npm run build
Output Directory: dist
Add environment variable: VITE_BACKEND_URL=https://your-render-url.onrender.com


📡 API Endpoints
POST /transcribe
Accepts audio file, returns transcript.

Request: multipart/form-data with file field

Response:

{
  "transcript": "This is the transcribed text..."
}
POST /summarize
Accepts transcript text, returns structured notes.

Request:

{
  "transcript": "Your transcript text here..."
}

Response:

{
  "summary": "## 📌 Key Points\n- point 1\n..."
}


🔑 APIs Used
API Purpose Cost
Groq Whisper (whisper-large-v3-turbo)  Speech to Text   Free
Groq LLaMA 3.3 70B  Text Summarization     Free



👩‍💻 Author
Anshu Kumari GitHub


📄 License
This project is for educational purposes.

