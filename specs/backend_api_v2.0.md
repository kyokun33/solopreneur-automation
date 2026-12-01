# Backend Technical Specification: Diagnosis Report Purchase Flow v2.0
## 🎯 개요
본 문서는 고고플랙스의 '맞춤형 진단 보고서' 유료 상품 구매 플로우의 백엔드 기술 명세입니다. 모든 API는 **안전한 상태 전이(Safe State Transition)**와 **법적 책임 기록**을 최우선 목표로 설계되었습니다.

## 🔐 인증 및 권한
모든 엔드포인트는 사용자 세션 토큰(JWT)을 통해 인증됩니다. (Bearer Token 사용, 만료 시간 고려).

## ⚙️ 데이터 모델 정의 (SQLAlchemy/Python ORM 기준)
```python
# models/purchase_model.py
from sqlalchemy import Column, String, Float, Boolean, DateTime, ForeignKey, Enum
from sqlalchemy.orm import relationship
from datetime import datetime
from enum import Enum as PyEnum

class PaymentStatus(PyEnum):
    PENDING = "PENDING"
    COMPLETED = "COMPLETED"
    FAILED = "FAILED"

# 1. User Table
class User(Base):
    __tablename__ = 'user'
    id = Column(String, primary_key=True) # UUID
    email = Column(String, unique=True, nullable=False)
    is_premium_member = Column(Boolean, default=False)

# 2. DiagnosisReportPurchase Table (핵심 트랜잭션 기록)
class DiagnosisReportPurchase(Base):
    __tablename__ = 'purchase'
    purchase_uuid = Column(String, primary_key=True) # UUID
    user_id = Column(String, ForeignKey('user.id'), nullable=False)
    tier_purchased = Column(String, nullable=False) # 예: "Tier 2 - Core Anchor"
    final_price_usd = Column(Float, nullable=False)
    payment_status = Column(Enum(PaymentStatus), default=PaymentStatus.PENDING)
    # [핵심] 법적 동의 여부 기록 필드 (MUST HAVE)
    has_consented_to_terms = Column(Boolean, default=False, index=True) 
    purchase_timestamp = Column(DateTime, default=datetime.utcnow)

# 3. TransactionLog Table (PG 연동 로깅)
class TransactionLog(Base):
    __tablename__ = 'transaction_log'
    log_id = Column(String, primary_key=True) # PG Reference ID
    purchase_uuid = Column(String, ForeignKey('purchase.purchase_uuid'), nullable=False)
    gateway_reference = Column(String, unique=True, index=True) 
    status_code = Column(Integer)
    error_message = Column(String)
```

## 🚀 API Endpoint 상세 정의 (FastAPI/Python 기준)

### 1. POST /api/v2/diagnosis/start
*   **목적:** 사용자의 초기 리스크 평가 및 구매 플로우 진입점.
*   **Request Body:** `{ "session_id": "...", "user_data": {} }`
*   **Response (Success):** `{"success": true, "initial_risk_score": 850, "next_step": "/api/v2/pricing/calculate"}`

### 2. POST /api/v2/pricing/calculate
*   **목적:** 현재 리스크 점수를 기반으로 최적의 상품 티어를 제안하고 가격을 산출합니다.
*   **Request Body:** `{ "risk_score": 850, "options": ["basic", "advanced"] }`
*   **Response (Success):** `{"suggested_tier": "Tier 2 - Core Anchor", "price_usd": 49.00, "description": "..."}`

### 3. POST /api/v2/payment/initiate (Client $\rightarrow$ PG)
*   **목적:** 결제 세션을 시작하고 PG사로 주문 정보를 넘깁니다. **(이 시점에는 아직 DB 상태 변경 없음)**
*   **Request Body:** `{ "purchase_uuid": "...", "user_id": "...", "amount": 4900 }` (PG는 금액을 코프로)
*   **Response (Success):** `{"payment_gateway_redirect_url": "https://pg.example.com/pay?..."}`

### 4. POST /api/v2/webhook/payment_status (PG Gateway $\rightarrow$ Backend - **Webhook**)
*   **🚨 중요:** 이 엔드포인트는 PG사로부터 비동기적으로 호출되며, 반드시 `SECRET_KEY` 검증이 선행되어야 합니다.
*   **Request Body:** `{ "event": "charge.success", "data": { "purchase_uuid": "...", "gateway_ref": "XYZ123", "status": "SUCCESS" } }`
*   **Backend Logic Flow (원자성 보장):**
    1.  요청 유효성 검증 (`SECRET_KEY` 매칭).
    2.  `TransactionLog`에 `gateway_reference`와 상태 기록.
    3.  만약 현재 Purchase의 상태가 PENDING이고 성공 이벤트라면, **트랜잭션 커밋**을 통해 `DiagnosisReportPurchase`의 `payment_status`를 `COMPLETED`로 변경합니다.
    4.  이후, 구매 영수증 발급 등의 후처리 작업을 비동기 큐(Redis/Celery)에 넣습니다.

### 5. GET /api/v2/purchase/finalize (Client $\rightarrow$ Backend)
*   **목적:** 결제 완료 페이지에서 최종 법적 동의를 받고, 구매 확정 상태로 전환합니다.
*   **Request Body (GET Query):** `?uuid=...`
*   **Logic Flow:**
    1.  DB 조회: 해당 `purchase_uuid`가 존재하고, `payment_status`가 `COMPLETED`인지 확인.
    2.  **사용자 인터랙션 필수:** 클라이언트에게 **법적 동의 체크박스(Checkbox)**를 표시합니다.
    3.  클라이언트가 체크 후 호출하면: 백엔드는 해당 레코드를 찾아 `has_consented_to_terms = True`로 업데이트하고, 최종적으로 성공 메시지를 반환합니다. (이 시점에 권한 부여)