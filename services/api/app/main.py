from uuid import uuid4
from fastapi import FastAPI, UploadFile
from pydantic import BaseModel

app = FastAPI(title="StemMotion API", version="0.1.0")

class ProjectCreate(BaseModel):
    name: str

@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}

@app.post("/projects")
def create_project(payload: ProjectCreate) -> dict[str, str]:
    return {"id": str(uuid4()), "name": payload.name, "status": "draft"}

@app.post("/projects/{project_id}/source")
async def upload_source(project_id: str, file: UploadFile) -> dict[str, str]:
    return {
        "project_id": project_id,
        "filename": file.filename or "source",
        "status": "queued",
        "note": "Prototype endpoint: object storage and worker queue are not connected yet.",
    }
