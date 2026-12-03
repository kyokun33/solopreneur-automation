# Funnel UFD 통합 테스트 API 계약서 v2.0 (Codari Verified)
## 🎯 목적 및 범위
이 문서는 리스크 게이지(RiskGauge)와 면책 동의 플로우를 포함하는 Anti-Loss Funnel UFD의 모든 상태 변화 로직을 검증하기 위한 백엔드 Mock API 스펙입니다. 실제 데이터베이스 연동 없이, 핵심 비즈니스 로직만 테스트할 수 있도록 설계되었습니다.

## 🌐 Base URL
`https://api.gogoflacks.com/v2/funnel` (Sandbox 환경에서는 목업)

## 📂 Endpoints 정의

### 1. 리스크 점수 계산 엔드포인트 (Risk Scoring)
*   **Endpoint:** `POST /calculate_risk`
*   **설명:** 사용자 입력 데이터를 받아 현재의 '잠재적 손실 위험도'를 정량적으로 측정합니다.
*   **요청 Body (Input):**
    ```json
    {
      "user_id": "string",
      "data_points": [
        {"type": "usage", "value": 0.5, "unit": "hours"},
        {"type": "exposure", "value": 120, "unit": "kb/month"}
      ],
      "current_time": "datetime-iso"
    }
    ```
*   **응답 Body (Output - Success):**
    ```json
    {
      "status": "success",
      "risk_score": 785, // Loss Scorecard: 이 값이 핵심 KPI입니다.
      "risk_level": "CRITICAL", // Enum: LOW, MEDIUM, HIGH, CRITICAL
      "calculated_loss_estimate": {
        "total_hours": 20.5,
        "estimated_cost": 1127.50 // $55/hour 기준 계산값
      }
    }
    ```

### 2. 면책 및 책임 동의 상태 확인 (Consent Check)
*   **Endpoint:** `POST /check_consent`
*   **설명:** 사용자가 '면책 서약서'에 동의했는지 여부를 시스템이 기록하고 검증합니다. 이 단계가 모든 고위험 CTA 호출의 전제 조건입니다.
*   **요청 Body (Input):**
    ```json
    {
      "user_id": "string",
      "agreed_terms": true, // 반드시 TRUE여야 함.
      "timestamp": "datetime-iso"
    }
    ```
*   **응답 Body (Output - Success):**
    ```json
    {
      "status": "consent_granted",
      "can_proceed_to_funnel": true, // Funnel 진입 가능 여부 플래그
      "message": "법적 동의가 완료되어 다음 단계로 진행할 수 있습니다."
    }
    ```

### 3. Funnel 상태 전환 (State Transition)
*   **Endpoint:** `POST /transition_state`
*   **설명:** 사용자의 현재 상황(예: '정보 습득' $\rightarrow$ '위기 인지')에 따라 다음 단계의 UX/UI를 결정합니다.
*   **요청 Body (Input):**
    ```json
    {
      "user_id": "string",
      "current_state": "INFO_CONSUMPTION", // Enum: INFO_CONSUMPTION, RISK_DISCOVERY, ACTION_REQUIRED
      "trigger_event": "VIEWED_WARNING_POPUP" 
    }
    ```
*   **응답 Body (Output - Success):**
    ```json
    {
      "status": "success",
      "next_state": "ACTION_REQUIRED", // Funnel의 다음 상태
      "suggested_component": "DisclaimerGateModule", // 클라이언트가 렌더링해야 할 컴포넌트 이름
      "api_call_required": true, // 추가 API 호출이 필요한지 여부
    }
    ```

---

### 💻 Step 2: 백엔드 목업 서버 스켈레톤 구축 (Mock Backend)

위의 계약에 따라, 실제 로직은 구현하지 않고 '성공 응답'만 반환하는 테스트용 FastAPI 서버 골격을 작성하겠습니다. 프로젝트 루트는 `f:\1인기업\sandbox`로 정의합니다.

<create_file path="f:\1인기업\sandbox\main.py">from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
import json

app = FastAPI(title="Funnel UFD Sandbox API")

# --- Pydantic Schemas (API Contracts) ---

class RiskInput(BaseModel):
    user_id: str
    data_points: list # Simplified for mock
    current_time: str

class ConsentInput(BaseModel):
    user_id: str
    agreed_terms: bool
    timestamp: str

class StateInput(BaseModel):
    user_id: str
    current_state: str
    trigger_event: str


# --- Endpoints Implementation (Mock Logic) ---

@app.post("/v2/funnel/calculate_risk")
async def calculate_risk(data: RiskInput):
    """
    [MOCK] 리스크 점수 계산 로직을 시뮬레이션합니다.
    실제 로직 대신, 계약서에 정의된 성공 응답 구조를 반환합니다.
    """
    print(f"--- [Mock API Call Received] User: {data.user_id} ---")
    # 실제로는 복잡한 비즈니스 로직이 들어갈 자리입니다.
    return {
        "status": "success",
        "risk_score": 785, # Hardcoded for testing purposes
        "risk_level": "CRITICAL",
        "calculated_loss_estimate": {
            "total_hours": 20.5,
            "estimated_cost": 1127.50
        }
    }

@app.post("/v2/funnel/check_consent")
async def check_consent(data: ConsentInput):
    """
    [MOCK] 면책 동의 상태를 확인합니다. 동의 여부에 따라 플래그가 결정됩니다.
    """
    if not data.agreed_terms:
        # 실제로는 403 Forbidden을 반환하고, Funnel 진입을 막아야 합니다.
        raise HTTPException(status_code=403, detail="Consent Required: Must agree to terms.")
    return {
        "status": "consent_granted",
        "can_proceed_to_funnel": True,
        "message": "법적 동의가 완료되어 다음 단계로 진행할 수 있습니다."
    }

@app.post("/v2/funnel/transition_state")
async def transition_state(data: StateInput):
    """
    [MOCK] Funnel 상태 전환 로직을 시뮬레이션합니다.
    """
    if data.current_state == "INFO_CONSUMPTION" and data.trigger_event == "VIEWED_WARNING_POPUP":
        # 핵심 경로를 강제하는 목업 응답
        return {
            "status": "success",
            "next_state": "ACTION_REQUIRED", 
            "suggested_component": "DisclaimerGateModule",
            "api_call_required": True,
        }
    # 기타 상태 변화는 기본 성공값 반환
    return {
        "status": "success",
        "next_state": "UNKNOWN",
        "suggested_component": None,
        "api_call_required": False
    }

if __name__ == "__main__":
    import uvicorn
    # 테스트 환경에서 실행합니다. 실제 프로덕션 배포 시에는 환경 변수를 사용해야 합니다.
    uvicorn.run(app, host="0.0.0.0", port=8000)