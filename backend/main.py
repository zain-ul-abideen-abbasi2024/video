import asyncio
import uuid
from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Dict

app = FastAPI(title="Urdu Video Dubbing API")

# Allow CORS for Next.js frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],  # Specific origins for dev
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class DubRequest(BaseModel):
    url: str

# In-memory job store for demo purposes.
# In production, use Redis or Postgres (Supabase).
jobs: Dict[str, dict] = {}

# Active WebSocket connections per job
active_connections: Dict[str, WebSocket] = {}

class ConnectionManager:
    async def connect(self, ws: WebSocket, job_id: str):
        await ws.accept()
        active_connections[job_id] = ws

    def disconnect(self, job_id: str):
        if job_id in active_connections:
            del active_connections[job_id]

    async def send_progress(self, job_id: str, progress: int, status_text: str):
        if job_id in active_connections:
            ws = active_connections[job_id]
            try:
                await ws.send_json({"progress": progress, "statusText": status_text})
            except Exception:
                self.disconnect(job_id)

manager = ConnectionManager()

@app.get("/")
def read_root():
    return {"message": "Welcome to the Urdu Video Dubbing API"}

@app.post("/api/dub")
async def start_dubbing(request: DubRequest):
    job_id = str(uuid.uuid4())
    jobs[job_id] = {"url": request.url, "status": "processing", "progress": 0}
    
    # Run the dummy processing pipeline in the background
    asyncio.create_task(dummy_dubbing_pipeline(job_id))
    
    return {"status": "processing", "job_id": job_id}

@app.websocket("/ws/progress/{job_id}")
async def websocket_endpoint(websocket: WebSocket, job_id: str):
    await manager.connect(websocket, job_id)
    try:
        while True:
            # Keep connection open and wait for messages or disconnects
            data = await websocket.receive_text()
    except WebSocketDisconnect:
        manager.disconnect(job_id)

from services.media_processor import (
    extract_audio_and_video,
    separate_vocals,
    transcribe_audio,
    translate_text,
    generate_urdu_tts,
    merge_audio_video
)

async def dummy_dubbing_pipeline(job_id: str):
    """
    Simulates the AI processing pipeline steps using drafted services.
    """
    try:
        url = jobs[job_id]["url"]
        
        await manager.send_progress(job_id, 10, "ویڈیو ڈاؤن لوڈ کی جا رہی ہے...")
        mediaPaths = await extract_audio_and_video(url, job_id)
        
        await manager.send_progress(job_id, 30, "آواز الگ کی جا رہی ہے...")
        separated = await separate_vocals(mediaPaths["audio_path"], job_id)
        
        await manager.send_progress(job_id, 50, "آڈیو کو متن میں تبدیل کیا جا رہا ہے...")
        transcript = await transcribe_audio(separated["vocals_path"], job_id)
        
        await manager.send_progress(job_id, 70, "اردو میں ترجمہ اور آواز بنائی جا رہی ہے...")
        urdu_text = await translate_text(transcript, job_id)
        new_vocals = await generate_urdu_tts(urdu_text, job_id)
        
        await manager.send_progress(job_id, 90, "نئی ویڈیو تیار کی جا رہی ہے...")
        final_video = await merge_audio_video(
            mediaPaths["video_path"], 
            separated["bg_music_path"], 
            new_vocals, 
            job_id
        )
        
        # Send the final URL in the websocket packet so frontend can display/download it
        if job_id in active_connections:
            ws = active_connections[job_id]
            try:
                await ws.send_json({"progress": 100, "statusText": "مکمل ہو گیا!", "result": final_video})
            except Exception:
                manager.disconnect(job_id)
                
        jobs[job_id]["status"] = "completed"
        jobs[job_id]["result"] = final_video
        
        await asyncio.sleep(1)
        manager.disconnect(job_id)
        
    except Exception as e:
        print(f"Error in pipeline for job {job_id}: {e}")
        await manager.send_progress(job_id, 0, "Error occurred")
        jobs[job_id]["status"] = "failed"


