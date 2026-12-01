from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from .models import Base

# SQLite를 사용하여 로컬에서 빠르게 테스트 가능하게 설정합니다. (임시 DB)
SQLALCHEMY_DATABASE_URL = "sqlite:///./anti_loss_funnel.db" 
engine = create_engine(
    SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False}
)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# DB에 테이블이 없으면 생성하는 함수
def init_db():
    Base.metadata.create_all(bind=engine)