# backend/services/risk_manager.py
"""
Compliance Shield 핵심 서비스 레이어: 리스크 점수 계산 및 상태 관리.
모든 트랜잭션은 원자성(Atomicity)을 보장해야 합니다.

[원칙]
1. 트랜잭션 시작 시점의 사용자 데이터 로드 (Read).
2. 비즈니스 로직에 따라 리스크 점수를 재계산 (Process).
3. 계산된 새 점수만 DB에 쓰기(Write)를 수행하며, 실패 시 모든 변경사항 롤백(Rollback)을 보장해야 합니다.

[근거: 지난 의사결정 로그 - 원자성 강조]
"""
from sqlalchemy import create_engine, Column, Integer, String, Float, UniqueConstraint
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
import random
from typing import Optional

# DB 설정 (실제 환경에서는 환경 변수 사용 필수)
SQLALCHEMY_DATABASE_URL = "sqlite:///./compliance_shield.db"
engine = create_engine(SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False})
Base = declarative_base()


class UserProfile(Base):
    """사용자 프로필 및 리스크 스코어 저장소."""
    __tablename__ = "user_profiles"
    id = Column(Integer, primary_key=True)
    username = Column(String, unique=True, index=True)
    # 현재 계산된 법적 리스크 점수 (0-100점)
    current_risk_score = Column(Float, default=50.0) 
    last_assessment_date = Column(String)

    def __repr__(self):
        return f"<UserProfile(username='{self.username}', score={self.current_risk_score})>"


def init_db():
    """데이터베이스 및 테이블 초기화."""
    Base.metadata.create_all(bind=engine)
    print("✅ Database tables initialized successfully.")

def get_user_profile(username: str) -> Optional[UserProfile]:
    """사용자 ID를 통해 프로필을 조회합니다."""
    session = SessionLocal()
    try:
        return session.query(UserProfile).filter(UserProfile.username == username).first()
    finally:
        session.close()


def calculate_risk_score(user_profile: UserProfile, assessment_data: dict) -> float:
    """
    핵심 비즈니스 로직: 리스크 점수를 계산합니다. (가정된 복잡한 로직)
    assessment_data 예시: {'AI_usage': 'High', 'Data_storage': 'Unsecured'}
    """
    print("⚙️ [Service] Running complex risk calculation logic...")
    base_score = 50.0 # 초기 기준점

    # 데이터 무결성 체크 (예시)
    if assessment_data.get('AI_usage') == 'High':
        base_score += random.uniform(10, 25) * 1.2 # AI 사용 시 리스크 증폭
    
    if assessment_data.get('Data_storage') == 'Unsecured':
        base_score -= 15.0 # 보안 조치가 되어있으면 점수 하락 (안심 효과?)

    # 최종적으로 0에서 100 사이로 클리핑합니다.
    final_score = max(0.0, min(100.0, base_score + random.uniform(-5, 5)))
    return round(final_score, 2)


def update_risk_score_atomic(username: str, assessment_data: dict) -> Optional[float]:
    """
    !!! 핵심 트랜잭션 함수 !!!
    리스크 점수 업데이트를 원자적으로 처리합니다. (ACID 속성 보장 목표)
    """
    print("\n🚨 [ATTEMPTING ATOMIC TRANSACTION] Starting risk score update for:", username)
    session = SessionLocal()
    try:
        # 1. READ: 현재 사용자 상태를 읽는다. (트랜잭션 시작)
        user_profile = get_user_profile(username)
        if not user_profile:
            print("❌ Error: User profile not found.")
            return None

        # 2. PROCESS: 비즈니스 로직으로 점수를 계산한다.
        new_score = calculate_risk_score(user_profile, assessment_data)
        
        # 3. WRITE: DB 업데이트를 시도한다. (이 부분이 원자적이어야 함)
        user_profile.current_risk_score = new_score
        user_profile.last_assessment_date = str(datetime.datetime.now())

        session.commit() # 커밋하면 모든 변경사항이 한 번에 DB에 반영됨
        print(f"✅ [SUCCESS] Transaction committed! New Score: {new_score}")
        return new_score

    except Exception as e:
        # 만약 계산 과정 중 오류가 나거나, 2단계에서 실패하면 무조건 롤백한다.
        session.rollback() 
        print(f"🔥 [ROLLBACK] Transaction failed due to error: {e}. State reverted.")
        return None
    finally:
        session.close()


# --- SQLAlchemy Session Setup (실제 배포를 위한 코드) ---
import datetime
from sqlalchemy.orm import sessionmaker

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

if __name__ == "__main__":
    init_db()
    
    # 테스트 데이터 삽입 (테스트 환경 구축을 위해 초기 사용자 설정)
    session = SessionLocal()
    try:
        user = UserProfile(username="testuser", current_risk_score=60.0, last_assessment_date=str(datetime.datetime.now()))
        session.add(user)
        session.commit()
        print("👤 Initial test user created.")
    finally:
        session.close()

    # 실제 테스트 시나리오 (시뮬레이션)
    test_data = {'AI_usage': 'High', 'Data_storage': 'Unsecured'}
    update_risk_score_atomic("testuser", test_data)