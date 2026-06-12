from fastapi import APIRouter
from pydantic import BaseModel
from fastapi.responses import StreamingResponse
import requests
import json

router = APIRouter()

OLLAMA_URL = "http://host.docker.internal:11434/api/generate"

class ChatRequest(BaseModel):
    message: str
    model: str


@router.post("/chat-stream")
def chat_stream(req: ChatRequest):

    def generate():
        payload = {
            "model": req.model,
            "prompt": req.message,
            "stream": True,
            "options": {
                "temperature": 0.7,
                "num_ctx": 4096
            }
        }

        with requests.post(OLLAMA_URL, json=payload, stream=True) as r:
            for line in r.iter_lines():
                if line:
                    try:
                        decoded = line.decode("utf-8")
                        data = json.loads(decoded)

                        # send only response text
                        if "response" in data:
                            yield json.dumps({"token": data["response"]}) + "\n"

                        # stop when finished
                        if data.get("done"):
                            break

                    except Exception:
                        continue

    return StreamingResponse(generate(), media_type="application/x-ndjson")