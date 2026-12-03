from fastapi import FastAPI
# 로직을 담은 라우터 가져오기
from src.backend.api.risk_router import router as risk_router

app = FastAPI(title="GogoFlux Risk Assessment API")

# 🛡️ 모든 요청에 대한 기본 미들웨어를 적용하는 곳입니다.
@app.middleware("http")
async def log_requests(request, call_next):
    print(f"[{time.strftime('%Y-%m-%d %H:%M:%S')}] Incoming Request: {request.method} to {request.url.path}")
    response = await call_next(request)
    print(f"[{time.strftime('%Y-%m-%d %H:%M:%S')}] Outgoing Response: {response.status_code}")
    return response

# 라우터를 앱에 마운트합니다.
app.include_router(risk_router)

@app.get("/")
def read_root():
    return {"message": "GogoFlux Risk Assessment API is operational."}