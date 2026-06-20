from fastapi import FastAPI, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from groq import Groq
from pydantic import BaseModel
import tempfile, os
from dotenv import load_dotenv

load_dotenv()
app = FastAPI()
client = Groq(api_key=os.getenv("GROQ_API_KEY"))

app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])

@app.post("/transcribe")
async def transcribe(file: UploadFile = File(...)):
    with tempfile.NamedTemporaryFile(delete=False, suffix=".wav") as tmp:
        tmp.write(await file.read())
        tmp_path = tmp.name
    try:
        with open(tmp_path, "rb") as audio:
            result = client.audio.transcriptions.create(
                file=audio,
                model="whisper-large-v3-turbo"
            )
        return {"transcript": result.text}
    finally:
        os.remove(tmp_path)

class SummarizeRequest(BaseModel):
    transcript: str

@app.post("/summarize")
async def summarize(request: SummarizeRequest):
    response = client.chat.completions.create(
        model="llama-3.3-70b-versatile",
        messages=[{
            "role": "user",
            "content": f"""
            Convert this transcript into structured notes:

            {request.transcript}

            Format:
            ## 📌 Key Points
            - point 1
            - point 2

            ## 📝 Summary
            2-3 line summary

            ## 🎯 Action Items (if any)
            - action 1
            """
        }]
    )
    return {"summary": response.choices[0].message.content}