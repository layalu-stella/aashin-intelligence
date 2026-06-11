from fastapi import APIRouter
from pydantic import BaseModel
import requests

router = APIRouter()

OLLAMA_URL = "http://host.docker.internal:11434/api/generate"

class ChatRequest(BaseModel):
    message: str

@router.post("/chat")
def chat(req: ChatRequest):

    payload = {
        "model": "phi3",
        "prompt": req.message,
        "stream": False,
        "options": {
            "temperature": 0.7,
            "num_ctx": 2048
        }
    }

    response = requests.post(
        OLLAMA_URL,
        json=payload
    )

    data = response.json()

    return {
        "response": data["response"]
    }