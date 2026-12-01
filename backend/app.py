from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
import uvicorn
from database.database import SessionLocal, engine
from .models import ConsentRecord, ErrorLog
# 초기화 및 테스트용 임포트 (나중에 실제 로직으로 대체)

app = FastAPI(title="GoGoFlax Anti-Loss Funnel API")

@app.get("/")
def read_root():
    return {"status": "Anti-Loss Funnel Backend Operational", "message": "API is ready for contract testing."}

# DB 초기화 로직은 별도의 스크립트나 startup 이벤트에서 처리하는 것이 깔끔합니다.